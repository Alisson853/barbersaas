'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Plus, Pencil, Trash2, UserCheck, UserX } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Barber } from '@/types/database'

interface Props { barbers: Barber[]; tenantId: string }

const EMPTY: Partial<Barber> = { name: '', specialty: '', bio: '', photo: '', active: true }

export default function BarbeirosClient({ barbers: initial, tenantId }: Props) {
  const [barbers, setBarbers] = useState(initial)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Partial<Barber>>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function openNew()  { setEditing(EMPTY); setModal(true); setError('') }
  function openEdit(b: Barber) { setEditing(b); setModal(true); setError('') }

  async function save() {
    if (!editing.name?.trim()) { setError('Nome obrigatório'); return }
    setSaving(true)
    const supabase = createClient()

    if (editing.id) {
      const { error: e } = await supabase.from('barbers').update({
        name: editing.name, specialty: editing.specialty || null,
        bio: editing.bio || null, photo: editing.photo || null,
        active: editing.active ?? true,
      }).eq('id', editing.id).eq('tenant_id', tenantId)
      if (e) { setError(e.message); setSaving(false); return }
      setBarbers(prev => prev.map(b => b.id === editing.id ? { ...b, ...editing } as Barber : b))
    } else {
      const { data, error: e } = await supabase.from('barbers').insert({
        tenant_id: tenantId,
        name: editing.name, specialty: editing.specialty || null,
        bio: editing.bio || null, photo: editing.photo || null,
        active: true,
      }).select().single()
      if (e || !data) { setError(e?.message || 'Erro'); setSaving(false); return }
      setBarbers(prev => [...prev, data])
    }
    setSaving(false)
    setModal(false)
  }

  async function toggleActive(b: Barber) {
    const supabase = createClient()
    await supabase.from('barbers').update({ active: !b.active }).eq('id', b.id).eq('tenant_id', tenantId)
    setBarbers(prev => prev.map(x => x.id === b.id ? { ...x, active: !x.active } : x))
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Barbeiros</h1>
          <p className="text-dark-400 text-sm mt-1">{barbers.length} barbeiro(s) cadastrado(s)</p>
        </div>
        <button onClick={openNew} className="btn-primary">
          <Plus className="w-4 h-4" /> Novo barbeiro
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {barbers.map(b => (
          <div key={b.id} className={`card flex flex-col gap-3 ${!b.active ? 'opacity-60' : ''}`}>
            <div className="flex items-start gap-3">
              {b.photo ? (
                <Image src={b.photo} alt={b.name} width={56} height={56}
                  className="w-14 h-14 rounded-full object-cover shrink-0" />
              ) : (
                <div className="w-14 h-14 rounded-full bg-dark-700 flex items-center justify-center shrink-0">
                  <span className="text-xl font-bold text-dark-400">{b.name[0]}</span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white truncate">{b.name}</p>
                {b.specialty && <p className="text-xs text-brand-400 mt-0.5">{b.specialty}</p>}
                {b.bio && <p className="text-xs text-dark-400 mt-1 line-clamp-2">{b.bio}</p>}
              </div>
            </div>
            <div className="flex gap-2 mt-auto">
              <button onClick={() => openEdit(b)} className="btn-secondary flex-1 justify-center py-1.5 text-xs">
                <Pencil className="w-3.5 h-3.5" /> Editar
              </button>
              <button onClick={() => toggleActive(b)}
                className={`flex-1 justify-center py-1.5 text-xs inline-flex items-center gap-1.5 rounded-lg border font-medium transition-all ${
                  b.active
                    ? 'bg-dark-800 border-dark-700 text-yellow-400 hover:bg-yellow-500/10'
                    : 'bg-dark-800 border-dark-700 text-green-400 hover:bg-green-500/10'
                }`}>
                {b.active ? <><UserX className="w-3.5 h-3.5" /> Desativar</> : <><UserCheck className="w-3.5 h-3.5" /> Ativar</>}
              </button>
            </div>
          </div>
        ))}

        {barbers.length === 0 && (
          <div className="col-span-3 card text-center py-12 text-dark-500">
            <p className="text-sm">Nenhum barbeiro cadastrado ainda.</p>
            <button onClick={openNew} className="btn-primary mt-4">
              <Plus className="w-4 h-4" /> Adicionar primeiro barbeiro
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 w-full max-w-md">
            <h2 className="font-bold text-white text-lg mb-4">
              {editing.id ? 'Editar barbeiro' : 'Novo barbeiro'}
            </h2>
            {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Nome *</label>
                <input className="input-base" value={editing.name || ''}
                  onChange={e => setEditing(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Especialidade</label>
                <input className="input-base" placeholder="Ex: Degradê, Barba..." value={editing.specialty || ''}
                  onChange={e => setEditing(p => ({ ...p, specialty: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Bio</label>
                <textarea className="input-base resize-none" rows={2} value={editing.bio || ''}
                  onChange={e => setEditing(p => ({ ...p, bio: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">URL da foto</label>
                <input className="input-base" placeholder="https://..." value={editing.photo || ''}
                  onChange={e => setEditing(p => ({ ...p, photo: e.target.value }))} />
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
