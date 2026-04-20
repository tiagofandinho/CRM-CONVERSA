import { useState, useEffect, useRef } from 'react'
import { useCannedResponses } from '../../hooks/useCannedResponses'
import type { Conversation } from '../../types'

interface CannedResponsePickerProps {
  search: string
  conversation?: Conversation & { contacts?: { full_name: string } }
  onSelect: (text: string) => void
  onClose: () => void
}

export function CannedResponsePicker({ search, conversation, onSelect, onClose }: CannedResponsePickerProps) {
  const { data } = useCannedResponses()
  const [activeIdx, setActiveIdx] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)

  const filtered = (data ?? []).filter((cr) =>
    !search || cr.shortcut.toLowerCase().includes(search.toLowerCase()) || cr.body.toLowerCase().includes(search.toLowerCase())
  ).slice(0, 8)

  // Fill template variables client-side for preview
  function fillVariables(text: string): string {
    const contactName = conversation?.contacts?.full_name ?? 'cliente'
    return text
      .replace(/\{\{contact\.name\}\}/gi, contactName)
      .replace(/\{\{contact_name\}\}/gi, contactName)
  }

  useEffect(() => {
    setActiveIdx(0)
  }, [search])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIdx((i) => Math.min(i + 1, filtered.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIdx((i) => Math.max(i - 1, 0))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (filtered[activeIdx]) {
          onSelect(fillVariables(filtered[activeIdx].body))
        }
      } else if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeIdx, filtered, onClose, onSelect])

  if (!filtered.length) return null

  return (
    <div
      ref={listRef}
      className="absolute bottom-full left-0 right-0 mb-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-64 overflow-y-auto z-50"
    >
      <div className="px-3 py-1.5 border-b border-gray-100">
        <span className="text-xs text-gray-400">Respostas rápidas</span>
      </div>
      {filtered.map((cr, i) => (
        <button
          key={cr.id}
          onClick={() => onSelect(fillVariables(cr.body))}
          className={`w-full text-left px-3 py-2.5 hover:bg-gray-50 transition-colors ${
            i === activeIdx ? 'bg-indigo-50' : ''
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
              /{cr.shortcut}
            </span>
            <span className="text-sm text-gray-700 truncate">{cr.body}</span>
          </div>
        </button>
      ))}
    </div>
  )
}
