import { TODAY } from './data'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

export const money = (n: number) => usd.format(n)

export const moneyShort = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export const daysFromToday = (iso: string) =>
  Math.round((new Date(iso.length === 10 ? iso + 'T12:00' : iso).getTime() - TODAY.getTime()) / 86_400_000)

export const relative = (iso: string) => {
  const d = daysFromToday(iso)
  if (d === 0) return 'today'
  if (d === -1) return 'yesterday'
  if (d === 1) return 'tomorrow'
  return d < 0 ? `${-d}d ago` : `in ${d}d`
}
