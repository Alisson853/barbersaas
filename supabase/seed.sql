-- BarberSaaS — Seed de demonstração
-- Execute APÓS as migrations: supabase db seed

-- Tenant demo
INSERT INTO public.tenants (
  id, name, slug, email, phone, whatsapp, address, city,
  primary_color, tagline, description,
  status, plan,
  about_title, about_text, about_years
) VALUES (
  '11111111-1111-1111-1111-111111111111',
  '4zero Barbearia',
  '4zero',
  'admin@4zero.com.br',
  '(51) 99999-9999',
  '5551999999999',
  'Rua das Flores, 123 - Centro',
  'Porto Alegre',
  '#00D4FF',
  'Estilo & Precisão',
  'A melhor barbearia da cidade, com profissionais experientes e ambiente premium.',
  'active',
  'pro',
  'Nossa História',
  'Fundada em 2020, a 4zero Barbearia nasceu da paixão por cortes perfeitos.',
  '4+'
) ON CONFLICT (id) DO NOTHING;

-- Barbeiros demo
INSERT INTO public.barbers (id, tenant_id, name, specialty, bio, photo) VALUES
  ('b1111111-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
   'Carlos Silva', 'Cortes Clássicos',
   'Especialista em cortes tradicionais com 10 anos de experiência.',
   'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&q=80'),
  ('b1111111-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111',
   'Rafael Santos', 'Barbas & Degradê',
   'Mestre em barbas estilizadas e degradê moderno.',
   'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&q=80'),
  ('b1111111-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111',
   'Miguel Oliveira', 'Coloração & Design',
   'Expert em coloração e designs arrojados.',
   'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&q=80')
ON CONFLICT (id) DO NOTHING;

-- Serviços demo
INSERT INTO public.services (id, tenant_id, name, description, price, duration) VALUES
  ('s1111111-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
   'Corte Clássico', 'Corte tradicional com tesoura e máquina', 45.00, 30),
  ('s1111111-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111',
   'Degradê', 'Degradê moderno com acabamento perfeito', 55.00, 40),
  ('s1111111-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111',
   'Barba Completa', 'Modelagem e hidratação de barba', 40.00, 30),
  ('s1111111-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111',
   'Corte + Barba', 'Combo completo corte e barba', 80.00, 60),
  ('s1111111-0000-0000-0000-000000000005', '11111111-1111-1111-1111-111111111111',
   'Pigmentação', 'Coloração e pigmentação capilar', 90.00, 60),
  ('s1111111-0000-0000-0000-000000000006', '11111111-1111-1111-1111-111111111111',
   'Hidratação', 'Tratamento hidratante para cabelo e barba', 50.00, 30)
ON CONFLICT (id) DO NOTHING;

-- Galeria demo
INSERT INTO public.gallery (tenant_id, url, caption, display_order) VALUES
  ('11111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=600&q=80', 'Corte masculino clássico', 0),
  ('11111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=600&q=80', 'Modelagem de barba', 1),
  ('11111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=600&q=80', 'Ambiente da barbearia', 2),
  ('11111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1534297635766-a262cdcb8ee4?w=600&q=80', 'Corte fade perfeito', 3)
ON CONFLICT DO NOTHING;
