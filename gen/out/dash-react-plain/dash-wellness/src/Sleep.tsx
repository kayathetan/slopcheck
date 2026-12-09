import { useState } from 'react'
import { asleep, fmtClock, fmtDuration, nights, shortDate, weekday } from './data'
import { Card, Segmented, Stat, useWidth } from './ui'

const GOAL = 7.5 * 60
const STAGES = [
  { key: 'deep', label: 'Deep', color: 'var(--color-deep)' },
  { key: 'rem', label: 'REM', color: 'var(--color-rem)' },
  { key: 'light', label: 'Light', color: 'var(--color-light)' },
  { key: 'awake', label: 'Awake', color: 'var(--color-awake)' },
] as const

export function Sleep() {
  const [range, setRange] = useState<7 | 14 | 28>(14)
  const [hover, setHover] = useState<number | null>(null)
  const [ref, width] = useWidth<HTMLDivElement>()

  const shown = nights.slice(-range)
  const last = nights[nights.length - 1]
  const avg = shown.reduce((s, n) => s + asleep(n), 0) / shown.length
  const avgBed = shown.reduce((s, n) => s + n.bedtime, 0) / shown.length
  const metGoal = shown.filter((n) => asleep(n) >= GOAL).length
  const focus = hover !== null ? shown[hover] : last

  const H = 160
  const max = 10 * 60
  const y = (m: number) => H - (m / max) * H
  const gap = range === 28 ? 3 : 6
  const bw = width ? (width - gap * (shown.length - 1)) / shown.length : 0

  return (
    <Card
      title="Sleep"
      aside={
        <Segmented
          label="Range"
          value={range}
          onChange={setRange}
          options={[
            { value: 7, label: '7 nights' },
            { value: 14, label: '14' },
            { value: 28, label: '28' },
          ]}
        />
      }
    >
      <div className="mb-5 grid grid-cols-3 gap-4">
        <Stat label="Last night" value={fmtDuration(asleep(last))} note={`in bed ${fmtClock(last.bedtime)}`} />
        <Stat label={`${range}-night average`} value={fmtDuration(avg)} note={`usual bedtime ${fmtClock(avgBed)}`} />
        <Stat label="Nights at 7h 30m+" value={`${metGoal}`} unit={`of ${range}`} />
      </div>

      <div ref={ref} className="relative" onMouseLeave={() => setHover(null)}>
        {width > 0 && (
          <svg width={width} height={H + 20} className="block overflow-visible">
            {[4, 6, 8].map((h) => (
              <g key={h}>
                <line x1={0} x2={width} y1={y(h * 60)} y2={y(h * 60)} stroke="var(--color-line)" />
                <text x={width} y={y(h * 60) - 4} textAnchor="end" className="fill-faint text-[10px]">
                  {h}h
                </text>
              </g>
            ))}
            <line
              x1={0}
              x2={width}
              y1={y(GOAL)}
              y2={y(GOAL)}
              stroke="var(--color-sage)"
              strokeDasharray="3 3"
            />
            {shown.map((n, i) => {
              const x = i * (bw + gap)
              let top = H
              const dim = hover !== null && hover !== i
              return (
                <g key={n.date.getTime()} opacity={dim ? 0.45 : 1} onMouseEnter={() => setHover(i)}>
                  <rect x={x} y={0} width={bw + gap} height={H} fill="transparent" />
                  {STAGES.map((s) => {
                    const h = (n[s.key] / max) * H
                    top -= h
                    return <rect key={s.key} x={x} y={top} width={bw} height={h} fill={s.color} />
                  })}
                  {(range !== 28 || i % 7 === 6) && (
                    <text x={x + bw / 2} y={H + 14} textAnchor="middle" className="fill-muted text-[10px]">
                      {range === 7 ? weekday(n.date) : n.date.getDate()}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-xs">
        <div className="text-muted">
          <span className="font-medium text-ink">
            {weekday(focus.date)} {shortDate(focus.date)}
          </span>{' '}
          · {fmtDuration(asleep(focus))} asleep
        </div>
        <ul className="flex gap-4">
          {STAGES.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span className="size-2 rounded-sm" style={{ background: s.color }} />
              <span className="text-muted">{s.label}</span>
              <span className="tabular">{fmtDuration(focus[s.key]).replace(/^0h /, '')}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}
