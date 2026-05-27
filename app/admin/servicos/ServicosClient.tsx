'use client'

import { useState } from 'react'
import { Plus, Pencil, Clock, DollarSign, ToggleLeft, ToggleRight } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import type { Service } from '@/types/database'

interface Props { services: Service[]; tenantId: string }
const EMPTY: Partial<Service> = { name: '', description: '', price: 0, duration: 30, active: true }

export default function ServicosClient({ services: initial, tenantId }: Props) {
  const [services, setServices] = useState(initial)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Partial<Service>>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function openNew()  { setEditing(EMPTY); setModal(true); setError('') }
  function openEdit(s: Service) { setEditing(s); setModal(true); setError('') }

  async function save() {
    if (!editing.name?.trim()) { setError('Nome obrigatório'); return }
    if (editing.price == null || editing.price < 0) { setError('Preço inválido'); return }
    setSaving(true)
    const supabase = createClient()

    if (editing.id) {
      await supabase.from('services').update({
        name: editing.name, description: editing.description || null,
        price: editing.price, duration: editing.duration || 30,
        active: editing.active ?? true,
      }).eq('id', editing.id).eq('tenant_id', tenantId)
      setServices(prev => prev.map(s => s.id === editing.id ? { ...s, ...editing } as Service : s))
    } else {
      const { data } = await supabase.from('services').insert({
        tenant_id: tenantId, name: editing.name,
        description: editing.description || null,
        price: editing.price || 0, duration: editing.duration || 30, active: true,
      }).select().single()
      if (data) setServices(prev => [...prev, data])
    }
    setSaving(false)
    setModal(false)
  }

  async function toggleActive(s: Service) {
    const supabase = createClient()
    await supabase.from('services').update({ active: !s.active }).eq('id', s.id)
    setServices(prev => prev.map(x => x.id === s.id ? { ...x, active: !x.active } : x))
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Serviços</h1>
          <p className="text-dark-400 text-sm mt-1">{services.filter(s => s.active).length} ativos</p>
        </div>
        <button onClick={openNew} className="btn-primary"><Plus className="w-4 h-4" /> Novo serviço</button>
      </div>

      <div className="card overflow-hidden p-0">
        <table className="table-base">
          <thead>
            <tr><th>Nome</th><th>Duração</th><th>Preço</th><th>Status</th><th>Ações</th></tr>
          </thead>
          <tbody>
            {services.map(s => (
              <tr key={s.id} className={!s.active ? 'opacity-50' : ''}>
                <td>
                  <p className="font-medium text-white">{s.name}</p>
                  {s.description && <p className="text-xs text-dark-400 mt-0.5">{s.description}</p>}
                </td>
                <td>
                  <span className="flex items-center gap-1.5 text-dark-300 text-sm">
                    <Clock className="w-3.5 h-3.5" />{s.duration} min
                  </span>
                </td>
                <td>
                  <span className="flex items-center gap-1.5 text-brand-400 font-semibold text-sm">
                    <DollarSign className="w-3.5 h-3.5" />{formatCurrency(s.price)}
                  </span>
                </td>
                <td>
                  <span className={`badge ${s.active ? 'bg-green-500/20 text-green-400' : 'bg-dark-700 text-dark-500'}`}>
                    {s.active ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(s)} className="p-1.5 rounded hover:bg-dark-700 text-dark-400 hover:text-white">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => toggleActive(s)} className="p-1.5 rounded hover:bg-dark-700 text-dark-400 hover:text-white">
                      {s.active ? <ToggleRight className="w-4 h-4 text-green-400" /> : <ToggleLeft className="w-4 h-4" />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {services.length === 0 && (
              <tr><td colSpan={5} className="text-center py-10 text-dark-500">Nenhum serviço cadastrado</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 w-full max-w-md">
            <h2 className="font-bold text-white text-lg mb-4">{editing.id ? 'Editar serviço' : 'Novo serviço'}</h2>
            {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Nome *</label>
                <input className="input-base" value={editing.name || ''}
                  onChange={e => setEditing(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Descrição</label>
                <input className="input-base" value={editing.description || ''}
                  onChange={e => setEditing(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1.5">Preço (R$) *</label>
                  <input type="number" min="0" step="0.01" className="input-base"
                    value={editing.price ?? ''} onChange={e => setEditing(p => ({ ...p, price: Number(e.target.value) }))} />
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1.5">Duração (min)</label>
                  <input type="number" min="10" step="5" className="input-base"
                    value={editing.duration ?? 30} onChange={e => setEditing(p => ({ ...p, duration: Number(e.target.value) }))} />
                </div>
              </div>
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
