import { NextRequest, NextResponse } from 'next/server'
import { registerBarbershop } from '@/lib/auth/utils'
import { z } from 'zod'

const schema = z.object({
  name:     z.string().min(2).max(60),
  slug:     z.string().regex(/^[a-z0-9-]{2,30}$/),
  email:    z.string().email(),
  password: z.string().min(8),
  phone:    z.string().optional(),
  whatsapp: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = schema.safeParse(body)

    if (!parsed.success) {
      const firstError = parsed.error.errors[0]?.message || 'Dados inválidos'
      return NextResponse.json({ error: firstError }, { status: 400 })
    }

    const result = await registerBarbershop(parsed.data)

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 409 })
    }

    return NextResponse.json({ success: true, tenant: result.tenant }, { status: 201 })
  } catch (err) {
    console.error('[register]', err)
    return NextResponse.json({ error: 'Erro interno. Tente novamente.' }, { status: 500 })
  }
}
