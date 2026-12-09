import { useMemo, useState } from 'react'
import { CATEGORIES, CATEGORY_COLORS, type Category, type Expense } from './data'
import { formatDate, money } from './lib'

interface Props {
  expenses: Expense[]
  category: Category | 'All'
  onCategoryChange: (c: Category | 'All') => void
  onEdit: (e: Expense) => void
  onDelete: (id: string) => void
}

type SortKey = 'date' | 'amount' | 'merchant'
const PAGE = 15

export function Transactions({ expenses, category, onCategoryChange, onEdit, onDelete }: Props) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'date', dir: -1 })
  const [limit, setLimit] = useState(PAGE)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = expenses.filter(
      (e) =>
        (category === 'All' || e.category === category) &&
        (!q || e.merchant.toLowerCase().includes(q) || e.note?.toLowerCase().includes(q)),
    )
    return filtered.sort((a, b) => {
      const av = a[sort.key]
      const bv = b[sort.key]
      const cmp = typeof av === 'number' ? av - (bv as number) : String(av).localeCompare(String(bv))
      return cmp * sort.dir || (a.date < b.date ? 1 : -1)
    })
  }, [expenses, category, query, sort])

  const total = rows.reduce((s, e) => s + e.amount, 0)

  const header = (key: SortKey, label: string, align = 'text-left') => (
    <th className={`px-4 py-2.5 font-medium ${align}`}>
      <button
        className="inline-flex items-center gap-1 hover:text-slate-900"
        onClick={() => setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : key === 'merchant' ? 1 : -1 }))}
      >
        {label}
        <span className={sort.key === key ? 'text-slate-700' : 'invisible'}>{sort.dir === 1 ? '↑' : '↓'}</span>
      </button>
    </th>
  )

  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 px-4 py-3">
        <h2 className="mr-auto text-sm font-semibold text-slate-900">Transactions</h2>
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setLimit(PAGE)
          }}
          placeholder="Search merchant or note"
          className="w-56 rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
        <select
          value={category}
          onChange={(e) => {
            onCategoryChange(e.target.value as Category | 'All')
            setLimit(PAGE)
          }}
          className="rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="All">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {header('date', 'Date')}
              {header('merchant', 'Merchant')}
              <th className="px-4 py-2.5 text-left font-medium">Category</th>
              {header('amount', 'Amount', 'text-right')}
              <th className="w-24" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.slice(0, limit).map((e) => (
              <tr key={e.id} className="group hover:bg-slate-50">
                <td className="px-4 py-2.5 whitespace-nowrap text-slate-500">{formatDate(e.date)}</td>
                <td className="px-4 py-2.5 text-slate-900">
                  {e.merchant}
                  {e.note && <span className="ml-2 text-slate-400">{e.note}</span>}
                </td>
                <td className="px-4 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-slate-600">
                    <span className="h-2 w-2 rounded-sm" style={{ background: CATEGORY_COLORS[e.category] }} />
                    {e.category}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right font-medium tabular-nums text-slate-900">{money(e.amount)}</td>
                <td className="px-4 py-2.5 text-right whitespace-nowrap opacity-0 group-hover:opacity-100 focus-within:opacity-100">
                  <button onClick={() => onEdit(e)} className="rounded px-1.5 py-0.5 text-xs text-slate-500 hover:bg-slate-200 hover:text-slate-900">
                    Edit
                  </button>
                  <button onClick={() => onDelete(e.id)} className="rounded px-1.5 py-0.5 text-xs text-slate-500 hover:bg-red-50 hover:text-red-600">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                  No transactions match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
        <span>
          {rows.length} {rows.length === 1 ? 'transaction' : 'transactions'} ·{' '}
          <span className="font-medium tabular-nums text-slate-900">{money(total)}</span>
        </span>
        {rows.length > limit && (
          <button onClick={() => setLimit((l) => l + PAGE * 2)} className="font-medium text-indigo-600 hover:text-indigo-800">
            Show more ({rows.length - limit} left)
          </button>
        )}
      </div>
    </section>
  )
}
