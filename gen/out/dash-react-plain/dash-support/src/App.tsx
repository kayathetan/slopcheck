import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { AGENTS, DAYS, NOW, TICKETS, type Channel, type Priority, type Status, type Ticket } from './data'
import { ago, longDate, median, num } from './format'
import { VolumeChart } from './VolumeChart'
import { TicketPanel } from './TicketPanel'
import { Assignee, PriorityTag, SlaCell } from './bits'

type Range = 7 | 14 | 30
type View = Status | 'Unassigned' | 'All'

const PRIORITY_RANK: Record<Priority, number> = { Urgent: 0, High: 1, Normal: 2, Low: 3 }

function Delta({ now, prev, lowerIsBetter = false, unit = '' }: { now: number; prev: number; lowerIsBetter?: boolean; unit?: string }) {
  const diff = Math.round((now - prev) * 10) / 10
  if (diff === 0) return <span className="text-stone-500">No change</span>
  const good = lowerIsBetter ? diff < 0 : diff > 0
  return (
    <span className={good ? 'text-teal-700' : 'text-red-700'}>
      {diff > 0 ? '+' : '−'}
      {Math.abs(diff)}
      {unit} vs prior period
    </span>
  )
}

function Stat({ label, value, children }: { label: string; value: ReactNode; children?: ReactNode }) {
  return (
    <div className="bg-white px-5 py-4">
      <div className="text-xs font-medium text-stone-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold tracking-tight text-stone-900 tabular-nums">{value}</div>
      <div className="mt-1 text-xs">{children}</div>
    </div>
  )
}

