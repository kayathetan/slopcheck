export const MINUTE = 60_000
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR

export type Kind = 'HTTPS' | 'TCP' | 'DNS'
export type Status = 'up' | 'degraded' | 'down' | 'paused'

export interface Incident {
  id: string
  monitorId: string
  kind: 'down' | 'degraded'
  start: number
  end: number | null
  cause: string
}

export interface Hour {
  t: number
  downMin: number
  degraded: boolean
  paused: boolean
  latency: number | null
}

export interface Monitor {
  id: string
  name: string
  target: string
  kind: Kind
  region: string
  intervalSec: number
  baseLatency: number
  certDays: number | null
  pausedSince: number | null
  incidents: Incident[]
  hours: Hour[]
}

export interface Check {
  t: number
  ok: boolean
  code: string
  ms: number | null
}

interface Spec {
  id: string
  name: string
  target: string
  kind: Kind
  region: string
  intervalSec: number
  baseLatency: number
  incidents: number
  mttr: number
  certDays?: number
  ongoing?: { kind: 'down' | 'degraded'; minutesAgo: number; cause: string }
  pausedDaysAgo?: number
}

const SPECS: Spec[] = [
  { id: 'www', name: 'Marketing site', target: 'https://www.northwind.io', kind: 'HTTPS', region: 'Frankfurt', intervalSec: 60, baseLatency: 180, incidents: 2, mttr: 6, certDays: 71 },
  { id: 'app', name: 'Web app', target: 'https://app.northwind.io', kind: 'HTTPS', region: 'Frankfurt', intervalSec: 30, baseLatency: 240, incidents: 4, mttr: 9, certDays: 71 },
  { id: 'api', name: 'Public API', target: 'https://api.northwind.io/v2/health', kind: 'HTTPS', region: 'N. Virginia', intervalSec: 30, baseLatency: 120, incidents: 5, mttr: 7, certDays: 38 },
  {
    id: 'pay', name: 'Payments API', target: 'https://pay.northwind.io/health', kind: 'HTTPS', region: 'N. Virginia', intervalSec: 30, baseLatency: 210, incidents: 6, mttr: 14, certDays: 12,
    ongoing: { kind: 'down', minutesAgo: 23, cause: 'HTTP 503 Service Unavailable' },
  },
  { id: 'auth', name: 'Auth', target: 'https://auth.northwind.io/.well-known/openid-configuration', kind: 'HTTPS', region: 'Frankfurt', intervalSec: 30, baseLatency: 95, incidents: 1, mttr: 4, certDays: 71 },
  {
    id: 'search', name: 'Search', target: 'https://search.northwind.io/ping', kind: 'HTTPS', region: 'Singapore', intervalSec: 60, baseLatency: 160, incidents: 7, mttr: 11, certDays: 54,
    ongoing: { kind: 'degraded', minutesAgo: 41, cause: 'Response time above 1,000 ms threshold' },
  },
  { id: 'cdn', name: 'CDN edge', target: 'https://cdn.northwind.io/ping.txt', kind: 'HTTPS', region: 'Global', intervalSec: 60, baseLatency: 38, incidents: 1, mttr: 3, certDays: 203 },
  { id: 'pg', name: 'Postgres primary', target: 'db-1.internal:5432', kind: 'TCP', region: 'Frankfurt', intervalSec: 30, baseLatency: 6, incidents: 2, mttr: 5 },
  { id: 'redis', name: 'Redis cache', target: 'cache-1.internal:6379', kind: 'TCP', region: 'Frankfurt', intervalSec: 30, baseLatency: 2, incidents: 0, mttr: 2 },
  { id: 'dns', name: 'DNS', target: 'northwind.io (A, AAAA, MX)', kind: 'DNS', region: 'Global', intervalSec: 300, baseLatency: 22, incidents: 1, mttr: 8 },
  { id: 'hooks', name: 'Webhook relay', target: 'https://hooks.northwind.io/health', kind: 'HTTPS', region: 'N. Virginia', intervalSec: 60, baseLatency: 140, incidents: 3, mttr: 10, certDays: 71, pausedDaysAgo: 3 },
]

