import { useState } from 'react'
import type { Activity as Item } from '../data'
import { shortDate, signedMoney } from '../format'

const KIND_STYLE: Record<Item['kind'], string> = {
  Buy: 'bg-accent/10 text-accent',
  Sell: 'bg-loss/10 text-loss',
  Dividend: 'bg-gain/10 text-gain',
  Interest: 'bg-gain/10 text-gain',
  Deposit: 'bg-rule text-ink-muted',
}

const FILTERS = ['All', 'Trades', 'Income', 'Transfers'] as const
type Filter = (typeof FILTERS)[number]

const matches: Record<Filter, (i: Item) => boolean> = {
  All: () => true,
  Trades: (i) => i.kind === 'Buy' || i.kind === 'Sell',
  Income: (i) => i.kind === 'Dividend' || i.kind === 'Interest',
  Transfers: (i) => i.kind === 'Deposit',
}

export function Activity({ items }: { items: Item[] }) {
  const [filter, setFilter] = useState<Filter>('All')
  const shown = items.filter(matches[filter])

  return (
    <div>
      <div className="mb-3 flex gap-1 text-xs" role="tablist" aria-label="Filter activity">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-2.5 py-1 transition-colors ${
              filter === f ? 'bg-ink text-paper' : 'text-ink-muted hover:bg-paper hover:text-ink'
            }`}
          >
            {f}
          </button>
        ))}
      </div>
      <ul className="divide-y divide-rule/70">
        {shown.map((i, k) => (
          <li key={k} className="flex items-center gap-3 py-2.5 text-sm">
            <span className="num w-12 shrink-0 text-xs text-ink-muted">{shortDate(i.date)}</span>
            <span className={`w-[68px] shrink-0 rounded px-1.5 py-0.5 text-center text-xs ${KIND_STYLE[i.kind]}`}>
              {i.kind}
            </span>
            <div className="min-w-0 flex-1">
              {i.symbol && <span className="mr-1.5 font-medium">{i.symbol}</span>}
              <span className="num text-ink-muted">{i.detail}</span>
            </div>
            <span className={`num shrink-0 ${i.amount > 0 ? '' : 'text-ink-muted'}`}>
              {signedMoney(i.amount)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
