import { useState } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverlay,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion, AnimatePresence } from 'framer-motion'
import { DollarSign, User, Calendar, TrendingUp } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useDeals, useMoveDeal } from '../../hooks/useDeals'
import type { Deal, PipelineStage } from '../../types'

interface PipelineBoardProps {
  pipelineId: string
  stages: PipelineStage[]
  onDealClick?: (deal: Deal) => void
}

const SPRING = { type: 'spring', stiffness: 200, damping: 28 } as const

export function PipelineBoard({ pipelineId, stages, onDealClick }: PipelineBoardProps) {
  const { data: dealsData } = useDeals(pipelineId)
  const moveDeal = useMoveDeal()
  const [activeDealId, setActiveDealId] = useState<string | null>(null)

  const deals = dealsData ?? []

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  function getDealsByStage(stageId: string) {
    return deals.filter((d) => d.stage_id === stageId).sort((a, b) => a.stage_order - b.stage_order)
  }

  function getStageTotal(stageId: string) {
    return getDealsByStage(stageId).reduce((sum, d) => sum + (d.value ?? 0), 0)
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveDealId(event.active.id as string)
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveDealId(null)

    if (!over) return

    const dealId = active.id as string
    const overId = over.id as string

    // Determine target stage: if dropping on a stage column header, use that stage
    // If dropping on another deal, use that deal's stage
    const targetStage = stages.find((s) => s.id === overId)
    const targetDeal = deals.find((d) => d.id === overId)

    const targetStageId = targetStage?.id ?? targetDeal?.stage_id
    if (!targetStageId) return

    const deal = deals.find((d) => d.id === dealId)
    if (!deal || deal.stage_id === targetStageId) return

    moveDeal.mutate({ dealId, stageId: targetStageId, order: 0 })
  }

  const activeDeal = deals.find((d) => d.id === activeDealId)

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-3 h-full overflow-x-auto pb-4">
        {stages.map((stage) => {
          const stageDeals = getDealsByStage(stage.id)
          const total = getStageTotal(stage.id)

          return (
            <div key={stage.id} className="flex-shrink-0 w-72">
              {/* Column header */}
              <div className="flex items-center justify-between mb-2 px-1">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: stage.color }}
                  />
                  <span className="text-sm font-semibold text-gray-700">{stage.name}</span>
                  <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">
                    {stageDeals.length}
                  </span>
                </div>
                <span className="text-xs text-gray-400">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact' }).format(total)}
                </span>
              </div>

              {/* Droppable column */}
              <SortableContext
                id={stage.id}
                items={stageDeals.map((d) => d.id)}
                strategy={verticalListSortingStrategy}
              >
                <div
                  className="bg-gray-50 rounded-xl p-2 min-h-[200px] space-y-2"
                >
                  <AnimatePresence>
                    {stageDeals.map((deal) => (
                      <SortableDealCard
                        key={deal.id}
                        deal={deal}
                        onClick={() => onDealClick?.(deal)}
                        isDragging={deal.id === activeDealId}
                      />
                    ))}
                  </AnimatePresence>

                  {stageDeals.length === 0 && (
                    <div className="flex items-center justify-center h-16 border-2 border-dashed border-gray-200 rounded-lg text-xs text-gray-400">
                      Solte aqui
                    </div>
                  )}
                </div>
              </SortableContext>
            </div>
          )
        })}
      </div>

      <DragOverlay>
        {activeDeal && (
          <div className="opacity-90 rotate-2">
            <DealCardContent deal={activeDeal} isDragging />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}

interface SortableDealCardProps {
  deal: Deal
  onClick: () => void
  isDragging: boolean
}

function SortableDealCard({ deal, onClick, isDragging }: SortableDealCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: deal.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.4 : 1,
  }

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      layoutId={deal.id}
      transition={SPRING}
      {...attributes}
      {...listeners}
    >
      <DealCardContent deal={deal} onClick={onClick} isDragging={isDragging} />
    </motion.div>
  )
}

interface DealCardContentProps {
  deal: Deal
  onClick?: () => void
  isDragging?: boolean
}

function DealCardContent({ deal, onClick, isDragging }: DealCardContentProps) {
  const isOverdue = deal.expected_close_date && new Date(deal.expected_close_date) < new Date() && !deal.outcome

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl p-3 border cursor-grab active:cursor-grabbing transition-all select-none ${
        isDragging
          ? 'shadow-xl scale-105 border-indigo-300'
          : 'border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200'
      }`}
    >
      <div className="font-medium text-sm text-gray-900 mb-2 leading-tight">{deal.title}</div>

      <div className="space-y-1.5">
        {deal.value !== null && (
          <div className="flex items-center gap-1.5 text-xs text-green-700 font-medium">
            <DollarSign size={12} />
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: deal.currency ?? 'BRL' }).format(deal.value)}
          </div>
        )}

        {deal.expected_close_date && (
          <div className={`flex items-center gap-1.5 text-xs ${isOverdue ? 'text-red-500' : 'text-gray-500'}`}>
            <Calendar size={12} />
            {format(parseISO(deal.expected_close_date), 'dd MMM', { locale: ptBR })}
            {isOverdue && <span className="text-red-500">• atrasado</span>}
          </div>
        )}
      </div>

      {deal.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {deal.tags.map((tag) => (
            <span key={tag} className="text-[10px] bg-gray-50 text-gray-500 px-1.5 py-0.5 rounded-full border border-gray-100">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
