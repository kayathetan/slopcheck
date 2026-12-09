import { HOUR, type Hour, type Incident, type Monitor } from './data'

export type RangeKey = '24h' | '7d' | '30d' | '90d'

export const RANGES: Record<RangeKey, { label: string; hours: number; bucketHours: number }> = {
  '24h': { label: '24 hours', hours: 24, bucketHours: 1 },
  '7d': { label: '7 days', hours: 168, bucketHours: 4 },
  '30d': { label: '30 days', hours: 720, bucketHours: 24 },
  '90d': { label: '90 days', hours: 2160, bucketHours: 24 },
}

export interface Bucket {
  start: number
  end: number
  downMin: number
  minutes: number
  degraded: boolean
  latency: number | null
}

export interface Summary {
  buckets: Bucket[]
  from: number
  uptime: number | null
  downMin: number
  minutes: number
  avgLatency: number | null
  p95Latency: number | null
  incidents: Incident[]
  last24: (number | null)[]
}

export function summarize(m: Monitor, range: RangeKey, now: number): Summary {
  const r = RANGES[range]
  const hours = m.hours.slice(-r.hours)
  const buckets: Bucket[] = []
  for (let i = 0; i < hours.length; i += r.bucketHours) {
    buckets.push(toBucket(hours.slice(i, i + r.bucketHours)))
  }
  const live = hours.filter((h) => !h.paused)
  const downMin = live.reduce((s, h) => s + h.downMin, 0)
  const minutes = live.length * 60
  const lat = live.map((h) => h.latency).filter((v): v is number => v != null).sort((a, b) => a - b)
  const from = hours[0].t
  return {
    buckets,
    from,
    uptime: minutes ? 1 - downMin / minutes : null,
    downMin,
    minutes,
    avgLatency: lat.length ? lat.reduce((s, v) => s + v, 0) / lat.length : null,
    p95Latency: lat.length ? lat[Math.min(lat.length - 1, Math.floor(lat.length * 0.95))] : null,
    incidents: m.incidents.filter((i) => (i.end ?? now) >= from),
    last24: m.hours.slice(-24).map((h) => h.latency),
  }
}

function toBucket(hours: Hour[]): Bucket {
  const live = hours.filter((h) => !h.paused)
  const lat = live.map((h) => h.latency).filter((v): v is number => v != null)
  return {
    start: hours[0].t,
    end: hours[hours.length - 1].t + HOUR,
    downMin: live.reduce((s, h) => s + h.downMin, 0),
    minutes: live.length * 60,
    degraded: live.some((h) => h.degraded),
    latency: lat.length ? lat.reduce((s, v) => s + v, 0) / lat.length : null,
  }
}

export type BucketTone = 'ok' | 'minor' | 'outage' | 'none'

export function bucketTone(b: Bucket): BucketTone {
  if (b.minutes === 0) return 'none'
  if (b.downMin === 0) return b.degraded ? 'minor' : 'ok'
  const ratio = 1 - b.downMin / b.minutes
  return b.downMin >= 5 && ratio < 0.99 ? 'outage' : 'minor'
}
