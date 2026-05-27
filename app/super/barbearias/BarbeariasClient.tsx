'use client'

import { useState, useMemo } from 'react'
import { Search, Pencil, Ban, CheckCircle, ExternalLink, Building2 } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import type { Tenant } from '@/types/database'

type TenantRow = Pick<Tenant,
  'id'|'name'|'slug'|'email'|'phone'|'status'|'plan'|
  'primary_color'|'custom_domain'|'created_at'|'suspended_at'|'notes_admin'|'trial_ends_at'
> & { total_barbeiros: number; total_agendamentos: number }

interface Props { tenants: TenantRow[] }

export default function BarbeariasClient({ tenants: initial }: Props) {
  const [tenants, setTenants] = useState(initial)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterPlan, setFilterPlan] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<TenantRow | null>(null)
  const [saving, setSaving] = useState(false)

  const filtered = useMemo(() => tenants.filter(t => {
    if (search && !t.name.toLowerCase().includes(search.toLowerCase()) &&
        !t.slug.includes(search) && !t.email.includes(search)) return false
    if (filterStatus && t.status !== filterStatus) return false
    if (filterPlan && t.plan !== filterPlan) return false
    return true
  }), [tenants, search, filterStatus, filterPlan])

  function openEdit(t: TenantRow) { setEditing({ ...t }); setModal(true) }

  async function saveEdit() {
    if (!editing) return
    setSaving(true)
    const supabase = createClient()
    await supabase.from('tenants').update({
      name: editing.name,
      plan: editing.plan,
      notes_admin: editing.notes_admin,
    }).eq('id', editing.id)
    setTenants(prev => prev.map(t => t.id === editing.id ? { ...t, ...editing } : t))
    setSaving(false)
    setModal(false)
  }

  async function toggleStatus(t: TenantRow) {
    const newStatus = t.status === 'active' || t.status === 'trial' ? 'suspended' : 'active'
    const supabase = createClient()
    await supabase.from('tenants').update({
      status: newStatus,
      suspended_at: newStatus === 'suspended' ? new Date().toISOString() : null,
    }).eq('id', t.id)
    setTenants(prev => prev.map(x => x.id === t.id ? { ...x, status: newStatus } : x))
  }

  async function impersonate(tenantId: string, tenantSlug: string) {
    const supabase = createClient()
    // Gera sessão temporária via API
    const res = await fetch('/api/super/impersonate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tenant_id: tenantId }),
    })
    if (res.ok) {
      window.open(`/admin/dashboard`, '_blank')
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Barbearias</h1>
        <p className="text-dark-400 text-sm mt-1">{filtered.length} de {tenants.length}</p>
      </div>

      {/* Filtros */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input className="input-base pl-9" placeholder="Buscar por nome, slug, email..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="input-base" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">Todos os status</option>
            <option value="active">Ativo</option>
            <option value="trial">Trial</option>
            <option value="suspended">Suspenso</option>
          </select>
          <select className="input-base" value={filterPlan} onChange={e => setFilterPlan(e.target.value)}>
            <option value="">Todos os planos</option>
            <option value="free">Free</option>
            <option value="starter">Starter</option>
            <option value="pro">Pro</option>
            <option value="enterprise">Enterprise</option>
          </select>
        </div>
      </div>

      {/* Tabela */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Barbearia</th>
                <th>Status</th>
                <th>Plano</th>
                <th>Barbeiros</th>
                <th>Agendamentos</th>
                <th>Cadastro</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id}>
                  <td>
                    <div>
                      <p className="font-medium text-white">{t.name}</p>
                      <p className="text-xs text-dark-400">/{t.slug} · {t.email}</p>
                    </div>
                  </td>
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
                  <td className="text-white font-medium">{t.total_barbeiros}</td>
                  <td className="text-white font-medium">{t.total_agendamentos}</td>
                  <td className="text-dark-400 text-sm">{formatDate(t.created_at)}</td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEdit(t)}
                        className="p-1.5 rounded hover:bg-dark-700 text-dark-400 hover:text-white" title="Editar">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <a href={`/${t.slug}`} target="_blank"
                        className="p-1.5 rounded hover:bg-dark-700 text-dark-400 hover:text-brand-400" title="Ver site">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <button onClick={() => toggleStatus(t)}
                        className={`p-1.5 rounded ${
                          t.status === 'suspended' ? 'hover:bg-green-500/10 text-green-400' : 'hover:bg-yellow-500/10 text-yellow-400'
                        }`} title={t.status === 'suspended' ? 'Ativar' : 'Suspender'}>
                        {t.status === 'suspended' ? <CheckCircle className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="text-center py-12 text-dark-500">
                  <Building2 className="w-10 h-10 mx-auto mb-2 opacity-20" />
                  Nenhuma barbearia encontrada
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de edição */}
      {modal && editing && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 w-full max-w-lg">
            <h2 className="font-bold text-white text-lg mb-4">Editar: {editing.name}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Nome</label>
                <input className="input-base" value={editing.name}
                  onChange={e => setEditing(p => p ? { ...p, name: e.target.value } : p)} />
              </div>
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Plano</label>
                <select className="input-base" value={editing.plan}
                  onChange={e => setEditing(p => p ? { ...p, plan: e.target.value as any } : p)}>
                  <option value="free">Free</option>
                  <option value="starter">Starter</option>
                  <option value="pro">Pro</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Notas internas (apenas superadmin)</label>
                <textarea className="input-base resize-none" rows={3}
                  value={editing.notes_admin || ''}
                  onChange={e => setEditing(p => p ? { ...p, notes_admin: e.target.value } : p)} />
              </div>
              {editing.trial_ends_at && (
                <p className="text-sm text-dark-400">Trial expira: {new Date(editing.trial_ends_at).toLocaleDateString('pt-BR')}</p>
              )}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancelar</button>
              <button onClick={saveEdit} disabled={saving} className="btn-primary flex-1 justify-center">
                {saving ? <span className="spinner" /> : 'Salvar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
