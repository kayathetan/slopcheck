export function duration(min: number): string {
  const m = Math.abs(Math.round(min))
  if (m < 60) return `${m}m`
  if (m < 60 * 24) {
    const h = Math.floor(m / 60)
    const r = m % 60
    return r ? `${h}h ${r}m` : `${h}h`
  }
  const d = Math.floor(m / (60 * 24))
  const h = Math.floor((m % (60 * 24)) / 60)
  return h ? `${d}d ${h}h` : `${d}d`
}

export function ago(min: number): string {
  if (min < 1) return 'just now'
  return `${duration(min)} ago`
}

export const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
export const longDate = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
})
export const num = new Intl.NumberFormat('en-US')

export function median(xs: number[]): number {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}
