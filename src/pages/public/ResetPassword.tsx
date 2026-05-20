import { useState, useEffect, FormEvent } from 'react'
import { Lock, CheckCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { navigate } from '@/hooks/useLocation'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { AuthField } from '@/components/auth/AuthField'

export function ResetPassword() {
  const { clearPasswordRecovery } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => navigate('/inbox'), 2000)
    return () => clearTimeout(t)
  }, [done])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (password.length < 8) {
      setError('A senha deve ter pelo menos 8 caracteres.')
      return
    }
    if (password !== confirm) {
      setError('As senhas não coincidem.')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (error) {
      setError(error.message)
      return
    }
    setDone(true)
    clearPasswordRecovery()
  }

  return (
    <AuthLayout
      brandTitle="Proteja sua conta"
      brandDescription="Escolha uma senha forte e única para manter sua conta segura."
    >
      <div className="flex flex-col items-center mb-8">
        <div className="bg-[#155B9C] text-white p-3 rounded-xl mb-4">
          <Lock size={32} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Nova senha</h1>
        <p className="text-slate-600 mt-2 text-center text-sm">Defina uma nova senha para sua conta</p>
      </div>

      {done ? (
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-green-600" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Senha atualizada!</h2>
          <p className="text-slate-600">Redirecionando...</p>
        </div>
      ) : (
        <>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <AuthField
              label="Nova senha"
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              placeholder="Mínimo 8 caracteres"
            />
            <AuthField
              label="Confirmar nova senha"
              id="confirm"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              placeholder="Repita a nova senha"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#155B9C] text-white py-3 rounded-lg font-medium hover:bg-[#124a7f] focus:ring-4 focus:ring-[#155B9C]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? 'Salvando...' : 'Salvar nova senha'}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  )
}
