// Sample portfolio data. Price histories are generated from a seeded random
// walk run backwards from today's price, so every reload shows the same numbers
// and each series ends on the quoted price.

export type AssetClass = 'US equity' | 'International equity' | 'Fixed income' | 'Real assets' | 'Cash'

export const ASSET_CLASSES: AssetClass[] = [
  'US equity',
  'International equity',
  'Fixed income',
  'Real assets',
  'Cash',
]

export const CLASS_COLOR: Record<AssetClass, string> = {
  'US equity': '#1f3a5f',
  'International equity': '#4f7cac',
  'Fixed income': '#b08d57',
  'Real assets': '#8a5a44',
  Cash: '#a8a29e',
}

/** Target weights, in percent. */
export const TARGETS: Record<AssetClass, number> = {
  'US equity': 50,
  'International equity': 20,
  'Fixed income': 22,
  'Real assets': 5,
  Cash: 3,
}

/** Drift (in percentage points) at which a class is flagged for rebalancing. */
export const DRIFT_BAND = 5

export interface HoldingSpec {
  symbol: string
  name: string
  assetClass: AssetClass
  shares: number
  avgCost: number
  price: number
  /** Annualised drift and volatility used to generate history. */
  mu: number
  sigma: number
  /** Sensitivity to the shared market factor, 0..1. */
  beta: number
}

const SPECS: HoldingSpec[] = [
  { symbol: 'VTI', name: 'Vanguard Total Stock Market ETF', assetClass: 'US equity', shares: 412, avgCost: 198.4, price: 318.62, mu: 0.13, sigma: 0.16, beta: 0.95 },
  { symbol: 'MSFT', name: 'Microsoft', assetClass: 'US equity', shares: 60, avgCost: 288.75, price: 468.2, mu: 0.15, sigma: 0.24, beta: 0.75 },
  { symbol: 'AAPL', name: 'Apple', assetClass: 'US equity', shares: 85, avgCost: 142.1, price: 241.35, mu: 0.12, sigma: 0.26, beta: 0.7 },
  { symbol: 'NVDA', name: 'NVIDIA', assetClass: 'US equity', shares: 120, avgCost: 48.3, price: 171.45, mu: 0.35, sigma: 0.48, beta: 0.6 },
  { symbol: 'BRK.B', name: 'Berkshire Hathaway Cl B', assetClass: 'US equity', shares: 40, avgCost: 351.2, price: 492.8, mu: 0.1, sigma: 0.15, beta: 0.7 },
  { symbol: 'VXUS', name: 'Vanguard Total Intl Stock ETF', assetClass: 'International equity', shares: 640, avgCost: 55.1, price: 71.84, mu: 0.09, sigma: 0.15, beta: 0.8 },
  { symbol: 'ASML', name: 'ASML Holding', assetClass: 'International equity', shares: 18, avgCost: 612, price: 884.5, mu: 0.14, sigma: 0.34, beta: 0.6 },
  { symbol: 'BND', name: 'Vanguard Total Bond Market ETF', assetClass: 'Fixed income', shares: 520, avgCost: 74.9, price: 73.62, mu: 0.01, sigma: 0.06, beta: 0.1 },
  { symbol: 'TIP', name: 'iShares TIPS Bond ETF', assetClass: 'Fixed income', shares: 210, avgCost: 108.3, price: 111.05, mu: 0.02, sigma: 0.05, beta: 0.05 },
  { symbol: 'VNQ', name: 'Vanguard Real Estate ETF', assetClass: 'Real assets', shares: 150, avgCost: 84.6, price: 92.18, mu: 0.05, sigma: 0.2, beta: 0.6 },
  { symbol: 'GLD', name: 'SPDR Gold Shares', assetClass: 'Real assets', shares: 30, avgCost: 176.4, price: 268.9, mu: 0.18, sigma: 0.15, beta: 0.05 },
]

export const CASH = 14_820.55

export const ACCOUNT = {
  name: 'Joint brokerage',
  number: '•••• 4821',
  benchmark: '70/30 global blend',
}

/** Last close the data reflects. */
export const AS_OF = new Date(2026, 11, 4)

const DAYS = 504 // roughly two years of trading days

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

function normals(seed: number, n: number) {
  const rng = mulberry32(seed)
  const out = new Array<number>(n)
  for (let i = 0; i < n; i++) {
    const u = Math.max(rng(), 1e-12)
    const v = rng()
    out[i] = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }
  return out
}

function tradingDays(end: Date, count: number) {
  const out: Date[] = []
  const d = new Date(end)
  while (out.length < count) {
    const dow = d.getDay()
    if (dow !== 0 && dow !== 6) out.push(new Date(d))
    d.setDate(d.getDate() - 1)
  }
  return out.reverse()
}

