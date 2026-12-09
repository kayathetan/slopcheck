const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const num = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

export const money = (n: number) => usd.format(n)
export const money0 = (n: number) => usd0.format(n)
export const count = (n: number) => num.format(n)

export const signedMoney = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + usd.format(Math.abs(n))
export const signedMoney0 = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + usd0.format(Math.abs(n))

/** `r` is a ratio (0.05 → 5.00%). */
export const pct = (r: number, digits = 2) => `${(r * 100).toFixed(digits)}%`
export const signedPct = (r: number, digits = 2) =>
  (r > 0 ? '+' : r < 0 ? '−' : '') + `${Math.abs(r * 100).toFixed(digits)}%`

export function compactMoney(n: number) {
  if (Math.abs(n) >= 1000) return `$${(n / 1000).toFixed(n >= 100_000 ? 0 : 1)}k`
  return `$${Math.round(n)}`
}

export const tone = (n: number) => (n > 0 ? 'text-gain' : n < 0 ? 'text-loss' : 'text-ink-muted')

export const shortDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
export const longDate = (d: Date) =>
  d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
export const monthYear = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
