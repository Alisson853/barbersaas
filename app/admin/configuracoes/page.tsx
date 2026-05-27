import { requireAdmin, getAuthTenant } from '@/lib/auth/utils'
import ConfiguracoesClient from './ConfiguracoesClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Configurações' }

export default async function ConfiguracoesPage() {
  await requireAdmin()
  const tenant = await getAuthTenant()
  if (!tenant) return null

  return <ConfiguracoesClient tenant={tenant} />
}
