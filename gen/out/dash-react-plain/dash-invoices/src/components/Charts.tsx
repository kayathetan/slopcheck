import { useMemo, useState } from 'react'
import { type Invoice, parseISO, statusOf, today, total, daysBetween } from '../data'
import { fmtCompact, fmtMoneyRound } from '../format'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function MonthlyChart({ invoices }: { invoices: Invoice[] }) {
  const [hover, setHover] = useState<number | null>(null)

  const months = useMemo(() => {
    const now = today()
    const buckets = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1)
      return { key: d.getFullYear() * 12 + d.getMonth(), label: MONTHS[d.getMonth()], year: d.getFullYear(), billed: 0, collected: 0 }
    })
    const idx = (iso: string) => {
      const d = parseISO(iso)
      return buckets.findIndex((b) => b.key === d.getFullYear() * 12 + d.getMonth())
    }
    for (const inv of invoices) {
      if (inv.status === 'void' || inv.status === 'draft') continue
      const amt = total(inv)
      const bi = idx(inv.issued)
      if (bi >= 0) buckets[bi].billed += amt
      if (inv.paidOn) {
        const pi = idx(inv.paidOn)
        if (pi >= 0) buckets[pi].collected += amt
      }
    }
    return buckets
  }, [invoices])

  const max = Math.max(1, ...months.flatMap((m) => [m.billed, m.collected]))
  const step = niceStep(max)
  const top = Math.ceil(max / step) * step
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step)

  const W = 640
  const H = 220
  const padL = 44
  const padB = 22
  const plotW = W - padL
  const plotH = H - padB - 8
  const colW = plotW / months.length
  const barW = Math.min(14, colW / 3)
  const y = (v: number) => 8 + plotH - (v / top) * plotH

  const shown = hover ?? months.length - 1
  const sel = months[shown]

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 className="text-sm font-semibold text-stone-900">Billed vs. collected</h2>
        <div className="flex items-center gap-4 text-xs text-stone-500">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-stone-300" /> Billed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-teal-700" /> Collected
          </span>
        </div>
      </div>
      <p className="mb-2 text-xs text-stone-500 tabular-nums">
        <span className="font-medium text-stone-700">
          {sel.label} {sel.year}
        </span>
        {' · '}billed {fmtMoneyRound(sel.billed)} · collected {fmtMoneyRound(sel.collected)}
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Monthly billed and collected amounts for the last 12 months">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={W} y1={y(t)} y2={y(t)} className="stroke-stone-100" />
            <text x={padL - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-stone-400 text-[10px] tabular-nums">
              {fmtCompact(t)}
            </text>
          </g>
        ))}
        {months.map((m, i) => {
          const cx = padL + colW * i + colW / 2
          const active = i === shown
          return (
            <g key={m.key} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={padL + colW * i} y={0} width={colW} height={H} className={active && hover !== null ? 'fill-stone-50' : 'fill-transparent'} />
              <rect x={cx - barW - 1} y={y(m.billed)} width={barW} height={Math.max(0, 8 + plotH - y(m.billed))} rx={2} className="fill-stone-300" />
              <rect x={cx + 1} y={y(m.collected)} width={barW} height={Math.max(0, 8 + plotH - y(m.collected))} rx={2} className="fill-teal-700" />
              <text x={cx} y={H - 6} textAnchor="middle" className={`text-[10px] ${active ? 'fill-stone-800 font-medium' : 'fill-stone-400'}`}>
                {m.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function niceStep(max: number) {
  const raw = max / 4
  const mag = 10 ** Math.floor(Math.log10(raw))
  const n = raw / mag
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag
}

const AGING = [
  { label: 'Not yet due', min: -Infinity, max: 0, cls: 'bg-stone-300' },
  { label: '1–30 days', min: 1, max: 30, cls: 'bg-amber-300' },
  { label: '31–60 days', min: 31, max: 60, cls: 'bg-orange-400' },
  { label: '61–90 days', min: 61, max: 90, cls: 'bg-rose-500' },
  { label: '90+ days', min: 91, max: Infinity, cls: 'bg-rose-700' },
]

export function AgingPanel({ invoices, onSelectBucket }: { invoices: Invoice[]; onSelectBucket: (overdueOnly: boolean) => void }) {
  const buckets = useMemo(() => {
    const now = today()
    const b = AGING.map((a) => ({ ...a, amount: 0, count: 0 }))
    for (const inv of invoices) {
      const s = statusOf(inv, now)
      if (s !== 'sent' && s !== 'overdue') continue
      const late = daysBetween(parseISO(inv.due), now)
      const bucket = b.find((x) => late >= x.min && late <= x.max)!
      bucket.amount += total(inv)
      bucket.count++
    }
    return b
  }, [invoices])

  const sum = buckets.reduce((s, b) => s + b.amount, 0)

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold text-stone-900">Receivables aging</h2>
        <span className="text-xs text-stone-500 tabular-nums">{fmtMoneyRound(sum)} open</span>
      </div>
      <div className="mb-5 flex h-2.5 overflow-hidden rounded-full bg-stone-100">
        {buckets.map((b) =>
          b.amount > 0 ? <div key={b.label} className={b.cls} style={{ width: `${(b.amount / sum) * 100}%` }} title={b.label} /> : null,
        )}
      </div>
      <ul className="space-y-1">
        {buckets.map((b, i) => (
          <li key={b.label}>
            <button
              type="button"
              onClick={() => onSelectBucket(i > 0)}
              className="flex w-full items-center gap-3 rounded px-1.5 py-1.5 text-left text-sm hover:bg-stone-50"
            >
              <span className={`size-2 shrink-0 rounded-sm ${b.cls}`} />
              <span className="flex-1 text-stone-600">{b.label}</span>
              <span className="w-8 text-right text-xs text-stone-400 tabular-nums">{b.count}</span>
              <span className="w-24 text-right font-medium text-stone-900 tabular-nums">{fmtMoneyRound(b.amount)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
