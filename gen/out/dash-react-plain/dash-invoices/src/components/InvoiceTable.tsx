import { useMemo, useState } from 'react'
import { type Invoice, type Status, daysBetween, parseISO, statusOf, today, total } from '../data'
import { fmtDate, fmtMoney } from '../format'
import { StatusBadge } from './StatusBadge'

export type Filter = 'all' | Status
type SortKey = 'number' | 'client' | 'issued' | 'due' | 'amount' | 'status'

const TABS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'draft', label: 'Draft' },
  { key: 'sent', label: 'Open' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'paid', label: 'Paid' },
  { key: 'void', label: 'Void' },
]

const PAGE = 15

interface Props {
  invoices: Invoice[]
  filter: Filter
  onFilter: (f: Filter) => void
  onOpen: (id: string) => void
}

export function InvoiceTable({ invoices, filter, onFilter, onOpen }: Props) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'issued', dir: -1 })
  const [page, setPage] = useState(0)
  const now = today()

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: 0, draft: 0, sent: 0, overdue: 0, paid: 0, void: 0 }
    for (const inv of invoices) {
      c.all++
      c[statusOf(inv, now)]++
    }
    return c
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invoices])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = invoices
      .map((inv) => ({ inv, status: statusOf(inv, now), amount: total(inv) }))
      .filter((r) => filter === 'all' || r.status === filter)
      .filter((r) => !q || r.inv.number.toLowerCase().includes(q) || r.inv.client.toLowerCase().includes(q))
    const val = (r: (typeof list)[number]): string | number => {
      switch (sort.key) {
        case 'amount':
          return r.amount
        case 'status':
          return r.status
        case 'client':
          return r.inv.client
        case 'number':
          return r.inv.number
        default:
          return r.inv[sort.key]
      }
    }
    return list.sort((a, b) => {
      const x = val(a)
      const y = val(b)
      return (x < y ? -1 : x > y ? 1 : 0) * sort.dir
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invoices, filter, query, sort])

  const pages = Math.max(1, Math.ceil(rows.length / PAGE))
  const current = Math.min(page, pages - 1)
  const visible = rows.slice(current * PAGE, current * PAGE + PAGE)
  const filteredTotal = rows.reduce((s, r) => s + r.amount, 0)

  const header = (key: SortKey, label: string, align: 'left' | 'right' = 'left') => {
    const active = sort.key === key
    return (
      <th scope="col" className={`px-4 py-2.5 font-medium ${align === 'right' ? 'text-right' : 'text-left'}`} aria-sort={active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
        <button
          type="button"
          onClick={() => setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : key === 'client' || key === 'number' ? 1 : -1 }))}
          className={`inline-flex items-center gap-1 hover:text-stone-900 ${active ? 'text-stone-900' : ''}`}
        >
          {label}
          <span className={`text-[10px] ${active ? 'opacity-100' : 'opacity-0'}`}>{sort.dir === 1 ? '▲' : '▼'}</span>
        </button>
      </th>
    )
  }

  return (
    <section className="rounded-lg border border-stone-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-stone-200 px-4 pt-3 sm:flex-row sm:items-end sm:justify-between">
        <nav className="-mb-px flex gap-1 overflow-x-auto" aria-label="Filter by status">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                onFilter(t.key)
                setPage(0)
              }}
              className={`flex items-center gap-1.5 border-b-2 px-2.5 pb-2.5 pt-1 text-sm whitespace-nowrap ${
                filter === t.key ? 'border-stone-900 font-medium text-stone-900' : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              {t.label}
              <span className={`text-xs tabular-nums ${t.key === 'overdue' && counts.overdue > 0 ? 'text-rose-600' : 'text-stone-400'}`}>{counts[t.key]}</span>
            </button>
          ))}
        </nav>
        <div className="pb-3">
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(0)
            }}
            placeholder="Search number or client"
            className="w-full rounded-md border border-stone-300 px-3 py-1.5 text-sm placeholder:text-stone-400 focus:border-stone-500 focus:outline-none sm:w-64"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-stone-500">
            <tr className="border-b border-stone-100">
              {header('number', 'Invoice')}
              {header('client', 'Client')}
              {header('issued', 'Issued')}
              {header('due', 'Due')}
              {header('status', 'Status')}
              {header('amount', 'Amount', 'right')}
            </tr>
          </thead>
          <tbody>
            {visible.map(({ inv, status, amount }) => {
              const late = daysBetween(parseISO(inv.due), now)
              return (
                <tr
                  key={inv.id}
                  onClick={() => onOpen(inv.id)}
                  className="cursor-pointer border-b border-stone-100 last:border-0 hover:bg-stone-50"
                >
                  <td className="px-4 py-2.5">
                    <button type="button" onClick={() => onOpen(inv.id)} className="font-mono text-xs text-stone-700 hover:underline">
                      {inv.number}
                    </button>
                  </td>
                  <td className="px-4 py-2.5 text-stone-900">{inv.client}</td>
                  <td className="px-4 py-2.5 text-stone-500 tabular-nums">{fmtDate(inv.issued)}</td>
                  <td className="px-4 py-2.5 tabular-nums">
                    <span className="text-stone-500">{fmtDate(inv.due)}</span>
                    {status === 'overdue' && <span className="ml-2 text-xs text-rose-600">{late}d late</span>}
                    {status === 'sent' && late > -8 && <span className="ml-2 text-xs text-amber-600">{late === 0 ? 'today' : `in ${-late}d`}</span>}
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={status} />
                  </td>
                  <td className={`px-4 py-2.5 text-right font-medium tabular-nums ${status === 'void' ? 'text-stone-400 line-through' : 'text-stone-900'}`}>
                    {fmtMoney(amount)}
                  </td>
                </tr>
              )
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-sm text-stone-500">
                  No invoices match{query ? ` “${query}”` : ' this filter'}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-stone-200 px-4 py-2.5 text-xs text-stone-500">
        <span className="tabular-nums">
          {rows.length} invoice{rows.length === 1 ? '' : 's'} · {fmtMoney(filteredTotal)}
        </span>
        {pages > 1 && (
          <div className="flex items-center gap-2">
            <button type="button" disabled={current === 0} onClick={() => setPage(current - 1)} className="rounded border border-stone-300 px-2 py-1 hover:bg-stone-50 disabled:opacity-40">
              Previous
            </button>
            <span className="tabular-nums">
              {current + 1} / {pages}
            </span>
            <button type="button" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} className="rounded border border-stone-300 px-2 py-1 hover:bg-stone-50 disabled:opacity-40">
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
