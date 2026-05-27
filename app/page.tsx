import Link from 'next/link'
import { Check, Scissors, Calendar, Users, CreditCard, BarChart3, Shield, Zap, ArrowRight, Star } from 'lucide-react'
import { PLAN_PRICES } from '@/types'

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-dark-950">
      {/* ── Navbar ──────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 border-b border-dark-800 bg-dark-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Scissors className="w-6 h-6 text-brand-500" />
            <span className="text-lg font-bold text-white">BarberSaaS</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-dark-300 hover:text-white transition-colors">
              Entrar
            </Link>
            <Link href="/registrar" className="btn-primary text-sm">
              Começar grátis
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────── */}
      <section className="relative overflow-hidden py-24 px-4">
        <div className="absolute inset-0 bg-gradient-radial from-brand-500/10 via-transparent to-transparent" />
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-medium mb-6">
            <Zap className="w-3.5 h-3.5" />
            Plataforma multi-tenant para barbearias
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-white leading-tight mb-6">
            Gestão completa para<br />
            <span className="text-brand-500">barbearias modernas</span>
          </h1>
          <p className="text-xl text-dark-300 mb-10 max-w-2xl mx-auto">
            Agendamentos online, controle de clientes, pagamentos PIX e cartão,
            Google Calendar e muito mais. Tudo em uma única plataforma.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/registrar" className="btn-primary px-8 py-3 text-base">
              Criar minha barbearia <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/4zero" className="btn-secondary px-8 py-3 text-base">
              Ver demonstração
            </Link>
          </div>
          <p className="mt-4 text-sm text-dark-500">14 dias grátis • Sem cartão de crédito</p>
        </div>
      </section>

      {/* ── Features ────────────────────────────────────── */}
      <section className="py-20 px-4 border-t border-dark-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">Tudo que sua barbearia precisa</h2>
            <p className="text-dark-300 max-w-2xl mx-auto">
              Uma plataforma completa com todas as ferramentas para gerenciar e crescer seu negócio.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="card hover:border-dark-700 transition-colors">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${f.iconBg}`}>
                  <f.icon className={`w-5 h-5 ${f.iconColor}`} />
                </div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-dark-400 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ─────────────────────────────────────── */}
      <section className="py-20 px-4 border-t border-dark-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">Planos para todo tamanho de negócio</h2>
            <p className="text-dark-300">Comece gratuitamente. Faça upgrade quando precisar crescer.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PLANS.map((plan) => (
              <div key={plan.id} className={`card relative flex flex-col ${plan.highlighted ? 'border-brand-500 ring-1 ring-brand-500' : ''}`}>
                {plan.highlighted && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="bg-brand-500 text-dark-950 text-xs font-bold px-3 py-1 rounded-full">
                      MAIS POPULAR
                    </span>
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="font-bold text-white text-lg">{plan.name}</h3>
                  <div className="mt-2">
                    <span className="text-3xl font-extrabold text-white">
                      {plan.price === 0 ? 'Grátis' : `R$${plan.price}`}
                    </span>
                    {plan.price > 0 && <span className="text-dark-400 text-sm">/mês</span>}
                  </div>
                  <p className="text-dark-400 text-sm mt-2">{plan.description}</p>
                </div>
                <ul className="space-y-3 flex-1 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-dark-300">
                      <Check className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/registrar"
                  className={plan.highlighted ? 'btn-primary w-full justify-center' : 'btn-secondary w-full justify-center'}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────── */}
      <footer className="border-t border-dark-800 py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-dark-400">
            <Scissors className="w-5 h-5" />
            <span className="font-semibold text-white">BarberSaaS</span>
            <span className="text-sm">— Plataforma para barbearias</span>
          </div>
          <p className="text-dark-500 text-sm">© 2024 BarberSaaS. Todos os direitos reservados.</p>
        </div>
      </footer>
    </main>
  )
}

const FEATURES = [
  {
    icon: Calendar, title: 'Agendamentos Online',
    description: 'Seus clientes agendam 24h por dia, 7 dias por semana. Controle completo da agenda.',
    iconBg: 'bg-blue-500/10', iconColor: 'text-blue-400',
  },
  {
    icon: CreditCard, title: 'Pagamentos PIX e Cartão',
    description: 'Receba pagamentos online via PIX instantâneo ou cartão de crédito. Zero burocracia.',
    iconBg: 'bg-green-500/10', iconColor: 'text-green-400',
  },
  {
    icon: Users, title: 'CRM de Clientes',
    description: 'Histórico completo de cada cliente, preferências e frequência de visitas.',
    iconBg: 'bg-purple-500/10', iconColor: 'text-purple-400',
  },
  {
    icon: BarChart3, title: 'Dashboard e Relatórios',
    description: 'Métricas em tempo real: faturamento, agendamentos, barbeiros mais requisitados.',
    iconBg: 'bg-orange-500/10', iconColor: 'text-orange-400',
  },
  {
    icon: Shield, title: 'Google Calendar',
    description: 'Sincronize agendamentos automaticamente com o Google Calendar de cada barbeiro.',
    iconBg: 'bg-red-500/10', iconColor: 'text-red-400',
  },
  {
    icon: Zap, title: 'Multi-tenant Isolado',
    description: 'Cada barbearia é totalmente isolada. Seus dados são 100% privados e seguros.',
    iconBg: 'bg-brand-500/10', iconColor: 'text-brand-400',
  },
]

const PLANS = [
  {
    id: 'free', name: 'Gratuito', price: 0, highlighted: false,
    description: 'Para começar a experimentar',
    cta: 'Começar grátis',
    features: ['2 barbeiros', '50 agendamentos/mês', 'Site da barbearia', 'Agendamento online'],
  },
  {
    id: 'starter', name: 'Starter', price: 49, highlighted: false,
    description: 'Para barbearias em crescimento',
    cta: 'Começar trial',
    features: ['5 barbeiros', '300 agendamentos/mês', 'Tudo do Gratuito', 'CRM de clientes', 'Pagamentos PIX/Cartão'],
  },
  {
    id: 'pro', name: 'Pro', price: 99, highlighted: true,
    description: 'Para barbearias estabelecidas',
    cta: 'Começar trial',
    features: ['Barbeiros ilimitados', 'Agendamentos ilimitados', 'Tudo do Starter', 'Google Calendar', 'Galeria de fotos', 'Relatórios completos'],
  },
  {
    id: 'enterprise', name: 'Enterprise', price: 199, highlighted: false,
    description: 'Para redes de barbearias',
    cta: 'Falar com vendas',
    features: ['Tudo do Pro', 'Múltiplas unidades', 'Domínio próprio', 'Suporte prioritário', 'API personalizada'],
  },
]
