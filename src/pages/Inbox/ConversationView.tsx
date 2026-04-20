import { useRef, useEffect } from 'react'
import { MoreVertical, X, User, Tag, CheckCircle, Clock } from 'lucide-react'
import { useConversation, useMessages, useAssignConversation, useUpdateConversationStatus } from '../../hooks/useConversations'
import { MessageTimeline } from '../../components/Inbox/MessageTimeline'
import { ReplyComposer } from '../../components/Inbox/ReplyComposer'
import { SLABadge } from '../../components/Inbox/SLABadge'
import { useAuthStore } from '../../stores/authStore'

interface ConversationViewProps {
  conversationId: string
  onClose?: () => void
}

const STATUS_LABELS: Record<string, string> = {
  open: 'Aberta',
  pending: 'Pendente',
  closed: 'Fechada',
}

const CHANNEL_LABEL: Record<string, string> = {
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  facebook: 'Facebook',
  email: 'E-mail',
  google_business: 'Google Business',
  sms: 'SMS',
  webchat: 'Chat',
}

export function ConversationView({ conversationId, onClose }: ConversationViewProps) {
  const { data: conversation } = useConversation(conversationId)
  const { data: messagesData } = useMessages(conversationId)
  const updateStatus = useUpdateConversationStatus()
  const assignConversation = useAssignConversation()
  const profile = useAuthStore((s) => s.profile)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const messages = messagesData?.pages.flatMap((p) => p.messages) ?? []

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  if (!conversation) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const contactName = (conversation as any).contacts?.full_name ?? 'Desconhecido'
  const initials = contactName.split(' ').slice(0, 2).map((n: string) => n[0]).join('').toUpperCase()

  function handleResolve() {
    updateStatus.mutate({ conversationId, status: 'closed' })
  }

  function handleAssignToMe() {
    if (profile?.user_id) {
      assignConversation.mutate({ conversationId, assignedTo: profile.user_id })
    }
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-medium">
            {initials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-900 text-sm">{contactName}</h3>
              <span className="text-xs text-gray-400">
                via {CHANNEL_LABEL[conversation.channel_type] ?? conversation.channel_type}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                conversation.status === 'open'
                  ? 'bg-green-100 text-green-700'
                  : conversation.status === 'pending'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-gray-100 text-gray-500'
              }`}>
                {STATUS_LABELS[conversation.status]}
              </span>
              <SLABadge dueAt={conversation.sla_first_response_due} isMet={conversation.sla_first_response_met} label="1ª resp." />
              <SLABadge dueAt={conversation.sla_resolution_due} isMet={conversation.sla_resolution_met} label="Resolução" />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {!conversation.assigned_to && (
            <button
              onClick={handleAssignToMe}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-indigo-600 border border-indigo-200 rounded-lg hover:bg-indigo-50 transition-colors"
            >
              <User size={12} />
              Assumir
            </button>
          )}

          {conversation.status !== 'closed' && (
            <button
              onClick={handleResolve}
              disabled={updateStatus.isPending}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              <CheckCircle size={12} />
              Resolver
            </button>
          )}

          {conversation.status !== 'closed' && (
            <button
              onClick={() => updateStatus.mutate({ conversationId, status: 'pending' })}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-yellow-700 border border-yellow-200 rounded-lg hover:bg-yellow-50 transition-colors"
            >
              <Clock size={12} />
              Pendente
            </button>
          )}

          <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <MoreVertical size={16} className="text-gray-500" />
          </button>

          {onClose && (
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={16} className="text-gray-500" />
            </button>
          )}
        </div>
      </div>

      {/* Tags */}
      {conversation.tags?.length > 0 && (
        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-gray-50 flex-shrink-0">
          <Tag size={12} className="text-gray-400" />
          {conversation.tags.map((tag) => (
            <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <MessageTimeline messages={messages} currentUserId={profile?.user_id} />
        <div ref={messagesEndRef} />
      </div>

      {/* Reply Composer */}
      {conversation.status !== 'closed' && (
        <ReplyComposer
          conversationId={conversationId}
          conversation={conversation as any}
        />
      )}

      {conversation.status === 'closed' && (
        <div className="px-4 py-3 border-t border-gray-100 text-center text-sm text-gray-400">
          Conversa encerrada —{' '}
          <button
            onClick={() => updateStatus.mutate({ conversationId, status: 'open' })}
            className="text-indigo-600 hover:underline"
          >
            reabrir
          </button>
        </div>
      )}
    </div>
  )
}
