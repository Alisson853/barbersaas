import { requireSuperAdmin } from '@/lib/auth/utils'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'SuperAdmin — Configurações' }

export default async function SuperConfigPage() {
  await requireSuperAdmin()

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Configurações da Plataforma</h1>
        <p className="text-dark-400 text-sm mt-1">Variáveis globais e integrações</p>
      </div>

      <div className="space-y-6">
        <div className="card">
          <h2 className="font-semibold text-white mb-3">Instruções de configuração</h2>
          <div className="space-y-2 text-sm text-dark-300">
            <p>As configurações da plataforma são feitas via variáveis de ambiente no arquivo <code className="bg-dark-800 px-1.5 py-0.5 rounded text-brand-400">.env.local</code>.</p>
            <ul className="list-disc list-inside space-y-1 text-dark-400 mt-3">
              <li><code className="text-brand-400">NEXT_PUBLIC_SUPABASE_URL</code> — URL do projeto Supabase</li>
              <li><code className="text-brand-400">SUPABASE_SERVICE_ROLE_KEY</code> — Chave de acesso total (nunca expor ao browser)</li>
              <li><code className="text-brand-400">GOOGLE_CLIENT_ID/SECRET</code> — Credenciais OAuth globais (fallback)</li>
              <li><code className="text-brand-400">MP_ACCESS_TOKEN</code> — Token MP global da plataforma</li>
              <li><code className="text-brand-400">MP_WEBHOOK_SECRET</code> — Secret para validar webhooks MP</li>
            </ul>
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold text-white mb-3">Para criar um SuperAdmin</h2>
          <pre className="bg-dark-800 rounded-lg p-4 text-xs text-brand-400 overflow-x-auto">
{`-- Execute no Supabase SQL Editor:
UPDATE public.profiles
SET role = 'superadmin', tenant_id = NULL
WHERE id = (
  SELECT id FROM auth.users
  WHERE email = 'superadmin@barbersaas.com.br'
);`}
          </pre>
        </div>

        <div className="card">
          <h2 className="font-semibold text-white mb-3">Webhook MercadoPago</h2>
          <p className="text-sm text-dark-400 mb-2">Configure esta URL no painel MercadoPago Developers:</p>
          <div className="bg-dark-800 rounded-lg px-4 py-2.5 font-mono text-sm text-brand-400">
            {process.env.NEXT_PUBLIC_APP_URL || 'https://seu-dominio.com'}/api/webhooks/mercadopago
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold text-white mb-3">Google OAuth Redirect URI</h2>
          <p className="text-sm text-dark-400 mb-2">Registre esta URI no Google Cloud Console:</p>
          <div className="bg-dark-800 rounded-lg px-4 py-2.5 font-mono text-sm text-brand-400">
            {process.env.NEXT_PUBLIC_APP_URL || 'https://seu-dominio.com'}/api/calendar/callback
          </div>
        </div>
      </div>
    </div>
  )
}
