import { useState } from 'react'
import { formatDistanceToNow, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, Instagram, MessageCircle, Mail, Search, Filter } from 'lucide-react'
import { useConversations } from '../../hooks/useConversations'
import { useInboxRealtime } from '../../hooks/useRealtime'
import { useInboxStore } from '../../stores/inboxStore'

import { SLABadge } from '../../components/Inbox/SLABadge'
import { ConversationView } from './ConversationView'
import type { Conversation } from '../../types'

const CHANNEL_ICONS: Record<string, React.ReactNode> = {
  whatsapp: <MessageCircle size={12} className="text-white" />,
  instagram: <Instagram size={12} className="text-white" />,
  email: <Mail size={12} className="text-white" />,
  facebook: <MessageSquare size={12} className="text-white" />,
}

const CHANNEL_COLORS: Record<string, string> = {
  whatsapp: 'bg-green-500',
  instagram: 'bg-pink-500',
  email: 'bg-blue-500',
  facebook: 'bg-blue-700',
  google_business: 'bg-red-500',
}

type StatusFilter = 'all' | 'mine' | 'open' | 'pending' | 'closed'

export function InboxPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('open')
  const [search, setSearch] = useState('')

  const channelFilter = useInboxStore((s) => s.channelFilter)
  const sortBy = useInboxStore((s) => s.sortBy)

  const { data, isLoading, fetchNextPage, hasNextPage } = useConversations({
    status: statusFilter,
    channel: channelFilter,
    sortBy,
  })

  useInboxRealtime()

  const allConversations = data?.pages.flatMap((p) => p.conversations) ?? []
  const filtered = search
    ? allConversations.filter((c) =>
        c.last_message_preview?.toLowerCase().includes(search.toLowerCase())
      )
    : allConversations

  const selectedConversation = filtered.find((c) => c.id === selectedId)

  return (
    <div className="flex h-[calc(100vh-4rem)] gap-0 overflow-hidden">
      {/* Sidebar — conversation list */}
      <div className="w-80 flex flex-col border-r border-gray-100 bg-white flex-shrink-0">
        <div className="p-3 border-b border-gray-100">
          <div className="relative mb-3">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar conversas..."
              className="w-full pl-8 pr-3 py-2 text-sm bg-gray-50 rounded-lg border border-gray-200 focus:outline-none focus:border-indigo-300"
            />
          </div>

          <div className="flex gap-1">
            {(['open', 'mine', 'pending', 'closed', 'all'] as StatusFilter[]).map((s) => {
              const labels: Record<StatusFilter, string> = {
                open: 'Abertas',
                mine: 'Minhas',
                pending: 'Pendentes',
                closed: 'Fechadas',
                all: 'Todas',
              }
              return (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    statusFilter === s
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {labels[s]}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading && (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          <AnimatePresence initial={false}>
            {filtered.map((conv) => (
              <ConversationRow
                key={conv.id}
                conversation={conv}
                isSelected={conv.id === selectedId}
                onClick={() => setSelectedId(conv.id)}
              />
            ))}
          </AnimatePresence>

          {hasNextPage && (
            <button
              onClick={() => fetchNextPage()}
              className="w-full py-3 text-sm text-indigo-600 hover:bg-indigo-50 transition-colors"
            >
              Carregar mais
            </button>
          )}

          {!isLoading && !filtered.length && (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <MessageSquare size={32} className="mb-2 opacity-40" />
              <p className="text-sm">Nenhuma conversa</p>
            </div>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-hidden">
        {selectedId && selectedConversation ? (
          <ConversationView
            conversationId={selectedId}
            onClose={() => setSelectedId(null)}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <MessageSquare size={48} className="mb-3 opacity-30" />
            <p className="text-sm">Selecione uma conversa</p>
          </div>
        )}
      </div>
    </div>
  )
}

interface ConversationRowProps {
  conversation: Conversation & {
    contacts?: { id: string; full_name: string; phone: string | null; avatar_url: string | null } | null
    channels?: { id: string; name: string; type: string } | null
  }
  isSelected: boolean
  onClick: () => void
}

function ConversationRow({ conversation: conv, isSelected, onClick }: ConversationRowProps) {
  const name = conv.contacts?.full_name ?? 'Desconhecido'
  const initials = name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
  const channelType = conv.channel_type
  const slaBreached = conv.sla_first_response_met === false

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] } }}
      exit={{ opacity: 0, x: -20 }}
      onClick={onClick}
      className={`w-full text-left px-3 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors ${
        isSelected ? 'bg-indigo-50 border-l-2 border-l-indigo-600' : ''
      } ${slaBreached ? 'bg-red-50/50' : ''}`}
    >
      <div className="flex items-start gap-2.5">
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-medium">
            {conv.contacts?.avatar_url ? (
              <img src={conv.contacts.avatar_url} className="w-full h-full rounded-full object-cover" alt="" />
            ) : (
              initials
            )}
          </div>
          {channelType && CHANNEL_ICONS[channelType] && (
            <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center ${CHANNEL_COLORS[channelType] ?? 'bg-gray-500'}`}>
              {CHANNEL_ICONS[channelType]}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-0.5">
            <span className={`text-sm font-medium truncate ${conv.is_read ? 'text-gray-700' : 'text-gray-900'}`}>
              {name}
            </span>
            <span className="text-[10px] text-gray-400 flex-shrink-0 ml-1">
              {conv.last_message_at
                ? formatDistanceToNow(parseISO(conv.last_message_at), { addSuffix: false, locale: ptBR })
                : ''}
            </span>
          </div>

          <p className={`text-xs truncate mb-1 ${conv.is_read ? 'text-gray-400' : 'text-gray-600'}`}>
            {conv.last_message_preview ?? ''}
          </p>

          <div className="flex items-center gap-1">
            {!conv.is_read && (
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
            )}
            <SLABadge
              dueAt={conv.sla_first_response_due}
              isMet={conv.sla_first_response_met}
            />
            {conv.tags?.map((tag) => (
              <span key={tag} className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.button>
  )
}
