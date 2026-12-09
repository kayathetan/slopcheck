import { useEffect } from 'react'
import type { Actions } from './App'
import { type Appt, fmt, providers, statusLabel } from './data'

const steps: { key: Appt['status']; label: string }[] = [
  { key: 'booked', label: 'Booked' },
  { key: 'arrived', label: 'Checked in' },
  { key: 'roomed', label: 'Roomed' },
  { key: 'with', label: 'Seen' },
  { key: 'done', label: 'Out' },
]

export function Detail({
  appt,
  now,
  freeRooms,
  actions,
  onClose,
}: {
  appt: Appt
  now: number
  freeRooms: number[]
  actions: Actions
  onClose: () => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const provider = providers.find((p) => p.id === appt.provider)
  const idx = steps.findIndex((s) => s.key === appt.status)
  const btn = 'rounded-md px-3 py-2 text-sm font-medium'
  const primary = `${btn} bg-teal-700 text-white hover:bg-teal-800`
  const secondary = `${btn} border border-stone-300 hover:bg-stone-50`

  return (
    <div className="fixed inset-0 z-20 flex justify-end bg-stone-900/20" onClick={onClose}>
      <div
        className="flex h-full w-[380px] flex-col bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={appt.patient}
      >
        <div className="flex items-start justify-between border-b border-stone-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold">{appt.patient}</h2>
            <p className="text-sm text-stone-500">
              {appt.age === 1 ? '1 yr' : `${appt.age} yrs`} · {appt.kind.replace('-', ' ')}
            </p>
          </div>
          <button onClick={onClose} className="rounded px-2 py-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700" aria-label="Close">
            ✕
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <dl className="grid grid-cols-[96px_1fr] gap-y-2 text-sm">
            <dt className="text-stone-500">Appointment</dt>
            <dd className="tabular-nums">
              {fmt(appt.start)}–{fmt(appt.start + appt.length)} ({appt.length} min)
            </dd>
            <dt className="text-stone-500">Provider</dt>
            <dd>{provider?.name}</dd>
            <dt className="text-stone-500">Reason</dt>
            <dd>{appt.reason}</dd>
            <dt className="text-stone-500">Status</dt>
            <dd>
              {statusLabel[appt.status]}
              {appt.room && appt.status !== 'done' ? ` · Room ${appt.room}` : ''}
            </dd>
            {appt.arrivedAt !== undefined && (
              <>
                <dt className="text-stone-500">Arrived</dt>
                <dd className="tabular-nums">
                  {fmt(appt.arrivedAt)}
                  {appt.status === 'arrived' && (
                    <span className="text-stone-500"> · waiting {now - appt.arrivedAt} min</span>
                  )}
                </dd>
              </>
            )}
            {appt.roomedAt !== undefined && (
              <>
                <dt className="text-stone-500">Roomed</dt>
                <dd className="tabular-nums">{fmt(appt.roomedAt)}</dd>
              </>
            )}
          </dl>

          {appt.note && (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">{appt.note}</p>
          )}

          {appt.status !== 'noshow' && (
            <ol className="flex gap-1">
              {steps.map((s, i) => (
                <li key={s.key} className="flex-1">
                  <div className={`h-1.5 rounded-full ${i <= idx ? 'bg-teal-600' : 'bg-stone-200'}`} />
                  <div className={`mt-1 text-[11px] ${i === idx ? 'font-semibold text-stone-900' : 'text-stone-400'}`}>
                    {s.label}
                  </div>
                </li>
              ))}
            </ol>
          )}

          {appt.status === 'arrived' && (
            <div>
              <h3 className="mb-2 text-xs font-semibold tracking-wide text-stone-500 uppercase">Send to room</h3>
              {freeRooms.length === 0 ? (
                <p className="text-sm text-stone-500">All rooms are occupied.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {freeRooms.map((r) => (
                    <button key={r} onClick={() => actions.room(appt.id, r)} className={secondary}>
                      Room {r}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 border-t border-stone-200 px-5 py-4">
          {appt.status === 'booked' && (
            <>
              <button onClick={() => actions.checkIn(appt.id)} className={primary}>
                Check in
              </button>
              <button onClick={() => actions.noShow(appt.id)} className={secondary}>
                Mark no-show
              </button>
            </>
          )}
          {appt.status === 'roomed' && (
            <button onClick={() => actions.providerIn(appt.id)} className={primary}>
              Provider in room
            </button>
          )}
          {appt.status === 'with' && (
            <button onClick={() => actions.checkOut(appt.id)} className={primary}>
              Check out
            </button>
          )}
          {appt.status !== 'booked' && appt.status !== 'done' && (
            <button onClick={() => actions.revert(appt.id)} className={`${btn} text-stone-500 hover:text-stone-900`}>
              Reset to booked
            </button>
          )}
          {appt.status === 'done' && <p className="text-sm text-stone-500">Visit complete.</p>}
        </div>
      </div>
    </div>
  )
}
