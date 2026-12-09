export type CategoryId =
  | 'housing'
  | 'groceries'
  | 'dining'
  | 'transport'
  | 'utilities'
  | 'health'
  | 'shopping'
  | 'fun'

export type Category = {
  id: CategoryId
  name: string
  color: string
}

export const CATEGORIES: Category[] = [
  { id: 'housing', name: 'Housing', color: '#57534e' },
  { id: 'groceries', name: 'Groceries', color: '#4d7c0f' },
  { id: 'dining', name: 'Eating out', color: '#c2410c' },
  { id: 'transport', name: 'Transport', color: '#0369a1' },
  { id: 'utilities', name: 'Bills', color: '#7c3aed' },
  { id: 'health', name: 'Health', color: '#be123c' },
  { id: 'shopping', name: 'Shopping', color: '#a16207' },
  { id: 'fun', name: 'Fun', color: '#0f766e' },
]

export const categoryById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<
  CategoryId,
  Category
>

export type Transaction = {
  id: string
  date: string // YYYY-MM-DD
  description: string
  amount: number // positive number
  kind: 'expense' | 'income'
  category: CategoryId | null // null for income
}

export type Budgets = Record<CategoryId, number>

export const DEFAULT_BUDGETS: Budgets = {
  housing: 1650,
  groceries: 520,
  dining: 260,
  transport: 160,
  utilities: 240,
  health: 90,
  shopping: 200,
  fun: 150,
}

// Small deterministic PRNG so the sample data is the same on every load.
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function isoDate(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

export function daysInMonth(y: number, m: number) {
  return new Date(y, m + 1, 0).getDate()
}

const GROCERS = ['Trader Joe’s', 'Whole Foods', 'Farmers market', 'Safeway', 'Corner store']
const DINING = ['Tacos El Gordo', 'Blue Bottle', 'Pho Hoa', 'Sweetgreen', 'Pizzeria Delfina', 'Ramen Nakamura', 'Bakery']
const TRANSPORT = ['Clipper top-up', 'Lyft', 'Gas — Shell', 'Parking', 'Bike repair']
const SHOPPING = ['Uniqlo', 'Amazon', 'Hardware store', 'Bookshop', 'Target']
const FUN = ['Cinema', 'Concert tickets', 'Spotify', 'Climbing gym', 'Museum']
const HEALTH = ['Pharmacy', 'Dentist copay', 'Yoga class']

export function seedTransactions(today: Date): Transaction[] {
  const rand = mulberry32(20261207)
  const pick = <T,>(xs: T[]) => xs[Math.floor(rand() * xs.length)]
  const money = (lo: number, hi: number) => Math.round((lo + rand() * (hi - lo)) * 100) / 100
  const out: Transaction[] = []
  let n = 0
  const add = (date: string, description: string, amount: number, category: CategoryId | null) => {
    out.push({
      id: `seed-${n++}`,
      date,
      description,
      amount,
      kind: category ? 'expense' : 'income',
      category,
    })
  }

  for (let back = 4; back >= 0; back--) {
    const ref = new Date(today.getFullYear(), today.getMonth() - back, 1)
    const y = ref.getFullYear()
    const m = ref.getMonth()
    const last = back === 0 ? today.getDate() : daysInMonth(y, m)
    for (let d = 1; d <= last; d++) {
      const date = isoDate(y, m, d)
      const dow = new Date(y, m, d).getDay()
      if (d === 1) add(date, 'Rent', 1650, 'housing')
      if (d === 1 || d === 15) add(date, 'Paycheck', 2740, null)
      if (d === 4) add(date, 'Electric & gas', money(70, 125), 'utilities')
      if (d === 9) add(date, 'Internet', 65, 'utilities')
      if (d === 12) add(date, 'Phone', 45, 'utilities')
      if (d === 3) add(date, 'Spotify', 11.99, 'fun')
      if (dow === 0 || dow === 3) add(date, pick(GROCERS), money(38, 115), 'groceries')
      if (rand() < 0.32) add(date, pick(DINING), money(6, 58), 'dining')
      if (rand() < 0.3) add(date, pick(TRANSPORT), money(4, 42), 'transport')
      if (rand() < 0.1) add(date, pick(SHOPPING), money(12, 95), 'shopping')
      if (dow === 6 && rand() < 0.5) add(date, pick(FUN), money(14, 60), 'fun')
      if (rand() < 0.05) add(date, pick(HEALTH), money(12, 70), 'health')
      if (d === 20 && back % 2 === 0) add(date, 'Freelance invoice', money(400, 900), null)
    }
  }
  return out
}
