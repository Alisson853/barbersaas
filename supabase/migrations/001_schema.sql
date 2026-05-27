-- BarberSaaS — Schema inicial
-- Executar no Supabase SQL Editor ou via CLI: supabase db push

-- Extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─────────────────────────────────────────────────────────────
-- TENANTS (Barbearias)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.tenants (
  id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name                 TEXT        NOT NULL,
  slug                 TEXT        UNIQUE NOT NULL,
  email                TEXT        UNIQUE NOT NULL,
  phone                TEXT,
  whatsapp             TEXT,
  address              TEXT,
  city                 TEXT,
  -- Visual
  logo_url             TEXT,
  hero_image           TEXT,
  primary_color        TEXT        DEFAULT '#00D4FF',
  tagline              TEXT,
  description          TEXT,
  -- Contato público
  instagram            TEXT,
  email_contact        TEXT,
  custom_domain        TEXT        UNIQUE,
  -- Seção Sobre
  about_title          TEXT,
  about_text           TEXT,
  about_image          TEXT,
  about_accent_image   TEXT,
  about_years          TEXT,
  -- Google Calendar OAuth por barbearia
  google_client_id     TEXT,
  google_client_secret TEXT,
  google_refresh_token TEXT,
  google_calendar_id   TEXT        DEFAULT 'primary',
  -- Pagamentos
  mp_access_token      TEXT,
  -- Status e plano
  status               TEXT        DEFAULT 'trial'
                         CHECK (status IN ('trial','active','suspended','deleted')),
  plan                 TEXT        DEFAULT 'free'
                         CHECK (plan IN ('free','starter','pro','enterprise')),
  notes_admin          TEXT,
  suspended_at         TIMESTAMPTZ,
  trial_ends_at        TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '14 days'),
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  updated_at           TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- PROFILES (ligados ao Supabase Auth)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id   UUID        REFERENCES public.tenants(id) ON DELETE SET NULL,
  role        TEXT        DEFAULT 'customer'
                CHECK (role IN ('superadmin','admin','customer')),
  name        TEXT,
  phone       TEXT,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- BARBERS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.barbers (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID        NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name        TEXT        NOT NULL,
  specialty   TEXT,
  bio         TEXT,
  photo       TEXT,
  active      BOOLEAN     DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- SERVICES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.services (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID        NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name        TEXT        NOT NULL,
  description TEXT,
  price       NUMERIC(10,2) NOT NULL DEFAULT 0,
  duration    INTEGER     DEFAULT 30,
  active      BOOLEAN     DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- CUSTOMERS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.customers (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID        NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name        TEXT        NOT NULL,
  phone       TEXT        NOT NULL,
  email       TEXT,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, phone)
);

-- ─────────────────────────────────────────────────────────────
-- APPOINTMENTS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.appointments (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID        NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  code            TEXT        UNIQUE NOT NULL,
  customer_id     UUID        REFERENCES public.customers(id) ON DELETE SET NULL,
  client_name     TEXT        NOT NULL,
  client_phone    TEXT        NOT NULL,
  client_email    TEXT,
  service_id      UUID        REFERENCES public.services(id) ON DELETE SET NULL,
  service_name    TEXT        NOT NULL,
  service_price   NUMERIC(10,2) NOT NULL DEFAULT 0,
  barber_id       UUID        REFERENCES public.barbers(id) ON DELETE SET NULL,
  barber_name     TEXT        NOT NULL,
  date            DATE        NOT NULL,
  time            TIME        NOT NULL,
  notes           TEXT,
  status          TEXT        DEFAULT 'confirmed'
                    CHECK (status IN ('confirmed','completed','cancelled','no_show')),
  google_event_id TEXT,
  payment_id      TEXT,
  payment_status  TEXT        DEFAULT 'not_required'
                    CHECK (payment_status IN ('not_required','pending','approved','rejected','cancelled')),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- GALLERY
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.gallery (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID        NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  url           TEXT        NOT NULL,
  caption       TEXT,
  display_order INTEGER     DEFAULT 0,
  active        BOOLEAN     DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- SUBSCRIPTIONS (Planos das barbearias)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id            UUID        NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  plan                 TEXT        NOT NULL
                         CHECK (plan IN ('free','starter','pro','enterprise')),
  status               TEXT        DEFAULT 'active'
                         CHECK (status IN ('active','cancelled','past_due','trialing')),
  payment_provider     TEXT,
  external_id          TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end   TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN     DEFAULT FALSE,
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  updated_at           TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- TRANSACTIONS (Pagamentos por agendamento + assinaturas)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.transactions (
  id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           UUID        NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  appointment_id      UUID        REFERENCES public.appointments(id) ON DELETE SET NULL,
  subscription_id     UUID        REFERENCES public.subscriptions(id) ON DELETE SET NULL,
  amount              NUMERIC(10,2) NOT NULL,
  currency            TEXT        DEFAULT 'BRL',
  method              TEXT        NOT NULL,
  provider            TEXT        DEFAULT 'mercadopago',
  provider_payment_id TEXT,
  status              TEXT        DEFAULT 'pending'
                        CHECK (status IN ('pending','approved','rejected','cancelled','refunded')),
  metadata            JSONB,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- WEBHOOK LOGS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.webhook_logs (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  provider    TEXT        NOT NULL,
  event_type  TEXT,
  payload     JSONB,
  processed   BOOLEAN     DEFAULT FALSE,
  error       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_tenants_slug        ON public.tenants(slug);
CREATE INDEX IF NOT EXISTS idx_tenants_domain      ON public.tenants(custom_domain) WHERE custom_domain IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_profiles_tenant     ON public.profiles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_barbers_tenant      ON public.barbers(tenant_id) WHERE active = TRUE;
CREATE INDEX IF NOT EXISTS idx_services_tenant     ON public.services(tenant_id) WHERE active = TRUE;
CREATE INDEX IF NOT EXISTS idx_appts_tenant        ON public.appointments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_appts_tenant_date   ON public.appointments(tenant_id, date);
CREATE INDEX IF NOT EXISTS idx_appts_date          ON public.appointments(date);
CREATE INDEX IF NOT EXISTS idx_customers_tenant    ON public.customers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_gallery_tenant      ON public.gallery(tenant_id) WHERE active = TRUE;
CREATE INDEX IF NOT EXISTS idx_transactions_tenant ON public.transactions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_tenant ON public.subscriptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_date   ON public.webhook_logs(created_at);
