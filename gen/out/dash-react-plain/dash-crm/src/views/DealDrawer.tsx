import { useEffect } from 'react'
import { ACTIVITIES, STAGES, STAGE_PROBABILITY, isOpen, repById, type Deal, type Stage } from '../data'
import { money, relative } from '../format'
import { Avatar } from './ui'

export function DealDrawer({
  deal,
  onClose,
  onMove,
}: {
  deal: Deal
  onClose: () => void
  onMove: (id: string, stage: Stage) => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const owner = repById(deal.ownerId)
  const history = ACTIVITIES.filter((a) => a.dealId === deal.id)

  return (
    <div className="fixed inset-0 z-20 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="deal-title">
      <div className="absolute inset-0 bg-stone-900/30" onClick={onClose} />
      <aside className="relative flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-xl">
        <header className="flex items-start justify-between gap-4 border-b border-stone-100 px-6 py-5">
          <div>
            <h2 id="deal-title" className="text-lg font-semibold">{deal.company}</h2>
            <p className="text-sm text-stone-500">
              {deal.contact} · <a href={`mailto:${deal.email}`} className="hover:underline">{deal.email}</a>
            </p>
          </div>
          <button onClick={onClose} className="rounded-md px-2 py-1 text-stone-500 hover:bg-stone-100" aria-label="Close">
            ✕
          </button>
        </header>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 px-6 py-5 text-sm">
          <div>
            <dt className="text-stone-500">Value</dt>
            <dd className="mt-0.5 text-lg font-semibold tabular-nums">{money(deal.value)}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Weighted</dt>
            <dd className="mt-0.5 text-lg font-semibold tabular-nums">
              {isOpen(deal) ? money(deal.value * STAGE_PROBABILITY[deal.stage]) : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-stone-500">{isOpen(deal) ? 'Expected close' : 'Closed'}</dt>
            <dd className="mt-0.5">{new Date(deal.closeDate + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Last touch</dt>
            <dd className="mt-0.5">{relative(deal.lastTouch)}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-stone-500">Owner</dt>
            <dd className="mt-1 flex items-center gap-2">
              <Avatar rep={owner} small /> {owner.name}
            </dd>
          </div>
        </dl>

        <div className="border-t border-stone-100 px-6 py-5">
          <h3 className="mb-2 text-sm font-medium">Stage</h3>
          <div className="flex flex-wrap gap-1.5">
            {STAGES.map((s) => (
              <button
                key={s}
                onClick={() => onMove(deal.id, s)}
                className={`rounded-md border px-2.5 py-1 text-sm ${
                  deal.stage === s ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-200 text-stone-700 hover:border-stone-400'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-stone-100 px-6 py-5">
          <h3 className="mb-3 text-sm font-medium">Activity</h3>
          {history.length === 0 ? (
            <p className="text-sm text-stone-500">Nothing logged yet.</p>
          ) : (
            <ol className="space-y-3 text-sm">
              {history.map((a) => (
                <li key={a.id}>
                  <div className="text-xs text-stone-400">
                    <span className="capitalize">{a.kind}</span> · {relative(a.at)} · {repById(a.ownerId).name}
                  </div>
                  <p className="text-stone-700">{a.text}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </aside>
    </div>
  )
}
