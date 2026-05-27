'use client'

import { useState, useMemo } from 'react'
import { Search, Calendar, Filter, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/utils'
import { APPOINTMENT_STATUS_COLORS, APPOINTMENT_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '@/types'
import type { Appointment, Barber } from '@/types/database'
import { createClient } from '@/lib/supabase/client'

interface Props {
  appointments: Appointment[]
  barbers: Pick<Barber, 'id' | 'name'>[]
  tenantId: string
}

export default function AgendamentosClient({ appointments: initial, barbers, tenantId }: Props) {
  const [appointments, setAppointments] = useState(initial)
  const [search, setSearch] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [filterBarber, setFilterBarber] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [loading, setLoading] = useState<string | null>(null)

  const filtered = useMemo(() => {
    return appointments.filter(a => {
      if (search && !a.client_name.toLowerCase().includes(search.toLowerCase()) &&
          !a.code.toLowerCase().includes(search.toLowerCase()) &&
          !a.client_phone.includes(search)) return false
      if (filterDate && a.date !== filterDate) return false
      if (filterBarber && a.barber_id !== filterBarber) return false
      if (filterStatus && a.status !== filterStatus) return false
      return true
    })
  }, [appointments, search, filterDate, filterBarber, filterStatus])

  async function updateStatus(id: string, status: Appointment['status']) {
    setLoading(id)
    const supabase = createClient()
    await supabase.from('appointments').update({ status }).eq('id', id).eq('tenant_id', tenantId)
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a))
    setLoading(null)
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Agendamentos</h1>
        <p className="text-dark-400 text-sm mt-1">{filtered.length} agendamentos</p>
      </div>

      {/* Filtros */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input className="input-base pl-9" placeholder="Buscar cliente, código..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <input type="date" className="input-base" value={filterDate}
            onChange={e => setFilterDate(e.target.value)} />
          <select className="input-base" value={filterBarber} onChange={e => setFilterBarber(e.target.value)}>
            <option value="">Todos os barbeiros</option>
            {barbers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select className="input-base" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">Todos os status</option>
            {Object.entries(APPOINTMENT_STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabela */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Código</th>
                <th>Data/Hora</th>
                <th>Cliente</th>
                <th>Serviço</th>
                <th>Barbeiro</th>
                <th>Valor</th>
                <th>Status</th>
                <th>Pagamento</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-dark-500">
                    <Calendar className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    Nenhum agendamento encontrado
                  </td>
                </tr>
              ) : filtered.map(appt => (
                <tr key={appt.id}>
                  <td>
                    <span className="font-mono text-xs text-brand-400">{appt.code}</span>
                  </td>
                  <td>
                    <div className="text-sm text-white">{formatDate(appt.date)}</div>
                    <div className="text-xs text-dark-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />{appt.time.slice(0, 5)}
                    </div>
                  </td>
                  <td>
                    <div className="text-sm text-white">{appt.client_name}</div>
                    <div className="text-xs text-dark-400">{appt.client_phone}</div>
                  </td>
                  <td className="text-sm text-dark-300">{appt.service_name}</td>
                  <td className="text-sm text-dark-300">{appt.barber_name}</td>
                  <td className="text-sm font-medium text-white">{formatCurrency(appt.service_price)}</td>
                  <td>
                    <span className={`badge ${APPOINTMENT_STATUS_COLORS[appt.status] || ''}`}>
                      {APPOINTMENT_STATUS_LABELS[appt.status] || appt.status}
                    </span>
                  </td>
                  <td>
                    <span className={`badge text-xs ${
                      appt.payment_status === 'approved' ? 'bg-green-500/20 text-green-400' :
                      appt.payment_status === 'pending'  ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-dark-700 text-dark-400'
                    }`}>
                      {PAYMENT_STATUS_LABELS[appt.payment_status] || appt.payment_status}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      {appt.status === 'confirmed' && (
                        <>
                          <button
                            onClick={() => updateStatus(appt.id, 'completed')}
                            disabled={loading === appt.id}
                            className="p-1.5 rounded hover:bg-green-500/10 text-green-400 transition-colors"
                            title="Marcar como concluído"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => updateStatus(appt.id, 'cancelled')}
                            disabled={loading === appt.id}
                            className="p-1.5 rounded hover:bg-red-500/10 text-red-400 transition-colors"
                            title="Cancelar"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      {appt.status === 'cancelled' && (
                        <button
                          onClick={() => updateStatus(appt.id, 'confirmed')}
                          disabled={loading === appt.id}
                          className="p-1.5 rounded hover:bg-blue-500/10 text-blue-400 transition-colors"
                          title="Reativar"
                        >
                          <AlertCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
