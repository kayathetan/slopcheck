import { useState } from 'react'
import type { DayStat } from './data'
import { shortDate } from './format'

const H = 200
const PAD = { top: 12, right: 8, bottom: 24, left: 32 }

function niceMax(v: number) {
  const step = v > 200 ? 50 : 25
  return Math.ceil(v / step) * step
}

export function VolumeChart({ days }: { days: DayStat[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 720
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const max = niceMax(Math.max(...days.map((d) => Math.max(d.created, d.solved))))
  const slot = innerW / days.length
  const barW = Math.max(2, Math.min(14, slot * 0.36))
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH
  const ticks = [0, max / 2, max]
  const labelEvery = days.length > 20 ? 7 : days.length > 10 ? 2 : 1
  const h = hover !== null ? days[hover] : null

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto"
        role="img"
        aria-label="Tickets created and solved per day"
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-stone-200" />
            <text x={PAD.left - 6} y={y(t)} dy="0.32em" textAnchor="end" className="fill-stone-400 text-[10px]">
              {t}
            </text>
          </g>
        ))}
        {days.map((d, i) => {
          const cx = PAD.left + slot * i + slot / 2
          const active = hover === i
          return (
            <g key={d.date.toISOString()} onMouseEnter={() => setHover(i)}>
              <rect x={PAD.left + slot * i} y={PAD.top} width={slot} height={innerH} className={active ? 'fill-stone-100' : 'fill-transparent'} />
              <rect x={cx - barW - 1} y={y(d.created)} width={barW} height={y(0) - y(d.created)} rx={1.5} className="fill-stone-800" />
              <rect x={cx + 1} y={y(d.solved)} width={barW} height={y(0) - y(d.solved)} rx={1.5} className="fill-teal-500" />
              {i % labelEvery === (days.length - 1) % labelEvery && (
                <text x={cx} y={H - 6} textAnchor="middle" className="fill-stone-400 text-[10px]">
                  {shortDate.format(d.date)}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      {h && hover !== null && (
        <div
          className="pointer-events-none absolute top-0 rounded-md border border-stone-200 bg-white px-3 py-2 text-xs shadow-sm"
          style={{
            left: `${((PAD.left + slot * hover + slot / 2) / W) * 100}%`,
            transform: hover > days.length / 2 ? 'translateX(calc(-100% - 12px))' : 'translateX(12px)',
          }}
        >
          <div className="mb-1 font-medium text-stone-900">{shortDate.format(h.date)}</div>
          <div className="flex justify-between gap-6 text-stone-600">
            <span>Created</span>
            <span className="tabular-nums text-stone-900">{h.created}</span>
          </div>
          <div className="flex justify-between gap-6 text-stone-600">
            <span>Solved</span>
            <span className="tabular-nums text-stone-900">{h.solved}</span>
          </div>
          <div className="flex justify-between gap-6 text-stone-600">
            <span>Median first reply</span>
            <span className="tabular-nums text-stone-900">{h.frtMedianMin}m</span>
          </div>
        </div>
      )}
    </div>
  )
}
