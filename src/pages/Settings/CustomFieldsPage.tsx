import { useState } from 'react'
import { Plus, Pencil, Trash2, Check, X, GripVertical } from 'lucide-react'
import {
  useCustomFields,
  useCreateCustomField,
  useUpdateCustomField,
  useDeleteCustomField,
  type CustomField,
  type FieldEntityType,
  type FieldType,
} from '../../hooks/useCustomFields'

const ENTITY_TABS: { id: FieldEntityType; label: string }[] = [
  { id: 'contact', label: 'Contatos' },
  { id: 'company', label: 'Empresas' },
  { id: 'deal', label: 'Negócios' },
]

const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text: 'Texto',
  number: 'Número',
  date: 'Data',
  boolean: 'Sim/Não',
  select: 'Seleção única',
  multi_select: 'Seleção múltipla',
}

const FIELD_TYPE_COLORS: Record<FieldType, string> = {
  text: 'bg-blue-50 text-blue-600',
  number: 'bg-purple-50 text-purple-600',
  date: 'bg-orange-50 text-orange-600',
  boolean: 'bg-green-50 text-green-600',
  select: 'bg-pink-50 text-pink-600',
  multi_select: 'bg-indigo-50 text-indigo-600',
}

export function CustomFieldsPage() {
  const [activeEntity, setActiveEntity] = useState<FieldEntityType>('contact')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<CustomField | null>(null)

  const { data: fields = [], isLoading } = useCustomFields(activeEntity)
  const deleteField = useDeleteCustomField()

  function handleEdit(f: CustomField) {
    setEditing(f)
    setShowForm(true)
  }

  function handleNew() {
    setEditing(null)
    setShowForm(true)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Campos Personalizados</h2>
          <p className="text-sm text-gray-500 mt-0.5">Adicione campos extras a contatos, empresas e negócios</p>
        </div>
        <button
          onClick={handleNew}
          className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus size={15} />
          Novo campo
        </button>
      </div>

      {/* Entity tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
        {ENTITY_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveEntity(tab.id); setShowForm(false) }}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              activeEntity === tab.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {showForm && (
        <CustomFieldForm
          initial={editing}
          entityType={activeEntity}
          onClose={() => setShowForm(false)}
        />
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : fields.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm">
          Nenhum campo personalizado para {ENTITY_TABS.find((t) => t.id === activeEntity)?.label.toLowerCase()}.
        </div>
      ) : (
        <div className="space-y-2">
          {fields.map((field) => (
            <div key={field.id} className="bg-white border border-gray-200 rounded-xl px-4 py-3 group flex items-center gap-3">
              <GripVertical size={14} className="text-gray-300 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900">{field.label}</span>
                  {field.is_required && (
                    <span className="text-[10px] bg-red-50 text-red-500 px-1.5 py-0.5 rounded">Obrigatório</span>
                  )}
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${FIELD_TYPE_COLORS[field.field_type]}`}>
                    {FIELD_TYPE_LABELS[field.field_type]}
                  </span>
                </div>
                <span className="text-xs text-gray-400 font-mono">{field.name}</span>
                {field.options && field.options.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {field.options.map((o) => (
                      <span key={o} className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">{o}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleEdit(field)} className="p-1.5 text-gray-400 hover:text-indigo-600 rounded hover:bg-indigo-50">
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => { if (confirm('Excluir este campo?')) deleteField.mutate(field.id) }}
                  className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-red-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function CustomFieldForm({ initial, entityType, onClose }: {
  initial: CustomField | null
  entityType: FieldEntityType
  onClose: () => void
}) {
  const createField = useCreateCustomField()
  const updateField = useUpdateCustomField()

  const [label, setLabel] = useState(initial?.label ?? '')
  const [fieldType, setFieldType] = useState<FieldType>(initial?.field_type ?? 'text')
  const [isRequired, setIsRequired] = useState(initial?.is_required ?? false)
  const [optionsText, setOptionsText] = useState(initial?.options?.join('\n') ?? '')
  const [error, setError] = useState('')

  const needsOptions = fieldType === 'select' || fieldType === 'multi_select'
  const isPending = createField.isPending || updateField.isPending

  // Auto-generate snake_case name from label
  const name = label.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')

  function handleSubmit() {
    if (!label.trim()) { setError('O rótulo é obrigatório.'); return }
    if (needsOptions && !optionsText.trim()) { setError('Adicione pelo menos uma opção.'); return }
    setError('')

    const options = needsOptions ? optionsText.split('\n').map((s) => s.trim()).filter(Boolean) : null
    const payload = { label: label.trim(), name, field_type: fieldType, is_required: isRequired, options, entity_type: entityType, display_order: initial?.display_order ?? 99 }

    if (initial) {
      updateField.mutate({ id: initial.id, ...payload }, { onSuccess: onClose })
    } else {
      createField.mutate(payload, { onSuccess: onClose })
    }
  }

  return (
    <div className="bg-white border border-indigo-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">{initial ? 'Editar campo' : 'Novo campo personalizado'}</h3>
        <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded"><X size={16} /></button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Rótulo</label>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Ex: Data de nascimento"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-400"
          />
          {name && <p className="text-[10px] text-gray-400 mt-1 font-mono">campo: {name}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Tipo</label>
          <select
            value={fieldType}
            onChange={(e) => setFieldType(e.target.value as FieldType)}
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-400 bg-white"
          >
            {(Object.keys(FIELD_TYPE_LABELS) as FieldType[]).map((t) => (
              <option key={t} value={t}>{FIELD_TYPE_LABELS[t]}</option>
            ))}
          </select>
        </div>
      </div>

      {needsOptions && (
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Opções (uma por linha)</label>
          <textarea
            value={optionsText}
            onChange={(e) => setOptionsText(e.target.value)}
            rows={4}
            placeholder="Opção 1&#10;Opção 2&#10;Opção 3"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-400 resize-none"
          />
        </div>
      )}

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={isRequired}
          onChange={(e) => setIsRequired(e.target.checked)}
          className="rounded text-indigo-600"
        />
        <span className="text-sm text-gray-700">Campo obrigatório</span>
      </label>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg">Cancelar</button>
        <button
          onClick={handleSubmit}
          disabled={isPending}
          className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50"
        >
          <Check size={14} />
          {initial ? 'Salvar' : 'Criar'}
        </button>
      </div>
    </div>
  )
}
