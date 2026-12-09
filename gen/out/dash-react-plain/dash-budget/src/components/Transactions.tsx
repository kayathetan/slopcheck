import { useMemo, useState } from 'react'
import { categoryById } from '../data'
import type { CategoryId, Transaction } from '../data'
import { money, shortDate } from '../format'

type Props = {
  transactions: Transaction[]
  category: CategoryId | null
  onClearCategory: () => void
  onDelete: (id: string) => void
}

export function Transactions({ transactions, category, onClearCategory, onDelete }: Props) {
  const [query, setQuery] = useState('')
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return transactions
      .filter((t) => (category ? t.category === category : true))
      .filter((t) => (q ? t.description.toLowerCase().includes(q) : true))
      .sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)))
  }, [transactions, category, query])

  const groups = useMemo(() => {
    const map = new Map<string, Transaction[]>()
    for (const t of rows) {
      const list = map.get(t.date)
      if (list) list.push(t)
      else map.set(t.date, [t])
    }
    return [...map.entries()]
  }, [rows])

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          aria-label="Search transactions"
          className="min-w-0 flex-1 rounded-md border border-stone-200 bg-white px-3 py-1.5 text-sm placeholder:text-stone-400 focus:border-stone-400 focus:outline-none"
        />
        {category && (
          <button
            type="button"
            onClick={onClearCategory}
            className="flex items-center gap-1.5 rounded-md bg-stone-100 px-2.5 py-1.5 text-sm text-stone-700 hover:bg-stone-200"
          >
            <span className="size-2 rounded-full" style={{ background: categoryById[category].color }} />
            {categoryById[category].name}
            <span aria-hidden className="text-stone-400">×</span>
            <span className="sr-only">Clear filter</span>
          </button>
        )}
      </div>

      {groups.length === 0 ? (
        <p className="py-10 text-center text-sm text-stone-500">Nothing matches.</p>
      ) : (
        <div className="max-h-[560px] overflow-y-auto pr-1">
          {groups.map(([date, list]) => (
            <section key={date}>
              <h3 className="sticky top-0 bg-white py-1.5 text-xs font-medium text-stone-400">{shortDate(date)}</h3>
              <ul>
                {list.map((t) => (
                  <li key={t.id} className="group flex items-center gap-3 py-1.5 text-sm">
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ background: t.category ? categoryById[t.category].color : '#16a34a' }}
                    />
                    <span className="min-w-0 flex-1 truncate text-stone-800">{t.description}</span>
                    <span className="hidden text-xs text-stone-400 sm:inline">
                      {t.category ? categoryById[t.category].name : 'Income'}
                    </span>
                    <span
                      className={`w-24 text-right tabular-nums ${t.kind === 'income' ? 'text-green-700' : 'text-stone-900'}`}
                    >
                      {t.kind === 'income' ? '+' : '−'}
                      {money(t.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDelete(t.id)}
                      className="rounded px-1 text-stone-300 opacity-0 group-hover:opacity-100 hover:text-rose-600 focus:opacity-100"
                      aria-label={`Delete ${t.description}`}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
