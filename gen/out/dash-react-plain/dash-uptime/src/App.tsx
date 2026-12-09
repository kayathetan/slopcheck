import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { generate, makeCheck, ongoingIncident, seedChecks, statusOf, type Check, type Incident, type Monitor, type Status } from './data'
import { RANGES, summarize, type RangeKey, type Summary } from './stats'
import { LatencyChart, Sparkline, UptimeBars } from './charts'
import { fmtAgo, fmtDateTime, fmtDuration, fmtMs, fmtPct, fmtTime, fmtTimeSec } from './format'

const STATUS_ORDER: Record<Status, number> = { down: 0, degraded: 1, up: 2, paused: 3 }
const STATUS_LABEL: Record<Status, string> = { up: 'Up', degraded: 'Degraded', down: 'Down', paused: 'Paused' }
const DOT: Record<Status, string> = {
  up: 'bg-emerald-500',
  degraded: 'bg-amber-400',
  down: 'bg-red-500',
  paused: 'bg-zinc-300',
}
const BADGE: Record<Status, string> = {
  up: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  degraded: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  down: 'bg-red-50 text-red-700 ring-red-600/20',
  paused: 'bg-zinc-50 text-zinc-600 ring-zinc-500/20',
}

type Row = { m: Monitor; status: Status; s: Summary; last: Check | undefined }

