import { requireAdmin, getAuthTenant } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import GaleriaClient from './GaleriaClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Galeria' }

export default async function GaleriaPage() {
  await requireAdmin()
  const tenant = await getAuthTenant()
  if (!tenant) return null

  const supabase = createClient()
  const { data: gallery } = await supabase
    .from('gallery')
    .select('*')
    .eq('tenant_id', tenant.id)
    .eq('active', true)
    .order('display_order')

  return <GaleriaClient gallery={gallery || []} tenantId={tenant.id} />
}
