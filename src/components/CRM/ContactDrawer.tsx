import { motion, AnimatePresence } from 'framer-motion'
import { X, Phone, Mail, Building2, Tag, MessageSquare, TrendingUp, Edit2, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useUpdateContact } from '../../hooks/useContacts'
import { useCustomFieldValues } from '../../hooks/useCustomFields'
import type { Contact } from '../../types'

interface ContactDrawerProps {
  contact: Contact | null
  isOpen: boolean
  onClose: () => void
  onDelete?: (id: string) => void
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

export function ContactDrawer({ contact, isOpen, onClose, onDelete }: ContactDrawerProps) {
  const updateContact = useUpdateContact()
  const { data: customFieldValues } = useCustomFieldValues(contact?.id ?? '')
  const [editingField, setEditingField] = useState<string | null>(null)
  const [fieldValue, setFieldValue] = useState('')

  function startEdit(field: string, currentValue: string) {
    setEditingField(field)
    setFieldValue(currentValue)
  }

  async function saveField(field: string) {
    if (!contact) return
    await updateContact.mutateAsync({ id: contact.id, [field]: fieldValue })
    setEditingField(null)
  }

  function handleKeyDown(e: React.KeyboardEvent, field: string) {
    if (e.key === 'Enter') saveField(field)
    if (e.key === 'Escape') setEditingField(null)
  }

  return (
    <AnimatePresence>
      {isOpen && contact && (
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
            className="fixed right-0 top-0 h-full w-[440px] bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-lg">
                  {contact.full_name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()}
                </div>
                <div>
                  {editingField === 'full_name' ? (
                    <input
                      autoFocus
                      value={fieldValue}
                      onChange={(e) => setFieldValue(e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, 'full_name')}
                      onBlur={() => saveField('full_name')}
                      className="text-lg font-semibold text-gray-900 border-b border-indigo-400 outline-none bg-transparent"
                    />
                  ) : (
                    <button
                      onClick={() => startEdit('full_name', contact.full_name)}
                      className="text-lg font-semibold text-gray-900 hover:text-indigo-600 flex items-center gap-1 group"
                    >
                      {contact.full_name}
                      <Edit2 size={12} className="opacity-0 group-hover:opacity-50" />
                    </button>
                  )}
                  <div className="flex items-center gap-2 mt-0.5">
                    {contact.tags?.map((tag) => (
                      <span key={tag} className="text-xs bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {/* Profile fields */}
              <div className="p-5 space-y-3">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Informações</h4>

                <EditableField
                  icon={<Phone size={14} className="text-gray-400" />}
                  label="Telefone"
                  field="phone"
                  value={contact.phone ?? ''}
                  editingField={editingField}
                  fieldValue={fieldValue}
                  onEdit={startEdit}
                  onSave={saveField}
                  onChange={setFieldValue}
                  onKeyDown={handleKeyDown}
                  placeholder="Sem telefone"
                />

                <EditableField
                  icon={<Mail size={14} className="text-gray-400" />}
                  label="E-mail"
                  field="email"
                  value={contact.email ?? ''}
                  editingField={editingField}
                  fieldValue={fieldValue}
                  onEdit={startEdit}
                  onSave={saveField}
                  onChange={setFieldValue}
                  onKeyDown={handleKeyDown}
                  placeholder="Sem e-mail"
                />
              </div>

              {/* Attribution */}
              {contact.attribution && (
                <div className="px-5 pb-4">
                  <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Origem</h4>
                  <div className="bg-indigo-50 rounded-lg p-3 space-y-1">
                    {contact.attribution.utm_source && (
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">Fonte</span>
                        <span className="font-medium text-gray-700">{contact.attribution.utm_source}</span>
                      </div>
                    )}
                    {contact.attribution.utm_campaign && (
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">Campanha</span>
                        <span className="font-medium text-gray-700">{contact.attribution.utm_campaign}</span>
                      </div>
                    )}
                    {contact.attribution.meta_ad_name && (
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">Anúncio</span>
                        <span className="font-medium text-gray-700">{contact.attribution.meta_ad_name}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Capturado em</span>
                      <span className="font-medium text-gray-700">
                        {format(parseISO(contact.attribution.captured_at), 'dd/MM/yyyy', { locale: ptBR })}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Custom Fields */}
              {customFieldValues && customFieldValues.length > 0 && (
                <div className="px-5 pb-4">
                  <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Campos personalizados</h4>
                  <div className="space-y-2">
                    {customFieldValues.map((cfv) => (
                      <div key={cfv.id} className="flex justify-between text-sm">
                        <span className="text-gray-500">{cfv.custom_fields.label}</span>
                        <span className="font-medium text-gray-700">{String(cfv.value ?? '')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags */}
              <div className="px-5 pb-4">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 flex items-center gap-1">
                  <Tag size={12} />
                  Tags
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {contact.tags?.map((tag) => (
                    <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                      {tag}
                    </span>
                  ))}
                  {!contact.tags?.length && (
                    <span className="text-xs text-gray-400">Sem tags</span>
                  )}
                </div>
              </div>

              {/* Metadata */}
              <div className="px-5 pb-5 border-t border-gray-50 pt-4">
                <div className="space-y-1 text-xs text-gray-400">
                  <div>Criado em: {format(parseISO(contact.created_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })}</div>
                  <div>Atualizado em: {format(parseISO(contact.updated_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })}</div>
                </div>
              </div>
            </div>

            {/* Footer actions */}
            {onDelete && (
              <div className="p-4 border-t border-gray-100">
                <button
                  onClick={() => onDelete(contact.id)}
                  className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors"
                >
                  <Trash2 size={14} />
                  Arquivar contato
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

interface EditableFieldProps {
  icon: React.ReactNode
  label: string
  field: string
  value: string
  editingField: string | null
  fieldValue: string
  onEdit: (field: string, value: string) => void
  onSave: (field: string) => void
  onChange: (value: string) => void
  onKeyDown: (e: React.KeyboardEvent, field: string) => void
  placeholder?: string
}

function EditableField({
  icon, label, field, value, editingField, fieldValue,
  onEdit, onSave, onChange, onKeyDown, placeholder,
}: EditableFieldProps) {
  return (
    <div className="flex items-center gap-3 group">
      <div className="w-8 flex-shrink-0 flex justify-center">{icon}</div>
      <div className="flex-1">
        <div className="text-[10px] text-gray-400 uppercase tracking-wide">{label}</div>
        {editingField === field ? (
          <input
            autoFocus
            value={fieldValue}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => onKeyDown(e, field)}
            onBlur={() => onSave(field)}
            className="text-sm text-gray-900 border-b border-indigo-400 outline-none bg-transparent w-full"
          />
        ) : (
          <button
            onClick={() => onEdit(field, value)}
            className="text-sm text-gray-700 hover:text-indigo-600 flex items-center gap-1 group/btn"
          >
            {value || <span className="text-gray-300">{placeholder}</span>}
            <Edit2 size={11} className="opacity-0 group-hover/btn:opacity-50" />
          </button>
        )}
      </div>
    </div>
  )
}
