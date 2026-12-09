import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { CATEGORIES, daysInMonth, isoDate } from './data'
import type { CategoryId, Transaction } from './data'
import { money, moneyWhole, monthLabel } from './format'
import { resetAll, useBudgets, useTransactions } from './store'
import { PaceChart } from './components/PaceChart'
import { CategoryList } from './components/CategoryList'
import { Transactions } from './components/Transactions'
import { AddTransaction } from './components/AddTransaction'

const monthPrefix = (y: number, m: number) => isoDate(y, m, 1).slice(0, 7)

function cumulativeSpend(txs: Transaction[], upToDay: number) {
  const perDay = new Array<number>(upToDay).fill(0)
  for (const t of txs) {
    if (t.kind !== 'expense') continue
    const d = Number(t.date.slice(8, 10))
    if (d <= upToDay) perDay[d - 1] += t.amount
  }
  let run = 0
  return perDay.map((v) => (run += v))
}

export default function App() {
  const today = useMemo(() => new Date(), [])
  const [view, setView] = useState({ y: today.getFullYear(), m: today.getMonth() })
  const [transactions, setTransactions] = useTransactions()
  const [budgets, setBudgets] = useBudgets()
  const [category, setCategory] = useState<CategoryId | null>(null)
  const [adding, setAdding] = useState(false)

  const isCurrent = view.y === today.getFullYear() && view.m === today.getMonth()
  const isFuture = new Date(view.y, view.m, 1) > today
  const days = daysInMonth(view.y, view.m)
  const dayOfMonth = isCurrent ? today.getDate() : isFuture ? 0 : days
  const elapsed = dayOfMonth / days

  const month = useMemo(() => {
    const prefix = monthPrefix(view.y, view.m)
    return transactions.filter((t) => t.date.startsWith(prefix))
  }, [transactions, view])

  const prevMonth = useMemo(() => {
    const p = new Date(view.y, view.m - 1, 1)
    const prefix = monthPrefix(p.getFullYear(), p.getMonth())
    const list = transactions.filter((t) => t.date.startsWith(prefix))
    return list.length ? cumulativeSpend(list, daysInMonth(p.getFullYear(), p.getMonth())).slice(0, days) : []
  }, [transactions, view, days])

  const spent = useMemo(() => {
    const out = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0])) as Record<CategoryId, number>
    for (const t of month) if (t.kind === 'expense' && t.category) out[t.category] += t.amount
    return out
  }, [month])

  const totalBudget = CATEGORIES.reduce((s, c) => s + budgets[c.id], 0)
  const totalSpent = CATEGORIES.reduce((s, c) => s + spent[c.id], 0)
  const income = month.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0)
  const left = totalBudget - totalSpent
  const daysLeft = days - dayOfMonth + (isCurrent ? 1 : 0)
  const perDay = daysLeft > 0 ? Math.max(left, 0) / daysLeft : 0
  const paceDiff = totalSpent - (totalBudget * dayOfMonth) / days

  const shift = (delta: number) =>
    setView((v) => {
      const d = new Date(v.y, v.m + delta, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })

  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    setTransactions((xs) => [...xs, { ...t, id: `tx-${Date.now().toString(36)}` }])
    const [y, m] = t.date.split('-').map(Number)
    setView({ y, m: m - 1 })
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => shift(-1)}
              className="rounded-md p-2 text-stone-500 hover:bg-stone-200/60 hover:text-stone-900"
              aria-label="Previous month"
            >
              <Chevron dir="left" />
            </button>
            <h1 className="min-w-44 text-center text-xl font-semibold tracking-tight">{monthLabel(view.y, view.m)}</h1>
            <button
              type="button"
              onClick={() => shift(1)}
              disabled={isCurrent || isFuture}
              className="rounded-md p-2 text-stone-500 hover:bg-stone-200/60 hover:text-stone-900 disabled:pointer-events-none disabled:opacity-30"
              aria-label="Next month"
            >
              <Chevron dir="right" />
            </button>
            {!isCurrent && (
              <button
                type="button"
                onClick={() => setView({ y: today.getFullYear(), m: today.getMonth() })}
                className="ml-2 rounded-md px-2 py-1 text-sm text-stone-500 hover:bg-stone-200/60 hover:text-stone-900"
              >
                Back to this month
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="rounded-md bg-stone-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-stone-800"
          >
            Add transaction
          </button>
        </header>

        <section className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-stone-200 bg-stone-200 lg:grid-cols-4">
          <Stat label="Spent" value={moneyWhole(totalSpent)} note={`of ${moneyWhole(totalBudget)} budgeted`} />
          <Stat
            label={left >= 0 ? 'Left to spend' : 'Over budget'}
            value={moneyWhole(Math.abs(left))}
            tone={left < 0 ? 'bad' : undefined}
            note={
              isCurrent && left > 0
                ? `${money(perDay)} a day for ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}`
                : isCurrent
                  ? 'Nothing left this month'
                  : left >= 0
                    ? 'Unspent at month end'
                    : 'Spent past the plan'
            }
          />
          <Stat
            label="Pace"
            value={`${paceDiff > 0 ? '+' : paceDiff < 0 ? '−' : ''}${moneyWhole(Math.abs(paceDiff))}`}
            tone={paceDiff > 0 ? 'bad' : 'good'}
            note={
              isCurrent
                ? paceDiff > 0
                  ? `ahead of an even pace on day ${dayOfMonth}`
                  : `under an even pace on day ${dayOfMonth}`
                : paceDiff > 0
                  ? 'over budget for the month'
                  : 'under budget for the month'
            }
          />
          <Stat
            label="Income"
            value={moneyWhole(income)}
            note={income > 0 ? `${moneyWhole(income - totalSpent)} kept after spending` : 'None recorded'}
            tone={income > 0 && income - totalSpent < 0 ? 'bad' : undefined}
          />
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-6">
            <Panel title="Spending through the month">
              <PaceChart
                cumulative={cumulativeSpend(month, dayOfMonth)}
                days={days}
                budget={totalBudget}
                previous={prevMonth}
              />
            </Panel>
            <Panel
              title="Categories"
              aside={<span className="text-xs text-stone-400">Click a budget to change it</span>}
            >
              <CategoryList
                spent={spent}
                budgets={budgets}
                onBudgetChange={(id, v) => setBudgets((b) => ({ ...b, [id]: v }))}
                selected={category}
                onSelect={setCategory}
                elapsed={elapsed}
              />
            </Panel>
          </div>
          <Panel title="Transactions" aside={<span className="text-xs tabular-nums text-stone-400">{month.length}</span>}>
            <Transactions
              transactions={month}
              category={category}
              onClearCategory={() => setCategory(null)}
              onDelete={(id) => setTransactions((xs) => xs.filter((t) => t.id !== id))}
            />
          </Panel>
        </div>

        <footer className="mt-10 flex justify-between text-xs text-stone-400">
          <span>Saved in this browser.</span>
          <button
            type="button"
            className="hover:text-stone-700"
            onClick={() => {
              if (confirm('Replace all transactions and budgets with the sample data?')) {
                resetAll()
                location.reload()
              }
            }}
          >
            Reset sample data
          </button>
        </footer>
      </div>

      <AddTransaction
        open={adding}
        defaultDate={isCurrent || isFuture ? isoDate(today.getFullYear(), today.getMonth(), today.getDate()) : isoDate(view.y, view.m, days)}
        onClose={() => setAdding(false)}
        onAdd={addTransaction}
      />
    </div>
  )
}

function Stat({ label, value, note, tone }: { label: string; value: string; note: string; tone?: 'good' | 'bad' }) {
  const color = tone === 'bad' ? 'text-rose-700' : tone === 'good' ? 'text-emerald-700' : 'text-stone-900'
  return (
    <div className="bg-white p-4 sm:p-5">
      <div className="text-xs font-medium text-stone-500">{label}</div>
      <div className={`mt-1 text-2xl font-semibold tabular-nums tracking-tight ${color}`}>{value}</div>
      <div className="mt-1 text-xs text-stone-500">{note}</div>
    </div>
  )
}

function Panel({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold text-stone-900">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d={dir === 'left' ? 'M12 5l-5 5 5 5' : 'M8 5l5 5-5 5'} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
