import { requireAdmin, getAuthTenant } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import AgendamentosClient from './AgendamentosClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Agendamentos' }

export default async function AgendamentosPage() {
  await requireAdmin()
  const tenant = await getAuthTenant()
  if (!tenant) return null

  const supabase = createClient()

  const [{ data: appointments }, { data: barbers }] = await Promise.all([
    supabase.from('appointments')
      .select('*')
      .eq('tenant_id', tenant.id)
      .order('date', { ascending: false })
      .order('time', { ascending: true })
      .limit(200),
    supabase.from('barbers')
      .select('id, name')
      .eq('tenant_id', tenant.id)
      .eq('active', true)
      .order('name'),
  ])

  return (
    <AgendamentosClient
      appointments={appointments || []}
      barbers={barbers || []}
      tenantId={tenant.id}
    />
  )
}
