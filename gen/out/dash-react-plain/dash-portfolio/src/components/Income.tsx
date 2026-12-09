import { useState } from 'react'
import { money, money0 } from '../format'

interface Props {
  months: { month: Date; amount: number }[]
  total: number
}

export function Income({ months, total }: Props) {
  const [hover, setHover] = useState<number | null>(null)
  const sum = months.reduce((s, m) => s + m.amount, 0)
  const max = Math.max(...months.map((m) => m.amount))
  const active = hover ?? months.length - 1
  const a = months[active]

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <div className="num font-serif text-2xl">{money0(sum)}</div>
          <div className="text-xs text-ink-muted">
            Trailing 12 months · {((sum / total) * 100).toFixed(2)}% yield on current value
          </div>
        </div>
        <div className="text-right text-xs">
          <div className="text-ink-muted">
            {a.month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </div>
          <div className="num text-sm font-medium">{money(a.amount)}</div>
        </div>
      </div>

      <div className="mt-5 flex h-32 items-end gap-1.5" onPointerLeave={() => setHover(null)}>
        {months.map((m, i) => (
          <div
            key={i}
            className="flex h-full flex-1 flex-col justify-end"
            onPointerEnter={() => setHover(i)}
          >
            <div
              className={`rounded-t-sm transition-colors ${i === active ? 'bg-accent' : 'bg-accent/25'}`}
              style={{ height: `${(m.amount / max) * 100}%` }}
            />
            <div className={`mt-1.5 text-center text-[10px] ${i === active ? 'text-ink' : 'text-ink-faint'}`}>
              {m.month.toLocaleDateString('en-US', { month: 'narrow' })}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-ink-muted">
        Quarterly ETF distributions land in Mar, Jun, Sep and Dec.
      </p>
    </div>
  )
}
