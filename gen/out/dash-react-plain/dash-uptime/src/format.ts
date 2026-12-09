export function fmtPct(r: number | null) {
  if (r == null) return '—'
  if (r >= 1) return '100%'
  // Floor so 99.9996% never rounds up to a misleading 100.000%.
  return `${(Math.floor(r * 100_000) / 1000).toFixed(3)}%`
}

export function fmtMs(ms: number | null) {
  if (ms == null) return '—'
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`
  return `${Math.round(ms)} ms`
}

export function fmtDuration(min: number) {
  if (min < 1) return '<1m'
  const d = Math.floor(min / 1440)
  const h = Math.floor((min % 1440) / 60)
  const m = Math.round(min % 60)
  if (d) return h ? `${d}d ${h}h` : `${d}d`
  if (h) return m ? `${h}h ${m}m` : `${h}h`
  return `${m}m`
}

export function fmtAgo(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 48) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

const dateTime = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
const date = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })
const time = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' })
const timeSec = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })

export const fmtDateTime = (t: number) => dateTime.format(t)
export const fmtDate = (t: number) => date.format(t)
export const fmtTime = (t: number) => time.format(t)
export const fmtTimeSec = (t: number) => timeSec.format(t)
