// MercadoPago — PIX + Cartão + Webhooks
// Docs: https://www.mercadopago.com.br/developers/pt/docs

const MP_BASE = 'https://api.mercadopago.com'

interface MpApiOptions {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  path: string
  body?: unknown
  accessToken: string
}

async function mpApi<T = unknown>({ method, path, body, accessToken }: MpApiOptions): Promise<T> {
  const res = await fetch(`${MP_BASE}${path}`, {
    method,
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'X-Idempotency-Key': crypto.randomUUID(),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })

  const data = await res.json()

  if (!res.ok) {
    const msg = data?.message || data?.cause?.[0]?.description || `Erro MercadoPago (${res.status})`
    throw new Error(msg)
  }

  return data as T
}

// ── PIX ───────────────────────────────────────────────────────
export interface PixPaymentRequest {
  amount: number
  description: string
  appointment_code: string
  payer_email: string
  accessToken: string
}

export interface PixPaymentResponse {
  payment_id: string
  qr_code: string | null
  qr_code_base64: string | null
  ticket_url: string | null
  status: string
}

export async function createPixPayment(req: PixPaymentRequest): Promise<PixPaymentResponse> {
  const data = await mpApi<any>({
    method: 'POST',
    path: '/v1/payments',
    accessToken: req.accessToken,
    body: {
      transaction_amount: req.amount,
      payment_method_id: 'pix',
      description: req.description,
      payer: { email: req.payer_email },
      external_reference: req.appointment_code,
    },
  })

  const txData = data.point_of_interaction?.transaction_data || {}
  return {
    payment_id: String(data.id),
    qr_code: txData.qr_code || null,
    qr_code_base64: txData.qr_code_base64 || null,
    ticket_url: txData.ticket_url || null,
    status: data.status,
  }
}

// ── Cartão de Crédito (Checkout Pro) ─────────────────────────
export interface CardPaymentRequest {
  amount: number
  description: string
  appointment_code: string
  payer_email: string
  tenant_name: string
  base_url: string
  tenant_slug: string
  accessToken: string
}

export interface CardPaymentResponse {
  preference_id: string
  init_point: string
  sandbox_init_point: string
  sandbox: boolean
}

export async function createCardPreference(req: CardPaymentRequest): Promise<CardPaymentResponse> {
  const isSandbox = req.accessToken.startsWith('TEST-')
  const tParam = `tenant=${encodeURIComponent(req.tenant_slug)}`

  const data = await mpApi<any>({
    method: 'POST',
    path: '/checkout/preferences',
    accessToken: req.accessToken,
    body: {
      items: [{
        id: req.appointment_code,
        title: req.description,
        quantity: 1,
        unit_price: req.amount,
        currency_id: 'BRL',
      }],
      payer: { email: req.payer_email },
      external_reference: req.appointment_code,
      back_urls: {
        success: `${req.base_url}/${req.tenant_slug}?payment=success&code=${req.appointment_code}`,
        failure: `${req.base_url}/${req.tenant_slug}?payment=failure&code=${req.appointment_code}`,
        pending: `${req.base_url}/${req.tenant_slug}?payment=pending&code=${req.appointment_code}`,
      },
      auto_return: 'approved',
      statement_descriptor: req.tenant_name.slice(0, 22),
    },
  })

  return {
    preference_id: data.id,
    init_point: data.init_point,
    sandbox_init_point: data.sandbox_init_point,
    sandbox: isSandbox,
  }
}

// ── Status de Pagamento ───────────────────────────────────────
export interface PaymentStatus {
  payment_id: string
  status: 'pending' | 'approved' | 'authorized' | 'in_process' | 'in_mediation' | 'rejected' | 'cancelled' | 'refunded' | 'charged_back'
  status_detail: string
  external_reference: string | null
  transaction_amount: number
  payment_method_id: string
}

export async function getPaymentStatus(paymentId: string, accessToken: string): Promise<PaymentStatus> {
  const data = await mpApi<any>({
    method: 'GET',
    path: `/v1/payments/${encodeURIComponent(paymentId)}`,
    accessToken,
  })

  return {
    payment_id: String(data.id),
    status: data.status,
    status_detail: data.status_detail,
    external_reference: data.external_reference || null,
    transaction_amount: data.transaction_amount,
    payment_method_id: data.payment_method_id,
  }
}

// ── Verificação de Webhook ─────────────────────────────────────
export function verifyWebhookSignature(
  payload: string,
  xSignature: string,
  xRequestId: string,
  secret: string
): boolean {
  try {
    // MercadoPago assina: ts={timestamp}&v1={hash}
    const parts = Object.fromEntries(
      xSignature.split(',').map(p => {
        const [k, v] = p.split('=')
        return [k.trim(), v.trim()]
      })
    )
    const ts = parts['ts']
    const v1 = parts['v1']
    if (!ts || !v1) return false

    // String to sign: id:{data_id};request-id:{xRequestId};ts:{ts};
    const dataId = JSON.parse(payload)?.data?.id || ''
    const signStr = `id:${dataId};request-id:${xRequestId};ts:${ts};`

    const expected = require('crypto')
      .createHmac('sha256', secret)
      .update(signStr)
      .digest('hex')

    return expected === v1
  } catch {
    return false
  }
}

// ── Criar Plano de Assinatura ────────────────────────────────
export interface SubscriptionPlanRequest {
  reason: string
  auto_recurring: {
    frequency: number
    frequency_type: 'months'
    transaction_amount: number
    currency_id: 'BRL'
  }
  back_url: string
  accessToken: string
}

export async function createSubscriptionPlan(req: SubscriptionPlanRequest) {
  return mpApi({
    method: 'POST',
    path: '/preapproval_plan',
    accessToken: req.accessToken,
    body: {
      reason: req.reason,
      auto_recurring: req.auto_recurring,
      back_url: req.back_url,
      status: 'active',
    },
  })
}
