import { requireAdmin, getAuthTenant } from '@/lib/auth/utils'
import AdminSidebar from '@/components/admin/Sidebar'
import { redirect } from 'next/navigation'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin()
  const tenant = await getAuthTenant()

  if (!tenant) redirect('/login?error=no_tenant')

  return (
    <div className="flex h-screen overflow-hidden bg-dark-950">
      <AdminSidebar tenantName={tenant.name} tenantSlug={tenant.slug} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
