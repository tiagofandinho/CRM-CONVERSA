import { useState } from 'react'
import { Plus, Pencil, Trash2, Check, X, Search, Tag } from 'lucide-react'
import {
  useCannedResponses,
  useCreateCannedResponse,
  useUpdateCannedResponse,
  useDeleteCannedResponse,
  type CannedResponse,
} from '../../hooks/useCannedResponses'

const VARIABLE_HINTS = ['{{contact.name}}', '{{contact.phone}}', '{{agent.name}}', '{{organization.name}}']

export function CannedResponsesPage() {
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<CannedResponse | null>(null)
  const [showForm, setShowForm] = useState(false)

  const { data: responses = [], isLoading } = useCannedResponses(search)
  const deleteResponse = useDeleteCannedResponse()

  const grouped = responses.reduce<Record<string, CannedResponse[]>>((acc, r) => {
    const cat = r.category ?? 'Sem categoria'
    ;(acc[cat] ??= []).push(r)
    return acc
  }, {})

  function handleEdit(r: CannedResponse) {
    setEditing(r)
    setShowForm(true)
  }

  function handleNew() {
    setEditing(null)
    setShowForm(true)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Respostas Rápidas</h2>
          <p className="text-sm text-gray-500 mt-0.5">Atalhos de texto reutilizáveis para o Inbox</p>
        </div>
        <button
          onClick={handleNew}
          className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus size={15} />
          Nova resposta
        </button>
      </div>

      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por título, atalho ou conteúdo..."
          className="w-full pl-8 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400"
        />
      </div>

      {showForm && (
        <CannedResponseForm
          initial={editing}
          onClose={() => setShowForm(false)}
        />
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : responses.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm">
          {search ? 'Nenhum resultado encontrado.' : 'Nenhuma resposta rápida criada ainda.'}
        </div>
      ) : (
        Object.entries(grouped).map(([category, items]) => (
          <div key={category}>
            <div className="flex items-center gap-2 mb-2">
              <Tag size={13} className="text-gray-400" />
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{category}</span>
            </div>
            <div className="space-y-2">
              {items.map((r) => (
                <div key={r.id} className="bg-white border border-gray-200 rounded-xl px-4 py-3 group">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-gray-900">{r.title}</span>
                        <span className="text-xs font-mono bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded">{r.shortcut}</span>
                      </div>
                      <p className="text-sm text-gray-500 line-clamp-2 whitespace-pre-wrap">{r.body}</p>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                      <button
                        onClick={() => handleEdit(r)}
                        className="p-1.5 text-gray-400 hover:text-indigo-600 rounded hover:bg-indigo-50"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => { if (confirm('Excluir esta resposta?')) deleteResponse.mutate(r.id) }}
                        className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  )
}

function CannedResponseForm({ initial, onClose }: { initial: CannedResponse | null; onClose: () => void }) {
  const createResponse = useCreateCannedResponse()
  const updateResponse = useUpdateCannedResponse()

  const [title, setTitle] = useState(initial?.title ?? '')
  const [shortcut, setShortcut] = useState(initial?.shortcut ?? '/')
  const [body, setBody] = useState(initial?.body ?? '')
  const [category, setCategory] = useState(initial?.category ?? '')
  const [error, setError] = useState('')

  function handleSubmit() {
    if (!title.trim() || !body.trim() || !shortcut.trim()) {
      setError('Título, atalho e conteúdo são obrigatórios.')
      return
    }
    if (!shortcut.startsWith('/')) {
      setError('O atalho deve começar com /.')
      return
    }
    setError('')

    const payload = { title: title.trim(), shortcut: shortcut.trim(), body: body.trim(), category: category.trim() || null }

    if (initial) {
      updateResponse.mutate({ id: initial.id, ...payload }, { onSuccess: onClose })
    } else {
      createResponse.mutate(payload, { onSuccess: onClose })
    }
  }

  const isPending = createResponse.isPending || updateResponse.isPending

  return (
    <div className="bg-white border border-indigo-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">{initial ? 'Editar resposta' : 'Nova resposta rápida'}</h3>
        <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded">
          <X size={16} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Título</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Saudação inicial"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-400"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Atalho</label>
          <input
            value={shortcut}
            onChange={(e) => setShortcut(e.target.value)}
            placeholder="/ola"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 font-mono focus:outline-none focus:border-indigo-400"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Categoria (opcional)</label>
        <input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Ex: Saudações, Suporte, Vendas..."
          className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-400"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Conteúdo</label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
          placeholder="Olá, {{contact.name}}! Como posso ajudar?"
          className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-400 resize-none"
        />
        <div className="flex flex-wrap gap-1 mt-1.5">
          {VARIABLE_HINTS.map((v) => (
            <button
              key={v}
              onClick={() => setBody((b) => b + v)}
              className="text-xs font-mono bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 px-1.5 py-0.5 rounded transition-colors"
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      {body && (
        <div className="bg-gray-50 rounded-lg px-3 py-2">
          <p className="text-xs text-gray-400 mb-1">Preview</p>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">
            {body.replace('{{contact.name}}', 'João Silva').replace('{{agent.name}}', 'Você').replace('{{organization.name}}', 'Empresa')}
          </p>
        </div>
      )}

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
