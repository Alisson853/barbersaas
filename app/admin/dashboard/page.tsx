import { requireAdmin, getAuthTenant } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import { formatCurrency, formatDate, todayBR } from '@/lib/utils'
import { APPOINTMENT_STATUS_COLORS, APPOINTMENT_STATUS_LABELS } from '@/types'
import { Calendar, Users, TrendingUp, DollarSign, Clock, AlertCircle } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  await requireAdmin()
  const tenant = await getAuthTenant()
  if (!tenant) return null

  const supabase = createClient()
  const today = todayBR()

  // Stats paralelas
  const [
    { data: todayAppts },
    { data: monthAppts },
    { data: totalCustomers },
    { data: pendingPayments },
  ] = await Promise.all([
    supabase.from('appointments').select('id, service_price, status')
      .eq('tenant_id', tenant.id).eq('date', today).neq('status', 'cancelled'),
    supabase.from('appointments').select('id, service_price, status, date')
      .eq('tenant_id', tenant.id)
      .gte('date', today.slice(0, 7) + '-01')
      .neq('status', 'cancelled'),
    supabase.from('customers').select('id', { count: 'exact', head: true })
      .eq('tenant_id', tenant.id),
    supabase.from('appointments').select('id', { count: 'exact', head: true })
      .eq('tenant_id', tenant.id).eq('payment_status', 'pending'),
  ])

  const revenueToday = (todayAppts || []).filter(a => a.status === 'completed').reduce((s, a) => s + (a.service_price || 0), 0)
  const revenueMonth = (monthAppts || []).filter(a => a.status === 'completed').reduce((s, a) => s + (a.service_price || 0), 0)

  // Agendamentos de hoje (detalhes)
  const { data: todayFull } = await supabase
    .from('appointments')
    .select('id, code, client_name, barber_name, service_name, service_price, time, status, payment_status')
    .eq('tenant_id', tenant.id)
    .eq('date', today)
    .neq('status', 'cancelled')
    .order('time')

  // Próximos 7 dias (para mini-calendário)
  const weekEnd = new Date()
  weekEnd.setDate(weekEnd.getDate() + 7)
  const { data: weekAppts } = await supabase
    .from('appointments')
    .select('date')
    .eq('tenant_id', tenant.id)
    .gte('date', today)
    .lte('date', weekEnd.toISOString().split('T')[0])
    .neq('status', 'cancelled')

  const statsCards = [
    {
      label: 'Agendamentos hoje',
      value: todayAppts?.length || 0,
      icon: Calendar,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
      change: null,
    },
    {
      label: 'Receita hoje',
      value: formatCurrency(revenueToday),
      icon: DollarSign,
      color: 'text-green-400',
      bg: 'bg-green-500/10',
      change: null,
    },
    {
      label: 'Agendamentos no mês',
      value: monthAppts?.length || 0,
      icon: TrendingUp,
      color: 'text-brand-400',
      bg: 'bg-brand-500/10',
      change: null,
    },
    {
      label: 'Total de clientes',
      value: (totalCustomers as any)?.count || 0,
      icon: Users,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10',
      change: null,
    },
  ]

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-dark-400 text-sm mt-1">Bem-vindo de volta, {tenant.name}</p>
      </div>

      {/* Aviso pagamentos pendentes */}
      {((pendingPayments as any)?.count || 0) > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 mb-6">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span className="text-sm">
            {(pendingPayments as any).count} agendamento(s) com pagamento pendente
          </span>
          <a href="/admin/financeiro" className="ml-auto text-xs underline hover:no-underline">
            Ver agora
          </a>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statsCards.map((stat) => (
          <div key={stat.label} className="card">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.bg}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-dark-400 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Agenda de hoje */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-white">Agenda de hoje</h2>
              <span className="text-xs text-dark-500">{formatDate(today)}</span>
            </div>
            {!todayFull || todayFull.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-dark-500">
                <Calendar className="w-10 h-10 mb-3 opacity-30" />
                <p className="text-sm">Nenhum agendamento para hoje</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table-base">
                  <thead>
                    <tr>
                      <th>Horário</th>
                      <th>Cliente</th>
                      <th>Serviço</th>
                      <th>Barbeiro</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {todayFull.map(appt => (
                      <tr key={appt.id}>
                        <td>
                          <span className="flex items-center gap-1.5 text-white font-medium">
                            <Clock className="w-3.5 h-3.5 text-dark-400" />
                            {appt.time.slice(0, 5)}
                          </span>
                        </td>
                        <td className="text-white">{appt.client_name}</td>
                        <td className="text-dark-300">{appt.service_name}</td>
                        <td className="text-dark-300">{appt.barber_name}</td>
                        <td>
                          <span className={`badge ${APPOINTMENT_STATUS_COLORS[appt.status] || ''}`}>
                            {APPOINTMENT_STATUS_LABELS[appt.status] || appt.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Resumo do mês */}
        <div>
          <div className="card h-fit">
            <h2 className="font-semibold text-white mb-4">Resumo do mês</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-dark-400">Total agendamentos</span>
                <span className="font-semibold text-white">{monthAppts?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-dark-400">Concluídos</span>
                <span className="font-semibold text-green-400">
                  {(monthAppts || []).filter(a => a.status === 'completed').length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-dark-400">Cancelados</span>
                <span className="font-semibold text-red-400">
                  {(monthAppts || []).filter(a => a.status === 'cancelled').length}
                </span>
              </div>
              <div className="border-t border-dark-800 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-dark-400">Receita do mês</span>
                  <span className="font-bold text-brand-400">{formatCurrency(revenueMonth)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
