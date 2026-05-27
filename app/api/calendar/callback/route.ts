import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { exchangeCode } from '@/lib/google/calendar'

// Callback OAuth do Google Calendar
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code  = searchParams.get('code')
  const state = searchParams.get('state')
  const error = searchParams.get('error')

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  if (error) {
    return NextResponse.redirect(`${appUrl}/admin/configuracoes?gcal=error&msg=${encodeURIComponent(error)}`)
  }

  if (!code || !state) {
    return NextResponse.redirect(`${appUrl}/admin/configuracoes?gcal=error&msg=missing_params`)
  }

  let tenantId: string
  try {
    const decoded = JSON.parse(Buffer.from(state, 'base64url').toString())
    tenantId = decoded.tenant_id
    if (!tenantId) throw new Error('no tenant_id')
    // Valida que o state não é muito antigo (5 minutos)
    if (Date.now() - decoded.ts > 5 * 60 * 1000) throw new Error('state expired')
  } catch {
    return NextResponse.redirect(`${appUrl}/admin/configuracoes?gcal=error&msg=invalid_state`)
  }

  const supabase = createServiceClient()

  // Busca credenciais do tenant
  const { data: tenant } = await supabase
    .from('tenants')
    .select('google_client_id, google_client_secret')
    .eq('id', tenantId)
    .single()

  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${appUrl}/api/calendar/callback`

  try {
    const tokens = await exchangeCode(code, {
      clientId:     tenant?.google_client_id || undefined,
      clientSecret: tenant?.google_client_secret || undefined,
      redirectUri,
    })

    if (!tokens.refresh_token) {
      return NextResponse.redirect(`${appUrl}/admin/configuracoes?gcal=error&msg=no_refresh_token`)
    }

    await supabase
      .from('tenants')
      .update({ google_refresh_token: tokens.refresh_token })
      .eq('id', tenantId)

    return NextResponse.redirect(`${appUrl}/admin/configuracoes?gcal=success`)
  } catch (err: any) {
    return NextResponse.redirect(
      `${appUrl}/admin/configuracoes?gcal=error&msg=${encodeURIComponent(err.message)}`
    )
  }
}
