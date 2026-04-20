import { useState } from 'react'
import { format, subDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Calendar } from 'lucide-react'
import { ConversationVolumeReport } from './ConversationVolumeReport'
import { AgentPerformanceReport } from './AgentPerformanceReport'
import { PipelineReport } from './PipelineReport'
import { useAuthStore } from '../../stores/authStore'

type ReportTab = 'volume' | 'agents' | 'pipeline'

const TABS: { id: ReportTab; label: string }[] = [
  { id: 'volume', label: 'Volume de conversas' },
  { id: 'agents', label: 'Desempenho de agentes' },
  { id: 'pipeline', label: 'Pipeline' },
]

const DATE_PRESETS = [
  { label: '7 dias', days: 7 },
  { label: '30 dias', days: 30 },
  { label: '90 dias', days: 90 },
]

export function ReportsPage() {
  const organization = useAuthStore((s) => s.organization)
  const [activeTab, setActiveTab] = useState<ReportTab>('volume')
  const [preset, setPreset] = useState(30)

  const endDate = format(new Date(), 'yyyy-MM-dd')
  const startDate = format(subDays(new Date(), preset), 'yyyy-MM-dd')

  const orgId = organization?.id ?? ''

  if (!orgId) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        Organização não encontrada
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-sm text-gray-400 mt-1">Análises e métricas do seu negócio</p>
        </div>

        {/* Date range picker */}
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-gray-400" />
          <div className="flex gap-1">
            {DATE_PRESETS.map((p) => (
              <button
                key={p.days}
                onClick={() => setPreset(p.days)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  preset === p.days
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-gray-400">
            {format(subDays(new Date(), preset), 'dd/MM', { locale: ptBR })} — {format(new Date(), 'dd/MM', { locale: ptBR })}
          </span>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 border-b border-gray-100">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Report content */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        {activeTab === 'volume' && (
          <ConversationVolumeReport startDate={startDate} endDate={endDate} organizationId={orgId} />
        )}
        {activeTab === 'agents' && (
          <AgentPerformanceReport startDate={startDate} endDate={endDate} organizationId={orgId} />
        )}
        {activeTab === 'pipeline' && (
          <PipelineReport startDate={startDate} endDate={endDate} organizationId={orgId} />
        )}
      </div>
    </div>
  )
}
