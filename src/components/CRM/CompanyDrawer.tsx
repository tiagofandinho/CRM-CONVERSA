import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Building2, Globe, Users, Tag, Pencil, Check, ExternalLink } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { formatDate } from '../../lib/formatters'
import type { Company } from '../../types'

interface CompanyDrawerProps {
  companyId: string | null
  onClose: () => void
}

const INDUSTRY_OPTIONS = [
  'Advocacia', 'Tecnologia', 'Saúde', 'Educação', 'Varejo',
  'Imobiliário', 'Financeiro', 'Construção', 'Consultoria', 'Outro',
]

const SIZE_OPTIONS = ['1-10', '11-50', '51-200', '201-500', '500+']

const SPRING = { type: 'spring', stiffness: 120, damping: 18 } as const

export function CompanyDrawer({ companyId, onClose }: CompanyDrawerProps) {
  const queryClient = useQueryClient()

  const { data: company, isLoading } = useQuery({
    queryKey: ['company', companyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('companies')
        .select('*')
        .eq('id', companyId!)
        .single()
      if (error) throw error
      return data as Company
    },
    enabled: !!companyId,
  })

  const updateCompany = useMutation({
    mutationFn: async (updates: Partial<Company>) => {
      const { error } = await supabase
        .from('companies')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', companyId!)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company', companyId] })
      queryClient.invalidateQueries({ queryKey: ['companies'] })
    },
  })

  // Contacts linked to this company
  const { data: contacts = [] } = useQuery({
    queryKey: ['contacts-by-company', companyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contacts')
        .select('id, full_name, email, phone')
        .eq('company_id', companyId!)
        .eq('is_deleted', false)
        .limit(20)
      if (error) throw error
      return data
    },
    enabled: !!companyId,
  })

  // Deals linked to this company
  const { data: deals = [] } = useQuery({
    queryKey: ['deals-by-company', companyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('deals')
        .select('id, title, value, outcome')
        .eq('company_id', companyId!)
        .eq('is_deleted', false)
        .limit(10)
      if (error) throw error
      return data
    },
    enabled: !!companyId,
  })

  return (
    <AnimatePresence>
      {companyId && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 z-40"
          />
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1, transition: SPRING }}
            exit={{ x: '100%', opacity: 0, transition: { duration: 0.2 } }}
            className="fixed right-0 top-0 h-full w-[480px] bg-white shadow-xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Building2 size={18} className="text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                {isLoading ? (
                  <div className="h-4 w-32 bg-gray-100 rounded animate-pulse" />
                ) : (
                  <h2 className="text-base font-semibold text-gray-900 truncate">{company?.name}</h2>
                )}
              </div>
              <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                <X size={16} />
              </button>
            </div>

            {isLoading ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : company ? (
              <div className="flex-1 overflow-y-auto">
                {/* Details */}
                <div className="px-5 py-4 space-y-4 border-b border-gray-50">
                  <EditableField
                    label="Nome"
                    value={company.name}
                    onSave={(v) => updateCompany.mutate({ name: v })}
                  />
                  <EditableField
                    label="Domínio"
                    value={company.domain ?? ''}
                    placeholder="ex: empresa.com.br"
                    icon={<Globe size={13} className="text-gray-400" />}
                    onSave={(v) => updateCompany.mutate({ domain: v || null })}
                  />
                  <EditableSelect
                    label="Setor"
                    value={company.industry ?? ''}
                    options={INDUSTRY_OPTIONS}
                    onSave={(v) => updateCompany.mutate({ industry: v || null })}
                  />
                  <EditableSelect
                    label="Tamanho"
                    value={company.size ?? ''}
                    options={SIZE_OPTIONS}
                    onSave={(v) => updateCompany.mutate({ size: v || null })}
                  />
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Criado em</label>
                    <p className="text-sm text-gray-700">{formatDate(company.created_at)}</p>
                  </div>
                </div>

                {/* Tags */}
                {company.tags?.length > 0 && (
                  <div className="px-5 py-4 border-b border-gray-50">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Tag size={13} className="text-gray-400" />
                      <span className="text-xs font-medium text-gray-500">Tags</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {company.tags.map((tag) => (
                        <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{tag}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Contacts */}
                <div className="px-5 py-4 border-b border-gray-50">
                  <div className="flex items-center gap-1.5 mb-3">
                    <Users size={13} className="text-gray-400" />
                    <span className="text-xs font-medium text-gray-500">Contatos ({contacts.length})</span>
                  </div>
                  {contacts.length === 0 ? (
                    <p className="text-xs text-gray-400">Nenhum contato vinculado.</p>
                  ) : (
                    <div className="space-y-2">
                      {contacts.map((c) => (
                        <div key={c.id} className="flex items-center gap-2 text-sm">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                            {c.full_name[0]?.toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-800 truncate">{c.full_name}</p>
                            {c.email && <p className="text-xs text-gray-400 truncate">{c.email}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Deals */}
                <div className="px-5 py-4">
                  <div className="flex items-center gap-1.5 mb-3">
                    <ExternalLink size={13} className="text-gray-400" />
                    <span className="text-xs font-medium text-gray-500">Negócios ({deals.length})</span>
                  </div>
                  {deals.length === 0 ? (
                    <p className="text-xs text-gray-400">Nenhum negócio vinculado.</p>
                  ) : (
                    <div className="space-y-2">
                      {deals.map((d) => (
                        <div key={d.id} className="flex items-center justify-between text-sm bg-gray-50 rounded-lg px-3 py-2">
                          <span className="text-gray-700 font-medium truncate flex-1">{d.title}</span>
                          <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                            {d.value != null && (
                              <span className="text-xs text-gray-500">
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(d.value)}
                              </span>
                            )}
                            {d.outcome && (
                              <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                                d.outcome === 'won' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                              }`}>
                                {d.outcome === 'won' ? 'Ganho' : 'Perdido'}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function EditableField({ label, value, placeholder, icon, onSave }: {
  label: string
  value: string
  placeholder?: string
  icon?: React.ReactNode
  onSave: (v: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)

  function save() {
    onSave(draft)
    setEditing(false)
  }

  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      {editing ? (
        <div className="flex items-center gap-2">
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false) }}
            placeholder={placeholder}
            className="flex-1 text-sm border border-indigo-300 rounded-lg px-2 py-1.5 focus:outline-none focus:border-indigo-500"
          />
          <button onClick={save} className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"><Check size={14} /></button>
          <button onClick={() => setEditing(false)} className="p-1 text-gray-400 hover:bg-gray-50 rounded"><X size={14} /></button>
        </div>
      ) : (
        <div className="flex items-center gap-2 group cursor-pointer" onClick={() => { setDraft(value); setEditing(true) }}>
          {icon}
          <span className="text-sm text-gray-700 flex-1">{value || <span className="text-gray-400">{placeholder ?? '—'}</span>}</span>
          <Pencil size={12} className="text-gray-300 group-hover:text-gray-500 flex-shrink-0" />
        </div>
      )}
    </div>
  )
}

function EditableSelect({ label, value, options, onSave }: {
  label: string
  value: string
  options: string[]
  onSave: (v: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)

  function save() {
    onSave(draft)
    setEditing(false)
  }

  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      {editing ? (
        <div className="flex items-center gap-2">
          <select
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="flex-1 text-sm border border-indigo-300 rounded-lg px-2 py-1.5 focus:outline-none focus:border-indigo-500 bg-white"
          >
            <option value="">—</option>
            {options.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
          <button onClick={save} className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"><Check size={14} /></button>
          <button onClick={() => setEditing(false)} className="p-1 text-gray-400 hover:bg-gray-50 rounded"><X size={14} /></button>
        </div>
      ) : (
        <div className="flex items-center gap-2 group cursor-pointer" onClick={() => { setDraft(value); setEditing(true) }}>
          <span className="text-sm text-gray-700 flex-1">{value || <span className="text-gray-400">—</span>}</span>
          <Pencil size={12} className="text-gray-300 group-hover:text-gray-500 flex-shrink-0" />
        </div>
      )}
    </div>
  )
}
