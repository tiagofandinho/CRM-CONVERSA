import { useState } from 'react'
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Plus, Pencil, Trash2, Check, X, ChevronDown, ChevronRight } from 'lucide-react'
import {
  usePipelines,
  useCreatePipeline,
  useUpdatePipeline,
  useDeletePipeline,
  useCreateStage,
  useUpdateStage,
  useDeleteStage,
  useReorderStages,
} from '../../hooks/usePipelineSettings'
import type { Pipeline, PipelineStage } from '../../types'

const STAGE_COLORS = [
  '#6B7280', '#0B5FFF', '#F59E0B', '#8B5CF6',
  '#EC4899', '#12B886', '#E53935', '#0EA5E9',
]

export function PipelinesPage() {
  const { data: pipelines = [], isLoading } = usePipelines()
  const createPipeline = useCreatePipeline()
  const [expanded, setExpanded] = useState<string | null>(null)
  const [newPipelineName, setNewPipelineName] = useState('')
  const [showNewPipeline, setShowNewPipeline] = useState(false)

  function handleCreatePipeline() {
    if (!newPipelineName.trim()) return
    createPipeline.mutate(newPipelineName.trim(), {
      onSuccess: (p) => {
        setNewPipelineName('')
        setShowNewPipeline(false)
        setExpanded(p.id)
      },
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Pipelines</h2>
          <p className="text-sm text-gray-500 mt-0.5">Gerencie seus funis de vendas e etapas</p>
        </div>
        <button
          onClick={() => setShowNewPipeline(true)}
          className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus size={15} />
          Novo pipeline
        </button>
      </div>

      {showNewPipeline && (
        <div className="bg-white border border-indigo-200 rounded-xl p-4 flex items-center gap-2">
          <input
            autoFocus
            value={newPipelineName}
            onChange={(e) => setNewPipelineName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleCreatePipeline(); if (e.key === 'Escape') setShowNewPipeline(false) }}
            placeholder="Nome do pipeline"
            className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-400"
          />
          <button onClick={handleCreatePipeline} disabled={createPipeline.isPending} className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">
            <Check size={15} />
          </button>
          <button onClick={() => setShowNewPipeline(false)} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg">
            <X size={15} />
          </button>
        </div>
      )}

      <div className="space-y-2">
        {pipelines.map((pipeline) => (
          <PipelineCard
            key={pipeline.id}
            pipeline={pipeline}
            isExpanded={expanded === pipeline.id}
            onToggle={() => setExpanded(expanded === pipeline.id ? null : pipeline.id)}
          />
        ))}
      </div>

      {pipelines.length === 0 && !showNewPipeline && (
        <div className="text-center py-12 text-gray-400 text-sm">
          Nenhum pipeline configurado. Crie o primeiro!
        </div>
      )}
    </div>
  )
}

function PipelineCard({ pipeline, isExpanded, onToggle }: {
  pipeline: Pipeline & { pipeline_stages?: PipelineStage[] }
  isExpanded: boolean
  onToggle: () => void
}) {
  const updatePipeline = useUpdatePipeline()
  const deletePipeline = useDeletePipeline()
  const createStage = useCreateStage()
  const reorderStages = useReorderStages()

  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(pipeline.name)
  const [showNewStage, setShowNewStage] = useState(false)
  const [newStageName, setNewStageName] = useState('')
  const [newStageColor, setNewStageColor] = useState(STAGE_COLORS[0])

  const stages = (pipeline.pipeline_stages ?? []).sort((a, b) => a.order - b.order)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  function handleSavePipeline() {
    if (!editName.trim()) return
    updatePipeline.mutate({ id: pipeline.id, name: editName.trim() })
    setIsEditing(false)
  }

  function handleCreateStage() {
    if (!newStageName.trim()) return
    createStage.mutate({
      pipeline_id: pipeline.id,
      name: newStageName.trim(),
      color: newStageColor,
      type: 'active',
      order: stages.length + 1,
    }, {
      onSuccess: () => {
        setNewStageName('')
        setNewStageColor(STAGE_COLORS[0])
        setShowNewStage(false)
      },
    })
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIdx = stages.findIndex((s) => s.id === active.id)
    const newIdx = stages.findIndex((s) => s.id === over.id)
    const reordered = arrayMove(stages, oldIdx, newIdx)
    reorderStages.mutate(reordered.map((s, i) => ({ id: s.id, order: i + 1 })))
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3">
        <button onClick={onToggle} className="text-gray-400 hover:text-gray-600">
          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>

        {isEditing ? (
          <input
            autoFocus
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSavePipeline(); if (e.key === 'Escape') setIsEditing(false) }}
            className="flex-1 text-sm font-medium border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-indigo-400"
          />
        ) : (
          <span className="flex-1 text-sm font-medium text-gray-900">
            {pipeline.name}
            {pipeline.is_default && <span className="ml-2 text-xs text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">Padrão</span>}
          </span>
        )}

        <span className="text-xs text-gray-400">{stages.length} etapas</span>

        {isEditing ? (
          <div className="flex items-center gap-1">
            <button onClick={handleSavePipeline} className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"><Check size={14} /></button>
            <button onClick={() => setIsEditing(false)} className="p-1 text-gray-400 hover:bg-gray-50 rounded"><X size={14} /></button>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <button onClick={() => { setIsEditing(true); setEditName(pipeline.name) }} className="p-1 text-gray-400 hover:text-gray-600 rounded hover:bg-gray-50">
              <Pencil size={14} />
            </button>
            {!pipeline.is_default && (
              <button
                onClick={() => { if (confirm('Excluir este pipeline?')) deletePipeline.mutate(pipeline.id) }}
                className="p-1 text-gray-400 hover:text-red-500 rounded hover:bg-red-50"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )}
      </div>

      {isExpanded && (
        <div className="border-t border-gray-100 px-4 py-3 space-y-2 bg-gray-50">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={stages.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              {stages.map((stage) => (
                <SortableStageRow key={stage.id} stage={stage} />
              ))}
            </SortableContext>
          </DndContext>

          {showNewStage ? (
            <div className="flex items-center gap-2 bg-white border border-indigo-200 rounded-lg p-2">
              <div className="flex gap-1">
                {STAGE_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setNewStageColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-5 h-5 rounded-full transition-transform ${newStageColor === c ? 'scale-125 ring-2 ring-offset-1 ring-gray-400' : ''}`}
                  />
                ))}
              </div>
              <input
                autoFocus
                value={newStageName}
                onChange={(e) => setNewStageName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleCreateStage(); if (e.key === 'Escape') setShowNewStage(false) }}
                placeholder="Nome da etapa"
                className="flex-1 text-sm border-none focus:outline-none bg-transparent"
              />
              <button onClick={handleCreateStage} className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"><Check size={14} /></button>
              <button onClick={() => setShowNewStage(false)} className="p-1 text-gray-400 hover:bg-gray-50 rounded"><X size={14} /></button>
            </div>
          ) : (
            <button
              onClick={() => setShowNewStage(true)}
              className="w-full flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-700 py-1.5 px-2 rounded hover:bg-indigo-50 transition-colors"
            >
              <Plus size={13} />
              Adicionar etapa
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function SortableStageRow({ stage }: { stage: PipelineStage }) {
  const updateStage = useUpdateStage()
  const deleteStage = useDeleteStage()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: stage.id })

  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(stage.name)

  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }

  function handleSave() {
    if (!editName.trim()) return
    updateStage.mutate({ id: stage.id, name: editName.trim() })
    setIsEditing(false)
  }

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-2 bg-white border border-gray-100 rounded-lg px-3 py-2">
      <button {...attributes} {...listeners} className="cursor-grab text-gray-300 hover:text-gray-400">
        <GripVertical size={14} />
      </button>
      <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: stage.color }} />

      {isEditing ? (
        <input
          autoFocus
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setIsEditing(false) }}
          className="flex-1 text-sm border-none focus:outline-none"
        />
      ) : (
        <span className="flex-1 text-sm text-gray-700">{stage.name}</span>
      )}

      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
        stage.type === 'won' ? 'bg-green-100 text-green-700' :
        stage.type === 'lost' ? 'bg-red-100 text-red-700' :
        'bg-gray-100 text-gray-500'
      }`}>
        {stage.type === 'won' ? 'Ganho' : stage.type === 'lost' ? 'Perdido' : 'Ativo'}
      </span>

      {isEditing ? (
        <div className="flex gap-1">
          <button onClick={handleSave} className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"><Check size={12} /></button>
          <button onClick={() => setIsEditing(false)} className="p-1 text-gray-400 hover:bg-gray-50 rounded"><X size={12} /></button>
        </div>
      ) : (
        <div className="flex gap-1 opacity-0 group-hover:opacity-100">
          <button onClick={() => { setIsEditing(true); setEditName(stage.name) }} className="p-1 text-gray-400 hover:text-gray-600 rounded hover:bg-gray-50">
            <Pencil size={12} />
          </button>
          {stage.type === 'active' && (
            <button
              onClick={() => { if (confirm('Excluir esta etapa?')) deleteStage.mutate(stage.id) }}
              className="p-1 text-gray-400 hover:text-red-500 rounded hover:bg-red-50"
            >
              <Trash2 size={12} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
