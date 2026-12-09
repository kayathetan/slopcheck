import { useEffect, useRef, useState } from 'react'
import { CATEGORIES, toISO, uid, type Category, type Expense } from './data'

interface Props {
  open: boolean
  initial?: Expense | null
  defaultDate: string
  onClose: () => void
  onSave: (e: Expense) => void
}

export function ExpenseDialog({ open, initial, defaultDate, onClose, onSave }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [merchant, setMerchant] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>('Groceries')
  const [date, setDate] = useState(defaultDate)
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open) {
      setMerchant(initial?.merchant ?? '')
      setAmount(initial ? String(initial.amount) : '')
      setCategory(initial?.category ?? 'Groceries')
      setDate(initial?.date ?? defaultDate)
      setNote(initial?.note ?? '')
      setError(null)
      if (!d.open) d.showModal()
    } else if (d.open) {
      d.close()
    }
  }, [open, initial, defaultDate])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const value = Number(amount)
    if (!merchant.trim()) return setError('Enter who you paid.')
    if (!Number.isFinite(value) || value <= 0) return setError('Enter an amount greater than zero.')
    if (!date) return setError('Pick a date.')
    onSave({
      id: initial?.id ?? uid(),
      merchant: merchant.trim(),
      amount: Math.round(value * 100) / 100,
      category,
      date,
      note: note.trim() || undefined,
    })
  }

  const field =
    'mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20'

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-full max-w-md rounded-xl p-0 shadow-xl backdrop:bg-slate-900/40"
    >
      <form onSubmit={submit} className="p-6">
        <h2 className="text-base font-semibold text-slate-900">{initial ? 'Edit expense' : 'Add expense'}</h2>

        <div className="mt-5 grid grid-cols-2 gap-4">
          <label className="col-span-2 text-sm font-medium text-slate-700">
            Merchant
            <input autoFocus className={field} value={merchant} onChange={(e) => setMerchant(e.target.value)} placeholder="e.g. Trader Joe’s" />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Amount
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3 mt-0.5 -translate-y-1/2 text-sm text-slate-400">$</span>
              <input
                className={`${field} pl-7 tabular-nums`}
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))}
                placeholder="0.00"
              />
            </div>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Date
            <input type="date" className={field} value={date} max={toISO(new Date())} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="col-span-2 text-sm font-medium text-slate-700">
            Category
            <select className={field} value={category} onChange={(e) => setCategory(e.target.value as Category)}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="col-span-2 text-sm font-medium text-slate-700">
            Note <span className="font-normal text-slate-400">(optional)</span>
            <input className={field} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
            Cancel
          </button>
          <button type="submit" className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            {initial ? 'Save changes' : 'Add expense'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
