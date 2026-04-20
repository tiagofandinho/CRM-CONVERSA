import { useState } from 'react'
import { Shield, Download, Clock, Info } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../stores/authStore'

export function PrivacyPage() {
  const profile = useAuthStore((s) => s.profile)
  const [isExporting, setIsExporting] = useState(false)
  const [exportUrl, setExportUrl] = useState<string | null>(null)
  const [exportError, setExportError] = useState<string | null>(null)

  async function handleExportMyData() {
    setIsExporting(true)
    setExportError(null)
    setExportUrl(null)
    try {
      const { data, error } = await supabase.functions.invoke('export-user-data', {
        body: { contactId: profile?.id },
      })
      if (error) throw error
      setExportUrl(data.downloadUrl)
    } catch (e: unknown) {
      setExportError(e instanceof Error ? e.message : 'Erro ao exportar dados')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Privacidade e LGPD</h2>
        <p className="text-sm text-gray-500 mt-1">Gerencie seus dados pessoais conforme a Lei Geral de Proteção de Dados</p>
      </div>

      {/* Data retention policy */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Clock size={18} className="text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">Política de retenção de dados</h3>
            <ul className="text-sm text-gray-600 space-y-1.5">
              <li className="flex items-start gap-2">
                <Info size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                Mensagens de conversas são retidas por <strong>2 anos</strong> para fins de auditoria e qualidade.
              </li>
              <li className="flex items-start gap-2">
                <Info size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                Dados de contatos são retidos enquanto a organização estiver ativa.
              </li>
              <li className="flex items-start gap-2">
                <Info size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                Logs de auditoria são mantidos por <strong>5 anos</strong> conforme exigência legal.
              </li>
              <li className="flex items-start gap-2">
                <Info size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                Após a exclusão de uma conta, os dados são anonimizados em <strong>30 dias</strong>.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Export my data */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Download size={18} className="text-green-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-1">Exportar meus dados</h3>
            <p className="text-sm text-gray-500 mb-3">
              Direito de acesso (Art. 18, II da LGPD). Baixe todos os seus dados em formato JSON.
              O link de download expira em 24 horas.
            </p>

            {exportUrl ? (
              <div className="flex items-center gap-3">
                <a
                  href={exportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Download size={14} />
                  Baixar arquivo JSON
                </a>
                <span className="text-xs text-gray-400">Expira em 24h</span>
              </div>
            ) : (
              <button
                onClick={handleExportMyData}
                disabled={isExporting}
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                <Download size={14} />
                {isExporting ? 'Gerando arquivo...' : 'Solicitar exportação'}
              </button>
            )}

            {exportError && (
              <p className="text-sm text-red-600 mt-2">{exportError}</p>
            )}
          </div>
        </div>
      </div>

      {/* Legal notice */}
      <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
        <div className="flex items-start gap-3">
          <Shield size={18} className="text-gray-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-gray-500">
            <p className="font-medium text-gray-600 mb-1">Seus direitos como titular de dados (LGPD)</p>
            <p>
              A exclusão de dados de um contato específico (direito ao esquecimento) deve ser solicitada pelo
              administrador da organização na tela de detalhes do contato. Para mais informações, entre em
              contato com o DPO da sua organização.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
