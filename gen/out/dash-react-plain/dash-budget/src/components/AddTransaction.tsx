import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { CATEGORIES } from '../data'
import type { CategoryId, Transaction } from '../data'

type Props = {
  open: boolean
  defaultDate: string
  onClose: () => void
  onAdd: (t: Omit<Transaction, 'id'>) => void
}

export function AddTransaction({ open, defaultDate, onClose, onAdd }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [kind, setKind] = useState<'expense' | 'income'>('expense')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<CategoryId>('groceries')
  const [date, setDate] = useState(defaultDate)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      setDate(defaultDate)
      setError(null)
      d.showModal()
    }
    if (!open && d.open) d.close()
  }, [open, defaultDate])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n = Number(amount.replace(/[$,\s]/g, ''))
    if (!description.trim()) return setError('Add a description.')
    if (!Number.isFinite(n) || n <= 0) return setError('Enter an amount above zero.')
    onAdd({
      date,
      description: description.trim(),
      amount: Math.round(n * 100) / 100,
      kind,
      category: kind === 'expense' ? category : null,
    })
    setDescription('')
    setAmount('')
    onClose()
  }

  const field = 'w-full rounded-md border border-stone-200 px-3 py-2 text-sm focus:border-stone-400 focus:outline-none'

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-full max-w-sm rounded-xl p-0 shadow-xl backdrop:bg-stone-900/30"
    >
      <form onSubmit={submit} className="space-y-4 p-5">
        <h2 className="text-base font-semibold text-stone-900">New transaction</h2>

        <div className="grid grid-cols-2 rounded-md bg-stone-100 p-0.5 text-sm">
          {(['expense', 'income'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`rounded px-3 py-1.5 capitalize ${kind === k ? 'bg-white font-medium text-stone-900 shadow-sm' : 'text-stone-500'}`}
            >
              {k}
            </button>
          ))}
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-medium text-stone-500">Description</span>
          <input
            autoFocus
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={field}
            placeholder={kind === 'expense' ? 'Groceries at the market' : 'Paycheck'}
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-stone-500">Amount</span>
            <input
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={`${field} tabular-nums`}
              placeholder="0.00"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-stone-500">Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} required />
          </label>
        </div>

        {kind === 'expense' && (
          <label className="block space-y-1">
            <span className="text-xs font-medium text-stone-500">Category</span>
            <select value={category} onChange={(e) => setCategory(e.target.value as CategoryId)} className={field}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}

        {error && <p className="text-sm text-rose-700">{error}</p>}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-md px-3 py-2 text-sm text-stone-600 hover:bg-stone-100">
            Cancel
          </button>
          <button type="submit" className="rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white hover:bg-stone-800">
            Add
          </button>
        </div>
      </form>
    </dialog>
  )
}
