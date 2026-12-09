import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { compactMoney, longDate, money, monthYear, shortDate, signedPct } from '../format'

export interface Point {
  date: Date
  value: number
  bench: number
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

function niceTicks(min: number, max: number, target: number) {
  const span = max - min || 1
  const raw = span / target
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= target) ?? 10 * mag
  const ticks: number[] = []
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) ticks.push(v)
  return ticks
}

const PAD = { l: 52, r: 12, t: 12, b: 26 }

export function PerformanceChart({ points, height = 280 }: { points: Point[]; height?: number }) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)

  const n = points.length
  const innerW = Math.max(0, width - PAD.l - PAD.r)
  const innerH = height - PAD.t - PAD.b

  let lo = Infinity
  let hi = -Infinity
  for (const p of points) {
    lo = Math.min(lo, p.value, p.bench)
    hi = Math.max(hi, p.value, p.bench)
  }
  const padY = (hi - lo) * 0.08 || hi * 0.01
  lo -= padY
  hi += padY

  const x = (i: number) => PAD.l + (n <= 1 ? 0 : (i / (n - 1)) * innerW)
  const y = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo)) * innerH

  const line = (key: 'value' | 'bench') =>
    points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join('')
  const area = `${line('value')}L${x(n - 1)},${PAD.t + innerH}L${x(0)},${PAD.t + innerH}Z`

  const yTicks = niceTicks(lo, hi, 4)
  const spanDays = n > 1 ? (+points[n - 1].date - +points[0].date) / 864e5 : 0
  const fmtX = spanDays > 200 ? monthYear : shortDate
  const xCount = Math.max(2, Math.min(6, Math.floor(innerW / 110)))
  const xTicks = Array.from({ length: xCount }, (_, k) => Math.round((k / (xCount - 1)) * (n - 1)))

  const base = points[0]
  const h = hover != null ? points[hover] : null

  function onMove(e: PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - rect.left
    const i = Math.round(((px - PAD.l) / innerW) * (n - 1))
    setHover(Math.max(0, Math.min(n - 1, i)))
  }

  return (
    <div ref={ref} className="relative select-none" style={{ height }}>
      {width > 0 && (
        <svg
          width={width}
          height={height}
          className="block touch-none"
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label="Portfolio value compared with benchmark over the selected range"
        >
          <defs>
            <linearGradient id="pf-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.14" />
              <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {yTicks.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={width - PAD.r} y1={y(t)} y2={y(t)} stroke="var(--color-rule)" />
              <text x={PAD.l - 8} y={y(t)} dy="0.32em" textAnchor="end" className="num fill-ink-faint text-[11px]">
                {compactMoney(t)}
              </text>
            </g>
          ))}
          {xTicks.map((i, k) => (
            <text
              key={i}
              x={x(i)}
              y={height - 6}
              textAnchor={k === 0 ? 'start' : k === xTicks.length - 1 ? 'end' : 'middle'}
              className="fill-ink-faint text-[11px]"
            >
              {fmtX(points[i].date)}
            </text>
          ))}

          <path d={area} fill="url(#pf-fill)" />
          <path d={line('bench')} fill="none" stroke="var(--color-ink-faint)" strokeWidth={1.25} strokeDasharray="3 3" />
          <path d={line('value')} fill="none" stroke="var(--color-accent)" strokeWidth={1.75} strokeLinejoin="round" />

          {h && hover != null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={PAD.t + innerH} stroke="var(--color-ink-muted)" strokeWidth={0.75} />
              <circle cx={x(hover)} cy={y(h.bench)} r={3} fill="var(--color-card)" stroke="var(--color-ink-faint)" strokeWidth={1.5} />
              <circle cx={x(hover)} cy={y(h.value)} r={3.5} fill="var(--color-card)" stroke="var(--color-accent)" strokeWidth={2} />
            </g>
          )}
        </svg>
      )}

      {h && hover != null && (
        <div
          className="pointer-events-none absolute top-2 w-52 rounded-md border border-rule bg-card px-3 py-2 text-xs shadow-sm"
          style={x(hover) > width / 2 ? { left: x(hover) - 220 } : { left: x(hover) + 12 }}
        >
          <div className="mb-1.5 text-ink-muted">{longDate(h.date)}</div>
          <div className="flex justify-between gap-3">
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-3 bg-accent" /> Portfolio
            </span>
            <span className="num font-medium">{money(h.value)}</span>
          </div>
          <div className="flex justify-between gap-3 text-ink-muted">
            <span className="pl-[18px]">Return</span>
            <span className="num">{signedPct(h.value / base.value - 1)}</span>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-ink-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-0 w-3 border-t border-dashed border-ink-faint" /> Benchmark
            </span>
            <span className="num">{signedPct(h.bench / base.bench - 1)}</span>
          </div>
        </div>
      )}
    </div>
  )
}
