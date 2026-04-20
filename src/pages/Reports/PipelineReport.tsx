import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { FunnelChart, Funnel, Cell, Tooltip, ResponsiveContainer, PieChart, Pie, Legend } from 'recharts'
import { supabase } from '../../lib/supabase'
import { usePipelines } from '../../hooks/usePipelineSettings'

interface PipelineReportProps {
  startDate: string
  endDate: string
  organizationId: string
}

interface PipelineMetricsRow {
  stage_id: string
  stage_name: string
  stage_color: string
  deal_count: number
  total_value: number
  won_count: number
  lost_count: number
  conversion_rate: number | null
}

export function PipelineReport({ startDate, endDate, organizationId }: PipelineReportProps) {
  const { data: pipelines } = usePipelines()
  const [selectedPipelineId, setSelectedPipelineId] = useState<string>('')

  const activePipelineId = selectedPipelineId || pipelines?.[0]?.id || ''

  const { data, isLoading, error } = useQuery({
    queryKey: ['report_pipeline_metrics', organizationId, activePipelineId, startDate, endDate],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_pipeline_metrics', {
        org_id: organizationId,
        pipeline_id: activePipelineId,
        start_date: startDate,
        end_date: endDate,
      })
      if (error) throw error
      return data as PipelineMetricsRow[]
    },
    enabled: !!organizationId && !!activePipelineId && !!startDate && !!endDate,
  })

  const totalDeals = (data ?? []).reduce((sum, r) => sum + r.deal_count, 0)
  const totalValue = (data ?? []).reduce((sum, r) => sum + r.total_value, 0)
  const totalWon = (data ?? []).reduce((sum, r) => sum + r.won_count, 0)
  const totalLost = (data ?? []).reduce((sum, r) => sum + r.lost_count, 0)

  const winLossData = [
    { name: 'Ganhos', value: totalWon, fill: '#22c55e' },
    { name: 'Perdidos', value: totalLost, fill: '#ef4444' },
  ].filter((d) => d.value > 0)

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
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-900">Pipeline</h3>
          <p className="text-sm text-gray-400">Funil de vendas e conversões</p>
        </div>
        {pipelines && pipelines.length > 1 && (
          <select
            value={activePipelineId}
            onChange={(e) => setSelectedPipelineId(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-indigo-400"
          >
            {pipelines.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total deals', value: totalDeals.toLocaleString('pt-BR'), color: 'text-gray-900' },
          { label: 'Valor total', value: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact' }).format(totalValue), color: 'text-indigo-600' },
          { label: 'Ganhos', value: totalWon.toLocaleString('pt-BR'), color: 'text-green-600' },
          { label: 'Perdidos', value: totalLost.toLocaleString('pt-BR'), color: 'text-red-600' },
        ].map((card) => (
          <div key={card.label} className="bg-gray-50 rounded-xl p-3 text-center">
            <div className={`text-xl font-bold ${card.color}`}>{card.value}</div>
            <div className="text-xs text-gray-400 mt-0.5">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Stage breakdown table */}
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Por etapa</h4>
          {(data?.length ?? 0) > 0 ? (
            <div className="space-y-2">
              {(data ?? []).map((row) => (
                <div key={row.stage_id} className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: row.stage_color }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-0.5">
                      <span className="text-xs font-medium text-gray-700 truncate">{row.stage_name}</span>
                      <span className="text-xs font-semibold text-gray-900 ml-2">{row.deal_count}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full"
                        style={{
                          width: `${totalDeals > 0 ? (row.deal_count / totalDeals) * 100 : 0}%`,
                          backgroundColor: row.stage_color,
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0 w-16 text-right">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact' }).format(row.total_value)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400 text-sm">Sem dados</div>
          )}
        </div>

        {/* Win/loss pie chart */}
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Ganhos vs. Perdidos</h4>
          {winLossData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={winLossData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {winLossData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
              Sem negócios fechados no período
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
