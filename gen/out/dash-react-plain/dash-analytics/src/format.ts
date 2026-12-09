import type { MetricKey } from './data'

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
const full = new Intl.NumberFormat('en')
const dayFmt = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' })
const longDayFmt = new Intl.DateTimeFormat('en', { weekday: 'short', day: 'numeric', month: 'short' })

export const fmtCompact = (n: number) => (n < 10000 ? full.format(Math.round(n)) : compact.format(n))
export const fmtFull = (n: number) => full.format(Math.round(n))
export const fmtPct = (r: number, digits = 0) => `${(r * 100).toFixed(digits)}%`
export const fmtDay = (d: Date) => dayFmt.format(d)
export const fmtLongDay = (d: Date) => longDayFmt.format(d)

export function fmtDuration(sec: number) {
  const s = Math.round(sec)
  const m = Math.floor(s / 60)
  return m ? `${m}m ${String(s % 60).padStart(2, '0')}s` : `${s}s`
}

export const METRICS: {
  key: MetricKey
  label: string
  fmt: (n: number) => string
  axis: (n: number) => string
  lowerIsBetter?: boolean
}[] = [
  { key: 'visitors', label: 'Visitors', fmt: fmtCompact, axis: (n) => compact.format(n) },
  { key: 'pageviews', label: 'Pageviews', fmt: fmtCompact, axis: (n) => compact.format(n) },
  {
    key: 'bounceRate',
    label: 'Bounce rate',
    fmt: (n) => fmtPct(n),
    axis: (n) => fmtPct(n),
    lowerIsBetter: true,
  },
  { key: 'duration', label: 'Visit duration', fmt: fmtDuration, axis: fmtDuration },
]

export function flag(code: string) {
  return String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0)))
}
