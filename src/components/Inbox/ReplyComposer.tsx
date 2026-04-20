import { useState, useRef, useCallback } from 'react'
import { Paperclip, Send, StickyNote } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { CannedResponsePicker } from './CannedResponsePicker'
import type { Conversation } from '../../types'

interface ReplyComposerProps {
  conversationId: string
  conversation?: Conversation & { contacts?: { full_name: string } }
  onSend?: () => void
}

const MAX_TEXT_LENGTH = 4096

export function ReplyComposer({ conversationId, conversation, onSend }: ReplyComposerProps) {
  const [text, setText] = useState('')
  const [isNote, setIsNote] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [showCanned, setShowCanned] = useState(false)
  const [cannedSearch, setCannedSearch] = useState('')
  const [attachmentUrls, setAttachmentUrls] = useState<string[]>([])
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleTextChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value
    setText(val)

    // Show canned picker when typing '/'
    const lastSlashIdx = val.lastIndexOf('/')
    if (lastSlashIdx !== -1 && lastSlashIdx === val.length - 1) {
      setShowCanned(true)
      setCannedSearch('')
    } else if (showCanned && lastSlashIdx !== -1) {
      setCannedSearch(val.slice(lastSlashIdx + 1))
    } else {
      setShowCanned(false)
    }
  }, [showCanned])

  const handleCannedSelect = useCallback((cannedText: string) => {
    // Replace the /shortcut with the canned response text
    const lastSlashIdx = text.lastIndexOf('/')
    const newText = lastSlashIdx !== -1 ? text.slice(0, lastSlashIdx) + cannedText : cannedText
    setText(newText)
    setShowCanned(false)
    textareaRef.current?.focus()
  }, [text])

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    for (const file of files) {
      const path = `${conversationId}/${Date.now()}-${file.name}`
      const { data, error } = await supabase.storage.from('attachments').upload(path, file)
      if (!error && data) {
        const { data: urlData } = supabase.storage.from('attachments').getPublicUrl(data.path)
        setAttachmentUrls((prev) => [...prev, urlData.publicUrl])
      }
    }
  }, [conversationId])

  const handleSend = useCallback(async () => {
    if ((!text.trim() && !attachmentUrls.length) || isSending) return

    setIsSending(true)
    try {
      const { error } = await supabase.functions.invoke('send-message', {
        body: {
          conversationId,
          text: text.trim(),
          attachmentUrls,
          isInternalNote: isNote,
        },
      })

      if (!error) {
        setText('')
        setAttachmentUrls([])
        setIsNote(false)
        onSend?.()
      }
    } finally {
      setIsSending(false)
    }
  }, [text, attachmentUrls, isSending, conversationId, isNote, onSend])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !showCanned) {
      e.preventDefault()
      handleSend()
    }
  }, [handleSend, showCanned])

  return (
    <div className={`border-t ${isNote ? 'border-yellow-200 bg-yellow-50' : 'border-gray-100 bg-white'} p-3`}>
      {attachmentUrls.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {attachmentUrls.map((url, i) => (
            <div key={i} className="relative group">
              <img src={url} alt="" className="h-14 w-14 object-cover rounded-lg border border-gray-200" />
              <button
                onClick={() => setAttachmentUrls((prev) => prev.filter((_, j) => j !== i))}
                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="relative">
        {showCanned && (
          <CannedResponsePicker
            search={cannedSearch}
            conversation={conversation}
            onSelect={handleCannedSelect}
            onClose={() => setShowCanned(false)}
          />
        )}

        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder={isNote ? 'Escreva uma nota interna...' : 'Escreva uma mensagem... (/ para respostas rápidas)'}
          maxLength={MAX_TEXT_LENGTH}
          rows={3}
          className={`w-full resize-none text-sm rounded-xl px-3 py-2.5 outline-none border ${
            isNote
              ? 'bg-yellow-50 border-yellow-200 placeholder-yellow-400'
              : 'bg-gray-50 border-gray-200 focus:border-indigo-300 focus:bg-white'
          } transition-colors`}
        />

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => fileRef.current?.click()}
              title="Anexar arquivo"
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <Paperclip size={16} />
            </button>
            <input ref={fileRef} type="file" multiple className="hidden" onChange={handleFileUpload} />

            <button
              onClick={() => setIsNote((n) => !n)}
              title="Nota interna"
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                isNote
                  ? 'bg-yellow-200 text-yellow-700'
                  : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
              }`}
            >
              <StickyNote size={14} />
              Nota interna
            </button>
          </div>

          <div className="flex items-center gap-2">
            {text.length > MAX_TEXT_LENGTH * 0.9 && (
              <span className="text-xs text-gray-400">{text.length}/{MAX_TEXT_LENGTH}</span>
            )}
            <button
              onClick={handleSend}
              disabled={(!text.trim() && !attachmentUrls.length) || isSending}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={14} />
              {isSending ? 'Enviando...' : 'Enviar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
