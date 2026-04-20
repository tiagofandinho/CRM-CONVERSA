import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CheckCheck, FileText, Image } from 'lucide-react'
import type { Message } from '../../types'

interface MessageTimelineProps {
  messages: Message[]
  currentUserId?: string
}

export function MessageTimeline({ messages, currentUserId }: MessageTimelineProps) {
  if (!messages.length) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
        Nenhuma mensagem ainda
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 p-4">
      {messages.map((msg) => {
        const isAgent = msg.sender_type === 'agent'
        const isSystem = msg.sender_type === 'system'
        const isNote = msg.is_internal_note

        if (isSystem) {
          return (
            <div key={msg.id} className="flex justify-center">
              <span className="text-xs text-gray-400 bg-gray-50 px-3 py-1 rounded-full">
                {msg.content}
              </span>
            </div>
          )
        }

        return (
          <div
            key={msg.id}
            className={`flex ${isAgent ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[72%] rounded-2xl px-4 py-2.5 shadow-sm ${
                isNote
                  ? 'bg-yellow-50 border border-yellow-200 rounded-tl-sm'
                  : isAgent
                  ? 'bg-indigo-600 text-white rounded-tr-sm'
                  : 'bg-white border border-gray-100 text-gray-900 rounded-tl-sm'
              }`}
            >
              {isNote && (
                <div className="text-xs text-yellow-600 font-medium mb-1">
                  Nota interna
                </div>
              )}

              {/* Attachments */}
              {msg.attachments?.map((att) => (
                <div key={att.id} className="mb-2">
                  {att.mime_type.startsWith('image/') ? (
                    <img
                      src={att.url}
                      alt={att.filename}
                      className="max-w-full rounded-lg max-h-48 object-cover"
                    />
                  ) : (
                    <a
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center gap-2 text-sm underline ${isAgent ? 'text-white/80' : 'text-indigo-600'}`}
                    >
                      <FileText size={14} />
                      {att.filename}
                    </a>
                  )}
                </div>
              ))}

              {msg.content && (
                <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
              )}

              <div className={`flex items-center gap-1 mt-1 ${isAgent ? 'justify-end' : 'justify-start'}`}>
                <span className={`text-[10px] ${isAgent ? 'text-white/60' : 'text-gray-400'}`}>
                  {format(parseISO(msg.created_at), 'HH:mm', { locale: ptBR })}
                </span>
                {isAgent && (
                  <CheckCheck
                    size={12}
                    className={msg.read_at ? 'text-blue-300' : 'text-white/50'}
                  />
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
