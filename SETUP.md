# BarberSaaS Next.js — Guia de Setup

## Stack Completa
- **Frontend/Backend**: Next.js 14 (App Router) + TypeScript
- **Banco de dados**: Supabase (PostgreSQL) + Row Level Security
- **Autenticação**: Supabase Auth
- **Pagamentos**: MercadoPago (PIX + Cartão)
- **Calendário**: Google Calendar OAuth2
- **Estilo**: Tailwind CSS

---

## 1. Criar projeto no Supabase

1. Acesse https://supabase.com e crie uma conta
2. Clique em **New Project**
3. Defina nome, senha do banco e região (selecione São Paulo se disponível)
4. Aguarde a criação (~2 min)

---

## 2. Executar as migrations

No Supabase Dashboard → **SQL Editor**:

Execute em ordem:
```
supabase/migrations/001_schema.sql
supabase/migrations/002_rls_policies.sql
supabase/migrations/003_functions_triggers.sql
supabase/seed.sql  (opcional — dados de demonstração)
```

---

## 3. Configurar variáveis de ambiente

Copie o arquivo de exemplo:
```
copy .env.example .env.local
```

Preencha com suas credenciais:

```env
# Supabase — Project Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...

# URL da aplicação
NEXT_PUBLIC_APP_URL=http://localhost:3000

# MercadoPago — https://www.mercadopago.com.br/developers
MP_ACCESS_TOKEN=TEST-xxxx (token global da plataforma)

# Google Calendar (opcional — cada barbearia pode ter o próprio)
GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxx
GOOGLE_REDIRECT_URI=http://localhost:3000/api/calendar/callback
```

---

## 4. Instalar dependências

```bash
npm install
```

---

## 5. Criar o SuperAdmin

1. No Supabase Dashboard → **Authentication → Users → Add User**
2. Crie o usuário com o email desejado (ex: `superadmin@barbersaas.com.br`)
3. No **SQL Editor**, execute:
```sql
UPDATE public.profiles
SET role = 'superadmin', tenant_id = NULL
WHERE id = (SELECT id FROM auth.users WHERE email = 'superadmin@barbersaas.com.br');
```

---

## 6. Iniciar o servidor

```bash
npm run dev
```

Acesse:
- **Plataforma (landing)**: http://localhost:3000
- **Login**: http://localhost:3000/login
- **Cadastro barbearia**: http://localhost:3000/registrar
- **Admin**: http://localhost:3000/admin/dashboard (após login)
- **SuperAdmin**: http://localhost:3000/super/dashboard (após login como superadmin)
- **Demo barbearia**: http://localhost:3000/4zero (após rodar o seed)

---

## 7. Configurar MercadoPago para webhooks

1. Acesse https://www.mercadopago.com.br/developers/panel
2. Vá em **Suas aplicações → Criar aplicação**
3. Em **Webhooks**, adicione: `https://SEU-DOMINIO.com/api/webhooks/mercadopago`
4. Selecione o evento: **Payments**

---

## 8. Configurar Google Calendar (por barbearia)

1. Acesse https://console.cloud.google.com
2. Crie um projeto e habilite a **Google Calendar API**
3. Em **Credenciais → Criar credenciais → ID do cliente OAuth 2.0**
4. Tipo: **Aplicativo Web**
5. URI de redirecionamento autorizado: `https://SEU-DOMINIO.com/api/calendar/callback`
6. No painel SuperAdmin, edite a barbearia e insira o Client ID e Client Secret
7. O admin da barbearia vai em Configurações → Google Calendar → Conectar

---

## Arquitetura Multi-tenant

Cada barbearia é isolada por `tenant_id` em todas as tabelas.
O Row Level Security do Supabase garante que um admin **nunca acesse dados de outra barbearia**.

### Fluxo de autenticação:
```
Login → Supabase Auth → Busca profiles.role → 
  admin → /admin/dashboard (vê apenas seus dados)
  superadmin → /super/dashboard (vê todos os dados)
```

### Resolução de tenant nas páginas públicas:
- URL: `barbersaas.com/[slug]` — slug na URL
- Domínio próprio: `minhabarbearia.com.br` → busca por `custom_domain`

---

## Planos

| Plano       | Barbeiros | Agendamentos | Recursos             | Preço    |
|-------------|-----------|--------------|----------------------|----------|
| free        | 2         | 50/mês       | Básico               | Grátis   |
| starter     | 5         | 300/mês      | + Clientes, Pagamentos | R$49/mês |
| pro         | Ilimitado | Ilimitado    | + GCal, Galeria, Financeiro | R$99/mês |
| enterprise  | Ilimitado | Ilimitado    | Tudo + API           | R$199/mês |

---

## Estrutura de Arquivos

```
barbersaas-next/
├── app/
│   ├── page.tsx              # Landing page
│   ├── login/page.tsx        # Login
│   ├── registrar/page.tsx    # Cadastro nova barbearia
│   ├── [slug]/               # Site público da barbearia
│   │   ├── page.tsx
│   │   └── agendar/          # Formulário de agendamento
│   ├── admin/                # Painel admin (role=admin)
│   │   ├── dashboard/
│   │   ├── agendamentos/
│   │   ├── barbeiros/
│   │   ├── servicos/
│   │   ├── clientes/
│   │   ├── galeria/
│   │   ├── financeiro/
│   │   └── configuracoes/
│   ├── super/                # Painel SuperAdmin (role=superadmin)
│   │   ├── dashboard/
│   │   └── barbearias/
│   └── api/
│       ├── auth/register/    # Cadastro via API
│       ├── appointments/     # Agendamentos (público)
│       ├── payments/         # Pagamentos
│       ├── calendar/         # Google Calendar OAuth
│       └── webhooks/         # MercadoPago webhook
├── lib/
│   ├── supabase/             # Clientes Supabase (browser/server/middleware)
│   ├── auth/utils.ts         # Guards e registro
│   ├── payments/mercadopago.ts
│   └── google/calendar.ts
├── supabase/migrations/      # SQL para rodar no Supabase
├── middleware.ts              # Proteção de rotas
└── types/                    # TypeScript types
```
