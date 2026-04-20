import { useState, useCallback } from 'react'
import { Search, Plus, Upload, Mail, Phone, Tag, Loader2 } from 'lucide-react'
import { useContacts, useCreateContact, useDeleteContact } from '../hooks/useContacts'
import { ContactDrawer } from '../components/CRM/ContactDrawer'
import { ImportContactsModal } from '../components/CRM/ImportContactsModal'
import { MergeContactsModal } from '../components/CRM/MergeContactsModal'
import type { Contact } from '../types'

export function Contacts() {
  const [search, setSearch] = useState('')
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [mergeTarget, setMergeTarget] = useState<{ survivor: Contact; duplicate: Contact } | null>(null)
  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [creating, setCreating] = useState(false)

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useContacts(
    search ? { search } : {}
  )
  const createContact = useCreateContact()
  const deleteContact = useDeleteContact()

  const contacts = data?.pages.flatMap((p) => p.contacts) ?? []

  const handleCreate = useCallback(() => {
    if (!newName.trim()) return
    createContact.mutate({
      full_name: newName.trim(),
      email: newEmail.trim() || null,
      phone: newPhone.trim() || null,
    })
    setNewName('')
    setNewEmail('')
    setNewPhone('')
    setShowCreate(false)
  }, [newName, newEmail, newPhone, createContact])

  function handleDelete(id: string) {
    deleteContact.mutate(id)
    setSelectedContact(null)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Contatos</h1>
          <p className="text-sm text-slate-500 mt-0.5">Gerencie seus leads e clientes</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowImport(true)}
            className="flex items-center gap-2 px-3 py-2 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 text-sm transition-colors"
          >
            <Upload size={15} />
            Importar
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            Novo contato
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome, telefone ou e-mail..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 outline-none text-sm"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Contato
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Informações
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Tags
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Criado em
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center">
                  <Loader2 size={20} className="animate-spin text-indigo-500 mx-auto" />
                </td>
              </tr>
            ) : contacts.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-400">
                  {search ? 'Nenhum contato encontrado' : 'Nenhum contato ainda'}
                </td>
              </tr>
            ) : (
              contacts.map((contact) => (
                <tr
                  key={contact.id}
                  onClick={() => setSelectedContact(contact)}
                  className="hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                        {contact.full_name
                          .split(' ')
                          .slice(0, 2)
                          .map((n) => n[0])
                          .join('')
                          .toUpperCase()}
                      </div>
                      <span className="font-medium text-slate-900 text-sm">{contact.full_name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="space-y-0.5 text-xs text-slate-500">
                      {contact.email && (
                        <div className="flex items-center gap-1.5">
                          <Mail size={11} />
                          {contact.email}
                        </div>
                      )}
                      {contact.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone size={11} />
                          {contact.phone}
                        </div>
                      )}
                      {!contact.email && !contact.phone && (
                        <span className="text-slate-300">—</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {contact.tags?.length > 0 ? (
                        contact.tags.map((tag) => (
                          <span
                            key={tag}
                            className="flex items-center gap-1 text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full"
                          >
                            <Tag size={9} />
                            {tag}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-400">
                    {new Date(contact.created_at).toLocaleDateString('pt-BR')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Load more */}
        {hasNextPage && (
          <div className="px-5 py-3 border-t border-slate-100 text-center">
            <button
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="text-sm text-indigo-600 hover:text-indigo-800 font-medium disabled:opacity-50"
            >
              {isFetchingNextPage ? 'Carregando...' : 'Carregar mais'}
            </button>
          </div>
        )}
      </div>

      {/* ContactDrawer */}
      <ContactDrawer
        contact={selectedContact}
        isOpen={!!selectedContact}
        onClose={() => setSelectedContact(null)}
        onDelete={handleDelete}
      />

      {/* Create contact modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Novo contato</h3>
            <div className="space-y-3">
              <input
                autoFocus
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nome completo *"
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 outline-none"
              />
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="E-mail"
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 outline-none"
              />
              <input
                type="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="Telefone"
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 outline-none"
              />
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setShowCreate(false)}
                className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreate}
                disabled={!newName.trim() || creating}
                className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creating ? 'Salvando...' : 'Criar contato'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import modal */}
      <ImportContactsModal isOpen={showImport} onClose={() => setShowImport(false)} />

      {/* Merge modal */}
      {mergeTarget && (
        <MergeContactsModal
          survivor={mergeTarget.survivor}
          duplicate={mergeTarget.duplicate}
          onClose={() => setMergeTarget(null)}
        />
      )}
    </div>
  )
}