/** Walk backwards from `last` so the series ends exactly on it. */
function walk(last: number, mu: number, sigma: number, shocks: number[]) {
  const dMu = mu / 252
  const dSig = sigma / Math.sqrt(252)
  const out = new Array<number>(shocks.length)
  out[shocks.length - 1] = last
  for (let i = shocks.length - 1; i > 0; i--) {
    out[i - 1] = out[i] / Math.exp(dMu - (dSig * dSig) / 2 + dSig * shocks[i])
  }
  return out
}

export const DATES = tradingDays(AS_OF, DAYS)

const market = normals(20261204, DAYS)

export interface Holding extends HoldingSpec {
  history: number[]
  value: number
  cost: number
  gain: number
  gainPct: number
  dayChange: number
  dayPct: number
}

export const HOLDINGS: Holding[] = SPECS.map((s) => {
  const idio = normals(hash(s.symbol), DAYS)
  const b = s.beta
  const shocks = idio.map((e, i) => b * market[i] + Math.sqrt(1 - b * b) * e)
  const history = walk(s.price, s.mu, s.sigma, shocks)
  const prev = history[history.length - 2]
  const value = s.shares * s.price
  const cost = s.shares * s.avgCost
  return {
    ...s,
    history,
    value,
    cost,
    gain: value - cost,
    gainPct: (value - cost) / cost,
    dayChange: s.shares * (s.price - prev),
    dayPct: s.price / prev - 1,
  }
})

/** Portfolio value per day: holdings at constant share counts plus cash. */
export const PORTFOLIO: number[] = DATES.map((_, i) =>
  HOLDINGS.reduce((sum, h) => sum + h.shares * h.history[i], CASH),
)

/** Benchmark index levels (arbitrary base); rescale before plotting. */
export const BENCHMARK: number[] = walk(
  1000,
  0.085,
  0.11,
  normals(777, DAYS).map((e, i) => 0.92 * market[i] + Math.sqrt(1 - 0.92 ** 2) * e),
)

export type RangeKey = '1M' | '3M' | 'YTD' | '1Y' | 'All'
export const RANGES: RangeKey[] = ['1M', '3M', 'YTD', '1Y', 'All']

/** Index into DATES where a range starts (the prior close is the base). */
export function rangeStart(r: RangeKey) {
  const last = DATES.length - 1
  switch (r) {
    case '1M':
      return last - 21
    case '3M':
      return last - 63
    case '1Y':
      return last - 252
    case 'All':
      return 0
    case 'YTD': {
      const firstThisYear = DATES.findIndex((d) => d.getFullYear() === AS_OF.getFullYear())
      return Math.max(0, firstThisYear - 1)
    }
  }
}

export interface Activity {
  date: Date
  kind: 'Buy' | 'Sell' | 'Dividend' | 'Deposit' | 'Interest'
  symbol?: string
  detail: string
  amount: number
}

export const ACTIVITY: Activity[] = [
  { date: new Date(2026, 11, 3), kind: 'Dividend', symbol: 'BND', detail: '520 sh × $0.2214', amount: 115.13 },
  { date: new Date(2026, 11, 1), kind: 'Deposit', detail: 'Transfer from checking ••0937', amount: 2500 },
  { date: new Date(2026, 11, 1), kind: 'Dividend', symbol: 'TIP', detail: '210 sh × $0.3105', amount: 65.21 },
  { date: new Date(2026, 10, 28), kind: 'Interest', detail: 'Cash sweep, November', amount: 41.87 },
  { date: new Date(2026, 10, 20), kind: 'Buy', symbol: 'VXUS', detail: '40 sh @ $70.92', amount: -2836.8 },
  { date: new Date(2026, 10, 13), kind: 'Dividend', symbol: 'AAPL', detail: '85 sh × $0.26', amount: 22.1 },
  { date: new Date(2026, 10, 6), kind: 'Sell', symbol: 'NVDA', detail: '15 sh @ $182.10', amount: 2731.5 },
  { date: new Date(2026, 10, 3), kind: 'Deposit', detail: 'Transfer from checking ••0937', amount: 2500 },
  { date: new Date(2026, 9, 30), kind: 'Buy', symbol: 'BND', detail: '35 sh @ $73.40', amount: -2569.0 },
  { date: new Date(2026, 9, 1), kind: 'Dividend', symbol: 'VTI', detail: '412 sh × $0.9124', amount: 375.91 },
]

/** Dividends and interest received per month, oldest first. */
export const INCOME: { month: Date; amount: number }[] = [
  [2025, 11, 1182.4],
  [2026, 0, 236.9],
  [2026, 1, 251.3],
  [2026, 2, 968.7],
  [2026, 3, 244.1],
  [2026, 4, 262.8],
  [2026, 5, 1041.2],
  [2026, 6, 249.5],
  [2026, 7, 270.4],
  [2026, 8, 1013.9],
  [2026, 9, 618.6],
  [2026, 10, 286.3],
].map(([y, m, amount]) => ({ month: new Date(y, m, 1), amount }))
