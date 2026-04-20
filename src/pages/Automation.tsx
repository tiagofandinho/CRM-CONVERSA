import { useState } from 'react'
import { Plus, Zap, ToggleLeft, ToggleRight, Trash2, Edit2, Loader2 } from 'lucide-react'
import { AnimatePresence } from 'framer-motion'
import {
  useAutomations,
  useCreateAutomation,
  useUpdateAutomation,
  useToggleAutomation,
  useDeleteAutomation,
} from '../hooks/useAutomations'
import { RuleBuilder } from '../components/Automations/RuleBuilder'
import type { Automation as AutomationType, CreateAutomationInput } from '../types/automation'

const TRIGGER_LABELS: Record<string, string> = {
  message_received: 'Mensagem recebida',
  conversation_started: 'Conversa iniciada',
  conversation_closed: 'Conversa fechada',
  tag_added: 'Tag adicionada',
  tag_removed: 'Tag removida',
  agent_assigned: 'Agente atribuído',
  agent_unassigned: 'Agente removido',
  idle_timeout: 'Timeout inativo',
  keyword_match: 'Palavra-chave detectada',
}

const ACTION_LABELS: Record<string, string> = {
  assign_agent: 'Atribuir agente',
  assign_team: 'Atribuir equipe',
  add_tag: 'Adicionar tag',
  remove_tag: 'Remover tag',
  change_status: 'Alterar status',
  send_canned_response: 'Enviar resposta pronta',
  create_deal: 'Criar negócio',
  fire_webhook: 'Disparar webhook',
}

export function Automation() {
  const { data: automations, isLoading } = useAutomations()
  const createAutomation = useCreateAutomation()
  const updateAutomation = useUpdateAutomation()
  const toggleAutomation = useToggleAutomation()
  const deleteAutomation = useDeleteAutomation()

  const [editing, setEditing] = useState<AutomationType | null | 'new'>( null)

  async function handleSave(data: CreateAutomationInput) {
    if (editing === 'new' || editing === null) {
      await createAutomation.mutateAsync(data)
    } else {
      await updateAutomation.mutateAsync({ id: editing.id, ...data })
    }
  }

  function handleDelete(id: string) {
    if (!confirm('Excluir esta automação?')) return
    deleteAutomation.mutate(id)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Automações</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Regras automáticas para conversas e contatos
          </p>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          <Plus size={16} />
          Nova automação
        </button>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-indigo-500" />
        </div>
      ) : !automations?.length ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4">
            <Zap size={28} className="text-indigo-400" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 mb-1">Nenhuma automação ainda</h3>
          <p className="text-sm text-gray-400 mb-5 max-w-xs">
            Crie regras para atribuir agentes, adicionar tags ou alterar status automaticamente.
          </p>
          <button
            onClick={() => setEditing('new')}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700"
          >
            <Plus size={15} />
            Criar primeira automação
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {automations.map((automation) => (
            <div
              key={automation.id}
              className="bg-white rounded-2xl border border-gray-100 p-4 flex items-start gap-4"
            >
              {/* Toggle */}
              <button
                onClick={() =>
                  toggleAutomation.mutate({ id: automation.id, isActive: !automation.is_active })
                }
                className={`mt-0.5 flex-shrink-0 transition-colors ${
                  automation.is_active ? 'text-indigo-600' : 'text-gray-300'
                }`}
              >
                {automation.is_active ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
              </button>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-gray-900 text-sm">{automation.name}</span>
                  {!automation.is_active && (
                    <span className="text-[10px] bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded-full font-medium">
                      Inativo
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                  <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                    {TRIGGER_LABELS[automation.trigger_event] ?? automation.trigger_event}
                  </span>

                  {automation.conditions?.length > 0 && (
                    <span className="text-gray-400">
                      {automation.conditions.length} condição{automation.conditions.length !== 1 ? 'ões' : ''}
                    </span>
                  )}

                  <span className="text-gray-300">→</span>

                  <div className="flex flex-wrap gap-1">
                    {automation.actions?.map((action, i) => (
                      <span
                        key={i}
                        className="bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium"
                      >
                        {ACTION_LABELS[action.type] ?? action.type}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => setEditing(automation)}
                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  onClick={() => handleDelete(automation.id)}
                  className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RuleBuilder modal */}
      <AnimatePresence>
        {editing !== null && (
          <RuleBuilder
            automation={editing === 'new' ? null : editing}
            onSave={handleSave}
            onClose={() => setEditing(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
