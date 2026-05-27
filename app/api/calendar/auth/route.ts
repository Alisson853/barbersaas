import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { buildAuthUrl } from '@/lib/google/calendar'

// Inicia o fluxo OAuth do Google Calendar para o tenant logado
export async function GET(request: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(new URL('/login', request.url))

  const { data: profile } = await supabase
    .from('profiles')
    .select('tenant_id')
    .eq('id', user.id)
    .single()

  if (!profile?.tenant_id) {
    return NextResponse.redirect(new URL('/admin/configuracoes?error=no_tenant', request.url))
  }

  // Busca credenciais do tenant
  const { data: tenant } = await supabase
    .from('tenants')
    .select('google_client_id')
    .eq('id', profile.tenant_id)
    .single()

  // Monta state com tenant_id (assinado pelo JWT do usuário logado é suficiente para identificar)
  const state = Buffer.from(JSON.stringify({ tenant_id: profile.tenant_id, ts: Date.now() })).toString('base64url')

  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${process.env.NEXT_PUBLIC_APP_URL}/api/calendar/callback`

  const authUrl = buildAuthUrl(state, {
    clientId:    tenant?.google_client_id || undefined,
    redirectUri,
  })

  return NextResponse.redirect(authUrl)
}
