import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { createPixPayment, createCardPreference } from '@/lib/payments/mercadopago'
import { z } from 'zod'

const schema = z.object({
  method:           z.enum(['pix', 'card']),
  appointment_code: z.string().min(1),
  amount:           z.number().positive(),
  description:      z.string().min(1),
  payer_email:      z.string().email().optional().default('cliente@email.com'),
})

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const tenantSlug = searchParams.get('tenant')
  if (!tenantSlug) return NextResponse.json({ error: 'Tenant não identificado' }, { status: 400 })

  let body: unknown
  try { body = await request.json() } catch { return NextResponse.json({ error: 'JSON inválido' }, { status: 400 }) }

  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0]?.message }, { status: 400 })

  const data = parsed.data
  const supabase = createServiceClient()

  const { data: tenant } = await supabase
    .from('tenants')
    .select('id, name, mp_access_token')
    .or(`slug.eq.${tenantSlug},custom_domain.eq.${tenantSlug}`)
    .in('status', ['active', 'trial'])
    .single()

  if (!tenant?.mp_access_token) {
    return NextResponse.json({ error: 'Pagamento online não disponível para esta barbearia.' }, { status: 400 })
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || `https://${request.headers.get('host')}`

  try {
    if (data.method === 'pix') {
      const result = await createPixPayment({
        amount:           data.amount,
        description:      data.description,
        appointment_code: data.appointment_code,
        payer_email:      data.payer_email,
        accessToken:      tenant.mp_access_token,
      })

      // Salva payment_id no agendamento
      await supabase
        .from('appointments')
        .update({ payment_id: result.payment_id, payment_status: 'pending' })
        .eq('code', data.appointment_code)
        .eq('tenant_id', tenant.id)

      return NextResponse.json(result)
    }

    if (data.method === 'card') {
      const result = await createCardPreference({
        amount:           data.amount,
        description:      data.description,
        appointment_code: data.appointment_code,
        payer_email:      data.payer_email,
        tenant_name:      tenant.name,
        tenant_slug:      tenantSlug,
        base_url:         baseUrl,
        accessToken:      tenant.mp_access_token,
      })
      return NextResponse.json(result)
    }

    return NextResponse.json({ error: 'Método inválido' }, { status: 400 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Erro ao processar pagamento' }, { status: 502 })
  }
}
