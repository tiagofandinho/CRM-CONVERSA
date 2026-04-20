import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { supabase } from '../../lib/supabase'

interface ConversationVolumeReportProps {
  startDate: string
  endDate: string
  organizationId: string
}

export function ConversationVolumeReport({ startDate, endDate, organizationId }: ConversationVolumeReportProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['report_conversation_volume', organizationId, startDate, endDate],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_conversation_volume', {
        org_id: organizationId,
        start_date: startDate,
        end_date: endDate,
      })
      if (error) throw error
      return data as { date: string; channel_type: string; count: number }[]
    },
    enabled: !!organizationId && !!startDate && !!endDate,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return <div className="text-center py-8 text-red-500 text-sm">Erro ao carregar dados</div>
  }

  // Group by date
  const byDate: Record<string, Record<string, number>> = {}
  const channels = new Set<string>()

  for (const row of data ?? []) {
    if (!byDate[row.date]) byDate[row.date] = {}
    byDate[row.date][row.channel_type] = row.count
    channels.add(row.channel_type)
  }

  const chartData = Object.entries(byDate).map(([date, channelCounts]) => ({
    date: format(parseISO(date), 'dd/MM', { locale: ptBR }),
    ...channelCounts,
  }))

  const CHANNEL_COLORS: Record<string, string> = {
    whatsapp: '#22c55e',
    instagram: '#ec4899',
    email: '#3b82f6',
    facebook: '#1d4ed8',
    google_business: '#ef4444',
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-900">Volume de conversas</h3>
          <p className="text-sm text-gray-400">Por canal e data</p>
        </div>
        <div className="text-2xl font-bold text-gray-900">
          {(data ?? []).reduce((sum, r) => sum + r.count, 0).toLocaleString('pt-BR')}
          <span className="text-sm font-normal text-gray-400 ml-1">total</span>
        </div>
      </div>

      {chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              labelStyle={{ fontWeight: 600 }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {Array.from(channels).map((ch) => (
              <Bar
                key={ch}
                dataKey={ch}
                name={ch}
                stackId="a"
                fill={CHANNEL_COLORS[ch] ?? '#6366f1'}
                radius={ch === Array.from(channels).pop() ? [4, 4, 0, 0] : undefined}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
          Sem dados para o período selecionado
        </div>
      )}
    </div>
  )
}
