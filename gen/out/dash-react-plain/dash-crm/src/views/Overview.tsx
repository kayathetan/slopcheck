import { MONTHLY_WON, OPEN_STAGES, REPS, isOpen, repById, weighted, type Activity, type Deal } from '../data'
import { daysFromToday, money, moneyShort, relative, shortDate } from '../format'
import { Avatar, Card, StageBadge } from './ui'

const inQ4 = (iso: string) => iso >= '2026-10-01' && iso <= '2026-12-31'

export function Overview({
  deals,
  allDeals,
  activities,
  onOpenDeal,
}: {
  deals: Deal[]
  allDeals: Deal[]
  activities: Activity[]
  onOpenDeal: (id: string) => void
}) {
  const open = deals.filter(isOpen)
  const openValue = open.reduce((s, d) => s + d.value, 0)
  const wonQ = deals.filter((d) => d.stage === 'Won' && inQ4(d.closeDate))
  const lostQ = deals.filter((d) => d.stage === 'Lost' && inQ4(d.closeDate))
  const wonValue = wonQ.reduce((s, d) => s + d.value, 0)
  const winRate = wonQ.length + lostQ.length ? wonQ.length / (wonQ.length + lostQ.length) : 0

  const closingSoon = open
    .filter((d) => daysFromToday(d.closeDate) <= 30)
    .sort((a, b) => a.closeDate.localeCompare(b.closeDate))
  const stale = open.filter((d) => daysFromToday(d.lastTouch) <= -7).sort((a, b) => a.lastTouch.localeCompare(b.lastTouch))

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="Open pipeline" value={money(openValue)} sub={`${open.length} deals`} />
        <Stat label="Weighted forecast" value={money(Math.round(weighted(deals)))} sub="by stage probability" />
        <Stat label="Won this quarter" value={money(wonValue)} sub={`${wonQ.length} deals closed`} />
        <Stat
          label="Win rate, Q4"
          value={`${Math.round(winRate * 100)}%`}
          sub={`${wonQ.length} won · ${lostQ.length} lost`}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card title="Closed-won revenue" note="Team, last 12 months" className="xl:col-span-2">
          <RevenueChart />
        </Card>
        <Card title="Pipeline by stage">
          <StageBars deals={open} />
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card title="Closing in the next 30 days" note={`${closingSoon.length} deals`} className="xl:col-span-2" flush>
          {closingSoon.length === 0 ? (
            <p className="px-5 py-6 text-sm text-stone-500">Nothing due in the next 30 days.</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {closingSoon.map((d) => {
                const due = daysFromToday(d.closeDate)
                return (
                  <li key={d.id}>
                    <button
                      onClick={() => onOpenDeal(d.id)}
                      className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-3 text-left hover:bg-stone-50 sm:grid-cols-[1fr_7rem_6rem_5rem]"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{d.company}</span>
                        <span className="block truncate text-sm text-stone-500">{d.contact}</span>
                      </span>
                      <span className="hidden sm:block">
                        <StageBadge stage={d.stage} />
                      </span>
                      <span className={`hidden text-sm sm:block ${due < 0 ? 'text-rose-700' : due <= 7 ? 'text-amber-700' : 'text-stone-600'}`}>
                        {due < 0 ? `overdue ${-due}d` : shortDate(d.closeDate)}
                      </span>
                      <span className="text-right font-medium tabular-nums">{moneyShort(d.value)}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card title="Recent activity" flush>
          {activities.length === 0 ? (
            <p className="px-5 py-6 text-sm text-stone-500">No activity logged.</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {activities.map((a) => {
                const deal = allDeals.find((d) => d.id === a.dealId)!
                return (
                  <li key={a.id} className="px-5 py-3 text-sm">
                    <div className="flex items-baseline justify-between gap-2">
                      <button onClick={() => onOpenDeal(deal.id)} className="truncate font-medium hover:underline">
                        {deal.company}
                      </button>
                      <span className="shrink-0 text-xs text-stone-400">{relative(a.at)}</span>
                    </div>
                    <p className="mt-0.5 text-stone-600">
                      <span className="text-stone-400 capitalize">{a.kind} · </span>
                      {a.text}
                    </p>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card title="Quota attainment" note="Q4, closed-won" className="xl:col-span-2">
          <ul className="space-y-4">
            {REPS.map((r) => {
              const won = allDeals
                .filter((d) => d.ownerId === r.id && d.stage === 'Won' && inQ4(d.closeDate))
                .reduce((s, d) => s + d.value, 0)
              const pct = won / r.quota
              return (
                <li key={r.id} className="flex items-center gap-3">
                  <Avatar rep={r} />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{r.name}</span>
                      <span className="tabular-nums text-stone-500">
                        {moneyShort(won)} of {moneyShort(r.quota)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-stone-100">
                      <div className="h-2 rounded-full bg-emerald-600" style={{ width: `${Math.min(pct, 1) * 100}%` }} />
                    </div>
                  </div>
                  <span className="w-10 text-right text-sm font-medium tabular-nums">{Math.round(pct * 100)}%</span>
                </li>
              )
            })}
          </ul>
        </Card>

        <Card title="Gone quiet" note="No touch in 7+ days" flush>
          {stale.length === 0 ? (
            <p className="px-5 py-6 text-sm text-stone-500">Every open deal was touched this week.</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {stale.map((d) => (
                <li key={d.id}>
                  <button onClick={() => onOpenDeal(d.id)} className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left text-sm hover:bg-stone-50">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{d.company}</span>
                      <span className="text-stone-500">{repById(d.ownerId).name}</span>
                    </span>
                    <span className="shrink-0 text-amber-700">{relative(d.lastTouch)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white px-4 py-3">
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums sm:text-2xl">{value}</p>
      <p className="mt-0.5 text-xs text-stone-500">{sub}</p>
    </div>
  )
}

function RevenueChart() {
  const W = 640
  const H = 220
  const pad = { l: 36, r: 8, t: 8, b: 24 }
  const max = Math.ceil(Math.max(...MONTHLY_WON.flatMap((m) => [m.value, m.target])) / 50) * 50
  const step = (W - pad.l - pad.r) / MONTHLY_WON.length
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / max)
  const ticks = Array.from({ length: max / 50 + 1 }, (_, i) => i * 50)
  const targetPath = MONTHLY_WON.map((m, i) => `${i ? 'L' : 'M'}${pad.l + step * i + step / 2},${y(m.target)}`).join(' ')

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Monthly closed-won revenue against target">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="stroke-stone-100" />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="fill-stone-400 text-[10px]">
              {t ? `$${t}k` : '0'}
            </text>
          </g>
        ))}
        {MONTHLY_WON.map((m, i) => {
          const x = pad.l + step * i + step * 0.2
          const partial = i === MONTHLY_WON.length - 1
          return (
            <g key={m.month}>
              <rect
                x={x}
                y={y(m.value)}
                width={step * 0.6}
                height={y(0) - y(m.value)}
                rx={2}
                className={partial ? 'fill-emerald-300' : m.value >= m.target ? 'fill-emerald-700' : 'fill-emerald-500'}
              >
                <title>{`${m.month}: $${m.value}k (target $${m.target}k)`}</title>
              </rect>
              <text x={x + step * 0.3} y={H - 6} textAnchor="middle" className="fill-stone-500 text-[10px]">
                {m.month}
              </text>
            </g>
          )
        })}
        <path d={targetPath} fill="none" className="stroke-stone-800" strokeWidth={1.5} strokeDasharray="4 3" />
      </svg>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-stone-500">
        <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-emerald-700" />At or above target</span>
        <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-emerald-500" />Below target</span>
        <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-emerald-300" />December, month to date</span>
        <span className="flex items-center gap-1.5"><i className="w-4 border-t border-dashed border-stone-800" />Target</span>
      </div>
    </div>
  )
}

function StageBars({ deals }: { deals: Deal[] }) {
  const rows = OPEN_STAGES.map((s) => {
    const ds = deals.filter((d) => d.stage === s)
    return { stage: s, count: ds.length, value: ds.reduce((a, d) => a + d.value, 0) }
  })
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className="space-y-4">
      {rows.map((r) => (
        <li key={r.stage}>
          <div className="mb-1 flex justify-between text-sm">
            <span>
              {r.stage} <span className="text-stone-400">· {r.count}</span>
            </span>
            <span className="tabular-nums">{moneyShort(r.value)}</span>
          </div>
          <div className="h-2.5 rounded-full bg-stone-100">
            <div className="h-2.5 rounded-full bg-stone-700" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
