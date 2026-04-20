import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus, Trash2 } from 'lucide-react'
import type {
  Automation,
  AutomationCondition,
  AutomationAction,
  CreateAutomationInput,
} from '../../types/automation'

interface RuleBuilderProps {
  automation: Automation | null
  onSave: (data: CreateAutomationInput) => Promise<void>
  onClose: () => void
}

const TRIGGER_OPTIONS: { value: string; label: string }[] = [
  { value: 'message_received', label: 'Mensagem recebida' },
  { value: 'conversation_started', label: 'Conversa iniciada' },
  { value: 'conversation_closed', label: 'Conversa fechada' },
  { value: 'tag_added', label: 'Tag adicionada' },
  { value: 'tag_removed', label: 'Tag removida' },
  { value: 'agent_assigned', label: 'Agente atribuído' },
  { value: 'agent_unassigned', label: 'Agente removido' },
  { value: 'idle_timeout', label: 'Timeout inativo' },
  { value: 'keyword_match', label: 'Palavra-chave detectada' },
]

const CONDITION_FIELDS: { value: string; label: string }[] = [
  { value: 'channel_type', label: 'Canal' },
  { value: 'contact_tag', label: 'Tag do contato' },
  { value: 'message_content', label: 'Conteúdo da mensagem' },
  { value: 'assigned_to', label: 'Atribuído a' },
  { value: 'status', label: 'Status' },
]

const OPERATORS: { value: AutomationCondition['operator']; label: string }[] = [
  { value: 'equals', label: 'é igual a' },
  { value: 'not_equals', label: 'não é igual a' },
  { value: 'contains', label: 'contém' },
  { value: 'not_contains', label: 'não contém' },
]

const ACTION_TYPES: { value: AutomationAction['type']; label: string }[] = [
  { value: 'assign_agent', label: 'Atribuir agente' },
  { value: 'assign_team', label: 'Atribuir equipe' },
  { value: 'add_tag', label: 'Adicionar tag' },
  { value: 'remove_tag', label: 'Remover tag' },
  { value: 'change_status', label: 'Alterar status' },
  { value: 'send_canned_response', label: 'Enviar resposta pronta' },
  { value: 'create_deal', label: 'Criar negócio' },
  { value: 'fire_webhook', label: 'Disparar webhook' },
]

const DEFAULT_CONDITION: AutomationCondition = {
  field: 'channel_type',
  operator: 'equals',
  value: '',
  logic: 'AND',
}

const DEFAULT_ACTION: AutomationAction = {
  type: 'add_tag',
  params: {},
}

function ActionParamFields({
  action,
  onChange,
}: {
  action: AutomationAction
  onChange: (params: Record<string, unknown>) => void
}) {
  switch (action.type) {
    case 'add_tag':
    case 'remove_tag':
      return (
        <input
          type="text"
          value={(action.params.tag as string) ?? ''}
          onChange={(e) => onChange({ tag: e.target.value })}
          placeholder="Nome da tag"
          className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-indigo-400"
        />
      )
    case 'change_status':
      return (
        <select
          value={(action.params.status as string) ?? 'open'}
          onChange={(e) => onChange({ status: e.target.value })}
          className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-indigo-400"
        >
          <option value="open">Aberto</option>
          <option value="pending">Pendente</option>
          <option value="closed">Fechado</option>
        </select>
      )
    case 'assign_agent':
      return (
        <input
          type="text"
          value={(action.params.agent_id as string) ?? ''}
          onChange={(e) => onChange({ agent_id: e.target.value })}
          placeholder="ID do agente"
          className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-indigo-400"
        />
      )
    case 'assign_team':
      return (
        <input
          type="text"
          value={(action.params.team_id as string) ?? ''}
          onChange={(e) => onChange({ team_id: e.target.value })}
          placeholder="ID da equipe"
          className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-indigo-400"
        />
      )
    case 'fire_webhook':
      return (
        <input
          type="url"
          value={(action.params.url as string) ?? ''}
          onChange={(e) => onChange({ url: e.target.value, method: 'POST' })}
          placeholder="https://..."
          className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-indigo-400"
        />
      )
    default:
      return (
        <input
          type="text"
          value={(action.params.value as string) ?? ''}
          onChange={(e) => onChange({ value: e.target.value })}
          placeholder="Valor"
          className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-indigo-400"
        />
      )
  }
}