export default function App() {
  const [monitors] = useState(() => generate(Date.now()))
  const [now, setNow] = useState(() => Date.now())
  const [range, setRange] = useState<RangeKey>('30d')
  const [filter, setFilter] = useState<'all' | Status>('all')
  const [query, setQuery] = useState('')
  const [paused, setPaused] = useState(() => new Set(monitors.filter((m) => m.pausedSince != null).map((m) => m.id)))
  const [checks, setChecks] = useState(() => seedChecks(monitors, Date.now()))
  const [selectedId, setSelectedId] = useState(() => monitors.find((m) => ongoingIncident(m)?.kind === 'down')?.id ?? monitors[0].id)

  useEffect(() => {
    const id = setInterval(() => {
      const t = Date.now()
      setNow(t)
      setChecks((prev) => {
        let next = prev
        for (const m of monitors) {
          if (paused.has(m.id)) continue
          const list = prev[m.id]
          const last = list[list.length - 1]
          if (last && t - last.t < m.intervalSec * 1000) continue
          if (next === prev) next = { ...prev }
          next[m.id] = [...list.slice(-29), makeCheck(m, t, statusOf(m, false))]
        }
        return next
      })
    }, 1000)
    return () => clearInterval(id)
  }, [monitors, paused])

  // Summaries depend on the range only; `now` just trims ongoing incidents.
  const rows: Row[] = useMemo(
    () =>
      monitors
        .map((m) => ({ m, status: statusOf(m, paused.has(m.id)), s: summarize(m, range, Date.now()), last: undefined as Check | undefined }))
        .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]),
    [monitors, paused, range],
  )
  const withChecks = rows.map((r) => ({ ...r, last: checks[r.m.id]?.at(-1) }))

  const counts = { all: rows.length, up: 0, degraded: 0, down: 0, paused: 0 }
  for (const r of rows) counts[r.status]++

  const q = query.trim().toLowerCase()
  const visible = withChecks.filter(
    (r) => (filter === 'all' || r.status === filter) && (!q || r.m.name.toLowerCase().includes(q) || r.m.target.toLowerCase().includes(q)),
  )

  const active = rows.filter((r) => r.status !== 'paused')
  const totalMin = active.reduce((s, r) => s + r.s.minutes, 0)
  const totalDown = active.reduce((s, r) => s + r.s.downMin, 0)
  const httpLat = active.filter((r) => r.m.kind === 'HTTPS' && r.s.avgLatency != null)
  const avgHttp = httpLat.length ? httpLat.reduce((s, r) => s + (r.s.avgLatency ?? 0), 0) / httpLat.length : null
  const allIncidents = rows.flatMap((r) => r.s.incidents).sort((a, b) => b.start - a.start)
  const outages = allIncidents.filter((i) => i.kind === 'down')
  const live = rows.filter((r) => r.status === 'down' || r.status === 'degraded')

  const selected = withChecks.find((r) => r.m.id === selectedId) ?? withChecks[0]
  const togglePause = (id: string) =>
    setPaused((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 antialiased">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-6 gap-y-3 px-6 py-3">
          <div className="flex items-center gap-2.5">
            <svg viewBox="0 0 20 20" className="size-5 text-zinc-900" aria-hidden>
              <path d="M1 10h4l2.5-6 5 12L15 10h4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="font-semibold">Uptime</span>
            <span className="text-zinc-300">/</span>
            <span className="text-sm text-zinc-600">Northwind production</span>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <span className="hidden items-center gap-1.5 text-xs text-zinc-500 sm:flex">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              Live · {fmtTimeSec(now)}
            </span>
            <Segmented
              value={range}
              onChange={setRange}
              options={(Object.keys(RANGES) as RangeKey[]).map((k) => ({ value: k, label: k }))}
              ariaLabel="Time range"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-6 px-6 py-6">
        {live.length > 0 && (
          <section className="space-y-2">
            {live.map(({ m, status }) => {
              const inc = ongoingIncident(m)!
              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedId(m.id)}
                  className={`flex w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-4 py-2.5 text-left text-sm ${
                    status === 'down' ? 'border-red-200 bg-red-50' : 'border-amber-200 bg-amber-50'
                  }`}
                >
                  <span className={`size-2 rounded-full ${DOT[status]}`} />
                  <span className="font-medium">
                    {m.name} is {status === 'down' ? 'down' : 'responding slowly'}
                  </span>
                  <span className="text-zinc-600">{inc.cause}</span>
                  <span className="ml-auto tabular-nums text-zinc-500">
                    since {fmtTime(inc.start)} · {fmtDuration((now - inc.start) / 60000)}
                  </span>
                </button>
              )
            })}
          </section>
        )}

        <section className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-zinc-200 bg-zinc-200 lg:grid-cols-4">
          <Stat label="Monitors up" value={`${counts.up} of ${active.length}`}>
            {counts.down > 0 && <span className="text-red-700">{counts.down} down</span>}
            {counts.down > 0 && counts.degraded > 0 && ' · '}
            {counts.degraded > 0 && <span className="text-amber-700">{counts.degraded} degraded</span>}
            {counts.paused > 0 && <span> · {counts.paused} paused</span>}
          </Stat>
          <Stat label={`Uptime, last ${RANGES[range].label}`} value={fmtPct(totalMin ? 1 - totalDown / totalMin : null)}>
            {fmtDuration(totalDown)} of downtime across all monitors
          </Stat>
          <Stat label="Avg response (HTTPS)" value={fmtMs(avgHttp)}>
            Mean of hourly averages, {httpLat.length} endpoints
          </Stat>
          <Stat label="Outages" value={String(outages.length)}>
            {allIncidents.length - outages.length} slow-response events
          </Stat>
        </section>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_440px]">
          <section className="min-w-0 rounded-lg border border-zinc-200 bg-white">
            <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 px-4 py-3">
              <h2 className="font-medium">Monitors</h2>
              <div className="flex gap-1 text-sm">
                {(['all', 'down', 'degraded', 'up', 'paused'] as const).map((k) => (
                  <button
                    key={k}
                    onClick={() => setFilter(k)}
                    className={`rounded-md px-2 py-1 ${filter === k ? 'bg-zinc-100 font-medium text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'}`}
                  >
                    {k === 'all' ? 'All' : STATUS_LABEL[k]} <span className="tabular-nums text-zinc-400">{counts[k]}</span>
                  </button>
                ))}
              </div>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by name or URL"
                className="ml-auto w-full rounded-md border border-zinc-200 px-2.5 py-1.5 text-sm outline-none placeholder:text-zinc-400 focus:border-zinc-400 sm:w-56"
              />
            </div>

            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-zinc-500">
                  <th className="px-4 py-2 font-normal">Monitor</th>
                  <th className="hidden px-2 py-2 font-normal lg:table-cell">
                    Availability, {RANGES[range].label}
                  </th>
                  <th className="px-2 py-2 text-right font-normal">Uptime</th>
                  <th className="hidden px-2 py-2 text-right font-normal sm:table-cell">Response</th>
                  <th className="hidden px-4 py-2 text-right font-normal md:table-cell">Last check</th>
                </tr>
              </thead>
              <tbody>
                {visible.map(({ m, status, s, last }) => (
                  <tr
                    key={m.id}
                    onClick={() => setSelectedId(m.id)}
                    className={`cursor-pointer border-t border-zinc-100 ${m.id === selected.m.id ? 'bg-zinc-50 shadow-[inset_2px_0_0_var(--color-zinc-900)]' : 'hover:bg-zinc-50/60'}`}
                  >
                    <td className="max-w-0 px-4 py-2.5 lg:w-[30%]">
                      <div className="flex items-center gap-2.5">
                        <span className={`size-2 shrink-0 rounded-full ${DOT[status]}`} title={STATUS_LABEL[status]} />
                        <div className="min-w-0">
                          <div className="truncate font-medium">{m.name}</div>
                          <div className="truncate text-xs text-zinc-500">{m.target}</div>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-2 py-2.5 lg:table-cell">
                      <UptimeBars buckets={s.buckets} range={range} height={24} />
                    </td>
                    <td className={`px-2 py-2.5 text-right tabular-nums ${s.uptime != null && s.uptime < 0.999 ? 'text-red-700' : ''}`}>
                      {fmtPct(s.uptime)}
                    </td>
                    <td className="hidden px-2 py-2.5 sm:table-cell">
                      <div className="flex items-center justify-end gap-3">
                        <Sparkline values={s.last24} />
                        <span className="w-14 text-right tabular-nums">{fmtMs(s.avgLatency)}</span>
                      </div>
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-2.5 text-right text-xs tabular-nums text-zinc-500 md:table-cell">
                      {status === 'paused' ? 'Paused' : last ? fmtAgo(now - last.t) : '—'}
                    </td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-sm text-zinc-500">
                      No monitors match.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-zinc-100 px-4 py-2.5 text-xs text-zinc-500">
              <Legend className="bg-emerald-500">Operational</Legend>
              <Legend className="bg-amber-400">Slow or brief outage</Legend>
              <Legend className="bg-red-500">Outage</Legend>
              <Legend className="bg-zinc-200">Paused</Legend>
              <span className="ml-auto">Response sparkline: last 24 hours</span>
            </div>
          </section>

          <Detail row={selected} range={range} now={now} checks={checks[selected.m.id] ?? []} onTogglePause={() => togglePause(selected.m.id)} />
        </div>

        <IncidentLog incidents={allIncidents} monitors={monitors} range={range} now={now} onSelect={setSelectedId} />
      </main>
    </div>
  )
}

function Segmented<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
  ariaLabel: string
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="flex rounded-md bg-zinc-100 p-0.5 text-sm">
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded px-2.5 py-1 tabular-nums ${value === o.value ? 'bg-white font-medium shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Stat({ label, value, children }: { label: string; value: string; children?: ReactNode }) {
  return (
    <div className="bg-white px-4 py-3.5">
      <div className="text-xs text-zinc-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{value}</div>
      <div className="mt-0.5 min-h-4 text-xs text-zinc-500">{children}</div>
    </div>
  )
}

function Legend({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`size-2.5 rounded-[2px] ${className}`} />
      {children}
    </span>
  )
}

