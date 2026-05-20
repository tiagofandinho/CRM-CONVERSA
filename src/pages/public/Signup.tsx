import { useState, FormEvent } from 'react'
import { MessageSquare } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { AuthField } from '@/components/auth/AuthField'

const BRAND_HIGHLIGHTS = [
  'Inbox unificado: WhatsApp, Instagram, Facebook, e-mail',
  'CRM com pipeline Kanban e gestão de negócios',
  'Flow Builder visual para bots e automações',
  'Relatórios de performance e atribuição de campanhas',
]

export function Signup() {
  const [fullName, setFullName] = useState('')
  const [organizationName, setOrganizationName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { error } = await supabase.functions.invoke('create-organization', {
        body: { fullName, organizationName, email, password },
      })
      if (error) throw error
      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar conta. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-8">
        <div className="w-full max-w-md text-center">
          <div className="bg-[#2AA876] text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg width="28" height="22" viewBox="0 0 28 22" fill="none">
              <path d="M2 11L9.5 18.5L26 2" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Conta criada!</h1>
          <p className="text-slate-500 mb-8">Sua organização foi configurada. Faça login para começar.</p>
          <a
            href="#/"
            className="block bg-[#155B9C] text-white py-3 rounded-lg font-medium hover:bg-[#124a7f] transition-all text-center"
          >
            Ir para o Login
          </a>
        </div>
      </div>
    )
  }

  return (
    <AuthLayout
      brandTitle="Conversa CRM"
      brandDescription="A plataforma omnichannel para equipes de vendas e atendimento no Brasil. WhatsApp-first, integrado com Meta Ads."
      brandHighlights={BRAND_HIGHLIGHTS}
    >
      <div className="flex flex-col items-center mb-8">
        <div className="bg-[#155B9C] text-white p-3 rounded-xl mb-4">
          <MessageSquare size={32} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Criar conta</h1>
        <p className="text-slate-500 mt-1 text-sm">Comece grátis — sem cartão de crédito</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField
          label="Seu nome completo"
          id="fullName"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          placeholder="João Silva"
        />
        <AuthField
          label="Nome da sua empresa"
          id="orgName"
          type="text"
          value={organizationName}
          onChange={(e) => setOrganizationName(e.target.value)}
          required
          placeholder="Minha Empresa Ltda"
        />
        <AuthField
          label="Email"
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="seu@email.com"
        />
        <AuthField
          label="Senha"
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          placeholder="Mínimo 8 caracteres"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#155B9C] text-white py-3 rounded-lg font-medium hover:bg-[#124a7f] focus:ring-4 focus:ring-[#155B9C]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm mt-2"
        >
          {loading ? 'Criando conta...' : 'Criar conta grátis'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Já tem uma conta?{' '}
        <a href="#/" className="text-[#155B9C] font-medium hover:underline">
          Fazer login
        </a>
      </p>
      <p className="mt-4 text-center text-xs text-slate-400">
        Ao criar uma conta, você concorda com os nossos Termos de Uso e Política de Privacidade (LGPD).
      </p>
    </AuthLayout>
  )
}
