import { useState, FormEvent } from 'react'
import { MessageSquare } from 'lucide-react'
import { supabase } from '../lib/supabase'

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
      const message = err instanceof Error ? err.message : 'Erro ao criar conta. Tente novamente.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-8">
        <div className="w-full max-w-md text-center">
          <div className="bg-[#12B886] text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg width="28" height="22" viewBox="0 0 28 22" fill="none">
              <path d="M2 11L9.5 18.5L26 2" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Conta criada!</h1>
          <p className="text-gray-500 mb-8">
            Sua organização foi configurada. Faça login para começar.
          </p>
          <a
            href="#/"
            className="w-full block bg-[#0B5FFF] text-white py-3 rounded-lg font-medium hover:bg-[#0A4FD9] transition-all text-center"
          >
            Ir para o Login
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">
      {/* Formulário */}
      <div className="w-full lg:w-[40%] flex items-center justify-center bg-white p-8">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center mb-8">
            <div className="bg-[#0B5FFF] text-white p-3 rounded-xl mb-4">
              <MessageSquare size={32} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Criar conta</h1>
            <p className="text-gray-500 mt-1 text-sm">Comece grátis — sem cartão de crédito</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1.5">
                Seu nome completo
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-[#0B5FFF] focus:ring-2 focus:ring-[#0B5FFF]/20 outline-none transition-all text-sm"
                placeholder="João Silva"
              />
            </div>

            <div>
              <label htmlFor="orgName" className="block text-sm font-medium text-gray-700 mb-1.5">
                Nome da sua empresa
              </label>
              <input
                id="orgName"
                type="text"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-[#0B5FFF] focus:ring-2 focus:ring-[#0B5FFF]/20 outline-none transition-all text-sm"
                placeholder="Minha Empresa Ltda"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-[#0B5FFF] focus:ring-2 focus:ring-[#0B5FFF]/20 outline-none transition-all text-sm"
                placeholder="seu@email.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                Senha
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-[#0B5FFF] focus:ring-2 focus:ring-[#0B5FFF]/20 outline-none transition-all text-sm"
                placeholder="Mínimo 8 caracteres"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0B5FFF] text-white py-3 rounded-lg font-medium hover:bg-[#0A4FD9] focus:ring-4 focus:ring-[#0B5FFF]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm mt-2"
            >
              {loading ? 'Criando conta...' : 'Criar conta grátis'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Já tem uma conta?{' '}
            <a href="#/" className="text-[#0B5FFF] font-medium hover:underline">
              Fazer login
            </a>
          </p>

          <p className="mt-4 text-center text-xs text-gray-400">
            Ao criar uma conta, você concorda com os nossos Termos de Uso e Política de Privacidade (LGPD).
          </p>
        </div>
      </div>

      {/* Painel lateral */}
      <div className="hidden lg:flex lg:w-[60%] bg-gradient-to-br from-[#0B5FFF] to-[#12B886] items-center justify-center p-12">
        <div className="max-w-lg text-white">
          <h2 className="text-4xl font-bold mb-4">Conversa CRM</h2>
          <p className="text-xl text-blue-100 mb-8 leading-relaxed">
            A plataforma omnichannel para equipes de vendas e atendimento no Brasil. WhatsApp-first, integrado com Meta Ads.
          </p>
          <div className="space-y-4 text-sm">
            {[
              'Inbox unificado: WhatsApp, Instagram, Facebook, e-mail',
              'CRM com pipeline Kanban e gestão de negócios',
              'Flow Builder visual para bots e automações',
              'Relatórios de performance e atribuição de campanhas',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <span className="text-blue-100">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
