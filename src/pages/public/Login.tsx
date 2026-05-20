import { useState, FormEvent } from 'react'
import { MessageSquare } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { AuthField } from '@/components/auth/AuthField'

const BRAND_HIGHLIGHTS = [
  'Inbox omnichannel com WhatsApp, Instagram, Facebook e e-mail',
  'Pipeline de vendas com Kanban drag-and-drop',
  'Automações e bots com Flow Builder visual',
  'Atribuição de campanhas Meta Ads (fbclid/UTM)',
]

const GOOGLE_LOGO = (
  <svg width="20" height="20" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
)

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn, signInWithGoogle } = useAuth()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await signIn(email, password)
    if (error) {
      setError(
        error.message === 'Invalid login credentials'
          ? 'Email ou senha incorretos. Verifique seus dados e tente novamente.'
          : error.message
      )
    }
    setLoading(false)
  }

  async function handleGoogleLogin() {
    setError('')
    const { error } = await signInWithGoogle()
    if (error) setError(error.message)
  }

  return (
    <AuthLayout
      brandTitle="Conversa CRM"
      brandDescription="Unifique WhatsApp, Instagram, e-mail e mais em um único inbox. Gerencie contatos, negócios e automações de um só lugar."
      brandHighlights={BRAND_HIGHLIGHTS}
    >
      <div className="flex flex-col items-center mb-8">
        <div className="bg-[#155B9C] text-white p-3 rounded-xl mb-4">
          <MessageSquare size={32} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Bem-vindo de volta</h1>
        <p className="text-slate-500 mt-1 text-sm">Entre na sua conta do Conversa CRM</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogleLogin}
        className="w-full flex items-center justify-center gap-3 border border-slate-300 py-3 rounded-lg text-slate-700 font-medium hover:bg-slate-50 transition-all mb-6"
      >
        {GOOGLE_LOGO}
        Entrar com Google
      </button>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 h-px bg-slate-200" />
        <span className="text-xs text-slate-400">ou</span>
        <div className="flex-1 h-px bg-slate-200" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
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
          placeholder="••••••••"
          labelAction={
            <a href="#/forgot-password" className="text-xs text-[#155B9C] hover:underline">
              Esqueci minha senha
            </a>
          }
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#155B9C] text-white py-3 rounded-lg font-medium hover:bg-[#124a7f] focus:ring-4 focus:ring-[#155B9C]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Não tem uma conta?{' '}
        <a href="#/signup" className="text-[#155B9C] font-medium hover:underline">
          Criar conta grátis
        </a>
      </p>
    </AuthLayout>
  )
}
