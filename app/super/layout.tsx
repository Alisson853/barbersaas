import { requireSuperAdmin } from '@/lib/auth/utils'
import SuperSidebar from '@/components/super/Sidebar'

export default async function SuperLayout({ children }: { children: React.ReactNode }) {
  await requireSuperAdmin()

  return (
    <div className="flex h-screen overflow-hidden bg-dark-950">
      <SuperSidebar />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
