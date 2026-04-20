import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Edit2, Trash2, Trophy, XCircle, DollarSign, Calendar, User, Building2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useUpdateDeal, useCloseDeal, useDeleteDeal } from '../../hooks/useDeals'
import type { Deal, PipelineStage } from '../../types'

interface DealDrawerProps {
  deal: Deal | null
  isOpen: boolean
  stages: PipelineStage[]
  onClose: () => void
}

const SLIDE_VARIANTS = {
  hidden: { x: '100%', opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { type: 'spring', stiffness: 120, damping: 18 },
  },
  exit: {
    x: '100%',
    opacity: 0,
    transition: { type: 'spring', stiffness: 120, damping: 18 },
  },
}

export function DealDrawer({ deal, isOpen, stages, onClose }: DealDrawerProps) {
  const updateDeal = useUpdateDeal()
  const closeDeal = useCloseDeal()
  const deleteDeal = useDeleteDeal()

  const [editingField, setEditingField] = useState<string | null>(null)
  const [fieldValue, setFieldValue] = useState('')
  const [showCloseModal, setShowCloseModal] = useState(false)
  const [closeOutcome, setCloseOutcome] = useState<'won' | 'lost'>('won')
  const [closeReason, setCloseReason] = useState('')

  function startEdit(field: string, value: string) {
    setEditingField(field)
    setFieldValue(value)
  }

  async function saveField(field: string) {
    if (!deal) return
    const update: Record<string, unknown> = { id: deal.id }
    if (field === 'value') {
      update.value = fieldValue ? parseFloat(fieldValue) : null
    } else {
      update[field] = fieldValue
    }
    await updateDeal.mutateAsync(update as Parameters<typeof updateDeal.mutateAsync>[0])
    setEditingField(null)
  }

  function handleKeyDown(e: React.KeyboardEvent, field: string) {
    if (e.key === 'Enter') saveField(field)
    if (e.key === 'Escape') setEditingField(null)
  }

  async function handleStageChange(stageId: string) {
    if (!deal) return
    await updateDeal.mutateAsync({ id: deal.id, stage_id: stageId })
  }

  async function handleCloseDeal() {
    if (!deal) return
    const wonStage = stages.find((s) => s.type === 'won')
    const lostStage = stages.find((s) => s.type === 'lost')
    const stageId =
      closeOutcome === 'won'
        ? (wonStage?.id ?? deal.stage_id)
        : (lostStage?.id ?? deal.stage_id)
    await closeDeal.mutateAsync({
      id: deal.id,
      outcome: closeOutcome,
      outcomeReason: closeReason || undefined,
      stageId,
    })
    setShowCloseModal(false)
    onClose()
  }

  async function handleDelete() {
    if (!deal || !confirm('Excluir este negócio?')) return
    await deleteDeal.mutateAsync(deal.id)
    onClose()
  }

  const currentStage = stages.find((s) => s.id === deal?.stage_id)
  const isClosed = !!deal?.outcome

  return (
    <AnimatePresence>
      {isOpen && deal && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 z-40"
          />

          {/* Drawer */}
          <motion.div
            variants={SLIDE_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed right-0 top-0 h-full w-[480px] bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: currentStage?.color ?? '#6B7280' }}
                />
                <span className="text-sm font-medium text-gray-500">{currentStage?.name}</span>
                {deal.outcome && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      deal.outcome === 'won'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {deal.outcome === 'won' ? 'Ganho' : 'Perdido'}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {!isClosed && (
                  <button
                    onClick={() => setShowCloseModal(true)}
                    className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  >
                    <Trophy size={12} />
                    Fechar negócio
                  </button>
                )}
                <button
                  onClick={handleDelete}
                  className="p-1.5 hover:bg-red-50 hover:text-red-500 rounded-lg text-gray-400 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Title */}
              {editingField === 'title' ? (
                <input
                  autoFocus
                  value={fieldValue}
                  onChange={(e) => setFieldValue(e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, 'title')}
                  onBlur={() => saveField('title')}
                  className="w-full text-xl font-semibold text-gray-900 border-b border-indigo-400 outline-none bg-transparent"
                />
              ) : (
                <button
                  onClick={() => startEdit('title', deal.title)}
                  className="text-xl font-semibold text-gray-900 hover:text-indigo-600 flex items-center gap-1 group w-full text-left"
                >
                  {deal.title}
                  <Edit2 size={12} className="opacity-0 group-hover:opacity-50 flex-shrink-0" />
                </button>
              )}

              {/* Value */}
              <div className="flex items-center gap-2">
                <DollarSign size={16} className="text-green-600 flex-shrink-0" />
                {editingField === 'value' ? (
                  <input
                    autoFocus
                    type="number"
                    value={fieldValue}
                    onChange={(e) => setFieldValue(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 'value')}
                    onBlur={() => saveField('value')}
                    className="text-lg font-bold text-green-600 border-b border-indigo-400 outline-none bg-transparent w-32"
                  />
                ) : (
                  <button
                    onClick={() => startEdit('value', (deal.value ?? '').toString())}
                    className="text-lg font-bold text-green-600 hover:text-green-700 flex items-center gap-1 group"
                  >
                    {deal.value != null
                      ? new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: deal.currency ?? 'BRL',
                        }).format(deal.value)
                      : 'Sem valor'}
                    <Edit2 size={11} className="opacity-0 group-hover:opacity-50" />
                  </button>
                )}
              </div>

              {/* Stage select */}
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">
                  Estágio
                </label>
                <select
                  value={deal.stage_id}
                  onChange={(e) => handleStageChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 outline-none"
                >
                  {stages.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Expected close date */}
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 flex items-center gap-1">
                  <Calendar size={12} />
                  Previsão de fechamento
                </label>
                <input
                  type="date"
                  value={deal.expected_close_date?.split('T')[0] ?? ''}
                  onChange={(e) =>
                    updateDeal.mutate({
                      id: deal.id,
                      expected_close_date: e.target.value || null,
                    })
                  }
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 outline-none"
                />
              </div>

              {/* Linked contact / company */}
              {(deal.contact_id || deal.company_id) && (
                <div className="grid grid-cols-2 gap-3">
                  {deal.contact_id && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                        <User size={11} />
                        Contato
                      </div>
                      <span className="text-sm font-medium text-gray-900 truncate block">
                        {deal.contact_id}
                      </span>
                    </div>
                  )}
                  {deal.company_id && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                        <Building2 size={11} />
                        Empresa
                      </div>
                      <span className="text-sm font-medium text-gray-900 truncate block">
                        {deal.company_id}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Outcome reason (if closed) */}
              {deal.outcome && deal.outcome_reason && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
                    Motivo
                  </div>
                  <p className="text-sm text-gray-700">{deal.outcome_reason}</p>
                </div>
              )}

              {/* Tags */}
              {deal.tags?.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                    Tags
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {deal.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Timestamps */}
              <div className="pt-3 border-t border-gray-50 text-xs text-gray-400 space-y-1">
                <div>
                  Criado:{' '}
                  {format(parseISO(deal.created_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                </div>
                <div>
                  Atualizado:{' '}
                  {format(parseISO(deal.updated_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Close deal modal */}
          <AnimatePresence>
            {showCloseModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/40 z-60 flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Fechar negócio</h3>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <button
                      onClick={() => setCloseOutcome('won')}
                      className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 font-medium text-sm transition-colors ${
                        closeOutcome === 'won'
                          ? 'border-green-500 bg-green-50 text-green-700'
                          : 'border-gray-200 text-gray-500 hover:border-gray-300'
                      }`}
                    >
                      <Trophy size={16} />
                      Ganho
                    </button>
                    <button
                      onClick={() => setCloseOutcome('lost')}
                      className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 font-medium text-sm transition-colors ${
                        closeOutcome === 'lost'
                          ? 'border-red-500 bg-red-50 text-red-700'
                          : 'border-gray-200 text-gray-500 hover:border-gray-300'
                      }`}
                    >
                      <XCircle size={16} />
                      Perdido
                    </button>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Motivo (opcional)
                    </label>
                    <input
                      type="text"
                      value={closeReason}
                      onChange={(e) => setCloseReason(e.target.value)}
                      placeholder={
                        closeOutcome === 'won' ? 'Ex: Proposta aceita' : 'Ex: Preço, concorrência...'
                      }
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 outline-none"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowCloseModal(false)}
                      className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleCloseDeal}
                      disabled={closeDeal.isPending}
                      className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-white transition-colors disabled:opacity-50 ${
                        closeOutcome === 'won'
                          ? 'bg-green-600 hover:bg-green-700'
                          : 'bg-red-600 hover:bg-red-700'
                      }`}
                    >
                      {closeDeal.isPending
                        ? 'Salvando...'
                        : closeOutcome === 'won'
                        ? 'Marcar como ganho'
                        : 'Marcar como perdido'}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  )
}
