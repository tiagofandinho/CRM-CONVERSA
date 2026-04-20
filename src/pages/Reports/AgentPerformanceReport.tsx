import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { formatDuration } from '../../lib/formatters'

interface AgentPerformanceReportProps {
  startDate: string
  endDate: string
  organizationId: string
}

interface AgentRow {
  agent_id: string
  full_name: string
  conversations_handled: number
  avg_first_response_minutes: number | null
  avg_resolution_minutes: number | null
  sla_met_rate: number | null
}

export function AgentPerformanceReport({ startDate, endDate, organizationId }: AgentPerformanceReportProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['report_agent_performance', organizationId, startDate, endDate],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_agent_performance', {
        org_id: organizationId,
        start_date: startDate,
        end_date: endDate,
      })
      if (error) throw error
      return data as AgentRow[]
    },
    enabled: !!organizationId && !!startDate && !!endDate,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return <div className="text-center py-8 text-red-500 text-sm">Erro ao carregar dados</div>
  }

  return (
    <div>
      <div className="mb-4">
        <h3 className="font-semibold text-gray-900">Desempenho por agente</h3>
        <p className="text-sm text-gray-400">Métricas individuais de atendimento</p>
      </div>

      {(data?.length ?? 0) > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-400 uppercase pb-3 pr-4">Agente</th>
                <th className="text-right text-xs font-semibold text-gray-400 uppercase pb-3 px-4">Conversas</th>
                <th className="text-right text-xs font-semibold text-gray-400 uppercase pb-3 px-4">TM 1ª Resp.</th>
                <th className="text-right text-xs font-semibold text-gray-400 uppercase pb-3 px-4">TM Resolução</th>
                <th className="text-right text-xs font-semibold text-gray-400 uppercase pb-3 pl-4">SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(data ?? []).map((row) => (
                <tr key={row.agent_id}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                        {row.full_name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()}
                      </div>
                      <span className="font-medium text-gray-900">{row.full_name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900">
                    {row.conversations_handled.toLocaleString('pt-BR')}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-600">
                    {row.avg_first_response_minutes != null
                      ? formatDuration(row.avg_first_response_minutes)
                      : '—'}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-600">
                    {row.avg_resolution_minutes != null
                      ? formatDuration(row.avg_resolution_minutes)
                      : '—'}
                  </td>
                  <td className="py-3 pl-4 text-right">
                    {row.sla_met_rate != null ? (
                      <span className={`font-semibold ${
                        row.sla_met_rate >= 0.9 ? 'text-green-600'
                        : row.sla_met_rate >= 0.7 ? 'text-yellow-600'
                        : 'text-red-600'
                      }`}>
                        {(row.sla_met_rate * 100).toFixed(0)}%
                      </span>
                    ) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
          Sem dados para o período selecionado
        </div>
      )}
    </div>
  )
}
