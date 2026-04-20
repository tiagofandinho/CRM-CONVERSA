import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, GitMerge, Check, User, Phone, Mail, Building2, Tag } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import type { Contact } from '../../types'

interface MergeContactsModalProps {
  survivor: Contact | null
  duplicate: Contact | null
  onClose: () => void
}

type FieldChoice = 'survivor' | 'duplicate'

interface FieldRow {
  key: keyof Contact
  label: string
  icon: React.ReactNode
  format?: (v: unknown) => string
}

const FIELD_ROWS: FieldRow[] = [
  { key: 'full_name', label: 'Nome', icon: <User size={13} /> },
  { key: 'email', label: 'Email', icon: <Mail size={13} /> },
  { key: 'phone', label: 'Telefone', icon: <Phone size={13} /> },
  { key: 'company_id', label: 'Empresa', icon: <Building2 size={13} /> },
  { key: 'tags', label: 'Tags', icon: <Tag size={13} />, format: (v) => (Array.isArray(v) ? (v as string[]).join(', ') : '') },
]

export function MergeContactsModal({ survivor, duplicate, onClose }: MergeContactsModalProps) {
  const queryClient = useQueryClient()

  // Default: prefer survivor's values
  const [choices, setChoices] = useState<Record<string, FieldChoice>>(() =>
    Object.fromEntries(FIELD_ROWS.map((f) => [f.key, 'survivor']))
  )

  const mergeContacts = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.functions.invoke('merge-contacts', {
        body: {
          survivorId: survivor!.id,
          duplicateId: duplicate!.id,
          fieldChoices: choices,
        },
      })
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] })
      onClose()
    },
  })

  function getValue(contact: Contact, field: FieldRow): string {
    const raw = contact[field.key]
    if (raw == null || raw === '') return '—'
    if (field.format) return field.format(raw)
    return String(raw)
  }

  if (!survivor || !duplicate) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/30"
        />
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center">
              <GitMerge size={16} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Mesclar contatos</h2>
              <p className="text-xs text-gray-500">Escolha qual valor manter para cada campo</p>
            </div>
            <button onClick={onClose} className="ml-auto p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
              <X size={16} />
            </button>
          </div>

          {/* Column headers */}
          <div className="grid grid-cols-[140px_1fr_1fr] gap-0 px-6 py-3 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
            <span>Campo</span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" />
              Contato principal
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-gray-400 inline-block" />
              Duplicado (será removido)
            </span>
          </div>

          {/* Field rows */}
          <div className="divide-y divide-gray-50">
            {FIELD_ROWS.map((field) => {
              const survVal = getValue(survivor, field)
              const dupVal = getValue(duplicate, field)
              const isDifferent = survVal !== dupVal

              return (
                <div
                  key={field.key}
                  className={`grid grid-cols-[140px_1fr_1fr] gap-0 px-6 py-3 items-center ${isDifferent ? '' : 'opacity-60'}`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                    {field.icon}
                    {field.label}
                  </div>

                  {/* Survivor value */}
                  <button
                    onClick={() => isDifferent && setChoices((c) => ({ ...c, [field.key]: 'survivor' }))}
                    disabled={!isDifferent}
                    className={`flex items-center gap-2 mx-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                      choices[field.key] === 'survivor' && isDifferent
                        ? 'bg-indigo-50 border border-indigo-200 text-indigo-800'
                        : 'hover:bg-gray-50 text-gray-700 border border-transparent'
                    }`}
                  >
                    {choices[field.key] === 'survivor' && isDifferent && (
                      <Check size={13} className="text-indigo-600 flex-shrink-0" />
                    )}
                    <span className="truncate">{survVal}</span>
                  </button>

                  {/* Duplicate value */}
                  <button
                    onClick={() => isDifferent && setChoices((c) => ({ ...c, [field.key]: 'duplicate' }))}
                    disabled={!isDifferent}
                    className={`flex items-center gap-2 mx-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                      choices[field.key] === 'duplicate' && isDifferent
                        ? 'bg-indigo-50 border border-indigo-200 text-indigo-800'
                        : 'hover:bg-gray-50 text-gray-700 border border-transparent'
                    }`}
                  >
                    {choices[field.key] === 'duplicate' && isDifferent && (
                      <Check size={13} className="text-indigo-600 flex-shrink-0" />
                    )}
                    <span className="truncate">{dupVal}</span>
                  </button>
                </div>
              )
            })}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between gap-3">
            <p className="text-xs text-gray-400">
              O contato duplicado será removido. Conversas e negócios vinculados serão transferidos.
            </p>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={onClose} className="px-3 py-2 text-sm text-gray-600 hover:bg-white rounded-lg border border-gray-200">
                Cancelar
              </button>
              <button
                onClick={() => mergeContacts.mutate()}
                disabled={mergeContacts.isPending}
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                <GitMerge size={14} />
                {mergeContacts.isPending ? 'Mesclando...' : 'Mesclar contatos'}
              </button>
            </div>
          </div>

          {mergeContacts.isError && (
            <div className="px-6 py-2 bg-red-50 border-t border-red-100">
              <p className="text-xs text-red-600">Erro ao mesclar contatos. Tente novamente.</p>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
