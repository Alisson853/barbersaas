import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { getPaymentStatus } from '@/lib/payments/mercadopago'

interface Params { params: { id: string } }

export async function GET(request: NextRequest, { params }: Params) {
  const { searchParams } = new URL(request.url)
  const tenantSlug = searchParams.get('tenant')
  if (!tenantSlug) return NextResponse.json({ error: 'Tenant não identificado' }, { status: 400 })

  const supabase = createServiceClient()

  const { data: tenant } = await supabase
    .from('tenants')
    .select('id, mp_access_token')
    .or(`slug.eq.${tenantSlug},custom_domain.eq.${tenantSlug}`)
    .in('status', ['active', 'trial'])
    .single()

  if (!tenant?.mp_access_token) {
    return NextResponse.json({ error: 'MP não configurado' }, { status: 400 })
  }

  try {
    const status = await getPaymentStatus(params.id, tenant.mp_access_token)

    // Se aprovado, atualiza o agendamento
    if (status.status === 'approved') {
      await supabase
        .from('appointments')
        .update({ payment_status: 'approved' })
        .eq('payment_id', params.id)
        .eq('tenant_id', tenant.id)
    }

    return NextResponse.json(status)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 502 })
  }
}
