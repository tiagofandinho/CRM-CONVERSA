import { useState, FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Scale, ArrowLeft, Mail } from 'lucide-react';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await resetPassword(email);

    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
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
            <h1 className="text-2xl font-bold text-slate-900">Recuperar senha</h1>
            <p className="text-slate-600 mt-2 text-center">
              Informe seu email para receber o link de recuperacao
            </p>
          </div>

          {success ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail size={32} className="text-green-600" />
              </div>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Email enviado!</h2>
              <p className="text-slate-600 mb-6">
                Verifique sua caixa de entrada e siga as instrucoes para redefinir sua senha.
              </p>
              <a
                href="#/login"
                className="inline-flex items-center gap-2 text-[#155B9C] font-medium hover:underline"
              >
                <ArrowLeft size={18} />
                Voltar para o login
              </a>
            </div>
          ) : (
            <>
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

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#155B9C] text-white py-3 rounded-lg font-medium hover:bg-[#124a7f] focus:ring-4 focus:ring-[#155B9C]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Enviando...' : 'Enviar link de recuperacao'}
                </button>
              </form>

              <div className="mt-6 text-center">
                <a
                  href="#/login"
                  className="inline-flex items-center gap-2 text-[#155B9C] font-medium hover:underline"
                >
                  <ArrowLeft size={18} />
                  Voltar para o login
                </a>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="hidden lg:flex lg:w-[60%] bg-gradient-to-br from-[#155B9C] to-[#2AA876] items-center justify-center p-12">
        <div className="max-w-lg text-white">
          <h2 className="text-4xl font-bold mb-6">
            Recupere seu acesso
          </h2>
          <p className="text-xl text-blue-100 mb-8 leading-relaxed">
            Enviaremos um email com instrucoes para redefinir sua senha de forma segura.
          </p>
        </div>
      </div>
    </div>
  );
}
