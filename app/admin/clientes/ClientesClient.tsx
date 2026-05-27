'use client'

import { useState, useMemo } from 'react'
import { Search, Users, Phone, Mail, Calendar, Pencil, Plus } from 'lucide-react'
import { formatDate, formatPhone } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import type { Customer } from '@/types/database'

type CustomerWithCount = Customer & { total_appts: number }

interface Props { customers: CustomerWithCount[]; tenantId: string }
const EMPTY: Partial<CustomerWithCount> = { name: '', phone: '', email: '', notes: '', total_appts: 0 }

export default function ClientesClient({ customers: initial, tenantId }: Props) {
  const [customers, setCustomers] = useState(initial)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Partial<CustomerWithCount>>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const filtered = useMemo(() =>
    customers.filter(c =>
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.email?.toLowerCase().includes(search.toLowerCase())
    ), [customers, search])

  function openEdit(c: CustomerWithCount) { setEditing(c); setModal(true); setError('') }
  function openNew() { setEditing(EMPTY); setModal(true); setError('') }

  async function save() {
    if (!editing.name?.trim() || !editing.phone?.trim()) { setError('Nome e telefone obrigatórios'); return }
    setSaving(true)
    const supabase = createClient()
    if (editing.id) {
      await supabase.from('customers').update({
        name: editing.name, phone: editing.phone,
        email: editing.email || null, notes: editing.notes || null,
      }).eq('id', editing.id).eq('tenant_id', tenantId)
      setCustomers(prev => prev.map(c => c.id === editing.id ? { ...c, ...editing } as CustomerWithCount : c))
    } else {
      const { data } = await supabase.from('customers').insert({
        tenant_id: tenantId, name: editing.name, phone: editing.phone,
        email: editing.email || null, notes: editing.notes || null,
      }).select().single()
      if (data) setCustomers(prev => [...prev, { ...data, total_appts: 0 }])
    }
    setSaving(false)
    setModal(false)
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Clientes</h1>
          <p className="text-dark-400 text-sm mt-1">{customers.length} clientes cadastrados</p>
        </div>
        <button onClick={openNew} className="btn-primary"><Plus className="w-4 h-4" /> Novo cliente</button>
      </div>

      {/* Busca */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
        <input className="input-base pl-9" placeholder="Buscar por nome, telefone ou email..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card overflow-hidden p-0">
        <table className="table-base">
          <thead>
            <tr><th>Cliente</th><th>Telefone</th><th>Email</th><th>Agendamentos</th><th>Cadastrado em</th><th></th></tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id}>
                <td>
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-dark-700 flex items-center justify-center shrink-0">
                      <span className="text-sm font-bold text-dark-400">{c.name[0]}</span>
                    </div>
                    <div>
                      <p className="font-medium text-white">{c.name}</p>
                      {c.notes && <p className="text-xs text-dark-500 truncate max-w-[140px]">{c.notes}</p>}
                    </div>
                  </div>
                </td>
                <td>
                  <span className="flex items-center gap-1.5 text-dark-300 text-sm">
                    <Phone className="w-3.5 h-3.5" />{formatPhone(c.phone)}
                  </span>
                </td>
                <td>
                  {c.email && <span className="flex items-center gap-1.5 text-dark-300 text-sm">
                    <Mail className="w-3.5 h-3.5" />{c.email}
                  </span>}
                </td>
                <td>
                  <span className="flex items-center gap-1.5 text-sm">
                    <Calendar className="w-3.5 h-3.5 text-brand-400" />
                    <span className="font-medium text-white">{c.total_appts}</span>
                  </span>
                </td>
                <td className="text-dark-400 text-sm">{formatDate(c.created_at)}</td>
                <td>
                  <button onClick={() => openEdit(c)} className="p-1.5 rounded hover:bg-dark-700 text-dark-400 hover:text-white">
                    <Pencil className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="text-center py-12 text-dark-500">
                <Users className="w-10 h-10 mx-auto mb-2 opacity-20" />
                Nenhum cliente encontrado
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 w-full max-w-md">
            <h2 className="font-bold text-white text-lg mb-4">{editing.id ? 'Editar cliente' : 'Novo cliente'}</h2>
            {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
            <div className="space-y-4">
              <div><label className="block text-sm text-dark-300 mb-1.5">Nome *</label>
                <input className="input-base" value={editing.name || ''}
                  onChange={e => setEditing(p => ({ ...p, name: e.target.value }))} /></div>
              <div><label className="block text-sm text-dark-300 mb-1.5">Telefone *</label>
                <input className="input-base" type="tel" value={editing.phone || ''}
                  onChange={e => setEditing(p => ({ ...p, phone: e.target.value }))} /></div>
              <div><label className="block text-sm text-dark-300 mb-1.5">Email</label>
                <input className="input-base" type="email" value={editing.email || ''}
                  onChange={e => setEditing(p => ({ ...p, email: e.target.value }))} /></div>
              <div><label className="block text-sm text-dark-300 mb-1.5">Observações</label>
                <textarea className="input-base resize-none" rows={2} value={editing.notes || ''}
                  onChange={e => setEditing(p => ({ ...p, notes: e.target.value }))} /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancelar</button>
              <button onClick={save} disabled={saving} className="btn-primary flex-1 justify-center">
                {saving ? <span className="spinner" /> : 'Salvar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
