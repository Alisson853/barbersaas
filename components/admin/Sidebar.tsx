'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Scissors, LayoutDashboard, Calendar, Users, Scissors as Service, Image, CreditCard, Settings, LogOut, ChevronRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/admin/dashboard',     icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/agendamentos',  icon: Calendar,         label: 'Agendamentos' },
  { href: '/admin/barbeiros',     icon: Scissors,         label: 'Barbeiros' },
  { href: '/admin/servicos',      icon: Service,          label: 'Serviços' },
  { href: '/admin/clientes',      icon: Users,            label: 'Clientes' },
  { href: '/admin/galeria',       icon: Image,            label: 'Galeria' },
  { href: '/admin/financeiro',    icon: CreditCard,       label: 'Financeiro' },
  { href: '/admin/configuracoes', icon: Settings,         label: 'Configurações' },
]

interface Props {
  tenantName: string
  tenantSlug: string
}

export default function AdminSidebar({ tenantName, tenantSlug }: Props) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="w-64 shrink-0 h-screen sticky top-0 flex flex-col bg-dark-900 border-r border-dark-800">
      {/* Logo */}
      <div className="p-5 border-b border-dark-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
            <Scissors className="w-4 h-4 text-brand-500" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-white text-sm truncate">{tenantName}</p>
            <p className="text-xs text-dark-500">barbersaas.com/{tenantSlug}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 overflow-y-auto space-y-0.5">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = pathname.startsWith(href)
          return (
            <Link key={href} href={href}
              className={cn('sidebar-link', active && 'active')}>
              <Icon className="w-4 h-4 shrink-0" />
              {label}
              {active && <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-dark-800 space-y-1">
        <Link href={`/${tenantSlug}`} target="_blank"
          className="sidebar-link text-xs">
          🌐 Ver site da barbearia
        </Link>
        <button onClick={handleLogout}
          className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/5">
          <LogOut className="w-4 h-4 shrink-0" />
          Sair
        </button>
      </div>
    </aside>
  )
}
