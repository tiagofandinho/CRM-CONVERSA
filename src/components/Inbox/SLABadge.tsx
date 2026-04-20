import { differenceInMinutes, parseISO } from 'date-fns'

interface SLABadgeProps {
  dueAt: string | null
  isMet: boolean | null
  label?: string
}

export function SLABadge({ dueAt, isMet, label }: SLABadgeProps) {
  if (!dueAt) return null

  const now = new Date()
  const due = parseISO(dueAt)
  const minutesRemaining = differenceInMinutes(due, now)
  const breached = minutesRemaining < 0 || isMet === false

  const color = breached
    ? 'bg-red-100 text-red-700 border-red-200'
    : minutesRemaining < 5
    ? 'bg-red-50 text-red-600 border-red-100'
    : minutesRemaining < (differenceInMinutes(due, parseISO(dueAt)) * 0.5)
    ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
    : 'bg-green-100 text-green-700 border-green-200'

  const displayText = breached
    ? 'SLA vencido'
    : minutesRemaining < 60
    ? `${minutesRemaining}min`
    : `${Math.floor(minutesRemaining / 60)}h`

  return (
    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium border ${color}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      {label ? `${label} ${displayText}` : displayText}
    </span>
  )
}
