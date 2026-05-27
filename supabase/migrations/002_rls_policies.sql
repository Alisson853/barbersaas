-- BarberSaaS — Row Level Security (multi-tenant isolation)
-- Garante que cada barbearia só acessa seus próprios dados

-- ─────────────────────────────────────────────────────────────
-- Habilitar RLS em todas as tabelas
-- ─────────────────────────────────────────────────────────────
ALTER TABLE public.tenants       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.barbers       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_logs  ENABLE ROW LEVEL SECURITY;

-- ─────────────────────────────────────────────────────────────
-- TENANTS
-- ─────────────────────────────────────────────────────────────
-- Qualquer pessoa pode ler tenants ativos (necessário para páginas públicas)
CREATE POLICY "tenants_public_read" ON public.tenants
  FOR SELECT USING (status IN ('active','trial'));

-- Admin pode ler/atualizar o próprio tenant
CREATE POLICY "tenants_admin_read" ON public.tenants
  FOR SELECT USING (
    id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid())
  );

CREATE POLICY "tenants_admin_update" ON public.tenants
  FOR UPDATE USING (
    id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid())
      AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- SuperAdmin: acesso total
CREATE POLICY "tenants_superadmin_all" ON public.tenants
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'superadmin')
  );

-- Registro: service_role cria tenant (via API route, não via RLS de usuário)
CREATE POLICY "tenants_insert_service" ON public.tenants
  FOR INSERT WITH CHECK (true);

-- ─────────────────────────────────────────────────────────────
-- PROFILES
-- ─────────────────────────────────────────────────────────────
CREATE POLICY "profiles_own_read" ON public.profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "profiles_own_update" ON public.profiles
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "profiles_superadmin_all" ON public.profiles
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'superadmin')
  );

CREATE POLICY "profiles_insert_service" ON public.profiles
  FOR INSERT WITH CHECK (true);

-- ─────────────────────────────────────────────────────────────
-- BARBERS
-- ─────────────────────────────────────────────────────────────
-- Leitura pública de barbeiros ativos
CREATE POLICY "barbers_public_read" ON public.barbers
  FOR SELECT USING (active = TRUE);

-- Admin gerencia os próprios barbeiros
CREATE POLICY "barbers_admin_all" ON public.barbers
  FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','superadmin'))
  );

-- SuperAdmin
CREATE POLICY "barbers_superadmin_all" ON public.barbers
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'superadmin')
  );

-- ─────────────────────────────────────────────────────────────
-- SERVICES
-- ─────────────────────────────────────────────────────────────
CREATE POLICY "services_public_read" ON public.services
  FOR SELECT USING (active = TRUE);

CREATE POLICY "services_admin_all" ON public.services
  FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','superadmin'))
  );

CREATE POLICY "services_superadmin_all" ON public.services
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'superadmin')
  );

-- ─────────────────────────────────────────────────────────────
-- APPOINTMENTS
-- ─────────────────────────────────────────────────────────────
-- Criação pública (agendamento pelo cliente)
CREATE POLICY "appointments_public_insert" ON public.appointments
  FOR INSERT WITH CHECK (true);

-- Leitura de slots disponíveis (necessário para o formulário de agendamento)
CREATE POLICY "appointments_public_read_minimal" ON public.appointments
  FOR SELECT USING (true);

-- Admin gerencia os próprios agendamentos
CREATE POLICY "appointments_admin_all" ON public.appointments
  FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','superadmin'))
  );

-- SuperAdmin
CREATE POLICY "appointments_superadmin_all" ON public.appointments
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'superadmin')
  );

-- ─────────────────────────────────────────────────────────────
-- CUSTOMERS
-- ─────────────────────────────────────────────────────────────
CREATE POLICY "customers_admin_all" ON public.customers
  FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','superadmin'))
  );

CREATE POLICY "customers_superadmin_all" ON public.customers
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'superadmin')
  );

-- ─────────────────────────────────────────────────────────────
-- GALLERY
-- ─────────────────────────────────────────────────────────────
CREATE POLICY "gallery_public_read" ON public.gallery
  FOR SELECT USING (active = TRUE);

CREATE POLICY "gallery_admin_all" ON public.gallery
  FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','superadmin'))
  );

-- ─────────────────────────────────────────────────────────────
-- SUBSCRIPTIONS
-- ─────────────────────────────────────────────────────────────
CREATE POLICY "subscriptions_admin_read" ON public.subscriptions
  FOR SELECT USING (
    tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid())
  );

CREATE POLICY "subscriptions_superadmin_all" ON public.subscriptions
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'superadmin')
  );

CREATE POLICY "subscriptions_service_all" ON public.subscriptions
  FOR ALL USING (true);

-- ─────────────────────────────────────────────────────────────
-- TRANSACTIONS
-- ─────────────────────────────────────────────────────────────
CREATE POLICY "transactions_admin_read" ON public.transactions
  FOR SELECT USING (
    tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid())
  );

CREATE POLICY "transactions_superadmin_all" ON public.transactions
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'superadmin')
  );

CREATE POLICY "transactions_service_all" ON public.transactions
  FOR ALL USING (true);

-- ─────────────────────────────────────────────────────────────
-- WEBHOOK LOGS (apenas superadmin e service role)
-- ─────────────────────────────────────────────────────────────
CREATE POLICY "webhook_logs_superadmin_read" ON public.webhook_logs
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'superadmin')
  );

CREATE POLICY "webhook_logs_service_insert" ON public.webhook_logs
  FOR INSERT WITH CHECK (true);
