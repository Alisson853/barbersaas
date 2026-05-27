import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { AuthUser, UserRole } from '@/types'
import type { Profile, Tenant } from '@/types/database'

// Retorna o usuário autenticado com seu profile (ou null)
export async function getAuthUser(): Promise<AuthUser | null> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) return null

  return {
    id: user.id,
    email: user.email!,
    role: profile.role as UserRole,
    tenantId: profile.tenant_id,
    name: profile.name,
  }
}

// Retorna o tenant do usuário autenticado
export async function getAuthTenant(): Promise<Tenant | null> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('tenant_id')
    .eq('id', user.id)
    .single()

  if (!profile?.tenant_id) return null

  const { data: tenant } = await supabase
    .from('tenants')
    .select('*')
    .eq('id', profile.tenant_id)
    .single()

  return tenant
}

// Guards para uso em Server Components e Server Actions

export async function requireAuth(): Promise<AuthUser> {
  const user = await getAuthUser()
  if (!user) redirect('/login')
  return user
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireAuth()
  if (user.role !== 'admin' && user.role !== 'superadmin') {
    redirect('/login')
  }
  return user
}

export async function requireSuperAdmin(): Promise<AuthUser> {
  const user = await requireAuth()
  if (user.role !== 'superadmin') redirect('/login')
  return user
}

// Registrar nova barbearia (cria tenant + profile em transação)
export async function registerBarbershop(data: {
  name: string
  slug: string
  email: string
  password: string
  phone?: string
  whatsapp?: string
}) {
  const serviceClient = createServiceClient()

  // 1. Verifica slug disponível
  const { data: existing } = await serviceClient
    .from('tenants')
    .select('id')
    .eq('slug', data.slug)
    .single()

  if (existing) {
    return { error: 'Este URL já está em uso. Escolha outro.' }
  }

  // 2. Cria usuário no Supabase Auth
  const { data: authData, error: authError } = await serviceClient.auth.admin.createUser({
    email: data.email,
    password: data.password,
    email_confirm: true,
    user_metadata: { name: data.name, role: 'admin' },
  })

  if (authError) {
    return { error: authError.message }
  }

  const userId = authData.user.id

  // 3. Cria tenant
  const { data: tenant, error: tenantError } = await serviceClient
    .from('tenants')
    .insert({
      name: data.name,
      slug: data.slug,
      email: data.email,
      phone: data.phone || null,
      whatsapp: data.whatsapp || null,
      status: 'trial',
      plan: 'free',
    })
    .select()
    .single()

  if (tenantError || !tenant) {
    // Rollback: remove usuário criado
    await serviceClient.auth.admin.deleteUser(userId)
    return { error: 'Erro ao criar barbearia. Tente novamente.' }
  }

  // 4. Cria/atualiza profile com role=admin e tenant_id
  const { error: profileError } = await serviceClient
    .from('profiles')
    .upsert({
      id: userId,
      tenant_id: tenant.id,
      role: 'admin',
      name: data.name,
    })

  if (profileError) {
    return { error: 'Erro ao configurar perfil. Contate o suporte.' }
  }

  return { success: true, tenant }
}

// Promover usuário a superadmin (executado via seed ou painel)
export async function promoteSuperAdmin(email: string) {
  const serviceClient = createServiceClient()

  const { data: { users }, error } = await serviceClient.auth.admin.listUsers()
  if (error) return { error: error.message }

  const user = users.find(u => u.email === email)
  if (!user) return { error: 'Usuário não encontrado' }

  await serviceClient
    .from('profiles')
    .update({ role: 'superadmin', tenant_id: null })
    .eq('id', user.id)

  return { success: true }
}
