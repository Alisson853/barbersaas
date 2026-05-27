import { requireAdmin, getAuthTenant } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import ServicosClient from './ServicosClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Serviços' }

export default async function ServicosPage() {
  await requireAdmin()
  const tenant = await getAuthTenant()
  if (!tenant) return null

  const supabase = createClient()
  const { data: services } = await supabase
    .from('services')
    .select('*')
    .eq('tenant_id', tenant.id)
    .order('price')

  return <ServicosClient services={services || []} tenantId={tenant.id} />
}
