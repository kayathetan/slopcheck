import { useEffect, useMemo, useState } from 'react'
import { PaceChart, TrendChart, type MonthTotals } from './charts'
import {
  CATEGORIES,
  CATEGORY_COLORS,
  DEFAULT_BUDGETS,
  generateSampleData,
  toISO,
  type Category,
  type Expense,
} from './data'
import { ExpenseDialog } from './ExpenseDialog'
import { daysIn, money, moneyRound, monthKey, monthLabel, shiftMonth, usePersistentState, type MonthKey } from './lib'
import { Transactions } from './Transactions'

const emptyTotals = () => Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>

function cumulative(expenses: Expense[], month: MonthKey, upToDay: number) {
  const daily = new Array<number>(upToDay).fill(0)
  for (const e of expenses) {
    if (!e.date.startsWith(month)) continue
    const d = Number(e.date.slice(8, 10))
    if (d <= upToDay) daily[d - 1] += e.amount
  }
  let acc = 0
  return daily.map((v) => (acc += v))
}

export default function App() {
  const today = useMemo(() => new Date(), [])
  const thisMonth = monthKey(today)

  const [expenses, setExpenses] = usePersistentState<Expense[]>('expenses:v1', () => generateSampleData(today))
  const [budgets, setBudgets] = usePersistentState<Record<Category, number>>('budgets:v1', () => DEFAULT_BUDGETS)
  const [month, setMonth] = useState<MonthKey>(thisMonth)
  const [category, setCategory] = useState<Category | 'All'>('All')
  const [dialog, setDialog] = useState<{ open: boolean; editing: Expense | null }>({ open: false, editing: null })
  const [editingBudgets, setEditingBudgets] = useState(false)
  const [undo, setUndo] = useState<Expense | null>(null)

  useEffect(() => {
    if (!undo) return
    const t = setTimeout(() => setUndo(null), 6000)
    return () => clearTimeout(t)
  }, [undo])

  const earliest = useMemo(
    () => expenses.reduce((min, e) => (e.date < min ? e.date : min), toISO(today)).slice(0, 7),
    [expenses, today],
  )

  const prevMonth = shiftMonth(month, -1)
  const isCurrent = month === thisMonth
  const days = daysIn(month)
  const elapsed = isCurrent ? today.getDate() : days

  const monthExpenses = useMemo(() => expenses.filter((e) => e.date.startsWith(month)), [expenses, month])
  const totalBudget = CATEGORIES.reduce((s, c) => s + (budgets[c] || 0), 0)

  const byCategory = useMemo(() => {
    const t = emptyTotals()
    for (const e of monthExpenses) t[e.category] += e.amount
    return t
  }, [monthExpenses])
  const spent = CATEGORIES.reduce((s, c) => s + byCategory[c], 0)

  const currentCum = useMemo(() => cumulative(expenses, month, elapsed), [expenses, month, elapsed])
  const prevCum = useMemo(() => cumulative(expenses, prevMonth, daysIn(prevMonth)), [expenses, prevMonth])
  // Compare like-for-like: last month through the same day of the month.
  const prevSamePoint = prevCum[Math.min(elapsed, prevCum.length) - 1] ?? 0
  const delta = prevSamePoint ? (spent - prevSamePoint) / prevSamePoint : 0

  const projected = isCurrent ? (spent / elapsed) * days : spent
  const remaining = totalBudget - spent

  const trend: MonthTotals[] = useMemo(() => {
    const end = month > shiftMonth(thisMonth, -6) ? thisMonth : shiftMonth(month, 5)
    return Array.from({ length: 12 }, (_, i) => {
      const key = shiftMonth(end, i - 11)
      const t = emptyTotals()
      for (const e of expenses) if (e.date.startsWith(key)) t[e.category] += e.amount
      return { key, byCategory: t, total: CATEGORIES.reduce((s, c) => s + t[c], 0) }
    })
  }, [expenses, month, thisMonth])

  const topMerchants = useMemo(() => {
    const m = new Map<string, { total: number; count: number; category: Category }>()
    for (const e of monthExpenses) {
      const cur = m.get(e.merchant) ?? { total: 0, count: 0, category: e.category }
      cur.total += e.amount
      cur.count += 1
      m.set(e.merchant, cur)
    }
    return [...m.entries()].sort((a, b) => b[1].total - a[1].total).slice(0, 6)
  }, [monthExpenses])

  const saveExpense = (e: Expense) => {
    setExpenses((list) => {
      const exists = list.some((x) => x.id === e.id)
      return exists ? list.map((x) => (x.id === e.id ? e : x)) : [e, ...list]
    })
    setDialog({ open: false, editing: null })
    setMonth(e.date.slice(0, 7))
  }

  const deleteExpense = (id: string) => {
    const target = expenses.find((e) => e.id === id)
    setExpenses((list) => list.filter((e) => e.id !== id))
    if (target) setUndo(target)
  }

  const exportCsv = () => {
    const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)
    const lines = [
      'date,merchant,category,amount,note',
      ...[...monthExpenses]
        .sort((a, b) => (a.date < b.date ? -1 : 1))
        .map((e) => [e.date, esc(e.merchant), e.category, e.amount.toFixed(2), esc(e.note ?? '')].join(',')),
    ]
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `expenses-${month}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const resetData = () => {
    if (!confirm('Replace all expenses and budgets with the sample data?')) return
    setExpenses(generateSampleData(today))
    setBudgets(DEFAULT_BUDGETS)
    setMonth(thisMonth)
  }

  const categoryRows = CATEGORIES.map((c) => ({ c, spent: byCategory[c], budget: budgets[c] || 0 })).sort(
    (a, b) => b.spent - a.spent || b.budget - a.budget,
  )

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-6 py-4">
          <h1 className="text-lg font-semibold">Expenses</h1>

          <div className="flex items-center rounded-lg border border-slate-200">
            <button
              aria-label="Previous month"
              disabled={month <= earliest}
              onClick={() => setMonth(prevMonth)}
              className="px-2.5 py-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30"
            >
              ‹
            </button>
            <span className="min-w-36 text-center text-sm font-medium">{monthLabel(month)}</span>
            <button
              aria-label="Next month"
              disabled={isCurrent}
              onClick={() => setMonth(shiftMonth(month, 1))}
              className="px-2.5 py-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30"
            >
              ›
            </button>
          </div>
          {!isCurrent && (
            <button onClick={() => setMonth(thisMonth)} className="text-sm text-indigo-600 hover:text-indigo-800">
              Back to this month
            </button>
          )}

          <div className="ml-auto flex items-center gap-2">
            <button onClick={resetData} className="rounded-md px-3 py-2 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-900">
              Reset sample data
            </button>
            <button
              onClick={exportCsv}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Export CSV
            </button>
            <button
              onClick={() => setDialog({ open: true, editing: null })}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Add expense
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-6">
        {/* KPIs */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat
            label={isCurrent ? 'Spent so far' : 'Spent'}
            value={money(spent)}
            sub={
              prevSamePoint ? (
                <span className={delta > 0 ? 'text-red-600' : 'text-emerald-600'}>
                  {delta > 0 ? '▲' : '▼'} {Math.abs(delta * 100).toFixed(1)}%{' '}
                  <span className="text-slate-500">vs {monthLabel(prevMonth, 'short')}{isCurrent ? ` 1–${elapsed}` : ''}</span>
                </span>
              ) : (
                <span className="text-slate-500">No data for {monthLabel(prevMonth, 'short')}</span>
              )
            }
          />
          <Stat
            label={remaining >= 0 ? 'Budget left' : 'Over budget'}
            value={money(Math.abs(remaining))}
            valueClass={remaining < 0 ? 'text-red-600' : undefined}
            sub={
              <>
                <div className="mb-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${spent > totalBudget ? 'bg-red-500' : 'bg-indigo-600'}`}
                    style={{ width: `${Math.min(100, (spent / totalBudget) * 100)}%` }}
                  />
                </div>
                <span className="text-slate-500">
                  {Math.round((spent / totalBudget) * 100)}% of {moneyRound(totalBudget)}
                </span>
              </>
            }
          />
          <Stat
            label="Daily average"
            value={money(spent / elapsed)}
            sub={<span className="text-slate-500">over {elapsed} {elapsed === 1 ? 'day' : 'days'} · {monthExpenses.length} transactions</span>}
          />
          {isCurrent ? (
            <Stat
              label="Projected month-end"
              value={moneyRound(projected)}
              valueClass={projected > totalBudget ? 'text-amber-600' : undefined}
              sub={
                <span className="text-slate-500">
                  {projected > totalBudget
                    ? `${moneyRound(projected - totalBudget)} over budget at this pace`
                    : `${moneyRound(totalBudget - projected)} under budget at this pace`}
                </span>
              }
            />
          ) : (
            <Stat
              label="Largest expense"
              value={monthExpenses.length ? money(Math.max(...monthExpenses.map((e) => e.amount))) : '—'}
              sub={
                <span className="text-slate-500">
                  {monthExpenses.length
                    ? monthExpenses.reduce((a, b) => (b.amount > a.amount ? b : a)).merchant
                    : 'No expenses'}
                </span>
              }
            />
          )}
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card
            className="lg:col-span-2"
            title="Spending pace"
            subtitle="Cumulative spend by day of month"
            right={
              <div className="flex gap-4 text-xs text-slate-500">
                <Legend swatch="h-0.5 w-4 bg-indigo-600" label={monthLabel(month, 'short')} />
                <Legend swatch="h-0.5 w-4 bg-slate-300" label={monthLabel(prevMonth, 'short')} />
                <Legend swatch="h-0 w-4 border-t-2 border-dotted border-slate-400" label="Budget" />
              </div>
            }
          >
            <PaceChart
              days={days}
              current={currentCum}
              previous={prevCum}
              budget={totalBudget}
              monthName={monthLabel(month, 'short')}
              prevMonthName={monthLabel(prevMonth, 'short')}
            />
          </Card>

          <Card
            title="Categories"
            subtitle="Spent vs monthly budget"
            right={
              <button
                onClick={() => setEditingBudgets((v) => !v)}
                className="rounded-md px-2 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
              >
                {editingBudgets ? 'Done' : 'Edit budgets'}
              </button>
            }
          >
            <ul className="space-y-3">
              {categoryRows.map(({ c, spent: s, budget: b }) => {
                const pct = b ? s / b : s > 0 ? 1.01 : 0
                const over = s > b
                return (
                  <li key={c}>
                    <button
                      disabled={editingBudgets}
                      onClick={() => setCategory(category === c ? 'All' : c)}
                      className={`w-full rounded-md text-left ${category === c ? 'ring-2 ring-indigo-500/30 ring-offset-4' : ''}`}
                    >
                      <div className="flex items-center gap-2 text-sm">
                        <span className="h-2.5 w-2.5 rounded-sm" style={{ background: CATEGORY_COLORS[c] }} />
                        <span className="text-slate-700">{c}</span>
                        <span className="ml-auto tabular-nums">
                          <span className={over ? 'font-medium text-red-600' : 'font-medium'}>{moneyRound(s)}</span>
                          {!editingBudgets && <span className="text-slate-400"> / {moneyRound(b)}</span>}
                        </span>
                        {editingBudgets && (
                          <span className="relative">
                            <span className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-xs text-slate-400">$</span>
                            <input
                              aria-label={`${c} budget`}
                              inputMode="numeric"
                              value={budgets[c] || ''}
                              onChange={(e) => {
                                const v = Number(e.target.value.replace(/\D/g, ''))
                                setBudgets((bs) => ({ ...bs, [c]: v }))
                              }}
                              className="w-20 rounded border border-slate-300 py-0.5 pr-2 pl-5 text-right text-xs tabular-nums focus:border-indigo-500 focus:outline-none"
                            />
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, pct * 100)}%`,
                            background: over ? '#dc2626' : CATEGORY_COLORS[c],
                          }}
                        />
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2" title="Monthly spending" subtitle="Click a month to view it">
            <TrendChart months={trend} selected={month} onSelect={setMonth} budget={totalBudget} />
          </Card>

          <Card title="Top merchants" subtitle={monthLabel(month)}>
            {topMerchants.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No expenses this month.</p>
            ) : (
              <ol className="divide-y divide-slate-100">
                {topMerchants.map(([name, m]) => (
                  <li key={name} className="flex items-center gap-3 py-2.5 text-sm">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                      style={{ background: CATEGORY_COLORS[m.category] }}
                    >
                      {name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-medium">{name}</div>
                      <div className="text-xs text-slate-500">
                        {m.count} {m.count === 1 ? 'payment' : 'payments'} · {m.category}
                      </div>
                    </div>
                    <span className="ml-auto font-medium tabular-nums">{money(m.total)}</span>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>

        <Transactions
          expenses={monthExpenses}
          category={category}
          onCategoryChange={setCategory}
          onEdit={(e) => setDialog({ open: true, editing: e })}
          onDelete={deleteExpense}
        />
      </main>

      <ExpenseDialog
        open={dialog.open}
        initial={dialog.editing}
        defaultDate={isCurrent ? toISO(today) : `${month}-01`}
        onClose={() => setDialog({ open: false, editing: null })}
        onSave={saveExpense}
      />

      {undo && (
        <div className="fixed bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-4 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-lg">
          <span>
            Deleted {undo.merchant} ({money(undo.amount)})
          </span>
          <button
            onClick={() => {
              setExpenses((list) => [undo, ...list])
              setUndo(null)
            }}
            className="font-medium text-indigo-300 hover:text-indigo-200"
          >
            Undo
          </button>
        </div>
      )}
    </div>
  )
}

function Stat({ label, value, sub, valueClass }: { label: string; value: string; sub: React.ReactNode; valueClass?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-sm text-slate-500">{label}</div>
      <div className={`mt-1 text-2xl font-semibold tabular-nums ${valueClass ?? ''}`}>{value}</div>
      <div className="mt-2 text-xs">{sub}</div>
    </div>
  )
}

function Card({
  title,
  subtitle,
  right,
  className = '',
  children,
}: {
  title: string
  subtitle?: string
  right?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <section className={`rounded-xl border border-slate-200 bg-white p-5 ${className}`}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        {right}
      </div>
      {children}
    </section>
  )
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={swatch} />
      {label}
    </span>
  )
}
