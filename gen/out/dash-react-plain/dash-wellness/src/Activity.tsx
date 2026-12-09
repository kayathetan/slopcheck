import { useState } from 'react'
import { shortDate, steps, weekday, workouts } from './data'
import { Card, Stat } from './ui'

const GOAL = 10000

function shade(count: number) {
  if (count < 4000) return 'var(--color-line)'
  if (count < 7000) return '#b9d1c2'
  if (count < 10000) return '#7ea891'
  return 'var(--color-sage)'
}

export function Activity() {
  const [hover, setHover] = useState<(typeof steps)[number] | null>(null)
  const todayCount = steps[steps.length - 1].count
  const week = steps.slice(-7)
  const weekAvg = Math.round(week.reduce((s, d) => s + d.count, 0) / 7)
  const pct = Math.min(1, todayCount / GOAL)

  // Pad the front so columns start on Monday.
  const firstDow = (steps[0].date.getDay() + 6) % 7
  const cells: ((typeof steps)[number] | null)[] = [...Array(firstDow).fill(null), ...steps]
  const columns = Math.ceil(cells.length / 7)
  const focus = hover ?? steps[steps.length - 1]

  return (
    <Card title="Steps">
      <div className="mb-4 grid grid-cols-2 gap-4">
        <Stat label="Today" value={todayCount.toLocaleString('en-GB')} note={`${Math.round(pct * 100)}% of ${GOAL.toLocaleString('en-GB')}`} />
        <Stat label="7-day average" value={weekAvg.toLocaleString('en-GB')} />
      </div>
      <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-sage-soft">
        <div className="h-full rounded-full bg-sage" style={{ width: `${pct * 100}%` }} />
      </div>

      <div className="flex gap-2">
        <div className="grid grid-rows-7 gap-[3px] text-[10px] leading-none text-faint">
          {['Mon', '', 'Wed', '', 'Fri', '', 'Sun'].map((d, i) => (
            <span key={i} className="flex h-3.5 items-center">
              {d}
            </span>
          ))}
        </div>
        <div
          className="grid flex-1 grid-flow-col grid-rows-7 gap-[3px]"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          onMouseLeave={() => setHover(null)}
        >
          {cells.map((c, i) =>
            c ? (
              <div
                key={i}
                className={`h-3.5 rounded-[3px] ${focus === c ? 'ring-1 ring-ink ring-offset-1 ring-offset-card' : ''}`}
                style={{ background: shade(c.count) }}
                onMouseEnter={() => setHover(c)}
                title={`${shortDate(c.date)}: ${c.count.toLocaleString('en-GB')} steps`}
              />
            ) : (
              <div key={i} />
            ),
          )}
        </div>
      </div>
      <p className="mt-3 text-xs text-muted">
        <span className="text-ink">
          {weekday(focus.date)} {shortDate(focus.date)}
        </span>{' '}
        · <span className="tabular">{focus.count.toLocaleString('en-GB')}</span> steps
      </p>
    </Card>
  )
}

export function Workouts() {
  const total = workouts.reduce((s, w) => s + w.minutes, 0)
  return (
    <Card title="Workouts" aside={`${total} min this week`}>
      <ul className="divide-y divide-line">
        {workouts.map((w) => (
          <li key={w.date.getTime()} className="flex items-baseline gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
            <span className="w-16 shrink-0 text-xs text-muted">{weekday(w.date)} {w.date.getDate()}</span>
            <span className="flex-1">
              <span className="font-medium">{w.kind}</span>
              <span className="ml-2 text-xs text-muted">{w.detail}</span>
            </span>
            <span className="tabular text-muted">{w.minutes} min</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
