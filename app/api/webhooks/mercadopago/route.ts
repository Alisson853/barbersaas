import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { getPaymentStatus } from '@/lib/payments/mercadopago'

// MercadoPago envia notificações de pagamento aqui
// Configurar esta URL no painel MP: Settings → Notifications → Webhook URL

export async function POST(request: NextRequest) {
  const body = await request.text()
  let payload: any

  try {
    payload = JSON.parse(body)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const supabase = createServiceClient()

  // Registra o webhook (para auditoria)
  await supabase.from('webhook_logs').insert({
    provider: 'mercadopago',
    event_type: payload.type || payload.action || 'unknown',
    payload,
    processed: false,
  })

  // Processa pagamento
  if (payload.type === 'payment' || payload.action === 'payment.updated') {
    const paymentId = payload.data?.id || payload.id
    if (!paymentId) return NextResponse.json({ received: true })

    // Para descobrir o tenant, buscamos o appointment pela external_reference
    try {
      // Busca appointment com esse payment_id
      const { data: appt } = await supabase
        .from('appointments')
        .select('id, tenant_id, code')
        .eq('payment_id', String(paymentId))
        .single()

      if (!appt) {
        // Pode ser um pagamento de assinatura — busca por external_reference
        // Isso requer consultar o MP com o token do tenant
        // Por simplicidade, logar e retornar
        await supabase.from('webhook_logs')
          .update({ processed: false, error: `Appointment não encontrado para payment_id ${paymentId}` })
          .eq('provider', 'mercadopago')
          .order('created_at', { ascending: false })
          .limit(1)
        return NextResponse.json({ received: true })
      }

      // Busca token MP do tenant
      const { data: tenant } = await supabase
        .from('tenants')
        .select('mp_access_token')
        .eq('id', appt.tenant_id)
        .single()

      if (!tenant?.mp_access_token) {
        return NextResponse.json({ received: true })
      }

      // Consulta status real no MP
      const status = await getPaymentStatus(String(paymentId), tenant.mp_access_token)

      // Mapeia status MP → nosso status
      const statusMap: Record<string, string> = {
        approved:   'approved',
        pending:    'pending',
        authorized: 'pending',
        in_process: 'pending',
        rejected:   'rejected',
        cancelled:  'cancelled',
        refunded:   'cancelled',
      }
      const ourStatus = statusMap[status.status] || 'pending'

      // Atualiza agendamento
      await supabase
        .from('appointments')
        .update({ payment_status: ourStatus })
        .eq('id', appt.id)

      // Registra/atualiza transação
      await supabase.from('transactions').upsert({
        tenant_id:           appt.tenant_id,
        appointment_id:      appt.id,
        amount:              status.transaction_amount,
        currency:            'BRL',
        method:              status.payment_method_id === 'pix' ? 'pix' : 'credit_card',
        provider:            'mercadopago',
        provider_payment_id: String(paymentId),
        status:              ourStatus,
        metadata:            payload,
      }, { onConflict: 'provider_payment_id' })

      // Marca webhook como processado
      await supabase.from('webhook_logs')
        .update({ processed: true })
        .eq('provider', 'mercadopago')
        .order('created_at', { ascending: false })
        .limit(1)

    } catch (err: any) {
      console.error('[webhook/mp]', err.message)
    }
  }

  // MP espera 200 OK — sempre retornar 200
  return NextResponse.json({ received: true })
}

// Supabase usa GET para validar a URL do webhook
export async function GET() {
  return NextResponse.json({ status: 'webhook endpoint active' })
}
