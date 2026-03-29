import { useState, FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Scale } from 'lucide-react';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await signIn(email, password);

    if (error) {
      if (error.message === 'Invalid login credentials') {
        setError('Email ou senha incorretos. Se você ainda não tem uma conta, clique em "Criar conta" abaixo.');
      } else {
        setError(error.message);
      }
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen flex">
      <div className="w-full lg:w-[40%] flex items-center justify-center bg-white p-8">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center mb-8">
            <div className="bg-[#155B9C] text-white p-3 rounded-xl mb-4">
              <Scale size={32} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Bem-vindo de volta</h1>
            <p className="text-slate-600 mt-2">Entre na sua conta</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none transition-all"
                placeholder="seu@email.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                  Senha
                </label>
                <a href="#/forgot-password" className="text-sm text-[#155B9C] hover:underline">
                  Esqueci minha senha
                </a>
              </div>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none transition-all"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#155B9C] text-white py-3 rounded-lg font-medium hover:bg-[#124a7f] focus:ring-4 focus:ring-[#155B9C]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-600 text-sm">
              Não tem uma conta?{' '}
              <a href="#/signup" className="text-[#155B9C] font-medium hover:underline">
                Criar conta
              </a>
            </p>
          </div>

          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-800">
              <strong>Primeira vez aqui?</strong> Você precisa criar uma conta antes de fazer login.
            </p>
          </div>

          <div className="mt-6 text-center text-xs text-slate-500">
            Plataforma de Automação Legal
          </div>
        </div>
      </div>

      <div className="hidden lg:flex lg:w-[60%] bg-gradient-to-br from-[#155B9C] to-[#2AA876] items-center justify-center p-12">
        <div className="max-w-lg text-white">
          <h2 className="text-4xl font-bold mb-6">
            Automatize seu escritório jurídico
          </h2>
          <p className="text-xl text-blue-100 mb-8 leading-relaxed">
            Centralize atendimentos, acompanhe campanhas de marketing e crie automações inteligentes para seu escritório.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <Scale size={18} />
              </div>
              <div>
                <h3 className="font-bold mb-1">Atendimento Unificado</h3>
                <p className="text-blue-100 text-sm">
                  WhatsApp, Instagram, Email e Google Business em um só lugar
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <Scale size={18} />
              </div>
              <div>
                <h3 className="font-bold mb-1">Atribuição de Campanhas</h3>
                <p className="text-blue-100 text-sm">
                  Descubra quais anúncios geram mais clientes
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <Scale size={18} />
              </div>
              <div>
                <h3 className="font-bold mb-1">Automação com IA</h3>
                <p className="text-blue-100 text-sm">
                  Crie fluxos de atendimento inteligentes e economize tempo
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
