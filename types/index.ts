// Tipos de aplicação (além dos tipos do banco)

export type UserRole = 'superadmin' | 'admin' | 'customer'

export interface AuthUser {
  id: string
  email: string
  role: UserRole
  tenantId: string | null
  name: string | null
}

// Planos e limites
export const PLAN_LIMITS = {
  free: {
    maxBarbers: 2,
    maxAppointmentsPerMonth: 50,
    features: ['agendamentos', 'barbeiros', 'servicos'],
  },
  starter: {
    maxBarbers: 5,
    maxAppointmentsPerMonth: 300,
    features: ['agendamentos', 'barbeiros', 'servicos', 'clientes', 'pagamentos'],
  },
  pro: {
    maxBarbers: -1, // ilimitado
    maxAppointmentsPerMonth: -1,
    features: ['agendamentos', 'barbeiros', 'servicos', 'clientes', 'pagamentos', 'google_calendar', 'galeria', 'financeiro', 'relatorios'],
  },
  enterprise: {
    maxBarbers: -1,
    maxAppointmentsPerMonth: -1,
    features: ['all'],
  },
} as const

export const PLAN_PRICES = {
  free:       { monthly: 0,    label: 'Gratuito' },
  starter:    { monthly: 49,   label: 'Starter' },
  pro:        { monthly: 99,   label: 'Pro' },
  enterprise: { monthly: 199,  label: 'Enterprise' },
} as const

// Slots de horário
export const TIME_SLOTS = [
  '08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30',
  '13:00','13:30','14:00','14:30','15:00','15:30',
  '16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30',
]

// Status de agendamento
export const APPOINTMENT_STATUS_LABELS: Record<string, string> = {
  confirmed: 'Confirmado',
  completed: 'Concluído',
  cancelled: 'Cancelado',
  no_show:   'Não compareceu',
}

export const APPOINTMENT_STATUS_COLORS: Record<string, string> = {
  confirmed: 'bg-blue-500/20 text-blue-400',
  completed: 'bg-green-500/20 text-green-400',
  cancelled: 'bg-red-500/20 text-red-400',
  no_show:   'bg-yellow-500/20 text-yellow-400',
}

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  not_required: 'Sem pagamento',
  pending:      'Pendente',
  approved:     'Aprovado',
  rejected:     'Recusado',
  cancelled:    'Cancelado',
}

// Formulário de agendamento
export interface BookingFormData {
  serviceId: string
  serviceName: string
  servicePrice: number
  barberId: string
  barberName: string
  date: string
  time: string
  clientName: string
  clientPhone: string
  clientEmail: string
  notes: string
}

// Resposta do agendamento criado
export interface BookingResult {
  code: string
  gcalLink?: string
  paymentRequired?: boolean
}

// Payload de pagamento
export interface PaymentPayload {
  method: 'pix' | 'card'
  appointment_code: string
  amount: number
  description: string
  payer_email?: string
}

export interface PixPaymentResult {
  method: 'pix'
  payment_id: string
  qr_code: string | null
  qr_code_base64: string | null
  ticket_url: string | null
  amount: number
}

export interface CardPaymentResult {
  method: 'card'
  preference_id: string
  init_point: string
  sandbox: boolean
}

export type PaymentResult = PixPaymentResult | CardPaymentResult
