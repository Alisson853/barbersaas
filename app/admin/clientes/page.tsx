import { requireAdmin, getAuthTenant } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import ClientesClient from './ClientesClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Clientes' }

export default async function ClientesPage() {
  await requireAdmin()
  const tenant = await getAuthTenant()
  if (!tenant) return null

  const supabase = createClient()
  const { data: customers } = await supabase
    .from('customers')
    .select('*')
    .eq('tenant_id', tenant.id)
    .order('name')

  // Total de agendamentos por cliente
  const { data: apptCounts } = await supabase
    .from('appointments')
    .select('client_phone')
    .eq('tenant_id', tenant.id)
    .neq('status', 'cancelled')

  const countMap: Record<string, number> = {}
  ;(apptCounts || []).forEach(a => {
    countMap[a.client_phone] = (countMap[a.client_phone] || 0) + 1
  })

  const customersWithCount = (customers || []).map(c => ({
    ...c, total_appts: countMap[c.phone] || 0
  }))

  return <ClientesClient customers={customersWithCount} tenantId={tenant.id} />
}
