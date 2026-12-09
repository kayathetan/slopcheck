export type StoredStatus = 'draft' | 'sent' | 'paid' | 'void'
export type Status = StoredStatus | 'overdue'

export interface LineItem {
  description: string
  quantity: number
  unitPrice: number
}

export interface Invoice {
  id: string
  number: string
  client: string
  email: string
  issued: string // YYYY-MM-DD
  due: string
  paidOn?: string
  status: StoredStatus
  items: LineItem[]
  taxRate: number
  notes?: string
}

export const CLIENTS: { name: string; email: string }[] = [
  { name: 'Halden & Rowe', email: 'accounts@haldenrowe.com' },
  { name: 'Northwind Studio', email: 'billing@northwind.studio' },
  { name: 'Pellucid Labs', email: 'ap@pellucid.io' },
  { name: 'Marrow Coffee Co.', email: 'finance@marrowcoffee.com' },
  { name: 'Ostrander Legal', email: 'payables@ostranderlegal.com' },
  { name: 'Quill Bicycles', email: 'hello@quillbikes.co' },
  { name: 'Sable Architecture', email: 'office@sablearch.com' },
  { name: 'Tidewater Clinic', email: 'admin@tidewaterclinic.org' },
  { name: 'Vantage Freight', email: 'ap@vantagefreight.com' },
  { name: 'Wren Botanicals', email: 'orders@wrenbotanicals.com' },
]

const SERVICES: [string, number][] = [
  ['Brand identity system', 4800],
  ['Website design — discovery', 2200],
  ['Website build (per page)', 650],
  ['Content migration', 900],
  ['Monthly retainer', 3500],
  ['Hosting & maintenance (monthly)', 240],
  ['Photography — half day', 1100],
  ['Copywriting (per hour)', 95],
  ['Design consultation (per hour)', 140],
  ['Accessibility audit', 1800],
  ['Print collateral', 760],
  ['Email template set', 1250],
]

export function today(): Date {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export function toISO(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 86_400_000)
}

export function subtotal(inv: Invoice): number {
  return inv.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
}

export function total(inv: Invoice): number {
  const sub = subtotal(inv)
  return Math.round((sub + sub * inv.taxRate) * 100) / 100
}

export function statusOf(inv: Invoice, now = today()): Status {
  if (inv.status === 'sent' && parseISO(inv.due) < now) return 'overdue'
  return inv.status
}

/** Small deterministic PRNG so the sample data is stable across reloads. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function generateInvoices(count = 64): Invoice[] {
  const rand = mulberry32(20261206)
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)]
  const now = today()
  const out: Invoice[] = []

  for (let i = 0; i < count; i++) {
    // Spread issue dates across the last ~11 months, oldest first.
    const ageDays = Math.floor(((count - i) / count) * 330 + rand() * 10)
    const issued = addDays(now, -ageDays)
    const terms = pick([14, 30, 30, 30, 45])
    const due = addDays(issued, terms)
    const client = pick(CLIENTS)

    const itemCount = 1 + Math.floor(rand() * 3)
    const items: LineItem[] = []
    for (let j = 0; j < itemCount; j++) {
      const [description, price] = pick(SERVICES)
      const hourly = description.includes('per hour')
      const perPage = description.includes('per page')
      items.push({
        description,
        quantity: hourly ? 4 + Math.floor(rand() * 20) : perPage ? 3 + Math.floor(rand() * 6) : 1,
        unitPrice: price,
      })
    }

    let status: StoredStatus
    let paidOn: string | undefined
    const r = rand()
    if (ageDays < 6 && r < 0.5) {
      status = 'draft'
    } else if (r < 0.04) {
      status = 'void'
    } else if (due >= now) {
      // Not yet due: some paid early, most still open.
      status = r < 0.3 ? 'paid' : 'sent'
    } else {
      // Past due: most paid, a handful slipping.
      status = r < 0.86 ? 'paid' : 'sent'
    }
    if (status === 'paid') {
      const lag = Math.floor(rand() * (terms + 12))
      const p = addDays(issued, Math.max(2, lag))
      paidOn = toISO(p > now ? now : p)
    }

    out.push({
      id: `inv_${i + 1}`,
      number: `INV-${String(1040 + i).padStart(4, '0')}`,
      client: client.name,
      email: client.email,
      issued: toISO(issued),
      due: toISO(due),
      paidOn,
      status,
      items,
      taxRate: pick([0, 0.08, 0.08, 0.1]),
    })
  }
  return out
}
