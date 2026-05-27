import { requireSuperAdmin } from '@/lib/auth/utils'
import { createServiceClient } from '@/lib/supabase/server'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Building2, Users, TrendingUp, DollarSign, AlertTriangle, Calendar } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'SuperAdmin — Dashboard' }

export default async function SuperDashboardPage() {
  await requireSuperAdmin()
  const supabase = createServiceClient()

  const [
    { data: tenants },
    { data: allAppts },
    { data: transactions },
  ] = await Promise.all([
    supabase.from('tenants').select('id, name, slug, status, plan, created_at').neq('status', 'deleted').order('created_at', { ascending: false }),
    supabase.from('appointments').select('id', { count: 'exact', head: true }),
    supabase.from('transactions').select('amount, status'),
  ])

  const total      = tenants?.length || 0
  const active     = (tenants || []).filter(t => t.status === 'active').length
  const trial      = (tenants || []).filter(t => t.status === 'trial').length
  const suspended  = (tenants || []).filter(t => t.status === 'suspended').length
  const pro        = (tenants || []).filter(t => ['pro','enterprise'].includes(t.plan)).length
  const revenue    = (transactions || []).filter(t => t.status === 'approved').reduce((s, t) => s + (t.amount || 0), 0)

  const statsCards = [
    { label: 'Total de barbearias', value: total,     icon: Building2,  color: 'text-brand-400', bg: 'bg-brand-500/10' },
    { label: 'Ativas',              value: active,    icon: TrendingUp, color: 'text-green-400', bg: 'bg-green-500/10' },
    { label: 'Em trial',            value: trial,     icon: Calendar,   color: 'text-blue-400',  bg: 'bg-blue-500/10' },
    { label: 'Plano Pro+',          value: pro,       icon: Users,      color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { label: 'Suspensas',           value: suspended, icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { label: 'Receita plataforma',  value: formatCurrency(revenue), icon: DollarSign, color: 'text-green-400', bg: 'bg-green-500/10' },
  ]

  const recentTenants = (tenants || []).slice(0, 10)

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Dashboard da Plataforma</h1>
        <p className="text-dark-400 text-sm mt-1">Visão geral de todas as barbearias</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {statsCards.map(s => (
          <div key={s.label} className="card">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${s.bg}`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold text-white">{s.value}</p>
            <p className="text-sm text-dark-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabela de barbearias recentes */}
      <div className="card overflow-hidden p-0">
        <div className="p-4 border-b border-dark-800 flex items-center justify-between">
          <h2 className="font-semibold text-white">Últimas barbearias cadastradas</h2>
          <a href="/super/barbearias" className="text-sm text-brand-400 hover:text-brand-300">
            Ver todas →
          </a>
        </div>
        <table className="table-base">
          <thead><tr><th>Barbearia</th><th>Slug</th><th>Status</th><th>Plano</th><th>Cadastro</th></tr></thead>
          <tbody>
            {recentTenants.map(t => (
              <tr key={t.id}>
                <td className="font-medium text-white">{t.name}</td>
                <td><span className="font-mono text-xs text-dark-400">{t.slug}</span></td>
                <td>
                  <span className={`badge ${
                    t.status === 'active'    ? 'bg-green-500/20 text-green-400' :
                    t.status === 'trial'     ? 'bg-blue-500/20 text-blue-400' :
                    t.status === 'suspended' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-dark-700 text-dark-400'
                  }`}>{t.status}</span>
                </td>
                <td>
                  <span className={`badge capitalize ${
                    t.plan === 'pro' || t.plan === 'enterprise' ? 'bg-brand-500/20 text-brand-400' : 'bg-dark-700 text-dark-400'
                  }`}>{t.plan}</span>
                </td>
                <td className="text-dark-400 text-sm">{formatDate(t.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
