import type { Status } from '../data'

const STYLES: Record<Status, string> = {
  draft: 'bg-stone-100 text-stone-600 ring-stone-200',
  sent: 'bg-sky-50 text-sky-700 ring-sky-200',
  overdue: 'bg-rose-50 text-rose-700 ring-rose-200',
  paid: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  void: 'bg-stone-50 text-stone-400 ring-stone-200 line-through',
}

const LABELS: Record<Status, string> = {
  draft: 'Draft',
  sent: 'Open',
  overdue: 'Overdue',
  paid: 'Paid',
  void: 'Void',
}

export function statusLabel(s: Status) {
  return LABELS[s]
}

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  )
}
