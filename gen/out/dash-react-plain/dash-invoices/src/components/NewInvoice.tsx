import { useEffect, useState } from 'react'
import { CLIENTS, type Invoice, type LineItem, addDays, parseISO, toISO, today } from '../data'
import { fmtMoney } from '../format'

interface Props {
  open: boolean
  nextNumber: string
  initial?: Invoice | null
  onClose: () => void
  onSave: (inv: Omit<Invoice, 'id'>) => void
}

const blankItem = (): LineItem => ({ description: '', quantity: 1, unitPrice: 0 })

const field = 'w-full rounded-md border border-stone-300 px-2.5 py-1.5 text-sm focus:border-stone-500 focus:outline-none'

export function NewInvoice({ open, nextNumber, initial, onClose, onSave }: Props) {
  const [client, setClient] = useState(CLIENTS[0].name)
  const [issued, setIssued] = useState(toISO(today()))
  const [terms, setTerms] = useState(30)
  const [taxRate, setTaxRate] = useState(0)
  const [items, setItems] = useState<LineItem[]>([blankItem()])
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setClient(initial?.client ?? CLIENTS[0].name)
    setIssued(toISO(today()))
    setTerms(30)
    setTaxRate(initial?.taxRate ?? 0)
    setItems(initial ? initial.items.map((i) => ({ ...i })) : [blankItem()])
    setNotes(initial?.notes ?? '')
    setError('')
  }, [open, initial])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const sub = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
  const grand = sub + sub * taxRate
  const due = toISO(addDays(parseISO(issued), terms))

  const update = (idx: number, patch: Partial<LineItem>) => setItems((list) => list.map((it, i) => (i === idx ? { ...it, ...patch } : it)))

  const submit = (send: boolean) => {
    const clean = items.filter((i) => i.description.trim() && i.quantity > 0)
    if (clean.length === 0) {
      setError('Add at least one line item with a description and quantity.')
      return
    }
    const c = CLIENTS.find((x) => x.name === client)!
    onSave({
      number: nextNumber,
      client: c.name,
      email: c.email,
      issued,
      due,
      status: send ? 'sent' : 'draft',
      items: clean.map((i) => ({ ...i, description: i.description.trim() })),
      taxRate,
      notes: notes.trim() || undefined,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-stone-900/30 p-4 sm:p-10">
      <div role="dialog" aria-modal="true" aria-labelledby="new-title" className="w-full max-w-2xl rounded-lg bg-white shadow-xl">
        <header className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <h2 id="new-title" className="text-base font-semibold text-stone-900">
            New invoice <span className="ml-1 font-mono text-sm font-normal text-stone-500">{nextNumber}</span>
          </h2>
          <button type="button" onClick={onClose} className="rounded p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700" aria-label="Close">
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        </header>

        <div className="space-y-6 px-6 py-5">
          <div className="grid gap-4 sm:grid-cols-4">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-medium text-stone-600">Client</span>
              <select value={client} onChange={(e) => setClient(e.target.value)} className={field}>
                {CLIENTS.map((c) => (
                  <option key={c.name}>{c.name}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-stone-600">Issue date</span>
              <input type="date" value={issued} onChange={(e) => e.target.value && setIssued(e.target.value)} className={field} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-stone-600">Terms</span>
              <select value={terms} onChange={(e) => setTerms(Number(e.target.value))} className={field}>
                <option value={0}>Due on receipt</option>
                <option value={14}>Net 14</option>
                <option value={30}>Net 30</option>
                <option value={45}>Net 45</option>
                <option value={60}>Net 60</option>
              </select>
            </label>
          </div>

          <div>
            <div className="mb-1 grid grid-cols-[1fr_4.5rem_7rem_6rem_2rem] gap-2 text-xs font-medium text-stone-600">
              <span>Description</span>
              <span className="text-right">Qty</span>
              <span className="text-right">Rate</span>
              <span className="text-right">Amount</span>
              <span />
            </div>
            <div className="space-y-2">
              {items.map((it, i) => (
                <div key={i} className="grid grid-cols-[1fr_4.5rem_7rem_6rem_2rem] items-center gap-2">
                  <input
                    value={it.description}
                    onChange={(e) => update(i, { description: e.target.value })}
                    placeholder="What you did"
                    aria-label={`Line ${i + 1} description`}
                    className={field}
                    autoFocus={i === 0 && !initial}
                  />
                  <input
                    type="number"
                    min={0}
                    value={it.quantity}
                    onChange={(e) => update(i, { quantity: Math.max(0, Number(e.target.value)) })}
                    aria-label={`Line ${i + 1} quantity`}
                    className={`${field} text-right tabular-nums`}
                  />
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={it.unitPrice}
                    onChange={(e) => update(i, { unitPrice: Math.max(0, Number(e.target.value)) })}
                    aria-label={`Line ${i + 1} rate`}
                    className={`${field} text-right tabular-nums`}
                  />
                  <span className="text-right text-sm text-stone-700 tabular-nums">{fmtMoney(it.quantity * it.unitPrice)}</span>
                  <button
                    type="button"
                    onClick={() => setItems((l) => (l.length > 1 ? l.filter((_, j) => j !== i) : [blankItem()]))}
                    className="rounded p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                    aria-label={`Remove line ${i + 1}`}
                  >
                    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M4 4l8 8M12 4l-8 8" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setItems((l) => [...l, blankItem()])} className="mt-2 text-sm font-medium text-teal-700 hover:text-teal-900">
              + Add line
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-stone-600">Notes for the client</span>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Payment instructions, PO number…" className={field} />
            </label>
            <dl className="space-y-1.5 self-end text-sm tabular-nums">
              <div className="flex justify-between">
                <dt className="text-stone-500">Subtotal</dt>
                <dd className="text-stone-900">{fmtMoney(sub)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-stone-500">
                  Tax{' '}
                  <select value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} className="ml-1 rounded border border-stone-300 px-1 py-0.5 text-xs" aria-label="Tax rate">
                    <option value={0}>None</option>
                    <option value={0.05}>5%</option>
                    <option value={0.08}>8%</option>
                    <option value={0.1}>10%</option>
                  </select>
                </dt>
                <dd className="text-stone-900">{fmtMoney(sub * taxRate)}</dd>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-2 font-medium">
                <dt className="text-stone-900">Total</dt>
                <dd className="text-stone-900">{fmtMoney(grand)}</dd>
              </div>
            </dl>
          </div>

          {error && <p className="text-sm text-rose-700">{error}</p>}
        </div>

        <footer className="flex items-center justify-end gap-2 border-t border-stone-200 px-6 py-4">
          <button type="button" onClick={onClose} className="rounded-md px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-100">
            Cancel
          </button>
          <button type="button" onClick={() => submit(false)} className="rounded-md border border-stone-300 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-50">
            Save draft
          </button>
          <button type="button" onClick={() => submit(true)} className="rounded-md bg-stone-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-stone-700">
            Save and send
          </button>
        </footer>
      </div>
    </div>
  )
}
