import { useEffect, useRef } from 'react'
import { type Invoice, daysBetween, parseISO, statusOf, subtotal, today, total } from '../data'
import { fmtDate, fmtMoney } from '../format'
import { StatusBadge } from './StatusBadge'

interface Props {
  invoice: Invoice | null
  onClose: () => void
  onMarkPaid: (id: string) => void
  onSend: (id: string) => void
  onVoid: (id: string) => void
  onDuplicate: (id: string) => void
}

export function InvoiceDrawer({ invoice, onClose, onMarkPaid, onSend, onVoid, onDuplicate }: Props) {
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!invoice) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    panel.current?.focus()
    return () => window.removeEventListener('keydown', onKey)
  }, [invoice, onClose])

  if (!invoice) return null

  const now = today()
  const status = statusOf(invoice, now)
  const sub = subtotal(invoice)
  const tax = total(invoice) - sub
  const late = daysBetween(parseISO(invoice.due), now)

  let timeline: string
  if (status === 'paid' && invoice.paidOn) {
    const d = daysBetween(parseISO(invoice.issued), parseISO(invoice.paidOn))
    timeline = `Paid ${fmtDate(invoice.paidOn)}, ${d} day${d === 1 ? '' : 's'} after issue.`
  } else if (status === 'overdue') {
    timeline = `${late} day${late === 1 ? '' : 's'} past due.`
  } else if (status === 'sent') {
    timeline = late === 0 ? 'Due today.' : `Due in ${-late} day${late === -1 ? '' : 's'}.`
  } else if (status === 'draft') {
    timeline = 'Not sent yet. The client can’t see this invoice.'
  } else {
    timeline = 'Voided. Excluded from all totals.'
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-stone-900/20" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        className="relative flex h-full w-full max-w-md flex-col bg-white shadow-xl outline-none"
      >
        <header className="flex items-start justify-between border-b border-stone-200 px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 id="drawer-title" className="font-mono text-sm font-medium text-stone-900">
                {invoice.number}
              </h2>
              <StatusBadge status={status} />
            </div>
            <p className="mt-1 text-sm text-stone-500">{timeline}</p>
          </div>
          <button type="button" onClick={onClose} className="-mr-2 rounded p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-700" aria-label="Close">
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <p className="text-3xl font-semibold tracking-tight text-stone-900 tabular-nums">{fmtMoney(total(invoice))}</p>

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div className="col-span-2">
              <dt className="text-xs text-stone-500">Bill to</dt>
              <dd className="text-stone-900">{invoice.client}</dd>
              <dd className="text-stone-500">{invoice.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Issued</dt>
              <dd className="text-stone-900 tabular-nums">{fmtDate(invoice.issued)}</dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Due</dt>
              <dd className={`tabular-nums ${status === 'overdue' ? 'text-rose-700' : 'text-stone-900'}`}>{fmtDate(invoice.due)}</dd>
            </div>
          </dl>

          <table className="mt-6 w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs text-stone-500">
                <th className="py-2 text-left font-medium">Item</th>
                <th className="py-2 text-right font-medium">Qty</th>
                <th className="py-2 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((it, i) => (
                <tr key={i} className="border-b border-stone-100">
                  <td className="py-2.5 pr-2 text-stone-900">
                    {it.description}
                    {it.quantity > 1 && <div className="text-xs text-stone-500 tabular-nums">{fmtMoney(it.unitPrice)} each</div>}
                  </td>
                  <td className="py-2.5 text-right align-top text-stone-500 tabular-nums">{it.quantity}</td>
                  <td className="py-2.5 text-right align-top text-stone-900 tabular-nums">{fmtMoney(it.quantity * it.unitPrice)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="tabular-nums">
              <tr>
                <td colSpan={2} className="pt-3 text-right text-stone-500">Subtotal</td>
                <td className="pt-3 text-right text-stone-900">{fmtMoney(sub)}</td>
              </tr>
              {invoice.taxRate > 0 && (
                <tr>
                  <td colSpan={2} className="pt-1 text-right text-stone-500">Tax ({Math.round(invoice.taxRate * 100)}%)</td>
                  <td className="pt-1 text-right text-stone-900">{fmtMoney(tax)}</td>
                </tr>
              )}
              <tr>
                <td colSpan={2} className="pt-2 text-right font-medium text-stone-900">Total</td>
                <td className="pt-2 text-right font-medium text-stone-900">{fmtMoney(total(invoice))}</td>
              </tr>
            </tfoot>
          </table>

          {invoice.notes && (
            <div className="mt-6">
              <h3 className="text-xs text-stone-500">Notes</h3>
              <p className="mt-1 text-sm whitespace-pre-line text-stone-700">{invoice.notes}</p>
            </div>
          )}
        </div>

        <footer className="flex flex-wrap items-center gap-2 border-t border-stone-200 px-6 py-4">
          {status === 'draft' && (
            <button type="button" onClick={() => onSend(invoice.id)} className="rounded-md bg-stone-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-stone-700">
              Send invoice
            </button>
          )}
          {(status === 'sent' || status === 'overdue') && (
            <button type="button" onClick={() => onMarkPaid(invoice.id)} className="rounded-md bg-teal-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-teal-800">
              Mark as paid
            </button>
          )}
          <button type="button" onClick={() => onDuplicate(invoice.id)} className="rounded-md border border-stone-300 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-50">
            Duplicate
          </button>
          {status !== 'paid' && status !== 'void' && (
            <button type="button" onClick={() => onVoid(invoice.id)} className="ml-auto rounded-md px-3 py-1.5 text-sm text-rose-700 hover:bg-rose-50">
              Void
            </button>
          )}
        </footer>
      </div>
    </div>
  )
}
