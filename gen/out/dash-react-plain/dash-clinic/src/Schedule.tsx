import { useEffect, useRef } from 'react'
import { type Appt, DAY_END, LUNCH, fmt, providers } from './data'

const PX = 1.9 // pixels per minute

const style: Record<Appt['status'], string> = {
  booked: 'bg-white border-stone-300 text-stone-800',
  arrived: 'bg-amber-50 border-amber-400 text-amber-950',
  roomed: 'bg-sky-50 border-sky-400 text-sky-950',
  with: 'bg-teal-600 border-teal-700 text-white',
  done: 'bg-stone-100 border-stone-200 text-stone-400',
  noshow: 'bg-stone-50 border-rose-200 text-rose-400 line-through',
}

export function Schedule({
  appts,
  now,
  delay,
  query,
  selected,
  onSelect,
  dayStart,
}: {
  appts: Appt[]
  now: number
  delay: Record<string, number>
  query: string
  selected: string | null
  onSelect: (id: string) => void
  dayStart: number
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const y = (m: number) => (m - dayStart) * PX
  const height = y(DAY_END)
  const hours: number[] = []
  for (let h = dayStart; h <= DAY_END; h += 60) hours.push(h)
  const q = query.trim().toLowerCase()

  useEffect(() => {
    scroller.current?.scrollTo({ top: Math.max(0, y(now) - 160) })
    // Scroll to the current time once, on mount.
  }, [])

  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-[56px_repeat(3,minmax(0,1fr))] border-b border-stone-200 bg-stone-50">
        <div />
        {providers.map((p) => {
          const late = delay[p.id]
          return (
            <div key={p.id} className="flex items-center justify-between border-l border-stone-200 px-3 py-2">
              <div>
                <div className="text-sm font-semibold">{p.name}</div>
                <div className="text-xs text-stone-500">{p.role}</div>
              </div>
              <span
                className={`rounded px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${
                  late >= 20
                    ? 'bg-rose-100 text-rose-800'
                    : late >= 5
                      ? 'bg-amber-100 text-amber-800'
                      : 'text-stone-500'
                }`}
              >
                {late >= 5 ? `${late} min behind` : 'On time'}
              </span>
            </div>
          )
        })}
      </div>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        <div className="relative grid grid-cols-[56px_repeat(3,minmax(0,1fr))]" style={{ height: height + 16 }}>
          {/* hour gutter */}
          <div className="relative">
            {hours.map((h) => (
              <div
                key={h}
                className="absolute right-2 -translate-y-1/2 font-mono text-[11px] text-stone-400 tabular-nums"
                style={{ top: y(h) + 8 }}
              >
                {fmt(h)}
              </div>
            ))}
          </div>

          {providers.map((p) => (
            <div key={p.id} className="relative border-l border-stone-200" style={{ marginTop: 8 }}>
              {hours.map((h) => (
                <div key={h} className="absolute inset-x-0 border-t border-stone-200" style={{ top: y(h) }} />
              ))}
              {hours.slice(0, -1).map((h) => (
                <div
                  key={`h${h}`}
                  className="absolute inset-x-0 border-t border-dashed border-stone-200/70"
                  style={{ top: y(h + 30) }}
                />
              ))}
              <div
                className="absolute inset-x-0 flex items-center justify-center bg-[repeating-linear-gradient(135deg,transparent,transparent_6px,rgb(0_0_0/0.03)_6px,rgb(0_0_0/0.03)_12px)] text-xs text-stone-400"
                style={{ top: y(LUNCH[0]), height: (LUNCH[1] - LUNCH[0]) * PX }}
              >
                Lunch
              </div>

              {appts
                .filter((x) => x.provider === p.id)
                .map((x) => {
                  const h = x.length * PX - 3
                  const match = !q || x.patient.toLowerCase().includes(q)
                  const overdue = x.status === 'booked' && now > x.start + 10
                  return (
                    <button
                      key={x.id}
                      onClick={() => onSelect(x.id)}
                      className={`absolute inset-x-1.5 overflow-hidden rounded-md border px-2 py-1 text-left transition ${style[x.status]} ${
                        selected === x.id ? 'ring-2 ring-stone-900 ring-offset-1' : ''
                      } ${match ? '' : 'opacity-25'} ${q && match ? 'ring-2 ring-amber-400' : ''} ${
                        overdue ? 'border-rose-400 border-l-4' : ''
                      }`}
                      style={{ top: y(x.start) + 1, height: h }}
                    >
                      <div className="flex items-baseline gap-2 text-xs leading-tight">
                        <span className="font-mono tabular-nums opacity-70">{fmt(x.start)}</span>
                        <span className="truncate font-medium">{x.patient}</span>
                        {x.kind === 'telehealth' && <span className="ml-auto shrink-0 text-[10px] opacity-70">video</span>}
                        {x.room && x.status !== 'done' && (
                          <span className="ml-auto shrink-0 text-[10px] font-semibold">Rm {x.room}</span>
                        )}
                      </div>
                      {h > 32 && (
                        <div className="truncate text-[11px] leading-tight opacity-75">{x.reason}</div>
                      )}
                    </button>
                  )
                })}
            </div>
          ))}

          {/* now line */}
          {now <= DAY_END && (
            <div className="pointer-events-none absolute right-0 left-[52px] z-10" style={{ top: y(now) + 8 }}>
              <div className="relative border-t-2 border-rose-500">
                <span className="absolute -top-[5px] -left-1 h-2 w-2 rounded-full bg-rose-500" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
