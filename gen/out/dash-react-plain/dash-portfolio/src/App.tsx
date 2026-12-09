import { useMemo, useState, type ReactNode } from 'react'
import { Activity } from './components/Activity'
import { Allocation } from './components/Allocation'
import { Holdings } from './components/Holdings'
import { Income } from './components/Income'
import { PerformanceChart, type Point } from './components/PerformanceChart'
import {
  ACCOUNT,
  ACTIVITY,
  AS_OF,
  ASSET_CLASSES,
  BENCHMARK,
  CASH,
  DATES,
  HOLDINGS,
  INCOME,
  PORTFOLIO,
  RANGES,
  rangeStart,
  type AssetClass,
  type RangeKey,
} from './data'
import { longDate, money, money0, signedMoney, signedMoney0, signedPct, tone } from './format'

function Card({ title, action, children, className = '' }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-rule bg-card p-5 ${className}`}>
      <header className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-sm font-medium">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  )
}

function Stat({ label, children, sub }: { label: string; children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-xs text-ink-muted">{label}</div>
      <div className="num mt-1 text-lg font-medium">{children}</div>
      {sub && <div className="num mt-0.5 text-xs">{sub}</div>}
    </div>
  )
}

const RANGE_LABEL: Record<RangeKey, string> = {
  '1M': 'past month',
  '3M': 'past 3 months',
  YTD: 'year to date',
  '1Y': 'past year',
  All: 'past 2 years',
}

export default function App() {
  const [range, setRange] = useState<RangeKey>('YTD')
  const [classFilter, setClassFilter] = useState<AssetClass | null>(null)

  const last = PORTFOLIO.length - 1
  const total = PORTFOLIO[last]
  const dayChange = total - PORTFOLIO[last - 1]
  const dayPct = total / PORTFOLIO[last - 1] - 1
  const invested = HOLDINGS.reduce((s, h) => s + h.value, 0)
  const cost = HOLDINGS.reduce((s, h) => s + h.cost, 0)

  const byClass = useMemo(() => {
    const out = Object.fromEntries(ASSET_CLASSES.map((c) => [c, 0])) as Record<AssetClass, number>
    for (const h of HOLDINGS) out[h.assetClass] += h.value
    out.Cash += CASH
    return out
  }, [])

  const points: Point[] = useMemo(() => {
    const start = rangeStart(range)
    const scale = PORTFOLIO[start] / BENCHMARK[start]
    return DATES.slice(start).map((date, k) => ({
      date,
      value: PORTFOLIO[start + k],
      bench: BENCHMARK[start + k] * scale,
    }))
  }, [range])

  const ret = points[points.length - 1].value / points[0].value - 1
  const benchRet = points[points.length - 1].bench / points[0].bench - 1
  const rel = ret - benchRet

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-6 sm:px-6 lg:py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <div className="text-xs text-ink-muted">
            {ACCOUNT.name} <span className="num">{ACCOUNT.number}</span>
          </div>
          <div className="num mt-1 font-serif text-4xl tracking-tight sm:text-5xl">{money(total)}</div>
          <div className="num mt-1.5 text-sm">
            <span className={tone(dayChange)}>
              {signedMoney(dayChange)} ({signedPct(dayPct)})
            </span>{' '}
            <span className="text-ink-muted">today · close {longDate(AS_OF)}</span>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-10 gap-y-4 sm:grid-cols-3">
          <Stat label="Invested" sub={<span className="text-ink-muted">{HOLDINGS.length} positions</span>}>
            {money0(invested)}
          </Stat>
          <Stat
            label="Unrealized gain"
            sub={<span className={tone(invested - cost)}>{signedPct(invested / cost - 1, 1)} on cost</span>}
          >
            <span className={tone(invested - cost)}>{signedMoney0(invested - cost)}</span>
          </Stat>
          <Stat label="Cash" sub={<span className="text-ink-muted">{((CASH / total) * 100).toFixed(1)}% of account</span>}>
            {money0(CASH)}
          </Stat>
        </dl>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card
          title="Performance"
          className="lg:col-span-2"
          action={
            <div className="flex rounded-md border border-rule p-0.5 text-xs" role="group" aria-label="Time range">
              {RANGES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  aria-pressed={range === r}
                  className={`num rounded px-2.5 py-1 transition-colors ${
                    range === r ? 'bg-ink text-paper' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          }
        >
          <div className="mb-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                <span className="h-0.5 w-3 bg-accent" /> Portfolio, {RANGE_LABEL[range]}
              </div>
              <div className={`num mt-0.5 text-lg font-medium ${tone(ret)}`}>{signedPct(ret)}</div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                <span className="w-3 border-t border-dashed border-ink-faint" /> {ACCOUNT.benchmark}
              </div>
              <div className="num mt-0.5 text-lg font-medium text-ink-muted">{signedPct(benchRet)}</div>
            </div>
            <div>
              <div className="text-xs text-ink-muted">Versus benchmark</div>
              <div className={`num mt-0.5 text-lg font-medium ${tone(rel)}`}>
                {signedPct(rel)}
                <span className="ml-1 text-xs font-normal text-ink-muted">{rel >= 0 ? 'ahead' : 'behind'}</span>
              </div>
            </div>
          </div>
          <PerformanceChart points={points} />
          <p className="mt-2 text-xs text-ink-faint">
            Value at current share counts, including cash. Benchmark rescaled to the portfolio's value at the start of
            the range.
          </p>
        </Card>

        <Card title="Allocation vs target">
          <Allocation byClass={byClass} total={total} selected={classFilter} onSelect={setClassFilter} />
        </Card>

        <Card
          title="Holdings"
          className="lg:col-span-3"
          action={<span className="text-xs text-ink-muted">Click a column to sort · pick an allocation row to filter</span>}
        >
          <Holdings
            holdings={HOLDINGS}
            total={total}
            cash={CASH}
            filter={classFilter}
            onClearFilter={() => setClassFilter(null)}
          />
        </Card>

        <Card title="Recent activity" className="lg:col-span-2">
          <Activity items={ACTIVITY} />
        </Card>

        <Card title="Dividends & interest">
          <Income months={INCOME} total={total} />
        </Card>
      </div>

      <footer className="mt-8 text-xs text-ink-faint">
        Sample data for demonstration. Prices are simulated and do not reflect real market history.
      </footer>
    </div>
  )
}
