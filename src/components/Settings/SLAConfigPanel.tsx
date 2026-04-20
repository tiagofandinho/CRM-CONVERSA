import { useState } from 'react'
import { Clock, Check, X } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import type { Channel } from '../../types'

interface SLAConfigPanelProps {
  channel: Channel
  onClose?: () => void
}

function minutesToLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  if (minutes % 60 === 0) return `${minutes / 60}h`
  return `${Math.floor(minutes / 60)}h ${minutes % 60}min`
}

const QUICK_OPTIONS = [15, 30, 60, 120, 240, 480, 1440]

export function SLAConfigPanel({ channel, onClose }: SLAConfigPanelProps) {
  const queryClient = useQueryClient()

  const [firstResponse, setFirstResponse] = useState(channel.sla_first_response_minutes)
  const [resolution, setResolution] = useState(channel.sla_resolution_minutes)

  const updateSLA = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from('channels')
        .update({
          sla_first_response_minutes: firstResponse,
          sla_resolution_minutes: resolution,
          updated_at: new Date().toISOString(),
        })
        .eq('id', channel.id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channels'] })
      onClose?.()
    },
  })

  return (
    <div className="bg-white border border-indigo-200 rounded-xl p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Clock size={15} className="text-indigo-600" />
        <h4 className="text-sm font-semibold text-gray-900">Configurar SLA — {channel.name}</h4>
        {onClose && (
          <button onClick={onClose} className="ml-auto p-1 text-gray-400 hover:text-gray-600 rounded">
            <X size={14} />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* First response */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-2">1ª resposta</label>
          <div className="flex flex-wrap gap-1 mb-2">
            {QUICK_OPTIONS.map((v) => (
              <button
                key={v}
                onClick={() => setFirstResponse(v)}
                className={`text-xs px-2 py-1 rounded-full border transition-colors ${
                  firstResponse === v
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'
                }`}
              >
                {minutesToLabel(v)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              value={firstResponse}
              onChange={(e) => setFirstResponse(Math.max(1, parseInt(e.target.value) || 0))}
              className="w-20 text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-indigo-400"
              min={1}
            />
            <span className="text-xs text-gray-400">minutos</span>
            <span className="text-xs text-indigo-600 ml-1">= {minutesToLabel(firstResponse)}</span>
          </div>
        </div>

        {/* Resolution */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-2">Resolução</label>
          <div className="flex flex-wrap gap-1 mb-2">
            {QUICK_OPTIONS.map((v) => (
              <button
                key={v}
                onClick={() => setResolution(v)}
                className={`text-xs px-2 py-1 rounded-full border transition-colors ${
                  resolution === v
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'
                }`}
              >
                {minutesToLabel(v)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              value={resolution}
              onChange={(e) => setResolution(Math.max(1, parseInt(e.target.value) || 0))}
              className="w-20 text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-indigo-400"
              min={1}
            />
            <span className="text-xs text-gray-400">minutos</span>
            <span className="text-xs text-indigo-600 ml-1">= {minutesToLabel(resolution)}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <p className="text-xs text-gray-400">
          SLA é calculado automaticamente pelo servidor. Tempo de fila excluído fora do horário de atendimento.
        </p>
        <button
          onClick={() => updateSLA.mutate()}
          disabled={updateSLA.isPending}
          className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex-shrink-0 ml-3"
        >
          <Check size={14} />
          {updateSLA.isPending ? 'Salvando...' : 'Salvar SLA'}
        </button>
      </div>

      {updateSLA.isError && (
        <p className="text-xs text-red-500">Erro ao salvar. Tente novamente.</p>
      )}
    </div>
  )
}
