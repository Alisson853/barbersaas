import { requireSuperAdmin } from '@/lib/auth/utils'
import { createServiceClient } from '@/lib/supabase/server'
import BarbeariasClient from './BarbeariasClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'SuperAdmin — Barbearias' }

export default async function BarbeariasPage() {
  await requireSuperAdmin()
  const supabase = createServiceClient()

  const { data: tenants } = await supabase
    .from('tenants')
    .select(`
      id, name, slug, email, phone, status, plan,
      primary_color, custom_domain, created_at, suspended_at, notes_admin, trial_ends_at
    `)
    .neq('status', 'deleted')
    .order('created_at', { ascending: false })

  // Conta por tenant: barbeiros + agendamentos
  const { data: barberCounts } = await supabase
    .from('barbers')
    .select('tenant_id')
    .eq('active', true)

  const { data: apptCounts } = await supabase
    .from('appointments')
    .select('tenant_id')

  const barberMap: Record<string, number> = {}
  const apptMap: Record<string, number> = {}
  ;(barberCounts || []).forEach(b => { barberMap[b.tenant_id] = (barberMap[b.tenant_id] || 0) + 1 })
  ;(apptCounts   || []).forEach(a => { apptMap[a.tenant_id]   = (apptMap[a.tenant_id]   || 0) + 1 })

  const tenantsWithStats = (tenants || []).map(t => ({
    ...t,
    total_barbeiros: barberMap[t.id] || 0,
    total_agendamentos: apptMap[t.id] || 0,
  }))

  return <BarbeariasClient tenants={tenantsWithStats} />
}
