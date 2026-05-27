import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { TIME_SLOTS } from '@/types'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const slug     = searchParams.get('tenant')
  const barberId = searchParams.get('barber_id')
  const date     = searchParams.get('date')

  if (!slug || !barberId || !date) {
    return NextResponse.json({ error: 'Parâmetros obrigatórios: tenant, barber_id, date' }, { status: 400 })
  }

  const supabase = createServiceClient()

  // Resolve tenant
  const { data: tenant } = await supabase
    .from('tenants')
    .select('id')
    .or(`slug.eq.${slug},custom_domain.eq.${slug}`)
    .in('status', ['active', 'trial'])
    .single()

  if (!tenant) {
    return NextResponse.json({ error: 'Barbearia não encontrada' }, { status: 404 })
  }

  // Verifica se barbeiro pertence ao tenant
  const { data: barber } = await supabase
    .from('barbers')
    .select('id')
    .eq('id', barberId)
    .eq('tenant_id', tenant.id)
    .single()

  if (!barber) {
    return NextResponse.json({ error: 'Barbeiro não encontrado' }, { status: 404 })
  }

  // Busca horários ocupados
  const { data: booked } = await supabase
    .from('appointments')
    .select('time')
    .eq('tenant_id', tenant.id)
    .eq('barber_id', barberId)
    .eq('date', date)
    .neq('status', 'cancelled')

  const takenTimes = (booked || []).map(a => a.time.slice(0, 5)) // HH:MM

  const available = TIME_SLOTS.filter(slot => !takenTimes.includes(slot))

  return NextResponse.json({ available, taken: takenTimes, date, barber_id: barberId })
}
