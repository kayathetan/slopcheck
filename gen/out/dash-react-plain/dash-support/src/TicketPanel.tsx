import { useEffect } from 'react'
import { AGENTS, type Priority, type Status, type Ticket } from './data'
import { ago, duration } from './format'
import { PriorityTag, SlaCell } from './bits'

interface Props {
  ticket: Ticket
  onClose: () => void
  onChange: (patch: Partial<Ticket>) => void
}

const selectCls =
  'w-full rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-sm text-stone-900 focus:border-stone-500 focus:outline-none'

export function TicketPanel({ ticket: t, onClose, onChange }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-20 flex justify-end">
      <button aria-label="Close panel" className="absolute inset-0 bg-stone-900/20" onClick={onClose} />
      <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-xl" role="dialog" aria-labelledby="panel-title">
        <header className="border-b border-stone-200 px-6 py-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs text-stone-500 tabular-nums">#{t.id} · via {t.channel}</div>
              <h2 id="panel-title" className="mt-1 text-base font-semibold text-stone-900">
                {t.subject}
              </h2>
            </div>
            <button onClick={onClose} className="rounded px-2 py-1 text-sm text-stone-500 hover:bg-stone-100 hover:text-stone-900">
              Close
            </button>
          </div>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <dt className="text-stone-500">Requester</dt>
            <dd className="text-stone-900">
              {t.customer}
              <div className="text-xs text-stone-500">{t.company}</div>
            </dd>
            <dt className="text-stone-500">Opened</dt>
            <dd className="text-stone-900">{ago(t.ageMin)}</dd>
            <dt className="text-stone-500">Last update</dt>
            <dd className="text-stone-900">{ago(t.updatedMin)}</dd>
            <dt className="text-stone-500">Next SLA</dt>
            <dd>
              <SlaCell ticket={t} />
            </dd>
            <dt className="text-stone-500">Priority</dt>
            <dd>
              <PriorityTag p={t.priority} />
            </dd>
          </dl>

          <div className="space-y-4 border-t border-stone-200 pt-5">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-stone-600">Assignee</span>
              <select className={selectCls} value={t.assignee ?? ''} onChange={(e) => onChange({ assignee: e.target.value || null })}>
                <option value="">Unassigned</option>
                {AGENTS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-stone-600">Status</span>
                <select className={selectCls} value={t.status} onChange={(e) => onChange({ status: e.target.value as Status })}>
                  <option>Open</option>
                  <option>Pending</option>
                  <option>Solved</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-stone-600">Priority</span>
                <select className={selectCls} value={t.priority} onChange={(e) => onChange({ priority: e.target.value as Priority })}>
                  <option>Urgent</option>
                  <option>High</option>
                  <option>Normal</option>
                  <option>Low</option>
                </select>
              </label>
            </div>
          </div>

          <div className="rounded-md bg-stone-50 px-4 py-3 text-sm text-stone-600">
            {t.status === 'Solved'
              ? t.csat === null
                ? 'Solved. Waiting for the satisfaction survey.'
                : t.csat
                  ? 'Customer rated this conversation as good.'
                  : 'Customer rated this conversation as bad. Worth a look before the weekly review.'
              : t.status === 'Pending'
                ? `Waiting on the customer for ${duration(t.updatedMin)}.`
                : t.assignee
                  ? 'Open and assigned.'
                  : 'Nobody owns this yet.'}
          </div>
        </div>

        <footer className="flex gap-2 border-t border-stone-200 px-6 py-4">
          {t.status !== 'Solved' ? (
            <button
              onClick={() => onChange({ status: 'Solved', slaMin: 0 })}
              className="rounded-md bg-stone-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-stone-700"
            >
              Mark solved
            </button>
          ) : (
            <button
              onClick={() => onChange({ status: 'Open', csat: null, slaMin: 60 })}
              className="rounded-md bg-stone-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-stone-700"
            >
              Reopen
            </button>
          )}
          {t.status === 'Open' && (
            <button
              onClick={() => onChange({ status: 'Pending' })}
              className="rounded-md border border-stone-300 px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Set pending
            </button>
          )}
        </footer>
      </aside>
    </div>
  )
}
