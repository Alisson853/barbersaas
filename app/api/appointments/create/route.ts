import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { generateBookingCode, sanitize } from '@/lib/utils'
import { buildGCalLink, createCalendarEvent } from '@/lib/google/calendar'
import { z } from 'zod'

const schema = z.object({
  service_id:    z.string().uuid(),
  service_name:  z.string().min(1).max(100),
  service_price: z.number().min(0),
  barber_id:     z.string().uuid(),
  barber_name:   z.string().min(1).max(100),
  date:          z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time:          z.string().regex(/^\d{2}:\d{2}$/),
  client_name:   z.string().min(2).max(100),
  client_phone:  z.string().min(8).max(20),
  client_email:  z.string().email().optional().or(z.literal('')),
  notes:         z.string().max(500).optional(),
})

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const tenantSlug = searchParams.get('tenant')

  if (!tenantSlug) {
    return NextResponse.json({ error: 'Tenant não identificado' }, { status: 400 })
  }

  let body: unknown
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'JSON inválido' }, { status: 400 }) }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message || 'Dados inválidos' }, { status: 400 })
  }

  const data = parsed.data
  const supabase = createServiceClient()

  // Resolve tenant
  const { data: tenant } = await supabase
    .from('tenants')
    .select('id, name, google_refresh_token, google_calendar_id, google_client_id, google_client_secret')
    .or(`slug.eq.${tenantSlug},custom_domain.eq.${tenantSlug}`)
    .in('status', ['active', 'trial'])
    .single()

  if (!tenant) {
    return NextResponse.json({ error: 'Barbearia não encontrada ou inativa' }, { status: 404 })
  }

  // Verifica conflito de horário
  const { data: conflict } = await supabase
    .from('appointments')
    .select('id')
    .eq('tenant_id', tenant.id)
    .eq('barber_id', data.barber_id)
    .eq('date', data.date)
    .eq('time', data.time)
    .neq('status', 'cancelled')
    .single()

  if (conflict) {
    return NextResponse.json({ error: 'Horário já ocupado para este barbeiro' }, { status: 409 })
  }

  // Verifica ou cria cliente
  let customerId: string | null = null
  const { data: existingCustomer } = await supabase
    .from('customers')
    .select('id')
    .eq('tenant_id', tenant.id)
    .eq('phone', data.client_phone)
    .single()

  if (existingCustomer) {
    customerId = existingCustomer.id
  } else {
    const { data: newCustomer } = await supabase
      .from('customers')
      .insert({
        tenant_id: tenant.id,
        name: sanitize(data.client_name),
        phone: data.client_phone,
        email: data.client_email || null,
      })
      .select('id')
      .single()
    customerId = newCustomer?.id || null
  }

  // Cria o agendamento
  const code = generateBookingCode()
  const { data: appt, error: apptError } = await supabase
    .from('appointments')
    .insert({
      tenant_id:     tenant.id,
      code,
      customer_id:   customerId,
      client_name:   sanitize(data.client_name),
      client_phone:  data.client_phone,
      client_email:  data.client_email || null,
      service_id:    data.service_id,
      service_name:  sanitize(data.service_name),
      service_price: data.service_price,
      barber_id:     data.barber_id,
      barber_name:   sanitize(data.barber_name),
      date:          data.date,
      time:          data.time,
      notes:         data.notes ? sanitize(data.notes) : null,
      status:        'confirmed',
      payment_status:'not_required',
    })
    .select('id')
    .single()

  if (apptError || !appt) {
    return NextResponse.json({ error: 'Erro ao criar agendamento' }, { status: 500 })
  }

  // Google Calendar (assíncrono, não bloqueia resposta)
  let googleEventId: string | null = null
  if (tenant.google_refresh_token && tenant.google_client_id) {
    createCalendarEvent(
      {
        summary:     `✂️ ${data.service_name} — ${data.client_name}`,
        description: `Barbeiro: ${data.barber_name}\nTel: ${data.client_phone}\nCódigo: ${code}`,
        date:        data.date,
        startTime:   data.time,
        durationMinutes: 60,
      },
      tenant.google_refresh_token,
      tenant.google_calendar_id || 'primary',
      { clientId: tenant.google_client_id || undefined, clientSecret: tenant.google_client_secret || undefined }
    ).then(eventId => {
      if (eventId) {
        supabase.from('appointments').update({ google_event_id: eventId }).eq('id', appt.id)
      }
    }).catch(() => {})
  }

  // Link Google Calendar público
  const gcalLink = buildGCalLink({
    title:   `✂️ ${data.service_name} — ${data.client_name}`,
    date:    data.date,
    time:    data.time,
    details: `Barbeiro: ${data.barber_name}\nCódigo: ${code}\n${tenant.name}`,
  })

  return NextResponse.json({ code, gcal_link: gcalLink }, { status: 201 })
}
