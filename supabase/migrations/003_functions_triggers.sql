-- BarberSaaS — Functions & Triggers

-- ─────────────────────────────────────────────────────────────
-- Trigger: criar profile automaticamente quando novo usuário é criado
-- ─────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─────────────────────────────────────────────────────────────
-- Trigger: atualizar updated_at automaticamente
-- ─────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tenants_updated_at       BEFORE UPDATE ON public.tenants       FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER profiles_updated_at      BEFORE UPDATE ON public.profiles      FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER barbers_updated_at       BEFORE UPDATE ON public.barbers       FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER services_updated_at      BEFORE UPDATE ON public.services      FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER appointments_updated_at  BEFORE UPDATE ON public.appointments  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER customers_updated_at     BEFORE UPDATE ON public.customers     FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER subscriptions_updated_at BEFORE UPDATE ON public.subscriptions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER transactions_updated_at  BEFORE UPDATE ON public.transactions  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ─────────────────────────────────────────────────────────────
-- Function: buscar tenant por slug ou custom_domain
-- ─────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_tenant_by_slug(p_slug TEXT)
RETURNS public.tenants AS $$
  SELECT * FROM public.tenants
  WHERE (slug = p_slug OR custom_domain = p_slug)
    AND status IN ('active','trial')
  LIMIT 1;
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- ─────────────────────────────────────────────────────────────
-- Function: stats do superadmin
-- ─────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_platform_stats()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_tenants',     (SELECT COUNT(*) FROM public.tenants WHERE status != 'deleted'),
    'active_tenants',    (SELECT COUNT(*) FROM public.tenants WHERE status = 'active'),
    'trial_tenants',     (SELECT COUNT(*) FROM public.tenants WHERE status = 'trial'),
    'suspended_tenants', (SELECT COUNT(*) FROM public.tenants WHERE status = 'suspended'),
    'pro_tenants',       (SELECT COUNT(*) FROM public.tenants WHERE plan IN ('pro','enterprise') AND status != 'deleted'),
    'total_appointments',(SELECT COUNT(*) FROM public.appointments),
    'total_revenue',     (SELECT COALESCE(SUM(amount), 0) FROM public.transactions WHERE status = 'approved'),
    'new_today',         (SELECT COUNT(*) FROM public.tenants WHERE created_at >= CURRENT_DATE AND status != 'deleted'),
    'new_this_month',    (SELECT COUNT(*) FROM public.tenants WHERE created_at >= DATE_TRUNC('month', NOW()) AND status != 'deleted')
  ) INTO result;
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────────────────────
-- Function: stats do admin (barbearia)
-- ─────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_tenant_stats(p_tenant_id UUID)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'appointments_today',
      (SELECT COUNT(*) FROM public.appointments
       WHERE tenant_id = p_tenant_id AND date = CURRENT_DATE AND status != 'cancelled'),
    'appointments_month',
      (SELECT COUNT(*) FROM public.appointments
       WHERE tenant_id = p_tenant_id
         AND date >= DATE_TRUNC('month', NOW())
         AND status != 'cancelled'),
    'revenue_today',
      (SELECT COALESCE(SUM(service_price), 0) FROM public.appointments
       WHERE tenant_id = p_tenant_id AND date = CURRENT_DATE AND status = 'completed'),
    'revenue_month',
      (SELECT COALESCE(SUM(service_price), 0) FROM public.appointments
       WHERE tenant_id = p_tenant_id
         AND date >= DATE_TRUNC('month', NOW())
         AND status = 'completed'),
    'total_customers',
      (SELECT COUNT(*) FROM public.customers WHERE tenant_id = p_tenant_id),
    'total_barbers',
      (SELECT COUNT(*) FROM public.barbers WHERE tenant_id = p_tenant_id AND active = TRUE),
    'appointments_pending_payment',
      (SELECT COUNT(*) FROM public.appointments
       WHERE tenant_id = p_tenant_id AND payment_status = 'pending')
  ) INTO result;
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────────────────────
-- Seed: superadmin profile (executar após criar o usuário no Auth)
-- Substitua o email pelo seu email de superadmin
-- ─────────────────────────────────────────────────────────────
-- UPDATE public.profiles
-- SET role = 'superadmin', tenant_id = NULL
-- WHERE id = (SELECT id FROM auth.users WHERE email = 'superadmin@barbersaas.com.br');
