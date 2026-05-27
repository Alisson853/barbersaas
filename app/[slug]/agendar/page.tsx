import { notFound } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import BookingForm from './BookingForm'
import type { Metadata } from 'next'

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createServiceClient()
  const { data } = await supabase.from('tenants').select('name').eq('slug', params.slug).single()
  return { title: `Agendar — ${data?.name || 'Barbearia'}` }
}

export default async function AgendarPage({ params }: Props) {
  const supabase = createServiceClient()

  const { data: tenant } = await supabase
    .from('tenants')
    .select('id, name, slug, primary_color, mp_access_token, plan')
    .or(`slug.eq.${params.slug},custom_domain.eq.${params.slug}`)
    .in('status', ['active', 'trial'])
    .single()

  if (!tenant) notFound()

  const [{ data: services }, { data: barbers }] = await Promise.all([
    supabase.from('services').select('id, name, price, duration').eq('tenant_id', tenant.id).eq('active', true).order('price'),
    supabase.from('barbers').select('id, name, specialty, photo').eq('tenant_id', tenant.id).eq('active', true).order('name'),
  ])

  return (
    <BookingForm
      tenant={{
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        primaryColor: tenant.primary_color || '#00D4FF',
        paymentEnabled: !!tenant.mp_access_token,
      }}
      services={services || []}
      barbers={barbers || []}
    />
  )
}
