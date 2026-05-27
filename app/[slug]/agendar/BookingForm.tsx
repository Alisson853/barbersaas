'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, Check, Calendar, Clock, User, Phone, Mail, Scissors, AlertCircle, Copy } from 'lucide-react'
import { TIME_SLOTS } from '@/types'
import { formatDate, formatCurrency, generateBookingCode } from '@/lib/utils'

interface TenantInfo {
  id: string
  name: string
  slug: string
  primaryColor: string
  paymentEnabled: boolean
}

interface ServiceOption { id: string; name: string; price: number; duration: number }
interface BarberOption  { id: string; name: string; specialty: string | null; photo: string | null }

interface Props {
  tenant: TenantInfo
  services: ServiceOption[]
  barbers: BarberOption[]
}

type Step = 'service' | 'barber' | 'datetime' | 'info' | 'confirm' | 'success'

export default function BookingForm({ tenant, services, barbers }: Props) {
  const [step, setStep] = useState<Step>('service')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [bookedCode, setBookedCode] = useState('')
  const [gcalLink, setGcalLink] = useState('')

  const [form, setForm] = useState({
    service: null as ServiceOption | null,
    barber:  null as BarberOption | null,
    date:    '',
    time:    '',
    name:    '',
    phone:   '',
    email:   '',
    notes:   '',
  })

  // Busca horários disponíveis
  useEffect(() => {
    if (step !== 'datetime' || !form.barber || !form.date) return
    setAvailableSlots([])
    fetch(`/api/appointments/available?tenant=${tenant.slug}&barber_id=${form.barber.id}&date=${form.date}`)
      .then(r => r.json())
      .then(d => setAvailableSlots(d.available || []))
  }, [step, form.barber, form.date, tenant.slug])

  // Data mínima: hoje
  const today = new Date().toISOString().split('T')[0]

  async function submitBooking() {
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`/api/appointments/create?tenant=${tenant.slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id:    form.service!.id,
          service_name:  form.service!.name,
          service_price: form.service!.price,
          barber_id:     form.barber!.id,
          barber_name:   form.barber!.name,
          date:          form.date,
          time:          form.time,
          client_name:   form.name,
          client_phone:  form.phone,
          client_email:  form.email,
          notes:         form.notes,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Erro ao criar agendamento'); setLoading(false); return }
      setBookedCode(data.code)
      setGcalLink(data.gcal_link || '')
      setStep('success')
    } catch {
      setError('Erro de conexão. Tente novamente.')
    }
    setLoading(false)
  }

  const primary = tenant.primaryColor

  const STEPS: Step[] = ['service', 'barber', 'datetime', 'info', 'confirm']
  const stepIdx = STEPS.indexOf(step)

  return (
    <div className="min-h-screen bg-dark-950">
      {/* Header */}
      <div className="border-b border-dark-800 bg-dark-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href={`/${tenant.slug}`} className="text-dark-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-bold text-white text-sm">{tenant.name}</h1>
            <p className="text-xs text-dark-400">Agendamento online</p>
          </div>
          {/* Progress */}
          {step !== 'success' && (
            <div className="ml-auto flex gap-1.5">
              {STEPS.map((s, i) => (
                <div key={s} className={`w-2 h-2 rounded-full transition-colors ${
                  i <= stepIdx ? '' : 'bg-dark-700'
                }`} style={{ backgroundColor: i <= stepIdx ? primary : undefined }} />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">

        {/* ── Serviço ─────────────────────────── */}
        {step === 'service' && (
          <div className="animate-fade-in">
            <h2 className="text-xl font-bold text-white mb-6">Qual serviço você deseja?</h2>
            <div className="space-y-3">
              {services.map(s => (
                <button key={s.id} onClick={() => { setForm(f => ({ ...f, service: s })); setStep('barber') }}
                  className="w-full card text-left hover:border-dark-600 transition-all flex items-center gap-4 group">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 group-hover:opacity-100"
                    style={{ backgroundColor: `${primary}20` }}>
                    <Scissors className="w-5 h-5" style={{ color: primary }} />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-white">{s.name}</p>
                    <p className="text-sm text-dark-400"><Clock className="w-3.5 h-3.5 inline mr-1" />{s.duration} min</p>
                  </div>
                  <span className="font-bold text-base" style={{ color: primary }}>{formatCurrency(s.price)}</span>
                  <ArrowRight className="w-4 h-4 text-dark-600 group-hover:text-white transition-colors" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Barbeiro ────────────────────────── */}
        {step === 'barber' && (
          <div className="animate-fade-in">
            <button onClick={() => setStep('service')} className="text-sm text-dark-400 hover:text-white mb-4 flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </button>
            <h2 className="text-xl font-bold text-white mb-6">Escolha seu barbeiro</h2>
            <div className="space-y-3">
              {barbers.map(b => (
                <button key={b.id} onClick={() => { setForm(f => ({ ...f, barber: b })); setStep('datetime') }}
                  className="w-full card text-left hover:border-dark-600 transition-all flex items-center gap-4 group">
                  {b.photo ? (
                    <Image src={b.photo} alt={b.name} width={48} height={48} className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-dark-700 flex items-center justify-center shrink-0">
                      <span className="text-lg font-bold text-dark-400">{b.name[0]}</span>
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="font-semibold text-white">{b.name}</p>
                    {b.specialty && <p className="text-sm" style={{ color: primary }}>{b.specialty}</p>}
                  </div>
                  <ArrowRight className="w-4 h-4 text-dark-600 group-hover:text-white transition-colors" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Data e Hora ──────────────────────── */}
        {step === 'datetime' && (
          <div className="animate-fade-in">
            <button onClick={() => setStep('barber')} className="text-sm text-dark-400 hover:text-white mb-4 flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </button>
            <h2 className="text-xl font-bold text-white mb-6">Escolha a data e horário</h2>

            <div className="card mb-4">
              <label className="block text-sm font-medium text-dark-300 mb-2">Data</label>
              <input type="date" className="input-base" min={today}
                value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value, time: '' }))} />
            </div>

            {form.date && (
              <div className="card">
                <label className="block text-sm font-medium text-dark-300 mb-3">Horários disponíveis</label>
                {availableSlots.length === 0 ? (
                  <div className="flex items-center gap-2 text-dark-400 text-sm py-4">
                    <Clock className="w-4 h-4" />
                    {form.date ? 'Carregando horários...' : 'Selecione uma data'}
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {availableSlots.map(slot => (
                      <button key={slot} onClick={() => setForm(f => ({ ...f, time: slot }))}
                        className={`py-2 rounded-lg text-sm font-medium transition-all ${
                          form.time === slot
                            ? 'text-dark-950 font-bold'
                            : 'bg-dark-800 text-dark-300 hover:bg-dark-700 hover:text-white'
                        }`}
                        style={form.time === slot ? { backgroundColor: primary } : undefined}>
                        {slot}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {form.time && (
              <button onClick={() => setStep('info')} className="btn-primary w-full justify-center mt-4 py-3">
                Continuar <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* ── Dados pessoais ───────────────────── */}
        {step === 'info' && (
          <div className="animate-fade-in">
            <button onClick={() => setStep('datetime')} className="text-sm text-dark-400 hover:text-white mb-4 flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </button>
            <h2 className="text-xl font-bold text-white mb-6">Seus dados de contato</h2>
            <div className="card space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1.5">Nome completo *</label>
                <input className="input-base" placeholder="Seu nome"
                  value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1.5">Telefone / WhatsApp *</label>
                <input className="input-base" placeholder="(51) 99999-9999" type="tel"
                  value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1.5">Email <span className="text-dark-500">(opcional, para confirmação)</span></label>
                <input className="input-base" placeholder="seu@email.com" type="email"
                  value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1.5">Observações</label>
                <textarea className="input-base resize-none" rows={2} placeholder="Alguma informação adicional?"
                  value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
            </div>
            <button
              disabled={!form.name || !form.phone}
              onClick={() => setStep('confirm')}
              className="btn-primary w-full justify-center mt-4 py-3 disabled:opacity-40"
            >
              Revisar agendamento <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── Confirmação ──────────────────────── */}
        {step === 'confirm' && (
          <div className="animate-fade-in">
            <button onClick={() => setStep('info')} className="text-sm text-dark-400 hover:text-white mb-4 flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </button>
            <h2 className="text-xl font-bold text-white mb-6">Confirmar agendamento</h2>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-4">
                <AlertCircle className="w-4 h-4" /> {error}
              </div>
            )}

            <div className="card space-y-4 mb-4">
              <Row icon={<Scissors />} label="Serviço" value={`${form.service!.name} — ${formatCurrency(form.service!.price)}`} primary={primary} />
              <Row icon={<User />} label="Barbeiro" value={form.barber!.name} primary={primary} />
              <Row icon={<Calendar />} label="Data" value={formatDate(form.date)} primary={primary} />
              <Row icon={<Clock />} label="Horário" value={form.time} primary={primary} />
              <Row icon={<User />} label="Cliente" value={form.name} primary={primary} />
              <Row icon={<Phone />} label="Telefone" value={form.phone} primary={primary} />
              {form.email && <Row icon={<Mail />} label="Email" value={form.email} primary={primary} />}
            </div>

            <button onClick={submitBooking} disabled={loading}
              className="btn-primary w-full justify-center py-3 text-base"
              style={{ backgroundColor: primary }}>
              {loading ? <span className="spinner" /> : <><Check className="w-5 h-5" /> Confirmar agendamento</>}
            </button>
          </div>
        )}

        {/* ── Sucesso ──────────────────────────── */}
        {step === 'success' && (
          <div className="animate-fade-in text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ backgroundColor: `${primary}20` }}>
              <Check className="w-10 h-10" style={{ color: primary }} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Agendamento confirmado!</h2>
            <p className="text-dark-400 mb-8">Seu horário foi reservado com sucesso.</p>

            <div className="card mb-6">
              <p className="text-sm text-dark-400 mb-2">Código do agendamento</p>
              <div className="flex items-center justify-center gap-3">
                <span className="text-3xl font-extrabold tracking-widest" style={{ color: primary }}>
                  {bookedCode}
                </span>
                <button onClick={() => navigator.clipboard.writeText(bookedCode)}
                  className="p-1.5 rounded-lg bg-dark-700 hover:bg-dark-600 transition-colors">
                  <Copy className="w-4 h-4 text-dark-400" />
                </button>
              </div>
              <p className="text-xs text-dark-500 mt-2">Guarde este código para cancelamentos ou remarcações</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {gcalLink && (
                <a href={gcalLink} target="_blank" rel="noopener"
                  className="btn-secondary flex-1 justify-center py-3">
                  📅 Adicionar ao calendário
                </a>
              )}
              <Link href={`/${tenant.slug}`} className="btn-primary flex-1 justify-center py-3"
                style={{ backgroundColor: primary }}>
                Voltar ao início
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

function Row({ icon, label, value, primary }: { icon: React.ReactNode; label: string; value: string; primary: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${primary}20` }}>
        <span className="w-4 h-4 [&>svg]:w-4 [&>svg]:h-4" style={{ color: primary }}>{icon}</span>
      </span>
      <div className="flex-1 flex items-center justify-between">
        <span className="text-sm text-dark-400">{label}</span>
        <span className="text-sm font-medium text-white">{value}</span>
      </div>
    </div>
  )
}