const DOWN_CAUSES: Record<Kind, string[]> = {
  HTTPS: ['HTTP 503 Service Unavailable', 'HTTP 502 Bad Gateway', 'Connection timed out after 30 s', 'HTTP 500 Internal Server Error', 'TLS handshake failed', 'Connection refused'],
  TCP: ['Connection refused', 'Connection timed out after 10 s', 'Connection reset by peer'],
  DNS: ['SERVFAIL from 2 of 4 nameservers', 'Query timed out after 5 s'],
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function overlap(a0: number, a1: number, b0: number, b1: number) {
  return Math.max(0, Math.min(a1, b1) - Math.max(a0, b0))
}

/** Daily traffic curve: slower in the European afternoon, faster overnight. */
function loadFactor(t: number) {
  const hour = new Date(t).getUTCHours()
  return 1 + 0.22 * Math.sin(((hour - 8) / 24) * Math.PI * 2)
}

export const HOURS_KEPT = 90 * 24

export function generate(now: number): Monitor[] {
  const rand = mulberry32(20261206)
  const endHour = Math.floor(now / HOUR) * HOUR
  const firstHour = endHour - (HOURS_KEPT - 1) * HOUR

  return SPECS.map((spec) => {
    const pausedSince = spec.pausedDaysAgo != null ? now - spec.pausedDaysAgo * DAY - 7 * HOUR - 12 * MINUTE : null
    const lastData = pausedSince ?? now
    const incidents: Incident[] = []

    for (let i = 0; i < spec.incidents; i++) {
      const start = firstHour + Math.floor(rand() * (lastData - firstHour - 6 * HOUR) / MINUTE) * MINUTE
      const minutes = Math.max(1, Math.round(1 + -Math.log(1 - rand()) * spec.mttr))
      const kind = rand() < 0.3 ? 'degraded' : 'down'
      const causes = DOWN_CAUSES[spec.kind]
      incidents.push({
        id: `${spec.id}-${i}`,
        monitorId: spec.id,
        kind,
        start,
        end: start + minutes * MINUTE,
        cause: kind === 'down' ? causes[Math.floor(rand() * causes.length)] : 'Response time above 1,000 ms threshold',
      })
    }
    if (spec.ongoing) {
      incidents.push({
        id: `${spec.id}-live`,
        monitorId: spec.id,
        kind: spec.ongoing.kind,
        start: Math.floor((now - spec.ongoing.minutesAgo * MINUTE) / MINUTE) * MINUTE,
        end: null,
        cause: spec.ongoing.cause,
      })
    }
    incidents.sort((a, b) => a.start - b.start)

    const hours: Hour[] = []
    for (let t = firstHour; t <= endHour; t += HOUR) {
      const paused = pausedSince != null && t >= pausedSince
      let downMs = 0
      let degraded = false
      for (const inc of incidents) {
        const o = overlap(t, t + HOUR, inc.start, inc.end ?? now)
        if (o <= 0) continue
        if (inc.kind === 'down') downMs += o
        else degraded = true
      }
      const noise = 0.85 + rand() * 0.3
      const latency = paused ? null : spec.baseLatency * loadFactor(t) * noise * (degraded ? 3 + rand() * 2 : 1)
      hours.push({ t, downMin: paused ? 0 : Math.round(downMs / MINUTE), degraded, paused, latency })
    }

    return {
      id: spec.id,
      name: spec.name,
      target: spec.target,
      kind: spec.kind,
      region: spec.region,
      intervalSec: spec.intervalSec,
      baseLatency: spec.baseLatency,
      certDays: spec.certDays ?? null,
      pausedSince,
      incidents,
      hours,
    }
  })
}

export function ongoingIncident(m: Monitor) {
  return m.incidents.find((i) => i.end == null) ?? null
}

export function statusOf(m: Monitor, paused: boolean): Status {
  if (paused) return 'paused'
  const live = ongoingIncident(m)
  if (live) return live.kind
  return 'up'
}

export function makeCheck(m: Monitor, t: number, status: Status): Check {
  if (status === 'down') {
    const cause = ongoingIncident(m)?.cause ?? ''
    const code = cause.match(/HTTP (\d{3})/)?.[1] ?? 'ERR'
    return { t, ok: false, code, ms: code === 'ERR' ? null : Math.round(30 + Math.random() * 40) }
  }
  const noise = 0.8 + Math.random() * 0.4
  const slow = status === 'degraded' ? 3 + Math.random() * 2.5 : 1
  const ms = Math.max(1, Math.round(m.baseLatency * loadFactor(t) * noise * slow))
  const code = m.kind === 'HTTPS' ? '200' : m.kind === 'TCP' ? 'OPEN' : 'NOERROR'
  return { t, ok: true, code, ms }
}

export function seedChecks(monitors: Monitor[], now: number): Record<string, Check[]> {
  const out: Record<string, Check[]> = {}
  for (const m of monitors) {
    const end = m.pausedSince ?? now
    const step = m.intervalSec * 1000
    const last = end - Math.floor(Math.random() * Math.min(step, 25_000))
    const list: Check[] = []
    for (let k = 19; k >= 0; k--) {
      const t = last - k * step
      const live = m.incidents.find((i) => t >= i.start && t < (i.end ?? Infinity))
      list.push(makeCheck(m, t, live ? live.kind : 'up'))
    }
    out[m.id] = list
  }
  return out
}