export function RuleBuilder({ automation, onSave, onClose }: RuleBuilderProps) {
  const [name, setName] = useState(automation?.name ?? '')
  const [triggerEvent, setTriggerEvent] = useState(automation?.trigger_event ?? 'message_received')
  const [conditions, setConditions] = useState<AutomationCondition[]>(
    automation?.conditions?.length ? automation.conditions : [{ ...DEFAULT_CONDITION }]
  )
  const [actions, setActions] = useState<AutomationAction[]>(
    automation?.actions?.length ? automation.actions : [{ ...DEFAULT_ACTION }]
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function updateCondition(i: number, patch: Partial<AutomationCondition>) {
    setConditions((prev) => prev.map((c, idx) => (idx === i ? { ...c, ...patch } : c)))
  }

  function removeCondition(i: number) {
    setConditions((prev) => prev.filter((_, idx) => idx !== i))
  }

  function updateAction(i: number, patch: Partial<AutomationAction>) {
    setActions((prev) => prev.map((a, idx) => (idx === i ? { ...a, ...patch } : a)))
  }

  function removeAction(i: number) {
    setActions((prev) => prev.filter((_, idx) => idx !== i))
  }

  async function handleSave() {
    if (!name.trim()) {
      setError('Informe um nome para a automação.')
      return
    }
    if (actions.length === 0) {
      setError('Adicione pelo menos uma ação.')
      return
    }
    setError('')
    setSaving(true)
    try {
      await onSave({
        name: name.trim(),
        trigger_event: triggerEvent,
        conditions,
        actions,
        is_active: automation?.is_active ?? true,
      })
      onClose()
    } catch {
      setError('Erro ao salvar automação.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 z-50 flex items-start justify-center p-6 overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        className="bg-white rounded-2xl shadow-xl w-full max-w-xl my-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">
            {automation ? 'Editar automação' : 'Nova automação'}
          </h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400">
            <X size={16} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          {/* Nome */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              Nome
            </label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Atribuir agente em nova conversa WhatsApp"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
            />
          </div>

          {/* Gatilho */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              Quando (gatilho)
            </label>
            <select
              value={triggerEvent}
              onChange={(e) => setTriggerEvent(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
            >
              {TRIGGER_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {/* Condições */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Condições (opcionais)
              </label>
              <button
                onClick={() => setConditions((prev) => [...prev, { ...DEFAULT_CONDITION }])}
                className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
              >
                <Plus size={12} />
                Adicionar
              </button>
            </div>
            <div className="space-y-2">
              {conditions.map((cond, i) => (
                <div key={i} className="flex items-center gap-2">
                  {i > 0 && (
                    <select
                      value={cond.logic}
                      onChange={(e) =>
                        updateCondition(i, { logic: e.target.value as 'AND' | 'OR' })
                      }
                      className="w-16 px-1.5 py-1.5 border border-gray-200 rounded-lg text-xs outline-none"
                    >
                      <option value="AND">E</option>
                      <option value="OR">OU</option>
                    </select>
                  )}
                  {i === 0 && <div className="w-16 text-xs text-gray-400 text-center">Se</div>}
                  <select
                    value={cond.field}
                    onChange={(e) => updateCondition(i, { field: e.target.value })}
                    className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-indigo-400"
                  >
                    {CONDITION_FIELDS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={cond.operator}
                    onChange={(e) =>
                      updateCondition(i, { operator: e.target.value as AutomationCondition['operator'] })
                    }
                    className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-indigo-400"
                  >
                    {OPERATORS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={String(cond.value)}
                    onChange={(e) => updateCondition(i, { value: e.target.value })}
                    placeholder="Valor"
                    className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-indigo-400"
                  />
                  <button
                    onClick={() => removeCondition(i)}
                    className="p-1.5 hover:bg-red-50 hover:text-red-500 rounded-lg text-gray-300"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              {conditions.length === 0 && (
                <p className="text-xs text-gray-400 italic">
                  Sem condições — a automação executa para qualquer evento.
                </p>
              )}
            </div>
          </div>

          {/* Ações */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Ações
              </label>
              <button
                onClick={() => setActions((prev) => [...prev, { ...DEFAULT_ACTION }])}
                className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
              >
                <Plus size={12} />
                Adicionar
              </button>
            </div>
            <div className="space-y-2">
              {actions.map((action, i) => (
                <div key={i} className="flex items-center gap-2">
                  <select
                    value={action.type}
                    onChange={(e) =>
                      updateAction(i, {
                        type: e.target.value as AutomationAction['type'],
                        params: {},
                      })
                    }
                    className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-indigo-400"
                  >
                    {ACTION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <ActionParamFields
                    action={action}
                    onChange={(params) => updateAction(i, { params })}
                  />
                  <button
                    onClick={() => removeAction(i)}
                    className="p-1.5 hover:bg-red-50 hover:text-red-500 rounded-lg text-gray-300"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              {actions.length === 0 && (
                <p className="text-xs text-red-400 italic">Adicione pelo menos uma ação.</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Salvando...' : 'Salvar automação'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
