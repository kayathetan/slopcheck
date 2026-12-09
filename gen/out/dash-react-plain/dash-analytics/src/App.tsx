import { useEffect, useMemo, useState } from 'react'
import { Breakdown } from './Breakdown'
import { Chart } from './Chart'
import {
  DIM_LABEL,
  SITE,
  findItem,
  liveBaseline,
  series,
  totals,
  type Dimension,
  type Filter,
  type MetricKey,
  type Range,
} from './data'
import { METRICS, fmtDay, fmtFull } from './format'

const RANGES: { value: Range; label: string }[] = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
]

function useLiveVisitors() {
  const base = liveBaseline()
  const [n, setN] = useState(() => Math.round(base))
  useEffect(() => {
    const t = setInterval(() => {
      setN((cur) => {
        const pull = (base - cur) * 0.3
        const step = Math.round(pull + (Math.random() - 0.5) * 4)
        return Math.max(1, cur + step)
      })
    }, 4000)
    return () => clearInterval(t)
  }, [base])
  return n
}

function Delta({ cur, prev, metric }: { cur: number; prev: number; metric: (typeof METRICS)[number] }) {
  if (!prev) return null
  const isRate = metric.key === 'bounceRate'
  const diff = isRate ? (cur - prev) * 100 : ((cur - prev) / prev) * 100
  if (Math.abs(diff) < 0.5) {
    return <span className="text-xs text-stone-400">no change</span>
  }
  const good = metric.lowerIsBetter ? diff < 0 : diff > 0
  const sign = diff > 0 ? '+' : '−'
  const value = Math.abs(diff) >= 100 ? Math.round(Math.abs(diff)).toString() : Math.abs(diff).toFixed(isRate ? 1 : 0)
  return (
    <span
      className={`text-xs font-medium tabular-nums ${good ? 'text-emerald-700' : 'text-rose-700'}`}
      title={`Previous period: ${metric.fmt(prev)}`}
    >
      {sign}
      {value}
      {isRate ? ' pts' : '%'}
    </span>
  )
}

export default function App() {
  const [range, setRange] = useState<Range>(30)
  const [metricKey, setMetricKey] = useState<MetricKey>('visitors')
  const [filter, setFilter] = useState<Filter>(null)
  const [compare, setCompare] = useState(true)
  const live = useLiveVisitors()

  const current = useMemo(() => series(range, filter), [range, filter])
  const previous = useMemo(() => series(range, filter, 1), [range, filter])
  const curTotals = useMemo(() => totals(current), [current])
  const prevTotals = useMemo(() => totals(previous), [previous])
  const metric = METRICS.find((m) => m.key === metricKey)!

  function select(dim: Dimension, id: string) {
    setFilter((f) => (f && f.dim === dim && f.id === id ? null : { dim, id }))
  }

  const first = current[0].date
  const last = current[current.length - 1].date

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 antialiased">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-stone-900 text-[13px] font-bold text-white">
                t
              </span>
              <h1 className="text-lg font-semibold tracking-tight">{SITE}</h1>
            </div>
            <span className="flex items-center gap-2 text-sm text-stone-500" aria-live="polite">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="tabular-nums">{live}</span> online now
            </span>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-stone-600 select-none">
              <input
                type="checkbox"
                checked={compare}
                onChange={(e) => setCompare(e.target.checked)}
                className="h-4 w-4 rounded border-stone-300 accent-blue-600"
              />
              Compare
            </label>
            <div className="flex rounded-lg border border-stone-200 bg-white p-0.5 text-sm" role="radiogroup" aria-label="Date range">
              {RANGES.map((r) => (
                <button
                  key={r.value}
                  role="radio"
                  aria-checked={range === r.value}
                  onClick={() => setRange(r.value)}
                  className={`rounded-md px-3 py-1 font-medium transition-colors ${
                    range === r.value ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="mt-3 flex min-h-8 flex-wrap items-center gap-2 text-sm text-stone-500">
          <span>
            {fmtDay(first)} – {fmtDay(last)}
            {compare && <> · compared with the previous {range} days</>}
          </span>
          {filter && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 py-0.5 pr-1 pl-3 text-blue-900">
              <span className="text-blue-700/70">{DIM_LABEL[filter.dim]} is</span>
              <span className="max-w-64 truncate font-medium">{findItem(filter.dim, filter.id).label}</span>
              <button
                onClick={() => setFilter(null)}
                className="grid h-5 w-5 place-items-center rounded-full text-blue-700 hover:bg-blue-100"
                aria-label="Clear filter"
              >
                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M3 3l6 6M9 3l-6 6" />
                </svg>
              </button>
            </span>
          )}
        </div>

        <section className="mt-4 overflow-hidden rounded-xl border border-stone-200 bg-white">
          <div className="grid grid-cols-2 border-b border-stone-100 lg:grid-cols-4" role="tablist" aria-label="Metric">
            {METRICS.map((m, i) => {
              const active = m.key === metricKey
              return (
                <button
                  key={m.key}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMetricKey(m.key)}
                  className={`relative px-5 py-4 text-left transition-colors ${
                    i % 2 ? 'border-l border-stone-100' : ''
                  } ${i >= 2 ? 'border-t border-stone-100 lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''} ${
                    active ? 'bg-white' : 'bg-stone-50/60 hover:bg-white'
                  }`}
                >
                  <div className={`text-xs font-medium ${active ? 'text-blue-700' : 'text-stone-500'}`}>{m.label}</div>
                  <div className="mt-1 flex items-baseline gap-2.5">
                    <span className="text-2xl font-semibold tracking-tight tabular-nums" title={m.key === 'visitors' || m.key === 'pageviews' ? fmtFull(curTotals[m.key]) : undefined}>
                      {m.fmt(curTotals[m.key])}
                    </span>
                    <Delta cur={curTotals[m.key]} prev={prevTotals[m.key]} metric={m} />
                  </div>
                  {active && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-600" />}
                </button>
              )
            })}
          </div>

          <div className="px-2 pt-4 pb-2 sm:px-4">
            <Chart
              dates={current.map((p) => p.date)}
              values={current.map((p) => p[metricKey])}
              prevDates={compare ? previous.map((p) => p.date) : undefined}
              prevValues={compare ? previous.map((p) => p[metricKey]) : undefined}
              label={metric.label}
              fmt={metric.fmt}
              axis={metric.axis}
            />
          </div>
        </section>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Breakdown title="Top sources" tabs={[{ dim: 'source', label: 'Source' }]} range={range} filter={filter} onSelect={select} />
          <Breakdown title="Top pages" tabs={[{ dim: 'page', label: 'Page' }]} range={range} filter={filter} onSelect={select} />
          <Breakdown title="Locations" tabs={[{ dim: 'country', label: 'Country' }]} range={range} filter={filter} onSelect={select} />
          <Breakdown
            title="Technology"
            tabs={[
              { dim: 'device', label: 'Device' },
              { dim: 'browser', label: 'Browser' },
            ]}
            range={range}
            filter={filter}
            onSelect={select}
          />
        </div>

        <p className="mt-8 text-center text-xs text-stone-400">
          Click any row to filter the whole dashboard. Sample data, generated locally.
        </p>
      </div>
    </div>
  )
}
