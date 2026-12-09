import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react'
import { type Invoice, addDays, daysBetween, generateInvoices, parseISO, statusOf, toISO, today, total } from './data'
import { fmtMoneyRound } from './format'
import { AgingPanel, MonthlyChart } from './components/Charts'
import { type Filter, InvoiceTable } from './components/InvoiceTable'
import { InvoiceDrawer } from './components/InvoiceDrawer'
import { NewInvoice } from './components/NewInvoice'

const STORAGE_KEY = 'invoices:v1'

function load(): Invoice[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Invoice[]
  } catch {
    /* fall through to sample data */
  }
  return generateInvoices()
}

function Stat({ label, value, detail, tone }: { label: string; value: string; detail: ReactNode; tone?: 'bad' }) {
  return (
    <div className="px-5 py-4">
      <dt className="text-xs font-medium text-stone-500">{label}</dt>
      <dd className={`mt-1 text-2xl font-semibold tracking-tight tabular-nums ${tone === 'bad' ? 'text-rose-700' : 'text-stone-900'}`}>{value}</dd>
      <dd className="mt-0.5 text-xs text-stone-500">{detail}</dd>
    </div>
  )
}

export default function App() {
  const [invoices, setInvoices] = useState<Invoice[]>(load)
  const [filter, setFilter] = useState<Filter>('all')
  const [openId, setOpenId] = useState<string | null>(null)
  const [composer, setComposer] = useState<{ open: boolean; from: Invoice | null }>({ open: false, from: null })
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices))
  }, [invoices])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const stats = useMemo(() => {
    const now = today()
    let outstanding = 0
    let outstandingN = 0
    let overdue = 0
    let overdueN = 0
    let collected30 = 0
    let collectedPrev = 0
    let payDays = 0
    let payN = 0
    for (const inv of invoices) {
      const s = statusOf(inv, now)
      const amt = total(inv)
      if (s === 'sent' || s === 'overdue') {
        outstanding += amt
        outstandingN++
      }
      if (s === 'overdue') {
        overdue += amt
        overdueN++
      }
      if (s === 'paid' && inv.paidOn) {
        const ago = daysBetween(parseISO(inv.paidOn), now)
        if (ago < 30) collected30 += amt
        else if (ago < 60) collectedPrev += amt
        if (ago < 90) {
          payDays += daysBetween(parseISO(inv.issued), parseISO(inv.paidOn))
          payN++
        }
      }
    }
    const change = collectedPrev > 0 ? (collected30 - collectedPrev) / collectedPrev : null
    return { outstanding, outstandingN, overdue, overdueN, collected30, change, avgDays: payN ? Math.round(payDays / payN) : null }
  }, [invoices])

  const nextNumber = useMemo(() => {
    const max = invoices.reduce((m, i) => Math.max(m, Number(i.number.replace(/\D/g, '')) || 0), 1000)
    return `INV-${String(max + 1).padStart(4, '0')}`
  }, [invoices])

  const patch = useCallback((id: string, p: Partial<Invoice>) => {
    setInvoices((list) => list.map((i) => (i.id === id ? { ...i, ...p } : i)))
  }, [])

  const numberOf = (id: string) => invoices.find((i) => i.id === id)?.number ?? ''
  const closeDrawer = useCallback(() => setOpenId(null), [])
  const closeComposer = useCallback(() => setComposer({ open: false, from: null }), [])

  const resetData = () => {
    if (!confirm('Replace all invoices with the sample data? Your changes will be lost.')) return
    setInvoices(generateInvoices())
    setOpenId(null)
    setToast('Sample data restored')
  }

  const openInvoice = invoices.find((i) => i.id === openId) ?? null

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-lg font-semibold">Invoices</h1>
            <p className="text-sm text-stone-500">
              {new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(today())}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={resetData} className="hidden rounded-md px-3 py-2 text-sm text-stone-500 hover:bg-stone-100 hover:text-stone-800 sm:block">
              Reset sample data
            </button>
            <button
              type="button"
              onClick={() => setComposer({ open: true, from: null })}
              className="rounded-md bg-stone-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-stone-700"
            >
              New invoice
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <dl className="grid grid-cols-2 divide-stone-200 rounded-lg border border-stone-200 bg-white lg:grid-cols-4 lg:divide-x [&>*:nth-child(-n+2)]:border-b [&>*:nth-child(-n+2)]:border-stone-200 lg:[&>*:nth-child(-n+2)]:border-b-0">
          <Stat label="Outstanding" value={fmtMoneyRound(stats.outstanding)} detail={`${stats.outstandingN} open invoice${stats.outstandingN === 1 ? '' : 's'}`} />
          <Stat
            label="Overdue"
            value={fmtMoneyRound(stats.overdue)}
            tone={stats.overdue > 0 ? 'bad' : undefined}
            detail={
              stats.overdueN > 0 ? (
                <button type="button" onClick={() => setFilter('overdue')} className="underline decoration-stone-300 underline-offset-2 hover:text-stone-800">
                  {stats.overdueN} need{stats.overdueN === 1 ? 's' : ''} follow-up
                </button>
              ) : (
                'Nothing late'
              )
            }
          />
          <Stat
            label="Collected, last 30 days"
            value={fmtMoneyRound(stats.collected30)}
            detail={
              stats.change === null ? (
                'No payments the 30 days before'
              ) : (
                <span>
                  <span className={stats.change >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                    {stats.change >= 0 ? '+' : ''}
                    {Math.round(stats.change * 100)}%
                  </span>{' '}
                  vs. previous 30 days
                </span>
              )
            }
          />
          <Stat label="Average time to pay" value={stats.avgDays === null ? '—' : `${stats.avgDays} days`} detail="Invoices paid in the last 90 days" />
        </dl>

        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <section className="rounded-lg border border-stone-200 bg-white p-5">
            <MonthlyChart invoices={invoices} />
          </section>
          <section className="rounded-lg border border-stone-200 bg-white p-5">
            <AgingPanel invoices={invoices} onSelectBucket={(late) => setFilter(late ? 'overdue' : 'sent')} />
          </section>
        </div>

        <InvoiceTable invoices={invoices} filter={filter} onFilter={setFilter} onOpen={setOpenId} />
      </main>

      <InvoiceDrawer
        invoice={openInvoice}
        onClose={closeDrawer}
        onMarkPaid={(id) => {
          patch(id, { status: 'paid', paidOn: toISO(today()) })
          setToast(`${numberOf(id)} marked as paid`)
        }}
        onSend={(id) => {
          const inv = invoices.find((i) => i.id === id)!
          const terms = daysBetween(parseISO(inv.issued), parseISO(inv.due))
          const issued = today()
          patch(id, { status: 'sent', issued: toISO(issued), due: toISO(addDays(issued, terms)) })
          setToast(`${inv.number} sent to ${inv.email}`)
        }}
        onVoid={(id) => {
          if (!confirm(`Void ${numberOf(id)}? This can’t be undone.`)) return
          patch(id, { status: 'void' })
          setToast(`${numberOf(id)} voided`)
        }}
        onDuplicate={(id) => {
          setOpenId(null)
          setComposer({ open: true, from: invoices.find((i) => i.id === id) ?? null })
        }}
      />

      <NewInvoice
        open={composer.open}
        initial={composer.from}
        nextNumber={nextNumber}
        onClose={closeComposer}
        onSave={(inv) => {
          const id = `inv_${Date.now()}`
          setInvoices((list) => [...list, { ...inv, id }])
          setComposer({ open: false, from: null })
          setFilter('all')
          setOpenId(id)
          setToast(inv.status === 'sent' ? `${inv.number} sent to ${inv.email}` : `${inv.number} saved as draft`)
        }}
      />

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center">
        {toast && <div className="rounded-md bg-stone-900 px-4 py-2 text-sm text-white shadow-lg">{toast}</div>}
      </div>
    </div>
  )
}