function Detail({
  row,
  range,
  now,
  checks,
  onTogglePause,
}: {
  row: Row
  range: RangeKey
  now: number
  checks: Check[]
  onTogglePause: () => void
}) {
  const { m, status, s } = row
  const recent = checks.slice(-8).reverse()
  return (
    <section className="min-w-0 self-start rounded-lg border border-zinc-200 bg-white">
      <div className="border-b border-zinc-200 p-4">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate font-medium">{m.name}</h2>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${BADGE[status]}`}>{STATUS_LABEL[status]}</span>
            </div>
            <div className="mt-0.5 truncate text-xs text-zinc-500" title={m.target}>
              {m.target}
            </div>
            <div className="mt-1 text-xs text-zinc-500">
              {m.kind} · {m.region} · every {m.intervalSec >= 60 ? `${m.intervalSec / 60} min` : `${m.intervalSec} s`}
            </div>
          </div>
          <button onClick={onTogglePause} className="shrink-0 rounded-md border border-zinc-200 px-2.5 py-1 text-sm hover:bg-zinc-50">
            {status === 'paused' ? 'Resume' : 'Pause'}
          </button>
        </div>
      </div>

      <dl className="grid grid-cols-3 border-b border-zinc-200 text-sm">
        <DetailStat label="Uptime" value={fmtPct(s.uptime)} />
        <DetailStat label="Avg response" value={fmtMs(s.avgLatency)} />
        <DetailStat label="p95 response" value={fmtMs(s.p95Latency)} />
        <DetailStat label="Downtime" value={s.downMin ? fmtDuration(s.downMin) : 'None'} />
        <DetailStat label="Incidents" value={String(s.incidents.length)} />
        <DetailStat
          label="Certificate"
          value={m.certDays == null ? 'n/a' : `${m.certDays} days`}
          tone={m.certDays != null && m.certDays <= 14 ? 'text-amber-700' : undefined}
        />
      </dl>

      <div className="border-b border-zinc-200 p-4">
        <div className="mb-2 flex items-baseline justify-between text-xs">
          <span className="font-medium text-zinc-700">Response time</span>
          <span className="text-zinc-500">{RANGES[range].bucketHours === 1 ? 'hourly' : RANGES[range].bucketHours === 24 ? 'daily' : `${RANGES[range].bucketHours}-hour`} average, ms</span>
        </div>
        <LatencyChart key={m.id + range} buckets={s.buckets} range={range} />
      </div>

      <div className="border-b border-zinc-200 p-4">
        <div className="mb-2 flex items-baseline justify-between text-xs">
          <span className="font-medium text-zinc-700">Recent checks</span>
          <span className="text-zinc-500">from {m.region}</span>
        </div>
        {status === 'paused' && <p className="mb-2 text-xs text-zinc-500">Paused {m.pausedSince ? fmtAgo(now - m.pausedSince) : ''}. No new checks will run.</p>}
        <ul className="space-y-1 text-xs tabular-nums">
          {recent.map((c) => (
            <li key={c.t} className="flex items-center gap-3">
              <span className={`size-1.5 rounded-full ${c.ok ? (c.ms != null && c.ms > 1000 ? 'bg-amber-400' : 'bg-emerald-500') : 'bg-red-500'}`} />
              <span className="w-20 text-zinc-500">{fmtTimeSec(c.t)}</span>
              <span className={`w-16 ${c.ok ? 'text-zinc-700' : 'font-medium text-red-700'}`}>{c.code}</span>
              <span className="ml-auto text-zinc-700">{c.ok ? fmtMs(c.ms) : c.ms != null ? fmtMs(c.ms) : 'timeout'}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="p-4">
        <div className="mb-2 text-xs font-medium text-zinc-700">Incidents, last {RANGES[range].label}</div>
        {s.incidents.length === 0 ? (
          <p className="text-xs text-zinc-500">No incidents in this period.</p>
        ) : (
          <ul className="space-y-2.5 text-xs">
            {[...s.incidents].reverse().map((i) => (
              <li key={i.id} className="flex gap-3">
                <span className={`mt-1 size-1.5 shrink-0 rounded-full ${i.end == null ? DOT[i.kind] : 'bg-zinc-300'}`} />
                <div className="min-w-0 flex-1">
                  <div className="text-zinc-800">{i.cause}</div>
                  <div className="text-zinc-500 tabular-nums">
                    {fmtDateTime(i.start)} · {i.end == null ? `ongoing, ${fmtDuration((now - i.start) / 60000)}` : fmtDuration((i.end - i.start) / 60000)}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

function DetailStat({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="border-zinc-100 px-4 py-2.5 [&:nth-child(-n+3)]:border-b [&:not(:nth-child(3n))]:border-r">
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className={`mt-0.5 font-medium tabular-nums ${tone ?? ''}`}>{value}</dd>
    </div>
  )
}

function IncidentLog({
  incidents,
  monitors,
  range,
  now,
  onSelect,
}: {
  incidents: Incident[]
  monitors: Monitor[]
  range: RangeKey
  now: number
  onSelect: (id: string) => void
}) {
  const [showAll, setShowAll] = useState(false)
  const names = Object.fromEntries(monitors.map((m) => [m.id, m.name]))
  const list = showAll ? incidents : incidents.slice(0, 8)
  return (
    <section className="rounded-lg border border-zinc-200 bg-white">
      <div className="flex items-baseline gap-3 border-b border-zinc-200 px-4 py-3">
        <h2 className="font-medium">Incident log</h2>
        <span className="text-sm text-zinc-500">
          {incidents.length} in the last {RANGES[range].label}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-zinc-500">
              <th className="px-4 py-2 font-normal">Status</th>
              <th className="px-2 py-2 font-normal">Monitor</th>
              <th className="px-2 py-2 font-normal">Cause</th>
              <th className="px-2 py-2 font-normal">Started</th>
              <th className="px-4 py-2 text-right font-normal">Duration</th>
            </tr>
          </thead>
          <tbody>
            {list.map((i) => {
              const ongoing = i.end == null
              return (
                <tr key={i.id} className="border-t border-zinc-100">
                  <td className="whitespace-nowrap px-4 py-2">
                    {ongoing ? (
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${BADGE[i.kind]}`}>Ongoing</span>
                    ) : (
                      <span className="text-xs text-zinc-500">Resolved</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-2 py-2">
                    <button onClick={() => onSelect(i.monitorId)} className="font-medium hover:underline">
                      {names[i.monitorId]}
                    </button>
                  </td>
                  <td className="px-2 py-2 text-zinc-600">
                    {i.kind === 'degraded' && <span className="mr-1.5 text-xs text-amber-700">Slow</span>}
                    {i.cause}
                  </td>
                  <td className="whitespace-nowrap px-2 py-2 tabular-nums text-zinc-600">{fmtDateTime(i.start)}</td>
                  <td className="whitespace-nowrap px-4 py-2 text-right tabular-nums">
                    {fmtDuration(((i.end ?? now) - i.start) / 60000)}
                  </td>
                </tr>
              )
            })}
            {incidents.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                  No incidents in this period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {incidents.length > 8 && (
        <button onClick={() => setShowAll((v) => !v)} className="w-full border-t border-zinc-100 py-2.5 text-sm text-zinc-600 hover:bg-zinc-50">
          {showAll ? 'Show fewer' : `Show all ${incidents.length}`}
        </button>
      )}
    </section>
  )
}
