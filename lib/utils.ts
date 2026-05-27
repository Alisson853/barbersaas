import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Formata preço em R$
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

// Formata data para exibição
export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date + 'T12:00:00'))
}

// Formata data longa
export function formatDateLong(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date + 'T12:00:00'))
}

// Sanitiza string (remove <> e trim)
export function sanitize(value: string, maxLen = 500): string {
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen)
}

// Gera código de agendamento
export function generateBookingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'BS'
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

// Formata telefone para exibição
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 11) {
    return `(${digits.slice(0,2)}) ${digits.slice(2,7)}-${digits.slice(7)}`
  }
  if (digits.length === 10) {
    return `(${digits.slice(0,2)}) ${digits.slice(2,6)}-${digits.slice(6)}`
  }
  return phone
}

// Data de hoje no formato YYYY-MM-DD (timezone BR)
export function todayBR(): string {
  return new Date().toLocaleDateString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).split('/').reverse().join('-')
}

// Verifica se um plano tem uma feature
export function planHasFeature(plan: string, feature: string): boolean {
  const limits = {
    free:       ['agendamentos', 'barbeiros', 'servicos'],
    starter:    ['agendamentos', 'barbeiros', 'servicos', 'clientes', 'pagamentos'],
    pro:        ['all'],
    enterprise: ['all'],
  }
  const features = limits[plan as keyof typeof limits] || []
  return features.includes('all') || features.includes(feature)
}

// Trunca texto
export function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text
  return text.slice(0, maxLen - 3) + '...'
}
