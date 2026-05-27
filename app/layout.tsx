import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'BarberSaaS — Gestão Completa para Barbearias',
    template: '%s | BarberSaaS',
  },
  description: 'Plataforma SaaS completa para gestão de barbearias. Agendamentos, clientes, pagamentos e muito mais.',
  keywords: ['barbearia', 'agendamento', 'gestão', 'saas', 'barbershop'],
  authors: [{ name: 'BarberSaaS' }],
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    title: 'BarberSaaS',
    description: 'Gestão completa para barbearias modernas.',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="bg-dark-950 text-white antialiased">
        {children}
      </body>
    </html>
  )
}
