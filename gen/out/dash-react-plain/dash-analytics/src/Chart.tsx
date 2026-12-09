import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { fmtDay, fmtLongDay } from './format'

type Props = {
  dates: Date[]
  values: number[]
  prevDates?: Date[]
  prevValues?: number[]
  label: string
  fmt: (n: number) => string
  axis: (n: number) => string
}

const H = 280
const PAD = { top: 16, right: 16, bottom: 30, left: 52 }

function niceTicks(max: number, count = 4) {
  if (max <= 0) return [0, 1]
  const rough = max / count
  const mag = Math.pow(10, Math.floor(Math.log10(rough)))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= rough)!
  const top = Math.ceil(max / step) * step
  const ticks = []
  for (let t = 0; t <= top + step / 2; t += step) ticks.push(t)
  return ticks
}

function pathFor(xs: number[], ys: number[]) {
  return xs.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${ys[i].toFixed(1)}`).join('')
}

export function Chart({ dates, values, prevDates, prevValues, label, fmt, axis }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(800)
  const [hover, setHover] = useState<number | null>(null)
  const gradId = 'g' + useId().replace(/[^a-zA-Z0-9_-]/g, '')

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const n = values.length
  const max = Math.max(...values, ...(prevValues ?? []))
  const ticks = niceTicks(max)
  const top = ticks[ticks.length - 1]
  const iw = Math.max(10, width - PAD.left - PAD.right)
  const ih = H - PAD.top - PAD.bottom
  const x = (i: number) => PAD.left + (n === 1 ? iw / 2 : (i / (n - 1)) * iw)
  const y = (v: number) => PAD.top + ih - (v / top) * ih

  const xs = values.map((_, i) => x(i))
  const line = pathFor(xs, values.map(y))
  const area = `${line}L${xs[n - 1]},${PAD.top + ih}L${xs[0]},${PAD.top + ih}Z`
  const prevLine = prevValues ? pathFor(xs, prevValues.map(y)) : null

  const labelEvery = Math.ceil(n / Math.max(2, Math.floor(iw / 80)))

  function onMove(e: PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - rect.left
    const i = Math.round(((px - PAD.left) / iw) * (n - 1))
    setHover(Math.min(n - 1, Math.max(0, i)))
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      const d = e.key === 'ArrowLeft' ? -1 : 1
      setHover((h) => Math.min(n - 1, Math.max(0, (h ?? (d > 0 ? -1 : n)) + d)))
    } else if (e.key === 'Escape') setHover(null)
  }

  const hx = hover != null ? x(hover) : 0
  const flip = hover != null && hx > width * 0.62

  return (
    <div
      ref={wrap}
      className="relative outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 rounded-md"
      tabIndex={0}
      onKeyDown={onKey}
      onBlur={() => setHover(null)}
      aria-label={`${label} chart. Use left and right arrow keys to inspect days.`}
    >
      <svg
        width={width}
        height={H}
        className="block select-none touch-none"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        role="img"
      >
        <defs>
          <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
          </linearGradient>
        </defs>

        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={PAD.left}
              x2={PAD.left + iw}
              y1={y(t)}
              y2={y(t)}
              className={t === 0 ? 'stroke-stone-300' : 'stroke-stone-200'}
              strokeDasharray={t === 0 ? undefined : '2 4'}
            />
            <text x={PAD.left - 10} y={y(t)} dy="0.32em" textAnchor="end" className="fill-stone-400 text-[11px] tabular-nums">
              {axis(t)}
            </text>
          </g>
        ))}

        {dates.map((d, i) =>
          i % labelEvery === 0 ? (
            <text key={i} x={x(i)} y={H - 8} textAnchor="middle" className="fill-stone-400 text-[11px]">
              {fmtDay(d)}
            </text>
          ) : null,
        )}

        <path d={area} fill={`url(#${gradId})`} />
        {prevLine && (
          <path d={prevLine} fill="none" className="stroke-stone-400" strokeWidth={1.5} strokeDasharray="4 4" />
        )}
        <path d={line} fill="none" className="stroke-blue-600" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

        {hover != null && (
          <g>
            <line x1={hx} x2={hx} y1={PAD.top} y2={PAD.top + ih} className="stroke-stone-300" />
            {prevValues && (
              <circle cx={hx} cy={y(prevValues[hover])} r={3.5} className="fill-white stroke-stone-400" strokeWidth={1.5} />
            )}
            <circle cx={hx} cy={y(values[hover])} r={4.5} className="fill-white stroke-blue-600" strokeWidth={2} />
          </g>
        )}
      </svg>

      {hover != null && (
        <div
          className="pointer-events-none absolute top-2 z-10 min-w-44 rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm shadow-lg shadow-stone-900/5"
          style={flip ? { right: width - hx + 12 } : { left: hx + 12 }}
        >
          <div className="text-xs text-stone-500">{label}</div>
          <div className="mt-1.5 flex items-baseline justify-between gap-6">
            <span className="flex items-center gap-2 text-stone-600">
              <span className="h-0.5 w-3 rounded bg-blue-600" />
              {fmtLongDay(dates[hover])}
            </span>
            <span className="font-medium tabular-nums text-stone-900">{fmt(values[hover])}</span>
          </div>
          {prevValues && prevDates && (
            <div className="mt-1 flex items-baseline justify-between gap-6">
              <span className="flex items-center gap-2 text-stone-500">
                <span className="h-0 w-3 border-t-2 border-dashed border-stone-400" />
                {fmtLongDay(prevDates[hover])}
              </span>
              <span className="tabular-nums text-stone-500">{fmt(prevValues[hover])}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
