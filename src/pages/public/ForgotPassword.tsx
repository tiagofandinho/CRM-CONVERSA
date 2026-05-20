import { useState, FormEvent } from 'react'
import { Scale, ArrowLeft, Mail } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { AuthField } from '@/components/auth/AuthField'

export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const { resetPassword } = useAuth()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await resetPassword(email)
    if (error) setError(error.message)
    else setSuccess(true)
    setLoading(false)
  }

  return (
    <AuthLayout
      brandTitle="Recupere seu acesso"
      brandDescription="Enviaremos um email com instruções para redefinir sua senha de forma segura."
    >
      <div className="flex flex-col items-center mb-8">
        <div className="bg-[#155B9C] text-white p-3 rounded-xl mb-4">
          <Scale size={32} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Recuperar senha</h1>
        <p className="text-slate-600 mt-2 text-center text-sm">
          Informe seu email para receber o link de recuperação
        </p>
      </div>

      {success ? (
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail size={32} className="text-green-600" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Email enviado!</h2>
          <p className="text-slate-600 mb-6">
            Verifique sua caixa de entrada e siga as instruções para redefinir sua senha.
          </p>
          <a href="#/login" className="inline-flex items-center gap-2 text-[#155B9C] font-medium hover:underline">
            <ArrowLeft size={18} />
            Voltar para o login
          </a>
        </div>
      ) : (
        <>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <AuthField
              label="Email"
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="seu@email.com"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#155B9C] text-white py-3 rounded-lg font-medium hover:bg-[#124a7f] focus:ring-4 focus:ring-[#155B9C]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? 'Enviando...' : 'Enviar link de recuperação'}
            </button>
          </form>
          <div className="mt-6 text-center">
            <a href="#/login" className="inline-flex items-center gap-2 text-[#155B9C] font-medium hover:underline text-sm">
              <ArrowLeft size={18} />
              Voltar para o login
            </a>
          </div>
        </>
      )}
    </AuthLayout>
  )
}
