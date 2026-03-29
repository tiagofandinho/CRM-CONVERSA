import { useState, FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Scale } from 'lucide-react';

export function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { signUp } = useAuth();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await signUp(email, password, fullName);

    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
    }

    setLoading(false);
  }

  if (success) {
    return (
      <div className="min-h-screen flex">
        <div className="w-full lg:w-[40%] flex items-center justify-center bg-white p-8">
          <div className="w-full max-w-md">
            <div className="flex flex-col items-center text-center">
              <div className="bg-[#2AA876] text-white p-3 rounded-xl mb-4">
                <Scale size={32} />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 mb-2">Conta criada!</h1>
              <p className="text-slate-600 mb-6">
                Você já pode fazer login e começar a usar a plataforma.
              </p>
              <a
                href="#/"
                className="w-full block bg-[#155B9C] text-white py-3 rounded-lg font-medium hover:bg-[#124a7f] transition-all text-center"
              >
                Ir para Login
              </a>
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

  return (
    <div className="min-h-screen flex">
      <div className="w-full lg:w-[40%] flex items-center justify-center bg-white p-8">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center mb-8">
            <div className="bg-[#155B9C] text-white p-3 rounded-xl mb-4">
              <Scale size={32} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Criar conta</h1>
            <p className="text-slate-600 mt-2">Comece gratuitamente</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-slate-700 mb-2">
                Nome completo
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none transition-all"
                placeholder="João Silva"
              />
            </div>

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
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                Senha
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none transition-all"
                placeholder="••••••••"
              />
              <p className="text-xs text-slate-500 mt-2">Mínimo de 6 caracteres</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#155B9C] text-white py-3 rounded-lg font-medium hover:bg-[#124a7f] focus:ring-4 focus:ring-[#155B9C]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Criando conta...' : 'Criar conta'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-600 text-sm">
              Já tem uma conta?{' '}
              <a href="#/" className="text-[#155B9C] font-medium hover:underline">
                Fazer login
              </a>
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
