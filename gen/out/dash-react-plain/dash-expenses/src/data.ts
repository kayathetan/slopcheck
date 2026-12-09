export type Category =
  | 'Housing'
  | 'Groceries'
  | 'Dining'
  | 'Transport'
  | 'Utilities'
  | 'Health'
  | 'Entertainment'
  | 'Shopping'
  | 'Travel'
  | 'Subscriptions'

export interface Expense {
  id: string
  date: string // YYYY-MM-DD
  merchant: string
  category: Category
  amount: number
  note?: string
}

export const CATEGORIES: Category[] = [
  'Housing',
  'Groceries',
  'Dining',
  'Transport',
  'Utilities',
  'Health',
  'Entertainment',
  'Shopping',
  'Travel',
  'Subscriptions',
]

export const CATEGORY_COLORS: Record<Category, string> = {
  Housing: '#4f46e5',
  Groceries: '#059669',
  Dining: '#ea580c',
  Transport: '#0284c7',
  Utilities: '#ca8a04',
  Health: '#db2777',
  Entertainment: '#7c3aed',
  Shopping: '#dc2626',
  Travel: '#0d9488',
  Subscriptions: '#64748b',
}

export const DEFAULT_BUDGETS: Record<Category, number> = {
  Housing: 1850,
  Groceries: 520,
  Dining: 280,
  Transport: 180,
  Utilities: 210,
  Health: 120,
  Entertainment: 120,
  Shopping: 250,
  Travel: 300,
  Subscriptions: 75,
}

// Small deterministic PRNG so the sample data is stable between reloads.
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function toISO(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10)
}

const MERCHANTS: Record<Category, string[]> = {
  Housing: ['Rent'],
  Groceries: ['Trader Joe’s', 'Whole Foods', 'Safeway', 'Farmers market', 'Costco'],
  Dining: ['Blue Bottle', 'Sweetgreen', 'Tacos El Gordo', 'Pho Hoa', 'Pizzeria Delfina', 'Chipotle'],
  Transport: ['Shell', 'Clipper card', 'Uber', 'Lyft', 'City parking'],
  Utilities: ['PG&E', 'Comcast', 'Water dept.'],
  Health: ['CVS Pharmacy', 'Equinox', 'Dental co-pay'],
  Entertainment: ['AMC Theatres', 'Steam', 'Concert tickets', 'Bowling'],
  Shopping: ['Amazon', 'Target', 'Uniqlo', 'IKEA', 'REI'],
  Travel: ['United Airlines', 'Airbnb', 'Marriott', 'Amtrak'],
  Subscriptions: ['Netflix', 'Spotify', 'iCloud', 'NYT'],
}

const SUBSCRIPTION_PRICES: Record<string, number> = {
  Netflix: 15.49,
  Spotify: 11.99,
  iCloud: 2.99,
  NYT: 17,
}

export function generateSampleData(today = new Date()): Expense[] {
  const rand = mulberry32(42)
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)]
  const between = (min: number, max: number) => Math.round((min + rand() * (max - min)) * 100) / 100

  const out: Expense[] = []
  const add = (date: Date, category: Category, merchant: string, amount: number) => {
    if (date > today) return
    out.push({ id: uid(), date: toISO(date), merchant, category, amount })
  }

  for (let back = 11; back >= 0; back--) {
    const first = new Date(today.getFullYear(), today.getMonth() - back, 1)
    const y = first.getFullYear()
    const m = first.getMonth()
    const daysInMonth = new Date(y, m + 1, 0).getDate()
    const day = (d: number) => new Date(y, m, Math.min(d, daysInMonth))
    const season = 1 + 0.12 * Math.sin((m / 12) * Math.PI * 2)

    add(day(1), 'Housing', 'Rent', 1850)
    add(day(8), 'Utilities', 'PG&E', between(70, 140) * season)
    add(day(12), 'Utilities', 'Comcast', 69.99)
    if (m % 2 === 0) add(day(20), 'Utilities', 'Water dept.', between(38, 55))

    for (const [name, price] of Object.entries(SUBSCRIPTION_PRICES)) {
      add(day(3 + name.length), 'Subscriptions', name, price)
    }
    add(day(2), 'Health', 'Equinox', 45)

    for (let d = 1; d <= daysInMonth; d++) {
      const date = day(d)
      const weekend = date.getDay() === 0 || date.getDay() === 6
      if (rand() < (weekend ? 0.45 : 0.2)) add(date, 'Groceries', pick(MERCHANTS.Groceries), between(18, 110))
      if (rand() < (weekend ? 0.55 : 0.3)) add(date, 'Dining', pick(MERCHANTS.Dining), between(6, weekend ? 72 : 28))
      if (rand() < 0.22) add(date, 'Transport', pick(MERCHANTS.Transport), between(8, 48))
      if (rand() < 0.07) add(date, 'Shopping', pick(MERCHANTS.Shopping), between(15, 140))
      if (weekend && rand() < 0.12) add(date, 'Entertainment', pick(MERCHANTS.Entertainment), between(12, 75))
      if (rand() < 0.025) add(date, 'Health', pick(['CVS Pharmacy', 'Dental co-pay']), between(10, 80))
    }

    // A few trips across the year.
    if ([2, 6, 7, 11].includes(m)) {
      add(day(14), 'Travel', 'United Airlines', between(240, 520))
      add(day(16), 'Travel', pick(['Airbnb', 'Marriott']), between(310, 780))
    }
  }

  return out
    .map((e) => ({ ...e, amount: Math.round(e.amount * 100) / 100 }))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}
