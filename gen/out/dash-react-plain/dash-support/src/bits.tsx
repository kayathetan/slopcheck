import { agentById, type Priority, type Ticket } from './data'
import { duration } from './format'

const PRIORITY_CLS: Record<Priority, string> = {
  Urgent: 'bg-red-50 text-red-700 ring-red-200',
  High: 'bg-amber-50 text-amber-800 ring-amber-200',
  Normal: 'bg-stone-50 text-stone-700 ring-stone-200',
  Low: 'bg-white text-stone-500 ring-stone-200',
}

export function PriorityTag({ p }: { p: Priority }) {
  return <span className={`inline-flex rounded px-1.5 py-0.5 text-xs font-medium ring-1 ring-inset ${PRIORITY_CLS[p]}`}>{p}</span>
}

export function SlaCell({ ticket }: { ticket: Ticket }) {
  if (ticket.status === 'Solved') return <span className="text-sm text-stone-400">—</span>
  if (ticket.status === 'Pending') return <span className="text-sm text-stone-400">Paused</span>
  const m = ticket.slaMin
  if (m < 0) return <span className="text-sm font-medium text-red-700 tabular-nums">{duration(m)} over</span>
  if (m < 60) return <span className="text-sm font-medium text-amber-700 tabular-nums">{duration(m)} left</span>
  return <span className="text-sm text-stone-600 tabular-nums">{duration(m)} left</span>
}

export function Assignee({ id }: { id: string | null }) {
  const a = agentById(id)
  if (!a) return <span className="text-sm text-stone-400">Unassigned</span>
  return (
    <span className="inline-flex items-center gap-2 text-sm text-stone-700">
      <span className="grid size-6 place-items-center rounded-full bg-stone-200 text-[10px] font-semibold text-stone-700">{a.initials}</span>
      <span className="truncate">{a.name}</span>
    </span>
  )
}
