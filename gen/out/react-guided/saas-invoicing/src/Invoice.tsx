import { useEffect, useRef, useState } from 'react'

type Item = { id: number; desc: string; qty: number; rate: number }
type Status = 'draft' | 'sent' | 'viewed' | 'paid'

const STEPS: { key: Status; label: string }[] = [
  { key: 'draft', label: 'Draft' },
  { key: 'sent', label: 'Sent' },
  { key: 'viewed', label: 'Viewed' },
  { key: 'paid', label: 'Paid' },
]

const START: Item[] = [
  { id: 1, desc: 'Cover illustration, The Salt Year', qty: 1, rate: 1400 },
  { id: 2, desc: 'Revisions', qty: 6, rate: 85 },
  { id: 3, desc: 'Spot illustrations', qty: 4, rate: 220 },
]

const money = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 })

export default function Invoice() {
  const [items, setItems] = useState<Item[]>(START)
  const [status, setStatus] = useState<Status>('draft')
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const subtotal = items.reduce((s, i) => s + i.qty * i.rate, 0)
  const locked = status !== 'draft'
  const stepIndex = STEPS.findIndex((s) => s.key === status)

  function update(id: number, field: 'qty' | 'rate', value: string) {
    const n = Math.max(0, Math.min(99999, Number(value) || 0))
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, [field]: n } : i)))
  }

  function send() {
    setStatus('sent')
    timers.current.push(
      window.setTimeout(() => setStatus('viewed'), 1100),
      window.setTimeout(() => setStatus('paid'), 2500),
    )
  }

  function reset() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setItems(START)
    setStatus('draft')
  }

  const message = {
    draft: 'Change the hours or rates, then send it.',
    sent: 'Sent to accounts@fernhillpress.com with a payment link.',
    viewed: 'Fernhill Press opened the invoice.',
    paid: `Paid by bank transfer. ${money(subtotal)} arrives Friday.`,
  }[status]

  return (
    <div className="relative mx-auto w-full max-w-[34rem]">
      {/* carbon copies underneath */}
      <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-4 rotate-[2.2deg] rounded-[3px] bg-canary" />
      <div aria-hidden className="absolute inset-0 translate-x-1.5 translate-y-2 rotate-[1deg] rounded-[3px] bg-pink" />

      <div className="relative rounded-[3px] bg-sheet px-6 pb-6 pt-7 shadow-[0_1px_0_#b7c2d4,0_18px_40px_-24px_rgba(31,43,108,0.45)] sm:px-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[1.375rem] font-extrabold leading-none tracking-tight">Invoice 0042</p>
            <p className="mt-2 text-sm text-ink-soft">Maya Okafor Illustration</p>
          </div>
          <dl className="tnum grid grid-cols-[auto_auto] gap-x-3 gap-y-0.5 text-right text-sm">
            <dt className="text-ink-soft">Issued</dt>
            <dd>2 Dec 2026</dd>
            <dt className="text-ink-soft">Due</dt>
            <dd>16 Dec 2026</dd>
          </dl>
        </div>

        <p className="mt-5 text-sm">
          <span className="text-ink-soft">Bill to </span>Fernhill Press, 18 Quay Street, Bristol
        </p>

        <table className="tnum mt-5 w-full border-collapse text-sm">
          <caption className="sr-only">Line items</caption>
          <thead>
            <tr className="border-b-2 border-ink text-left">
              <th scope="col" className="pb-2 font-semibold">Item</th>
              <th scope="col" className="w-14 pb-2 text-right font-semibold">Qty</th>
              <th scope="col" className="w-20 pb-2 text-right font-semibold">Rate</th>
              <th scope="col" className="w-24 pb-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} className="border-b border-rule/70 align-baseline">
                <td className="py-2.5 pr-2 leading-snug">{i.desc}</td>
                <td className="py-1.5 text-right">
                  <input
                    type="number"
                    inputMode="numeric"
                    aria-label={`Quantity for ${i.desc}`}
                    value={i.qty}
                    disabled={locked}
                    onChange={(e) => update(i.id, 'qty', e.target.value)}
                    className="w-12 rounded-[3px] bg-paper/70 px-1.5 py-1 text-right outline-none ring-ink/40 hover:ring-1 focus-visible:ring-2 disabled:bg-transparent"
                  />
                </td>
                <td className="py-1.5 text-right">
                  <input
                    type="number"
                    inputMode="numeric"
                    aria-label={`Rate for ${i.desc}`}
                    value={i.rate}
                    disabled={locked}
                    onChange={(e) => update(i.id, 'rate', e.target.value)}
                    className="w-[4.5rem] rounded-[3px] bg-paper/70 px-1.5 py-1 text-right outline-none ring-ink/40 hover:ring-1 focus-visible:ring-2 disabled:bg-transparent"
                  />
                </td>
                <td className="py-2.5 text-right">{money(i.qty * i.rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="relative mt-4 flex items-end justify-between">
          <p className="text-sm text-ink-soft">Net 14 days</p>
          <p className="tnum text-right">
            <span className="block text-sm text-ink-soft">Total due</span>
            <span className="text-[2rem] font-extrabold leading-none tracking-tight">{money(subtotal)}</span>
          </p>

          {status === 'paid' && (
            <div
              aria-hidden
              className="stamp-in pointer-events-none absolute -top-24 left-[22%] rounded-md border-[5px] border-paid px-4 py-1 text-[2.75rem] font-black leading-none tracking-[0.06em] text-paid opacity-90 mix-blend-multiply"
            >
              PAID
            </div>
          )}
        </div>

        {/* status track: a real sequence */}
        <ol className="mt-6 grid grid-cols-4 gap-1.5" aria-label="Invoice status">
          {STEPS.map((s, idx) => (
            <li key={s.key} aria-current={idx === stepIndex ? 'step' : undefined}>
              <span
                className={`block h-1.5 rounded-full transition-colors duration-300 ${
                  idx <= stepIndex ? (status === 'paid' ? 'bg-paid' : 'bg-ink') : 'bg-rule/60'
                }`}
              />
              <span className={`mt-1.5 block text-xs ${idx === stepIndex ? 'font-semibold' : 'text-ink-soft'}`}>
                {s.label}
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rule/70 pt-4">
          <p className="min-h-[1.25rem] text-sm" role="status" aria-live="polite">
            {message}
          </p>
          {status === 'draft' ? (
            <button
              type="button"
              onClick={send}
              disabled={subtotal === 0}
              className="rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-sheet hover:bg-ink-soft disabled:opacity-40"
            >
              Send invoice
            </button>
          ) : (
            <button
              type="button"
              onClick={reset}
              disabled={status !== 'paid'}
              className="rounded-md border-2 border-ink px-4 py-2 text-sm font-semibold hover:bg-paper disabled:invisible"
            >
              Start over
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
