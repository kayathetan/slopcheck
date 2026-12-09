import { useLayoutEffect, useRef, useState } from 'react'
import { bucketTone, type Bucket, type BucketTone, type RangeKey } from './stats'
import { fmtDate, fmtDateTime, fmtDuration, fmtMs, fmtPct, fmtTime } from './format'

const TONE_BG: Record<BucketTone, string> = {
  ok: 'bg-emerald-500',
  minor: 'bg-amber-400',
  outage: 'bg-red-500',
  none: 'bg-zinc-200',
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    setWidth(el.clientWidth)
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

function bucketLabel(b: Bucket, range: RangeKey) {
  if (range === '24h' || range === '7d') return `${fmtDateTime(b.start)} – ${fmtTime(b.end)}`
  return `${fmtDateTime(b.start)} – ${fmtDateTime(b.end)}`
}

export function UptimeBars({ buckets, range, height = 28 }: { buckets: Bucket[]; range: RangeKey; height?: number }) {
  const [hover, setHover] = useState<number | null>(null)
  const b = hover != null ? buckets[hover] : null
  const pos = hover != null ? (hover + 0.5) / buckets.length : 0

  return (
    <div className="relative" onMouseLeave={() => setHover(null)}>
      <div className="flex gap-px" style={{ height }}>
        {buckets.map((bucket, i) => (
          <div
            key={bucket.start}
            onMouseEnter={() => setHover(i)}
            className={`min-w-0 flex-1 rounded-[1px] ${TONE_BG[bucketTone(bucket)]} ${hover === i ? 'opacity-70' : ''}`}
          />
        ))}
      </div>
      {b && (
        <div
          className="pointer-events-none absolute bottom-full z-20 mb-2 w-56 rounded-md border border-zinc-200 bg-white p-2.5 text-xs shadow-lg"
          style={{ left: `${pos * 100}%`, transform: `translateX(${pos < 0.2 ? '-10%' : pos > 0.8 ? '-90%' : '-50%'})` }}
        >
          <div className="font-medium text-zinc-900">{bucketLabel(b, range)}</div>
          {b.minutes === 0 ? (
            <div className="mt-1 text-zinc-500">Monitoring paused</div>
          ) : (
            <dl className="mt-1.5 grid grid-cols-2 gap-y-0.5 tabular-nums">
              <dt className="text-zinc-500">Uptime</dt>
              <dd className="text-right text-zinc-900">{fmtPct(1 - b.downMin / b.minutes)}</dd>
              <dt className="text-zinc-500">Downtime</dt>
              <dd className="text-right text-zinc-900">{b.downMin ? fmtDuration(b.downMin) : 'None'}</dd>
              <dt className="text-zinc-500">Avg response</dt>
              <dd className="text-right text-zinc-900">{fmtMs(b.latency)}</dd>
              {b.degraded && <dd className="col-span-2 mt-1 text-amber-700">Slow responses in this period</dd>}
            </dl>
          )}
        </div>
      )}
    </div>
  )
}

export function Sparkline({ values, width = 72, height = 22 }: { values: (number | null)[]; width?: number; height?: number }) {
  const nums = values.filter((v): v is number => v != null)
  if (nums.length < 2) return <div style={{ width, height }} className="text-xs leading-[22px] text-zinc-400">—</div>
  const max = Math.max(...nums)
  const min = Math.min(...nums)
  const span = max - min || 1
  let d = ''
  let pen = false
  values.forEach((v, i) => {
    if (v == null) {
      pen = false
      return
    }
    const x = (i / (values.length - 1)) * width
    const y = height - 2 - ((v - min) / span) * (height - 4)
    d += `${pen ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`
    pen = true
  })
  return (
    <svg width={width} height={height} className="overflow-visible text-zinc-400">
      <path d={d} fill="none" stroke="currentColor" strokeWidth={1.25} strokeLinejoin="round" />
    </svg>
  )
}

function niceCeil(v: number) {
  const mag = 10 ** Math.floor(Math.log10(v))
  for (const m of [1, 2, 2.5, 5, 10]) if (m * mag >= v) return m * mag
  return 10 * mag
}

export function LatencyChart({ buckets, range }: { buckets: Bucket[]; range: RangeKey }) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const H = 180
  const pad = { l: 48, r: 8, t: 10, b: 22 }
  const n = buckets.length
  const innerW = Math.max(0, width - pad.l - pad.r)
  const innerH = H - pad.t - pad.b
  const vals = buckets.map((b) => b.latency).filter((v): v is number => v != null)
  const max = niceCeil(Math.max(1, ...vals) * 1.05)
  const step = n > 1 ? innerW / (n - 1) : innerW
  const x = (i: number) => pad.l + (n > 1 ? i * step : innerW / 2)
  const y = (v: number) => pad.t + innerH - (v / max) * innerH

  let line = ''
  let area = ''
  let segStart: number | null = null
  let prev = -1
  const closeSeg = () => {
    if (segStart != null) area += `L${x(prev).toFixed(1)},${pad.t + innerH}L${x(segStart).toFixed(1)},${pad.t + innerH}Z`
    segStart = null
  }
  buckets.forEach((b, i) => {
    if (b.latency == null) return closeSeg()
    const px = x(i).toFixed(1)
    const py = y(b.latency).toFixed(1)
    if (segStart == null) {
      segStart = i
      line += `M${px},${py}`
      area += `M${px},${py}`
    } else {
      line += `L${px},${py}`
      area += `L${px},${py}`
    }
    prev = i
  })
  closeSeg()

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max)
  const xTicks = n > 1 ? [0, 1, 2, 3, 4].map((k) => Math.round((k * (n - 1)) / 4)) : [0]
  const xFmt = (t: number) => (range === '24h' ? fmtTime(t) : fmtDate(t))
  const hb = hover != null ? buckets[hover] : null

  return (
    <div
      ref={ref}
      className="relative select-none"
      onMouseMove={(e) => {
        if (!n || !innerW) return
        const mx = e.clientX - e.currentTarget.getBoundingClientRect().left - pad.l
        setHover(Math.max(0, Math.min(n - 1, Math.round(mx / (step || 1)))))
      }}
      onMouseLeave={() => setHover(null)}
    >
      {width > 0 && (
        <svg width={width} height={H} className="block">
          {buckets.map((b, i) =>
            b.downMin > 0 ? (
              <rect
                key={b.start}
                x={x(i) - Math.max(step, 3) / 2}
                y={pad.t}
                width={Math.max(step, 3)}
                height={innerH}
                className={bucketTone(b) === 'outage' ? 'fill-red-100' : 'fill-amber-50'}
              />
            ) : null,
          )}
          {yTicks.map((v) => (
            <g key={v}>
              <line x1={pad.l} x2={width - pad.r} y1={y(v)} y2={y(v)} className="stroke-zinc-100" />
              <text x={pad.l - 8} y={y(v)} dy="0.32em" textAnchor="end" className="fill-zinc-400 text-[10px] tabular-nums">
                {v >= 1000 ? `${v / 1000}s` : `${Math.round(v)}`}
              </text>
            </g>
          ))}
          {xTicks.map((i, k) => (
            <text
              key={k}
              x={x(i)}
              y={H - 6}
              textAnchor={k === 0 ? 'start' : k === xTicks.length - 1 ? 'end' : 'middle'}
              className="fill-zinc-400 text-[10px] tabular-nums"
            >
              {xFmt(buckets[i].start)}
            </text>
          ))}
          <path d={area} className="fill-sky-500/10" />
          <path d={line} fill="none" className="stroke-sky-600" strokeWidth={1.5} strokeLinejoin="round" />
          {hb && hover != null && (
            <>
              <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + innerH} className="stroke-zinc-300" />
              {hb.latency != null && <circle cx={x(hover)} cy={y(hb.latency)} r={3.5} className="fill-white stroke-sky-600" strokeWidth={1.5} />}
            </>
          )}
        </svg>
      )}
      {hb && hover != null && (
        <div
          className="pointer-events-none absolute top-0 z-10 rounded-md border border-zinc-200 bg-white px-2.5 py-2 text-xs shadow-lg"
          style={x(hover) > width / 2 ? { right: width - x(hover) + 10 } : { left: x(hover) + 10 }}
        >
          <div className="whitespace-nowrap text-zinc-500">{bucketLabel(hb, range)}</div>
          <div className="mt-0.5 font-medium tabular-nums text-zinc-900">{fmtMs(hb.latency)} avg</div>
          {hb.downMin > 0 && <div className="text-red-700 tabular-nums">{fmtDuration(hb.downMin)} down</div>}
        </div>
      )}
    </div>
  )
}
