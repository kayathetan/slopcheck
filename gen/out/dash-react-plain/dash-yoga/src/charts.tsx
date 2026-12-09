import { useState } from 'react'
import { DAYS, SLOTS, fill } from './data'

export function CheckinBars({ data }: { data: { day: string; n: number }[] }) {
  const max = Math.max(...data.map((d) => d.n))
  const top = Math.ceil(max / 50) * 50
  const avg = Math.round(data.slice(0, -1).reduce((s, d) => s + d.n, 0) / (data.length - 1))
  const [hover, setHover] = useState<number | null>(null)

  return (
    <div>
      <div className="relative h-44">
        <div
          className="absolute inset-x-0 border-t border-dashed border-ink/30"
          style={{ bottom: `${(avg / top) * 100}%` }}
        >
          <span className="absolute -top-5 right-0 text-[11px] text-ink/60">avg {avg}</span>
        </div>
        <div className="flex h-full items-end gap-1.5">
          {data.map((d, i) => {
            const last = i === data.length - 1
            return (
              <div
                key={d.day}
                className="relative flex h-full flex-1 items-end"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              >
                <div
                  className={`w-full rounded-t-sm transition-colors ${
                    last
                      ? 'bg-sage/35 outline-1 outline-dashed outline-sage'
                      : hover === i
                        ? 'bg-ink'
                        : 'bg-sage'
                  }`}
                  style={{ height: `${(d.n / top) * 100}%` }}
                />
                {hover === i && (
                  <div className="absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded bg-ink px-2 py-1 text-xs text-paper">
                    {d.day}: {d.n}
                    {last && ' so far'}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
      <div className="mt-2 flex gap-1.5 text-[10px] text-ink/50">
        {data.map((d, i) => (
          <div key={d.day} className="flex-1 text-center">
            {i % 2 === 0 || i === data.length - 1 ? d.day.split(' ')[1] : ''}
          </div>
        ))}
      </div>
    </div>
  )
}

function cellColor(v: number) {
  if (v >= 95) return 'bg-clay text-paper'
  if (v >= 80) return 'bg-sage text-paper'
  if (v >= 60) return 'bg-sage/60 text-ink'
  if (v >= 45) return 'bg-sage/30 text-ink'
  return 'bg-sage/10 text-ink/70'
}

export function FillHeatmap() {
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-1 text-xs tabular-nums">
          <thead>
            <tr>
              <th />
              {SLOTS.map((s) => (
                <th key={s} className="pb-1 font-normal text-ink/55">
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAYS.map((d, r) => (
              <tr key={d}>
                <th className="pr-2 text-left font-normal text-ink/55">{d}</th>
                {fill[r].map((v, c) => (
                  <td
                    key={c}
                    title={v === null ? `${d} ${SLOTS[c]}: no class` : `${d} ${SLOTS[c]}: ${v}% full`}
                    className={`h-8 min-w-9 rounded text-center ${
                      v === null ? 'bg-[repeating-linear-gradient(45deg,transparent_0_4px,rgb(0_0_0/0.05)_4px_5px)]' : cellColor(v)
                    }`}
                  >
                    {v ?? ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink/60">
        <span className="flex items-center gap-1.5"><i className="size-3 rounded-sm bg-sage/10" />under 45%</span>
        <span className="flex items-center gap-1.5"><i className="size-3 rounded-sm bg-sage/60" />60–79%</span>
        <span className="flex items-center gap-1.5"><i className="size-3 rounded-sm bg-sage" />80–94%</span>
        <span className="flex items-center gap-1.5"><i className="size-3 rounded-sm bg-clay" />95%+ (turning people away)</span>
      </div>
    </div>
  )
}
