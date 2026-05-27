'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Scissors, AlertCircle, Check, ArrowRight } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    slug: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setForm(prev => {
      const next = { ...prev, [name]: value }
      // Auto-gera slug a partir do nome
      if (name === 'name') {
        next.slug = value
          .toLowerCase()
          .normalize('NFD').replace(/[̀-ͯ]/g, '')
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .slice(0, 30)
      }
      return next
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('As senhas não coincidem.')
      return
    }
    if (form.password.length < 8) {
      setError('A senha deve ter pelo menos 8 caracteres.')
      return
    }
    if (!/^[a-z0-9-]{2,30}$/.test(form.slug)) {
      setError('URL inválido. Use letras minúsculas, números e hífen (2-30 caracteres).')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          slug: form.slug,
          email: form.email,
          password: form.password,
          phone: form.phone,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Erro ao criar conta.')
        setLoading(false)
        return
      }

      // Redireciona para login após registro
      router.push('/login?registered=1')
    } catch {
      setError('Erro de conexão. Tente novamente.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-500/10 border border-brand-500/20 mb-4">
            <Scissors className="w-7 h-7 text-brand-500" />
          </div>
          <h1 className="text-2xl font-bold text-white">Criar minha barbearia</h1>
          <p className="text-dark-400 text-sm mt-1">14 dias grátis • Sem cartão de crédito</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">
                Nome da barbearia <span className="text-red-400">*</span>
              </label>
              <input
                name="name" type="text" className="input-base"
                placeholder="Ex: Barbearia do Carlos"
                value={form.name} onChange={handleChange}
                required minLength={2} maxLength={60}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">
                URL da barbearia <span className="text-red-400">*</span>
              </label>
              <div className="flex">
                <span className="flex items-center px-3 bg-dark-700 border border-dark-600 border-r-0 rounded-l-lg text-dark-400 text-sm">
                  barbersaas.com/
                </span>
                <input
                  name="slug" type="text" className="input-base rounded-l-none"
                  placeholder="minha-barbearia"
                  value={form.slug} onChange={handleChange}
                  pattern="[a-z0-9\-]{2,30}"
                  title="Apenas letras minúsculas, números e hífen"
                  required
                />
              </div>
              <p className="text-xs text-dark-500 mt-1">
                Clientes acessarão: <span className="text-brand-400">barbersaas.com/{form.slug || '...'}</span>
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">
                Email do administrador <span className="text-red-400">*</span>
              </label>
              <input
                name="email" type="email" className="input-base"
                placeholder="seu@email.com"
                value={form.email} onChange={handleChange}
                required autoComplete="email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Telefone</label>
              <input
                name="phone" type="tel" className="input-base"
                placeholder="(51) 99999-9999"
                value={form.phone} onChange={handleChange}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1.5">
                  Senha <span className="text-red-400">*</span>
                </label>
                <input
                  name="password" type="password" className="input-base"
                  placeholder="Mínimo 8 chars"
                  value={form.password} onChange={handleChange}
                  required minLength={8} autoComplete="new-password"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1.5">
                  Confirmar <span className="text-red-400">*</span>
                </label>
                <input
                  name="confirmPassword" type="password" className="input-base"
                  placeholder="Repita a senha"
                  value={form.confirmPassword} onChange={handleChange}
                  required autoComplete="new-password"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? <span className="spinner" /> : (
                <><Check className="w-4 h-4" /> Criar minha barbearia</>
              )}
            </button>

            <p className="text-xs text-dark-500 text-center">
              Ao criar a conta você concorda com os Termos de Uso e Política de Privacidade.
            </p>
          </form>

          <div className="mt-4 text-center text-sm text-dark-400">
            Já tem conta?{' '}
            <Link href="/login" className="text-brand-400 hover:text-brand-300 font-medium">
              Fazer login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