function Card({ title, aside, children, className = '' }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-stone-200 bg-white ${className}`}>
      <header className="flex items-center justify-between gap-4 border-b border-stone-100 px-5 py-3">
        <h2 className="text-sm font-semibold text-stone-900">{title}</h2>
        {aside}
      </header>
      {children}
    </section>
  )
}

export default function App() {
  const [tickets, setTickets] = useState<Ticket[]>(TICKETS)
  const [range, setRange] = useState<Range>(14)
  const [view, setView] = useState<View>('Open')
  const [priority, setPriority] = useState<Priority | 'Any'>('Any')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const days = useMemo(() => DAYS.slice(-range), [range])
  const prevDays = useMemo(() => DAYS.slice(-range * 2, -range), [range])

  const stats = useMemo(() => {
    const sum = (ds: typeof DAYS, k: 'created' | 'solved') => ds.reduce((s, d) => s + d[k], 0)
    const avg = (ds: typeof DAYS) => ds.reduce((s, d) => s + d.csat, 0) / ds.length
    return {
      created: sum(days, 'created'),
      solved: sum(days, 'solved'),
      prevCreated: sum(prevDays, 'created'),
      frt: median(days.map((d) => d.frtMedianMin)),
      prevFrt: median(prevDays.map((d) => d.frtMedianMin)),
      csat: Math.round(avg(days) * 10) / 10,
      prevCsat: Math.round(avg(prevDays) * 10) / 10,
    }
  }, [days, prevDays])

  const live = useMemo(() => {
    const open = tickets.filter((t) => t.status === 'Open')
    return {
      open: open.length,
      pending: tickets.filter((t) => t.status === 'Pending').length,
      unassigned: open.filter((t) => !t.assignee).length,
      breached: open.filter((t) => t.slaMin < 0).length,
      atRisk: open.filter((t) => t.slaMin >= 0 && t.slaMin < 60).length,
    }
  }, [tickets])

  const counts: Record<View, number> = {
    Open: live.open,
    Pending: live.pending,
    Solved: tickets.filter((t) => t.status === 'Solved').length,
    Unassigned: live.unassigned,
    All: tickets.length,
  }

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tickets
      .filter((t) => {
        if (view === 'Unassigned') return t.status === 'Open' && !t.assignee
        return view === 'All' || t.status === view
      })
      .filter((t) => priority === 'Any' || t.priority === priority)
      .filter((t) => !q || `${t.id} ${t.subject} ${t.customer} ${t.company}`.toLowerCase().includes(q))
      .sort((a, b) => {
        if (a.status === 'Open' && b.status === 'Open') return a.slaMin - b.slaMin || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
        return a.updatedMin - b.updatedMin
      })
  }, [tickets, view, priority, query])

  const agents = useMemo(
    () =>
      AGENTS.map((a) => {
        const mine = tickets.filter((t) => t.assignee === a.id)
        const rated = mine.filter((t) => t.csat !== null)
        return {
          ...a,
          open: mine.filter((t) => t.status === 'Open').length,
          pending: mine.filter((t) => t.status === 'Pending').length,
          breached: mine.filter((t) => t.status === 'Open' && t.slaMin < 0).length,
          solved: mine.filter((t) => t.status === 'Solved').length,
          csat: rated.length ? Math.round((rated.filter((t) => t.csat).length / rated.length) * 100) : null,
        }
      }).sort((x, y) => y.open - x.open),
    [tickets],
  )
  const maxLoad = Math.max(1, ...agents.map((a) => a.open + a.pending))

  const channels = useMemo(() => {
    const active = tickets.filter((t) => t.status !== 'Solved')
    return (['Email', 'Chat', 'Phone'] as Channel[]).map((c) => ({
      channel: c,
      count: active.filter((t) => t.channel === c).length,
      share: active.length ? active.filter((t) => t.channel === c).length / active.length : 0,
    }))
  }, [tickets])

  const selected = tickets.find((t) => t.id === selectedId) ?? null
  const updateTicket = (patch: Partial<Ticket>) =>
    setTickets((ts) => ts.map((t) => (t.id === selectedId ? { ...t, ...patch, updatedMin: 0 } : t)))
  const closePanel = useCallback(() => setSelectedId(null), [])

  const backlogChange = stats.created - stats.solved

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <h1 className="text-lg font-semibold">Support overview</h1>
            <p className="text-sm text-stone-500">{longDate.format(NOW)} · updated 10:30</p>
          </div>
          <div className="inline-flex rounded-md border border-stone-300 bg-white p-0.5 text-sm" role="group" aria-label="Date range">
            {([7, 14, 30] as Range[]).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                aria-pressed={range === r}
                className={`rounded px-3 py-1 ${range === r ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-900'}`}
              >
                {r} days
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-6">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-stone-200 bg-stone-200 lg:grid-cols-5">
          <Stat label="Open tickets" value={live.open}>
            <span className="text-stone-500">{live.unassigned} unassigned · {live.pending} pending</span>
          </Stat>
          <Stat label="Over SLA" value={<span className={live.breached ? 'text-red-700' : ''}>{live.breached}</span>}>
            <span className="text-stone-500">{live.atRisk} more due within the hour</span>
          </Stat>
          <Stat label="Median first reply" value={`${stats.frt}m`}>
            <Delta now={stats.frt} prev={stats.prevFrt} lowerIsBetter unit="m" />
          </Stat>
          <Stat label="Satisfaction" value={`${stats.csat}%`}>
            <Delta now={stats.csat} prev={stats.prevCsat} unit=" pts" />
          </Stat>
          <Stat label={`Created, last ${range} days`} value={num.format(stats.created)}>
            <span className={backlogChange > 0 ? 'text-red-700' : 'text-teal-700'}>
              Backlog {backlogChange > 0 ? 'grew' : 'shrank'} by {Math.abs(backlogChange)}
            </span>
          </Stat>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card
            title="Volume"
            className="lg:col-span-2"
            aside={
              <div className="flex items-center gap-4 text-xs text-stone-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-stone-800" /> Created
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-teal-500" /> Solved
                </span>
              </div>
            }
          >
            <div className="px-3 pb-2 pt-3">
              <VolumeChart days={days} />
            </div>
          </Card>

          <Card title="Active by channel">
            <ul className="space-y-4 px-5 py-4">
              {channels.map((c) => (
                <li key={c.channel}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="text-stone-700">{c.channel}</span>
                    <span className="tabular-nums text-stone-500">
                      {c.count} · {Math.round(c.share * 100)}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-stone-100">
                    <div className="h-full rounded-full bg-stone-700" style={{ width: `${c.share * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
            <p className="border-t border-stone-100 px-5 py-3 text-xs text-stone-500">Open and pending tickets only.</p>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card
            title="Queue"
            className="lg:col-span-2"
            aside={
              <div className="flex items-center gap-2">
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority | 'Any')}
                  aria-label="Filter by priority"
                  className="rounded-md border border-stone-300 bg-white px-2 py-1 text-sm text-stone-700"
                >
                  <option value="Any">Any priority</option>
                  <option>Urgent</option>
                  <option>High</option>
                  <option>Normal</option>
                  <option>Low</option>
                </select>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search tickets"
                  aria-label="Search tickets"
                  className="w-40 rounded-md border border-stone-300 px-2.5 py-1 text-sm placeholder:text-stone-400 focus:border-stone-500 focus:outline-none sm:w-52"
                />
              </div>
            }
          >
            <nav className="flex gap-1 overflow-x-auto border-b border-stone-100 px-3" aria-label="Ticket views">
              {(['Open', 'Unassigned', 'Pending', 'Solved', 'All'] as View[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`-mb-px whitespace-nowrap border-b-2 px-2.5 py-2.5 text-sm ${
                    view === v ? 'border-stone-900 font-medium text-stone-900' : 'border-transparent text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {v} <span className="ml-0.5 tabular-nums text-stone-400">{counts[v]}</span>
                </button>
              ))}
            </nav>
            <div className="max-h-[560px] overflow-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-white text-xs text-stone-500 shadow-[0_1px_0_var(--color-stone-100)]">
                  <tr>
                    <th className="px-5 py-2 font-medium">Ticket</th>
                    <th className="hidden px-3 py-2 font-medium md:table-cell">Priority</th>
                    <th className="hidden px-3 py-2 font-medium sm:table-cell">Assignee</th>
                    <th className="px-3 py-2 font-medium">SLA</th>
                    <th className="hidden px-5 py-2 text-right font-medium md:table-cell">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {rows.map((t) => (
                    <tr
                      key={t.id}
                      onClick={() => setSelectedId(t.id)}
                      onKeyDown={(e) => e.key === 'Enter' && setSelectedId(t.id)}
                      tabIndex={0}
                      className="cursor-pointer hover:bg-stone-50 focus:bg-stone-50 focus:outline-none"
                    >
                      <td className="max-w-0 px-5 py-2.5">
                        <div className="truncate font-medium text-stone-900">{t.subject}</div>
                        <div className="truncate text-xs text-stone-500">
                          <span className="tabular-nums">#{t.id}</span> · {t.customer}, {t.company} · {t.channel}
                        </div>
                      </td>
                      <td className="hidden px-3 py-2.5 md:table-cell">
                        <PriorityTag p={t.priority} />
                      </td>
                      <td className="hidden w-44 px-3 py-2.5 sm:table-cell">
                        <Assignee id={t.assignee} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        <SlaCell ticket={t} />
                      </td>
                      <td className="hidden whitespace-nowrap px-5 py-2.5 text-right text-stone-500 md:table-cell">{ago(t.updatedMin)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length === 0 && <p className="px-5 py-10 text-center text-sm text-stone-500">No tickets match these filters.</p>}
            </div>
          </Card>

          <Card title="Team load" aside={<span className="text-xs text-stone-500">Open + pending</span>}>
            <ul className="divide-y divide-stone-100">
              {agents.map((a) => (
                <li key={a.id} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-stone-200 text-[11px] font-semibold text-stone-700">
                        {a.initials}
                      </span>
                      <span className="truncate text-sm text-stone-800">{a.name}</span>
                    </span>
                    <span className="text-sm tabular-nums text-stone-900">{a.open + a.pending}</span>
                  </div>
                  <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-stone-100">
                    <div className="bg-stone-700" style={{ width: `${(a.open / maxLoad) * 100}%` }} />
                    <div className="bg-stone-400" style={{ width: `${(a.pending / maxLoad) * 100}%` }} />
                  </div>
                  <div className="mt-1.5 flex gap-3 text-xs text-stone-500">
                    <span>{a.open} open</span>
                    <span>{a.pending} pending</span>
                    {a.breached > 0 && <span className="text-red-700">{a.breached} over SLA</span>}
                    <span className="ml-auto">{a.csat === null ? 'No ratings' : `${a.csat}% CSAT`}</span>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </main>

      {selected && <TicketPanel ticket={selected} onClose={closePanel} onChange={updateTicket} />}
    </div>
  )
}
