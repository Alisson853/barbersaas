import { requireAdmin, getAuthTenant } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import BarbeirosClient from './BarbeirosClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Barbeiros' }

export default async function BarbeirosPage() {
  await requireAdmin()
  const tenant = await getAuthTenant()
  if (!tenant) return null

  const supabase = createClient()
  const { data: barbers } = await supabase
    .from('barbers')
    .select('*')
    .eq('tenant_id', tenant.id)
    .order('name')

  return <BarbeirosClient barbers={barbers || []} tenantId={tenant.id} />
}
