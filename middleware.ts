import { NextResponse, type NextRequest } from 'next/server'
import { createMiddlewareClient } from '@/lib/supabase/middleware'

// Rotas que NÃO precisam de autenticação
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/registrar',
  '/api/webhooks/mercadopago',
  '/api/payments/create',
  '/api/payments/status',
  '/api/calendar/callback',
]

// Prefixos de rotas protegidas
const ADMIN_PREFIX = '/admin'
const SUPER_PREFIX = '/super'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const response = NextResponse.next({ request })
  const supabase = createMiddlewareClient(request, response)

  // Atualiza a sessão (necessário para @supabase/ssr)
  const { data: { user } } = await supabase.auth.getUser()

  // Rotas públicas — libera sempre
  const isPublic =
    PUBLIC_ROUTES.some(r => pathname === r || pathname.startsWith(r + '/')) ||
    pathname.startsWith('/api/webhooks') ||
    pathname.startsWith('/api/payments') ||
    pathname.startsWith('/api/calendar/callback') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    // Rotas de tenant público: /{slug} e /{slug}/agendar
    (!pathname.startsWith('/admin') && !pathname.startsWith('/super') && !pathname.startsWith('/api'))

  if (isPublic) return response

  // Não autenticado → redireciona para login
  if (!user) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Busca profile para verificar role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, tenant_id')
    .eq('id', user.id)
    .single()

  if (!profile) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Rota /super → exige superadmin
  if (pathname.startsWith(SUPER_PREFIX)) {
    if (profile.role !== 'superadmin') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url))
    }
  }

  // Rota /admin → exige admin ou superadmin
  if (pathname.startsWith(ADMIN_PREFIX)) {
    if (!['admin', 'superadmin'].includes(profile.role)) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    // Admin sem tenant → erro de configuração
    if (profile.role === 'admin' && !profile.tenant_id) {
      return NextResponse.redirect(new URL('/login?error=no_tenant', request.url))
    }
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Aplica o middleware a todas as rotas exceto:
     * - _next/static (arquivos estáticos)
     * - _next/image (otimização de imagens)
     * - favicon.ico
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
