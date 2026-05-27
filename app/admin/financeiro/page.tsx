import { requireAdmin, getAuthTenant } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import { formatCurrency, formatDate, todayBR } from '@/lib/utils'
import { PAYMENT_STATUS_LABELS } from '@/types'
import { DollarSign, TrendingUp, CreditCard, AlertCircle } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Financeiro' }

export default async function FinanceiroPage() {
  await requireAdmin()
  const tenant = await getAuthTenant()
  if (!tenant) return null

  const supabase = createClient()
  const today = todayBR()
  const monthStart = today.slice(0, 7) + '-01'

  const [{ data: transactions }, { data: pendingAppts }, { data: monthRevenue }] = await Promise.all([
    supabase.from('transactions')
      .select('*')
      .eq('tenant_id', tenant.id)
      .order('created_at', { ascending: false })
      .limit(50),
    supabase.from('appointments')
      .select('id, code, client_name, service_name, service_price, date, time, payment_status')
      .eq('tenant_id', tenant.id)
      .eq('payment_status', 'pending')
      .order('date'),
    supabase.from('appointments')
      .select('service_price')
      .eq('tenant_id', tenant.id)
      .eq('status', 'completed')
      .gte('date', monthStart),
  ])

  const totalMonth = (monthRevenue || []).reduce((s, a) => s + (a.service_price || 0), 0)
  const totalApproved = (transactions || [])
    .filter(t => t.status === 'approved')
    .reduce((s, t) => s + (t.amount || 0), 0)

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Financeiro</h1>
        <p className="text-dark-400 text-sm mt-1">Pagamentos e transações</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="card">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{formatCurrency(totalMonth)}</p>
              <p className="text-sm text-dark-400">Receita do mês (serviços)</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-brand-500/10 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-brand-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{formatCurrency(totalApproved)}</p>
              <p className="text-sm text-dark-400">Recebido via plataforma</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{pendingAppts?.length || 0}</p>
              <p className="text-sm text-dark-400">Pagamentos pendentes</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pagamentos pendentes */}
      {pendingAppts && pendingAppts.length > 0 && (
        <div className="card mb-6">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-yellow-400" />
            Aguardando pagamento
          </h2>
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>Código</th><th>Cliente</th><th>Serviço</th><th>Data</th><th>Valor</th><th>Status</th></tr></thead>
              <tbody>
                {pendingAppts.map(a => (
                  <tr key={a.id}>
                    <td><span className="font-mono text-xs text-brand-400">{a.code}</span></td>
                    <td className="text-white">{a.client_name}</td>
                    <td className="text-dark-300">{a.service_name}</td>
                    <td className="text-dark-300">{formatDate(a.date)} {a.time.slice(0,5)}</td>
                    <td className="text-white font-medium">{formatCurrency(a.service_price)}</td>
                    <td><span className="badge bg-yellow-500/20 text-yellow-400">Pendente</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transações */}
      <div className="card overflow-hidden p-0">
        <div className="p-4 border-b border-dark-800">
          <h2 className="font-semibold text-white">Histórico de transações</h2>
        </div>
        <table className="table-base">
          <thead><tr><th>Data</th><th>Método</th><th>Valor</th><th>Status</th><th>ID pagamento</th></tr></thead>
          <tbody>
            {(transactions || []).map(t => (
              <tr key={t.id}>
                <td className="text-dark-300 text-sm">{formatDate(t.created_at)}</td>
                <td>
                  <span className="badge bg-dark-700 text-dark-300 capitalize">
                    {t.method === 'pix' ? '💠 PIX' : '💳 Cartão'}
                  </span>
                </td>
                <td className="font-medium text-white">{formatCurrency(t.amount)}</td>
                <td>
                  <span className={`badge ${
                    t.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                    t.status === 'pending'  ? 'bg-yellow-500/20 text-yellow-400' :
                    t.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                    'bg-dark-700 text-dark-400'
                  }`}>{PAYMENT_STATUS_LABELS[t.status] || t.status}</span>
                </td>
                <td className="font-mono text-xs text-dark-500">{t.provider_payment_id || '—'}</td>
              </tr>
            ))}
            {(!transactions || transactions.length === 0) && (
              <tr><td colSpan={5} className="text-center py-10 text-dark-500">Nenhuma transação registrada</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
