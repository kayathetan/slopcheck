import { useState } from 'react'
import { CLASS_COLOR, type AssetClass, type Holding } from '../data'
import { count, money, signedMoney, signedPct, tone } from '../format'

type SortKey = 'symbol' | 'value' | 'weight' | 'dayPct' | 'gain' | 'gainPct'

function Sparkline({ values, up }: { values: number[]; up: boolean }) {
  const w = 72
  const h = 22
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  const d = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w
      const y = h - 2 - ((v - lo) / (hi - lo || 1)) * (h - 4)
      return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join('')
  return (
    <svg width={w} height={h} className="inline-block align-middle" aria-hidden>
      <path d={d} fill="none" stroke={up ? 'var(--color-gain)' : 'var(--color-loss)'} strokeWidth={1.25} />
    </svg>
  )
}

interface Props {
  holdings: Holding[]
  total: number
  cash: number
  filter: AssetClass | null
  onClearFilter: () => void
}

export function Holdings({ holdings, total, cash, filter, onClearFilter }: Props) {
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: 'value', desc: true })

  const rows = holdings
    .filter((h) => !filter || h.assetClass === filter)
    .map((h) => ({ ...h, weight: h.value / total }))
    .sort((a, b) => {
      const av = a[sort.key]
      const bv = b[sort.key]
      const cmp = typeof av === 'string' ? av.localeCompare(bv as string) : (av as number) - (bv as number)
      return sort.desc ? -cmp : cmp
    })

  const sum = rows.reduce(
    (s, r) => ({ value: s.value + r.value, cost: s.cost + r.cost, day: s.day + r.dayChange }),
    { value: 0, cost: 0, day: 0 },
  )

  // Called as a function, not as a component, so the buttons keep focus across re-sorts.
  function th(k: SortKey, children: string, className = '') {
    const active = sort.key === k
    return (
      <th
        key={k}
        scope="col"
        className={`px-3 py-2 font-normal ${className}`}
        aria-sort={active ? (sort.desc ? 'descending' : 'ascending') : 'none'}
      >
        <button
          type="button"
          onClick={() => setSort({ key: k, desc: active ? !sort.desc : k !== 'symbol' })}
          className={`inline-flex items-center gap-1 hover:text-ink ${active ? 'text-ink' : ''}`}
        >
          {children}
          <span className={`text-[10px] ${active ? '' : 'invisible'}`}>{sort.desc ? '▼' : '▲'}</span>
        </button>
      </th>
    )
  }

  return (
    <div>
      {filter && (
        <div className="mb-3 flex items-center gap-2 text-sm">
          <span className="text-ink-muted">Showing</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper py-0.5 pr-1 pl-2.5">
            <span className="size-2 rounded-full" style={{ background: CLASS_COLOR[filter] }} />
            {filter}
            <button
              type="button"
              onClick={onClearFilter}
              className="ml-0.5 grid size-5 place-items-center rounded-full text-ink-muted hover:bg-rule hover:text-ink"
              aria-label="Show all holdings"
            >
              ×
            </button>
          </span>
        </div>
      )}

      <div className="-mx-5 overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-rule text-left text-xs text-ink-muted">
            <tr>
              {th('symbol', 'Holding', 'pl-5')}
              <th scope="col" className="px-3 py-2 text-right font-normal">Shares</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Price</th>
              {th('dayPct', 'Today', 'text-right')}
              {th('value', 'Market value', 'text-right')}
              {th('weight', 'Weight', 'text-right')}
              {th('gain', 'Unrealized', 'text-right')}
              {th('gainPct', 'Return', 'text-right')}
              <th scope="col" className="px-3 py-2 pr-5 text-right font-normal">3 months</th>
            </tr>
          </thead>
          <tbody className="num">
            {rows.length === 0 && (
              <tr>
                <td colSpan={9} className="px-5 py-8 text-center text-ink-muted">
                  {filter === 'Cash'
                    ? `Cash is held in the sweep account: ${money(cash)}, earning interest monthly.`
                    : 'No positions in this class.'}
                </td>
              </tr>
            )}
            {rows.map((h) => {
              const spark = h.history.slice(-64)
              return (
                <tr key={h.symbol} className="border-b border-rule/70 last:border-0 hover:bg-paper/70">
                  <td className="py-2.5 pr-3 pl-5">
                    <div className="flex items-center gap-2.5">
                      <span className="h-7 w-0.5 rounded-full" style={{ background: CLASS_COLOR[h.assetClass] }} />
                      <div className="min-w-0">
                        <div className="font-medium">{h.symbol}</div>
                        <div className="max-w-[220px] truncate text-xs text-ink-muted">{h.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 text-right text-ink-muted">{count(h.shares)}</td>
                  <td className="px-3 text-right">{money(h.price)}</td>
                  <td className={`px-3 text-right ${tone(h.dayPct)}`}>{signedPct(h.dayPct)}</td>
                  <td className="px-3 text-right font-medium">{money(h.value)}</td>
                  <td className="px-3 text-right">{(h.weight * 100).toFixed(1)}%</td>
                  <td className={`px-3 text-right ${tone(h.gain)}`}>{signedMoney(h.gain)}</td>
                  <td className={`px-3 text-right ${tone(h.gainPct)}`}>{signedPct(h.gainPct, 1)}</td>
                  <td className="px-3 pr-5 text-right">
                    <Sparkline values={spark} up={spark[spark.length - 1] >= spark[0]} />
                  </td>
                </tr>
              )
            })}
          </tbody>
          {rows.length > 0 && (
          <tfoot className="num border-t border-rule text-sm">
            <tr>
              <td className="py-2.5 pr-3 pl-5 text-ink-muted" colSpan={3}>
                {rows.length} {rows.length === 1 ? 'position' : 'positions'}
                {filter ? '' : ', excluding cash'}
              </td>
              <td className={`px-3 text-right ${tone(sum.day)}`}>{signedMoney(sum.day)}</td>
              <td className="px-3 text-right font-medium">{money(sum.value)}</td>
              <td className="px-3 text-right">{((sum.value / total) * 100).toFixed(1)}%</td>
              <td className={`px-3 text-right ${tone(sum.value - sum.cost)}`}>{signedMoney(sum.value - sum.cost)}</td>
              <td className={`px-3 text-right ${tone(sum.value - sum.cost)}`}>
                {sum.cost ? signedPct(sum.value / sum.cost - 1, 1) : ''}
              </td>
              <td className="pr-5" />
            </tr>
          </tfoot>
          )}
        </table>
      </div>
    </div>
  )
}
