import { useMemo, useState } from 'react'
import { ACTIVITIES, DEALS, OPEN_STAGES, REPS, type Deal, type Stage } from './data'
import { Overview } from './views/Overview'
import { Pipeline } from './views/Pipeline'
import { DealsTable } from './views/DealsTable'
import { DealDrawer } from './views/DealDrawer'

type View = 'overview' | 'pipeline' | 'deals'

const NAV: { id: View; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'deals', label: 'Deals' },
]

export default function App() {
  const [view, setView] = useState<View>('overview')
  const [deals, setDeals] = useState<Deal[]>(DEALS)
  const [ownerFilter, setOwnerFilter] = useState<string>('all')
  const [openDealId, setOpenDealId] = useState<string | null>(null)

  const visible = useMemo(
    () => (ownerFilter === 'all' ? deals : deals.filter((d) => d.ownerId === ownerFilter)),
    [deals, ownerFilter],
  )

  const moveDeal = (id: string, stage: Stage) =>
    setDeals((ds) => ds.map((d) => (d.id === id ? { ...d, stage, lastTouch: '2026-12-06' } : d)))

  const openDeal = deals.find((d) => d.id === openDealId) ?? null
  const openCount = visible.filter((d) => OPEN_STAGES.includes(d.stage)).length

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 lg:flex">
      <aside className="border-b border-stone-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:w-56 lg:shrink-0 lg:border-r lg:border-b-0">
        <div className="flex items-center gap-2 px-5 py-4">
          <div className="grid size-7 place-items-center rounded-md bg-emerald-700 text-sm font-semibold text-white">L</div>
          <span className="font-semibold tracking-tight">Ledgerline</span>
        </div>
        <nav className="flex gap-1 px-3 pb-3 lg:flex-col">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => setView(n.id)}
              className={`flex items-center justify-between rounded-md px-3 py-2 text-left text-sm ${
                view === n.id ? 'bg-stone-100 font-medium text-stone-900' : 'text-stone-600 hover:bg-stone-50'
              }`}
            >
              {n.label}
              {n.id === 'pipeline' && <span className="ml-3 text-xs tabular-nums text-stone-400">{openCount}</span>}
            </button>
          ))}
        </nav>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-stone-500">Sunday, December 6 · Q4 2026</p>
            <h1 className="text-2xl font-semibold tracking-tight">{NAV.find((n) => n.id === view)!.label}</h1>
          </div>
          <label className="flex items-center gap-2 text-sm text-stone-600">
            Owner
            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              className="rounded-md border border-stone-300 bg-white px-2 py-1.5 text-sm text-stone-900"
            >
              <option value="all">Everyone</option>
              {REPS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
        </header>

        {view === 'overview' && (
          <Overview
            deals={visible}
            activities={ownerFilter === 'all' ? ACTIVITIES : ACTIVITIES.filter((a) => a.ownerId === ownerFilter)}
            allDeals={deals}
            onOpenDeal={setOpenDealId}
          />
        )}
        {view === 'pipeline' && <Pipeline deals={visible} onMove={moveDeal} onOpenDeal={setOpenDealId} />}
        {view === 'deals' && <DealsTable deals={visible} onOpenDeal={setOpenDealId} />}
      </main>

      {openDeal && <DealDrawer deal={openDeal} onClose={() => setOpenDealId(null)} onMove={moveDeal} />}
    </div>
  )
}
