import { useState } from 'react'
import { moneyWhole } from '../format'

type Props = {
  /** cumulative spend at the end of each day, index 0 = day 1. Shorter than daysInMonth when the month is in progress. */
  cumulative: number[]
  days: number
  budget: number
  /** previous month's cumulative spend, for comparison */
  previous: number[]
}

const W = 640
const H = 220
const PAD = { top: 12, right: 12, bottom: 24, left: 52 }

export function PaceChart({ cumulative, days, budget, previous }: Props) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(budget, ...cumulative, ...previous, 1) * 1.05
  const iw = W - PAD.left - PAD.right
  const ih = H - PAD.top - PAD.bottom
  const x = (day: number) => PAD.left + ((day - 1) / Math.max(days - 1, 1)) * iw
  const y = (v: number) => PAD.top + ih - (v / max) * ih

  const path = (vals: number[]) =>
    vals.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i + 1).toFixed(1)},${y(v).toFixed(1)}`).join(' ')

  const ticks = niceTicks(max)
  const shownDay = hover ?? cumulative.length
  const actual = cumulative[shownDay - 1]
  const pace = (budget * shownDay) / days
  const prev = previous[Math.min(shownDay, previous.length) - 1]

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-sm">
        <span className="font-medium text-stone-900">Day {shownDay}</span>
        <Legend color="bg-stone-900" label="This month" value={actual} />
        <Legend color="bg-stone-300" label="Even pace" value={pace} dashed />
        {previous.length > 0 && <Legend color="bg-amber-500" label="Last month" value={prev} />}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full touch-none select-none"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const px = ((e.clientX - r.left) / r.width) * W
          const day = Math.round(((px - PAD.left) / iw) * (days - 1)) + 1
          setHover(Math.min(Math.max(day, 1), Math.max(cumulative.length, 1)))
        }}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label="Cumulative spending through the month compared with an even pace"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#e7e5e4" />
            <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-stone-400 text-[10px]">
              {moneyWhole(t)}
            </text>
          </g>
        ))}
        {[1, 8, 15, 22, days].map((d) => (
          <text key={d} x={x(d)} y={H - 6} textAnchor="middle" className="fill-stone-400 text-[10px]">
            {d}
          </text>
        ))}
        <line
          x1={x(1)}
          y1={y(budget / days)}
          x2={x(days)}
          y2={y(budget)}
          stroke="#a8a29e"
          strokeDasharray="4 4"
        />
        {previous.length > 0 && <path d={path(previous)} fill="none" stroke="#f59e0b" strokeWidth={1.5} opacity={0.7} />}
        {cumulative.length > 0 && (
          <path d={path(cumulative)} fill="none" stroke="#1c1917" strokeWidth={2} strokeLinejoin="round" />
        )}
        {cumulative.length > 0 && (
          <>
            <line x1={x(shownDay)} x2={x(shownDay)} y1={PAD.top} y2={PAD.top + ih} stroke="#d6d3d1" />
            <circle cx={x(shownDay)} cy={y(actual)} r={4} fill="#1c1917" stroke="white" strokeWidth={2} />
          </>
        )}
      </svg>
    </div>
  )
}

function Legend({ color, label, value, dashed }: { color: string; label: string; value: number | undefined; dashed?: boolean }) {
  return (
    <span className="flex items-center gap-1.5 text-stone-500">
      <span className={`inline-block h-0.5 w-3 ${color} ${dashed ? 'opacity-70' : ''}`} />
      {label}
      <span className="tabular-nums text-stone-900">{value === undefined ? '—' : moneyWhole(value)}</span>
    </span>
  )
}

function niceTicks(max: number) {
  const raw = max / 4
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((s) => s * mag).find((s) => s >= raw) ?? raw
  const out: number[] = []
  for (let v = 0; v <= max; v += step) out.push(v)
  return out
}
