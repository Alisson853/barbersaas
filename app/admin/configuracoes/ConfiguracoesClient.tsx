'use client'

import { useState } from 'react'
import { Save, ExternalLink, AlertCircle, Check, RefreshCw, Unlink } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Tenant } from '@/types/database'
import { PLAN_PRICES } from '@/types'

interface Props { tenant: Tenant }

type Tab = 'geral' | 'contato' | 'calendar' | 'pagamentos' | 'plano'

export default function ConfiguracoesClient({ tenant: initial }: Props) {
  const [tenant, setTenant] = useState(initial)
  const [tab, setTab] = useState<Tab>('geral')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  async function save(updates: Partial<Tenant>) {
    setSaving(true)
    setError('')
    const supabase = createClient()
    const { error: e } = await supabase
      .from('tenants')
      .update(updates)
      .eq('id', tenant.id)
    if (e) { setError(e.message); setSaving(false); return }
    setTenant(prev => ({ ...prev, ...updates }))
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
    setSaving(false)
  }

  async function disconnectGCal() {
    await save({ google_refresh_token: null })
  }

  async function saveMpToken(token: string) {
    await save({ mp_access_token: token || null })
  }

  const gcalConnected = !!tenant.google_refresh_token

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Configurações</h1>
        <p className="text-dark-400 text-sm mt-1">{tenant.name}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-dark-900 p-1 rounded-xl border border-dark-800 overflow-x-auto">
        {([
          ['geral', 'Geral'],
          ['contato', 'Contato'],
          ['calendar', 'Google Calendar'],
          ['pagamentos', 'Pagamentos'],
          ['plano', 'Plano'],
        ] as [Tab, string][]).map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              tab === id ? 'bg-dark-700 text-white' : 'text-dark-400 hover:text-white'
            }`}>{label}</button>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-4">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}
      {saved && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-sm mb-4">
          <Check className="w-4 h-4" /> Salvo com sucesso!
        </div>
      )}

      {/* ── Geral ─────────────────────── */}
      {tab === 'geral' && (
        <SettingsSection onSave={save} saving={saving} fields={[
          { key: 'name', label: 'Nome da barbearia', value: tenant.name || '', required: true },
          { key: 'tagline', label: 'Tagline / Slogan', value: tenant.tagline || '' },
          { key: 'description', label: 'Descrição', value: tenant.description || '', multiline: true },
          { key: 'city', label: 'Cidade', value: tenant.city || '' },
          { key: 'primary_color', label: 'Cor principal', value: tenant.primary_color || '#00D4FF', type: 'color' },
          { key: 'logo_url', label: 'URL do logo', value: tenant.logo_url || '' },
          { key: 'hero_image', label: 'URL da imagem do hero', value: tenant.hero_image || '' },
        ]} />
      )}

      {/* ── Contato ───────────────────── */}
      {tab === 'contato' && (
        <SettingsSection onSave={save} saving={saving} fields={[
          { key: 'phone', label: 'Telefone', value: tenant.phone || '' },
          { key: 'whatsapp', label: 'WhatsApp (somente números)', value: tenant.whatsapp || '' },
          { key: 'address', label: 'Endereço', value: tenant.address || '' },
          { key: 'instagram', label: 'Instagram (sem @)', value: tenant.instagram || '' },
          { key: 'email_contact', label: 'Email de contato público', value: tenant.email_contact || '', type: 'email' },
        ]} />
      )}

      {/* ── Google Calendar ───────────── */}
      {tab === 'calendar' && (
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-3 h-3 rounded-full ${gcalConnected ? 'bg-green-400' : 'bg-dark-600'}`} />
              <span className="text-sm font-medium text-white">
                {gcalConnected ? 'Google Calendar conectado' : 'Google Calendar não conectado'}
              </span>
            </div>

            {!gcalConnected ? (
              <div className="space-y-3">
                <p className="text-sm text-dark-400">
                  Conecte sua conta Google para sincronizar agendamentos automaticamente.
                  Você precisa configurar as credenciais OAuth no Google Console e pedir ao
                  administrador da plataforma para inserir o Client ID e Secret.
                </p>
                <a
                  href="/api/calendar/auth"
                  className="btn-primary inline-flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" /> Conectar Google Calendar
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-green-400">✓ Agendamentos serão sincronizados automaticamente</p>
                <button onClick={disconnectGCal} className="btn-danger">
                  <Unlink className="w-4 h-4" /> Desconectar
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Pagamentos ────────────────── */}
      {tab === 'pagamentos' && (
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-semibold text-white mb-2">MercadoPago</h3>
            <p className="text-sm text-dark-400 mb-4">
              Cole seu Access Token do MercadoPago para aceitar pagamentos PIX e cartão.
              Acesse{' '}
              <a href="https://www.mercadopago.com.br/developers/panel/app" target="_blank" rel="noopener"
                className="text-brand-400 hover:underline">
                MercadoPago Developers
              </a>
            </p>
            <MpTokenForm
              currentToken={tenant.mp_access_token || ''}
              onSave={saveMpToken}
              saving={saving}
            />
          </div>
        </div>
      )}

      {/* ── Plano ─────────────────────── */}
      {tab === 'plano' && (
        <div className="card">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-semibold text-white capitalize">{tenant.plan} Plan</h3>
              <p className="text-sm text-dark-400 mt-0.5">Status: <span className="capitalize text-white">{tenant.status}</span></p>
              {tenant.trial_ends_at && tenant.status === 'trial' && (
                <p className="text-sm text-yellow-400 mt-1">
                  Trial expira em: {new Date(tenant.trial_ends_at).toLocaleDateString('pt-BR')}
                </p>
              )}
            </div>
            <span className={`badge ${
              tenant.plan === 'pro' || tenant.plan === 'enterprise' ? 'bg-brand-500/20 text-brand-400' : 'bg-dark-700 text-dark-400'
            } capitalize`}>{tenant.plan}</span>
          </div>
          <div className="space-y-2">
            {Object.entries(PLAN_PRICES).map(([id, { monthly, label }]) => (
              <div key={id} className={`flex items-center justify-between p-3 rounded-lg border ${
                tenant.plan === id ? 'border-brand-500 bg-brand-500/5' : 'border-dark-700 bg-dark-800'
              }`}>
                <span className="font-medium text-white capitalize">{label}</span>
                <span className="text-dark-300">{monthly === 0 ? 'Grátis' : `R$ ${monthly}/mês`}</span>
              </div>
            ))}
          </div>
          <p className="text-sm text-dark-500 mt-4">
            Para fazer upgrade, entre em contato com o suporte ou aguarde a integração de assinaturas.
          </p>
        </div>
      )}
    </div>
  )
}

