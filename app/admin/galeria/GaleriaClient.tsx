'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Plus, Trash2, Image as ImageIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { GalleryItem } from '@/types/database'

interface Props { gallery: GalleryItem[]; tenantId: string }

export default function GaleriaClient({ gallery: initial, tenantId }: Props) {
  const [gallery, setGallery] = useState(initial)
  const [adding, setAdding] = useState(false)
  const [newUrl, setNewUrl] = useState('')
  const [newCaption, setNewCaption] = useState('')
  const [saving, setSaving] = useState(false)

  async function addPhoto() {
    if (!newUrl.trim()) return
    setSaving(true)
    const supabase = createClient()
    const { data } = await supabase.from('gallery').insert({
      tenant_id: tenantId,
      url: newUrl.trim(),
      caption: newCaption.trim() || null,
      display_order: gallery.length,
      active: true,
    }).select().single()
    if (data) setGallery(prev => [...prev, data])
    setNewUrl('')
    setNewCaption('')
    setAdding(false)
    setSaving(false)
  }

  async function removePhoto(id: string) {
    const supabase = createClient()
    await supabase.from('gallery').update({ active: false }).eq('id', id).eq('tenant_id', tenantId)
    setGallery(prev => prev.filter(g => g.id !== id))
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Galeria</h1>
          <p className="text-dark-400 text-sm mt-1">{gallery.length} fotos</p>
        </div>
        <button onClick={() => setAdding(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Adicionar foto
        </button>
      </div>

      {adding && (
        <div className="card mb-6">
          <h3 className="font-semibold text-white mb-4">Nova foto</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-dark-300 mb-1.5">URL da imagem *</label>
              <input className="input-base" placeholder="https://images.unsplash.com/..."
                value={newUrl} onChange={e => setNewUrl(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm text-dark-300 mb-1.5">Legenda</label>
              <input className="input-base" placeholder="Corte degradê perfeito"
                value={newCaption} onChange={e => setNewCaption(e.target.value)} />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => setAdding(false)} className="btn-secondary">Cancelar</button>
            <button onClick={addPhoto} disabled={!newUrl || saving} className="btn-primary">
              {saving ? <span className="spinner" /> : 'Adicionar'}
            </button>
          </div>
        </div>
      )}

      {gallery.length === 0 ? (
        <div className="card text-center py-16 text-dark-500">
          <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>Nenhuma foto na galeria ainda.</p>
          <button onClick={() => setAdding(true)} className="btn-primary mt-4">
            <Plus className="w-4 h-4" /> Adicionar primeira foto
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {gallery.map(item => (
            <div key={item.id} className="group relative aspect-square rounded-xl overflow-hidden bg-dark-800">
              <Image src={item.url} alt={item.caption || ''} fill className="object-cover" />
              {item.caption && (
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                  <p className="text-xs text-white line-clamp-1">{item.caption}</p>
                </div>
              )}
              <button
                onClick={() => removePhoto(item.id)}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-red-600/80 flex items-center justify-center
                           opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
              >
                <Trash2 className="w-3.5 h-3.5 text-white" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
