import { useState } from 'react'
import { CATEGORIES } from '../data'
import type { Budgets, CategoryId } from '../data'
import { moneyWhole } from '../format'

type Props = {
  spent: Record<CategoryId, number>
  budgets: Budgets
  onBudgetChange: (id: CategoryId, value: number) => void
  selected: CategoryId | null
  onSelect: (id: CategoryId | null) => void
  /** fraction of the month elapsed, 0–1 */
  elapsed: number
}

export function CategoryList({ spent, budgets, onBudgetChange, selected, onSelect, elapsed }: Props) {
  const usage = (id: CategoryId) => {
    const s = spent[id]
    const b = budgets[id]
    return b > 0 ? s / b : s > 0 ? Number.MAX_VALUE : 0
  }
  const rows = [...CATEGORIES].sort((a, b) => usage(b.id) - usage(a.id))
  return (
    <ul className="divide-y divide-stone-100">
      {rows.map((c) => {
        const s = spent[c.id]
        const b = budgets[c.id]
        const ratio = usage(c.id)
        const over = s > b
        const ahead = !over && ratio > elapsed + 0.15
        const active = selected === c.id
        return (
          <li key={c.id}>
            <div
              className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 rounded-md px-2 py-3 ${active ? 'bg-stone-100' : ''}`}
            >
              <button
                type="button"
                onClick={() => onSelect(active ? null : c.id)}
                className="flex min-w-0 items-center gap-2 text-left text-sm font-medium text-stone-800 hover:text-stone-950"
                aria-pressed={active}
              >
                <span className="size-2 shrink-0 rounded-full" style={{ background: c.color }} />
                <span className="truncate">{c.name}</span>
                {over && <span className="rounded bg-rose-50 px-1.5 py-0.5 text-xs font-medium text-rose-700">Over</span>}
                {ahead && <span className="rounded bg-amber-50 px-1.5 py-0.5 text-xs font-medium text-amber-700">Running fast</span>}
              </button>
              <div className="flex items-center gap-1 text-sm tabular-nums">
                <span className={over ? 'font-medium text-rose-700' : 'text-stone-900'}>{moneyWhole(s)}</span>
                <span className="text-stone-400">of</span>
                <BudgetInput value={b} onChange={(v) => onBudgetChange(c.id, v)} label={`${c.name} budget`} />
              </div>
              <div className="relative col-span-2 h-1.5 overflow-hidden rounded-full bg-stone-100">
                <div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{ width: `${Math.min(ratio, 1) * 100}%`, background: over ? '#be123c' : c.color }}
                />
                <div
                  className="absolute inset-y-0 w-px bg-stone-400"
                  style={{ left: `${elapsed * 100}%` }}
                  title="Where you'd be at an even pace"
                />
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function BudgetInput({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const [draft, setDraft] = useState<string | null>(null)
  const commit = () => {
    if (draft === null) return
    const n = Number(draft.replace(/[$,\s]/g, ''))
    if (Number.isFinite(n) && n >= 0) onChange(Math.round(n))
    setDraft(null)
  }
  return (
    <input
      aria-label={label}
      inputMode="numeric"
      value={draft ?? moneyWhole(value)}
      onFocus={(e) => {
        setDraft(String(value))
        requestAnimationFrame(() => e.target.select())
      }}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
        if (e.key === 'Escape') {
          setDraft(null)
          requestAnimationFrame(() => (e.target as HTMLInputElement).blur())
        }
      }}
      className="w-20 rounded border border-transparent px-1 py-0.5 text-right text-stone-500 hover:border-stone-200 focus:border-stone-400 focus:text-stone-900 focus:outline-none"
    />
  )
}
