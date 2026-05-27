import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { createServiceClient } from '@/lib/supabase/server'
import { Calendar, MapPin, Phone, Instagram, Clock, Scissors } from 'lucide-react'
import type { Metadata } from 'next'
import type { Barber, Service, GalleryItem, Tenant } from '@/types/database'

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createServiceClient()
  const { data: tenant } = await supabase
    .from('tenants')
    .select('name, description, tagline')
    .eq('slug', params.slug)
    .in('status', ['active', 'trial'])
    .single()

  if (!tenant) return { title: 'Barbearia não encontrada' }

  return {
    title: `${tenant.name} — Agendamento Online`,
    description: tenant.description || tenant.tagline || `Agende seu horário na ${tenant.name}`,
  }
}

export default async function TenantPage({ params }: Props) {
  const supabase = createServiceClient()

  const { data: tenant } = await supabase
    .from('tenants')
    .select('*')
    .or(`slug.eq.${params.slug},custom_domain.eq.${params.slug}`)
    .in('status', ['active', 'trial'])
    .single()

  if (!tenant) notFound()

  const [{ data: barbers }, { data: services }, { data: gallery }] = await Promise.all([
    supabase.from('barbers').select('*').eq('tenant_id', tenant.id).eq('active', true).order('name'),
    supabase.from('services').select('*').eq('tenant_id', tenant.id).eq('active', true).order('price'),
    supabase.from('gallery').select('*').eq('tenant_id', tenant.id).eq('active', true).order('display_order').limit(8),
  ])

  const primary = tenant.primary_color || '#00D4FF'

  return (
    <main className="min-h-screen bg-dark-950">
      {/* ── Hero ─────────────────────────────── */}
      <section
        className="relative h-[60vh] min-h-[400px] flex flex-col items-center justify-center overflow-hidden"
        style={{ background: tenant.hero_image ? undefined : `linear-gradient(135deg, #111 0%, #1a1a1a 100%)` }}
      >
        {tenant.hero_image && (
          <Image src={tenant.hero_image} alt="Hero" fill className="object-cover opacity-40" />
        )}
        <div className="relative z-10 text-center px-4">
          {tenant.logo_url && (
            <Image src={tenant.logo_url} alt="Logo" width={80} height={80} className="mx-auto mb-4 rounded-xl" />
          )}
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-3">{tenant.name}</h1>
          {tenant.tagline && (
            <p className="text-lg text-dark-200 mb-6">{tenant.tagline}</p>
          )}
          <Link
            href={`/${params.slug}/agendar`}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-dark-950 text-base transition-transform hover:scale-105"
            style={{ backgroundColor: primary }}
          >
            <Calendar className="w-5 h-5" />
            Agendar agora
          </Link>
        </div>
        {/* Degradê para o conteúdo */}
        <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-dark-950 to-transparent" />
      </section>

      {/* ── Serviços ─────────────────────────── */}
      {services && services.length > 0 && (
        <section className="py-16 px-4 max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">Nossos Serviços</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((s: Service) => (
              <div key={s.id} className="card flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${primary}20` }}>
                  <Scissors className="w-5 h-5" style={{ color: primary }} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white">{s.name}</h3>
                  {s.description && <p className="text-sm text-dark-400 mt-0.5 truncate">{s.description}</p>}
                  <div className="flex items-center gap-3 mt-2">
                    <span className="font-bold text-sm" style={{ color: primary }}>
                      R$ {s.price.toFixed(2)}
                    </span>
                    <span className="text-xs text-dark-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />{s.duration} min
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              href={`/${params.slug}/agendar`}
              className="btn-primary px-8 py-3"
              style={{ backgroundColor: primary }}
            >
              Agendar serviço
            </Link>
          </div>
        </section>
      )}

      {/* ── Barbeiros ────────────────────────── */}
      {barbers && barbers.length > 0 && (
        <section className="py-16 px-4 max-w-5xl mx-auto border-t border-dark-800">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">Nossa Equipe</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {barbers.map((b: Barber) => (
              <div key={b.id} className="card text-center">
                {b.photo ? (
                  <Image src={b.photo} alt={b.name} width={80} height={80}
                    className="w-20 h-20 rounded-full mx-auto mb-3 object-cover" />
                ) : (
                  <div className="w-20 h-20 rounded-full mx-auto mb-3 bg-dark-700 flex items-center justify-center">
                    <span className="text-2xl font-bold text-dark-400">{b.name[0]}</span>
                  </div>
                )}
                <h3 className="font-bold text-white">{b.name}</h3>
                {b.specialty && <p className="text-sm" style={{ color: primary }}>{b.specialty}</p>}
                {b.bio && <p className="text-xs text-dark-400 mt-2">{b.bio}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Galeria ──────────────────────────── */}
      {gallery && gallery.length > 0 && (
        <section className="py-16 px-4 max-w-5xl mx-auto border-t border-dark-800">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">Galeria</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {gallery.map((item: GalleryItem) => (
              <div key={item.id} className="aspect-square rounded-xl overflow-hidden">
                <Image src={item.url} alt={item.caption || ''} width={300} height={300}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Sobre / Contato ──────────────────── */}
      {(tenant.about_text || tenant.address || tenant.phone) && (
        <section className="py-16 px-4 max-w-5xl mx-auto border-t border-dark-800">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {tenant.about_text && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-4">{tenant.about_title || 'Sobre nós'}</h2>
                <p className="text-dark-300 leading-relaxed">{tenant.about_text}</p>
                {tenant.about_years && (
                  <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg"
                    style={{ backgroundColor: `${primary}20` }}>
                    <span className="text-2xl font-extrabold" style={{ color: primary }}>{tenant.about_years}</span>
                    <span className="text-sm text-dark-300">anos de experiência</span>
                  </div>
                )}
              </div>
            )}
            <div>
              <h2 className="text-2xl font-bold text-white mb-4">Contato e Localização</h2>
              <div className="space-y-3">
                {tenant.phone && (
                  <div className="flex items-center gap-3 text-dark-300">
                    <Phone className="w-4 h-4" style={{ color: primary }} />
                    <span>{tenant.phone}</span>
                  </div>
                )}
                {tenant.address && (
                  <div className="flex items-center gap-3 text-dark-300">
                    <MapPin className="w-4 h-4" style={{ color: primary }} />
                    <span>{tenant.address}{tenant.city ? `, ${tenant.city}` : ''}</span>
                  </div>
                )}
                {tenant.instagram && (
                  <div className="flex items-center gap-3 text-dark-300">
                    <Instagram className="w-4 h-4" style={{ color: primary }} />
                    <a href={`https://instagram.com/${tenant.instagram.replace('@', '')}`}
                      target="_blank" rel="noopener" className="hover:text-white transition-colors">
                      @{tenant.instagram.replace('@', '')}
                    </a>
                  </div>
                )}
              </div>
              {tenant.whatsapp && (
                <a
                  href={`https://wa.me/${tenant.whatsapp.replace(/\D/g, '')}`}
                  target="_blank" rel="noopener"
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm font-medium transition-colors"
                >
                  💬 Falar pelo WhatsApp
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA Final ────────────────────────── */}
      <section className="py-16 px-4 border-t border-dark-800">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Pronto para agendar?</h2>
          <p className="text-dark-300 mb-8">Escolha seu serviço, barbeiro e horário preferido em segundos.</p>
          <Link
            href={`/${params.slug}/agendar`}
            className="inline-flex items-center gap-2 px-10 py-4 rounded-xl font-bold text-dark-950 text-lg transition-transform hover:scale-105"
            style={{ backgroundColor: primary }}
          >
            <Calendar className="w-5 h-5" />
            Agendar agora
          </Link>
        </div>
      </section>

      {/* Rodapé */}
      <footer className="border-t border-dark-800 py-6 px-4 text-center text-dark-500 text-sm">
        Powered by{' '}
        <Link href="/" className="text-brand-400 hover:text-brand-300">BarberSaaS</Link>
      </footer>
    </main>
  )
}
