import { useState } from 'react'
import { heartRate, restingHR } from './data'
import { Card, Stat, useWidth } from './ui'

const clock = (m: number) =>
  `${Math.floor(m / 60).toString().padStart(2, '0')}:${(m % 60).toString().padStart(2, '0')}`

export function Heart() {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)

  const H = 130
  const lo = 40
  const hi = 170
  const x = (m: number) => (m / 1440) * width
  const y = (b: number) => H - ((b - lo) / (hi - lo)) * H

  const path = heartRate.map((p, i) => `${i ? 'L' : 'M'}${x(p.minute).toFixed(1)},${y(p.bpm).toFixed(1)}`).join('')
  const peak = heartRate.reduce((a, b) => (b.bpm > a.bpm ? b : a))
  const rhr = restingHR[restingHR.length - 1]
  const rhrAvg = Math.round(restingHR.slice(0, -1).reduce((s, v) => s + v, 0) / (restingHR.length - 1))
  const point = hover !== null ? heartRate[hover] : null

  return (
    <Card title="Heart rate" aside="Today">
      <div className="mb-5 grid grid-cols-2 gap-4">
        <Stat
          label="Resting"
          value={`${rhr}`}
          unit="bpm"
          note={rhr <= rhrAvg ? `${rhrAvg - rhr} below your 4-week average` : `${rhr - rhrAvg} above your 4-week average`}
        />
        <Stat label="Peak" value={`${peak.bpm}`} unit="bpm" note={`at ${clock(peak.minute)}, morning run`} />
      </div>

      <div
        ref={ref}
        className="relative"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const i = Math.round(((e.clientX - r.left) / r.width) * (heartRate.length - 1))
          setHover(Math.max(0, Math.min(heartRate.length - 1, i)))
        }}
        onMouseLeave={() => setHover(null)}
      >
        {width > 0 && (
          <svg width={width} height={H + 18} className="block overflow-visible">
            <rect x={0} y={y(hi)} width={width} height={y(120) - y(hi)} fill="var(--color-heart)" opacity={0.06} />
            {[60, 100, 140].map((b) => (
              <g key={b}>
                <line x1={0} x2={width} y1={y(b)} y2={y(b)} stroke="var(--color-line)" />
                <text x={0} y={y(b) - 3} className="fill-faint text-[10px]">
                  {b}
                </text>
              </g>
            ))}
            <path d={path} fill="none" stroke="var(--color-heart)" strokeWidth={1.5} strokeLinejoin="round" />
            {[0, 6, 12, 18].map((h) => (
              <text key={h} x={x(h * 60)} y={H + 14} className="fill-muted text-[10px]">
                {clock(h * 60)}
              </text>
            ))}
            {point && (
              <g>
                <line x1={x(point.minute)} x2={x(point.minute)} y1={0} y2={H} stroke="var(--color-ink)" opacity={0.25} />
                <circle cx={x(point.minute)} cy={y(point.bpm)} r={3.5} fill="var(--color-card)" stroke="var(--color-heart)" strokeWidth={2} />
              </g>
            )}
          </svg>
        )}
        {point && (
          <div
            className="pointer-events-none absolute -top-2 rounded bg-ink px-2 py-1 text-xs text-paper tabular"
            style={{ left: Math.min(Math.max(x(point.minute) - 40, 0), width - 80) }}
          >
            {clock(point.minute)} · {point.bpm} bpm
          </div>
        )}
      </div>
    </Card>
  )
}