// ── Componentes auxiliares ────────────────────────────────────

interface Field {
  key: string; label: string; value: string;
  required?: boolean; type?: string; multiline?: boolean
}

function SettingsSection({ fields, onSave, saving }: {
  fields: Field[]; onSave: (data: Record<string, string>) => void; saving: boolean
}) {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(fields.map(f => [f.key, f.value]))
  )

  return (
    <div className="card space-y-4">
      {fields.map(f => (
        <div key={f.key}>
          <label className="block text-sm text-dark-300 mb-1.5">
            {f.label}{f.required && <span className="text-red-400 ml-0.5">*</span>}
          </label>
          {f.multiline ? (
            <textarea className="input-base resize-none" rows={3}
              value={values[f.key]} onChange={e => setValues(p => ({ ...p, [f.key]: e.target.value }))} />
          ) : f.type === 'color' ? (
            <div className="flex items-center gap-3">
              <input type="color" className="w-12 h-9 rounded cursor-pointer bg-transparent border-0"
                value={values[f.key]} onChange={e => setValues(p => ({ ...p, [f.key]: e.target.value }))} />
              <input className="input-base flex-1" value={values[f.key]}
                onChange={e => setValues(p => ({ ...p, [f.key]: e.target.value }))} />
            </div>
          ) : (
            <input type={f.type || 'text'} className="input-base"
              value={values[f.key]} onChange={e => setValues(p => ({ ...p, [f.key]: e.target.value }))} />
          )}
        </div>
      ))}
      <button onClick={() => onSave(values)} disabled={saving} className="btn-primary">
        {saving ? <span className="spinner" /> : <><Save className="w-4 h-4" /> Salvar alterações</>}
      </button>
    </div>
  )
}

function MpTokenForm({ currentToken, onSave, saving }: {
  currentToken: string; onSave: (t: string) => void; saving: boolean
}) {
  const [token, setToken] = useState(currentToken)
  const masked = currentToken ? `${currentToken.slice(0, 12)}...${currentToken.slice(-4)}` : ''

  return (
    <div className="space-y-3">
      {currentToken && (
        <div className="flex items-center gap-2 text-sm text-green-400">
          <Check className="w-4 h-4" /> Token configurado: <span className="font-mono">{masked}</span>
        </div>
      )}
      <input type="password" className="input-base" placeholder="APP_USR-xxxx... ou TEST-xxxx..."
        value={token} onChange={e => setToken(e.target.value)} />
      <div className="flex gap-3">
        <button onClick={() => onSave(token)} disabled={saving || !token} className="btn-primary">
          {saving ? <span className="spinner" /> : <><Save className="w-4 h-4" /> Salvar token</>}
        </button>
        {currentToken && (
          <button onClick={() => { setToken(''); onSave('') }} disabled={saving} className="btn-danger">
            <Unlink className="w-4 h-4" /> Remover
          </button>
        )}
      </div>
    </div>
  )
}
