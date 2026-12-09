// Deterministic, synthetic traffic for a fictional product site.
// Each day carries a "base" audience and a "spike" audience (a front-page
// launch post). Breakdowns split those two audiences with different weights,
// so filtering by e.g. the spike's referrer tells a coherent story everywhere.

export type Dimension = 'source' | 'page' | 'country' | 'device' | 'browser'

export type Item = { id: string; label: string; w: number; s: number }

export type Filter = { dim: Dimension; id: string } | null

export type MetricKey = 'visitors' | 'pageviews' | 'bounceRate' | 'duration'

export type Point = {
  date: Date
  visitors: number
  pageviews: number
  bounceRate: number
  duration: number
}

export type Totals = Omit<Point, 'date'>

type Day = {
  date: Date
  base: number
  spike: number
  ppv: number
  bounce: number
  dur: number
}

export const SITE = 'tallyhouse.app'
const HISTORY = 180

export function hash(...parts: (string | number)[]): number {
  let h = 2166136261
  for (const p of parts) {
    const s = String(p)
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    h ^= 0x7f
    h = Math.imul(h, 16777619)
  }
  h ^= h >>> 15
  h = Math.imul(h, 0x2c1b3c6d)
  h ^= h >>> 12
  h = Math.imul(h, 0x297a2d39)
  h ^= h >>> 15
  return (h >>> 0) / 4294967296
}

const raw: Record<Dimension, [string, string, number, number][]> = {
  source: [
    ['google', 'Google', 38, 0.04],
    ['direct', 'Direct / None', 24, 0.08],
    ['hn', 'news.ycombinator.com', 1.2, 0.66],
    ['github', 'github.com', 7, 0.05],
    ['x', 'x.com', 6, 0.07],
    ['newsletter', 'Newsletter', 6, 0.01],
    ['ddg', 'DuckDuckGo', 5, 0.01],
    ['reddit', 'reddit.com', 4, 0.06],
    ['bing', 'Bing', 4, 0.005],
    ['linkedin', 'linkedin.com', 3, 0.01],
    ['lobsters', 'lobste.rs', 0.8, 0.045],
  ],
  page: [
    ['/', '/', 30, 0.12],
    ['/pricing', '/pricing', 14, 0.05],
    ['/docs/getting-started', '/docs/getting-started', 12, 0.04],
    ['/signup', '/signup', 9, 0.03],
    ['/features/recurring-invoices', '/features/recurring-invoices', 8, 0.02],
    ['/docs/api', '/docs/api', 7, 0.01],
    ['/blog', '/blog', 6, 0.08],
    ['/changelog', '/changelog', 5, 0.03],
    ['/blog/invoice-templates', '/blog/invoice-templates', 4, 0.004],
    ['/about', '/about', 3, 0.02],
    ['/blog/we-deleted-our-cookie-banner', '/blog/we-deleted-our-cookie-banner', 2, 0.62],
  ],
  country: [
    ['US', 'United States', 31, 0.42],
    ['DE', 'Germany', 11, 0.07],
    ['GB', 'United Kingdom', 9, 0.09],
    ['IN', 'India', 8, 0.06],
    ['FR', 'France', 6, 0.04],
    ['CA', 'Canada', 5, 0.06],
    ['NL', 'Netherlands', 4, 0.03],
    ['BR', 'Brazil', 4, 0.02],
    ['AU', 'Australia', 3, 0.03],
    ['JP', 'Japan', 3, 0.02],
    ['SE', 'Sweden', 2, 0.03],
    ['PL', 'Poland', 2, 0.02],
  ],
  device: [
    ['desktop', 'Desktop', 58, 0.74],
    ['mobile', 'Mobile', 39, 0.24],
    ['tablet', 'Tablet', 3, 0.02],
  ],
  browser: [
    ['chrome', 'Chrome', 54, 0.48],
    ['safari', 'Safari', 22, 0.18],
    ['firefox', 'Firefox', 11, 0.22],
    ['edge', 'Edge', 8, 0.05],
    ['brave', 'Brave', 3, 0.06],
    ['other', 'Other', 2, 0.01],
  ],
}

export const ITEMS: Record<Dimension, Item[]> = Object.fromEntries(
  Object.entries(raw).map(([dim, rows]) => {
    const W = rows.reduce((a, r) => a + r[2], 0)
    const S = rows.reduce((a, r) => a + r[3], 0)
    return [dim, rows.map(([id, label, w, s]) => ({ id, label, w: w / W, s: s / S }))]
  }),
) as Record<Dimension, Item[]>

export const DIM_LABEL: Record<Dimension, string> = {
  source: 'Source',
  page: 'Page',
  country: 'Country',
  device: 'Device',
  browser: 'Browser',
}

export function findItem(dim: Dimension, id: string): Item {
  return ITEMS[dim].find((i) => i.id === id)!
}

// Monday-first weekday traffic shape.
const WEEKDAY = [0.64, 1.04, 1.08, 1.06, 1.02, 0.94, 0.68] // Sun..Sat

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

const SPIKE_AGE = 23 // days before yesterday

const DAYS: Day[] = (() => {
  const today = startOfDay(new Date())
  const out: Day[] = []
  for (let i = 0; i < HISTORY; i++) {
    const age = HISTORY - i // 1 = yesterday
    const date = new Date(today)
    date.setDate(today.getDate() - age)
    const key = date.toISOString().slice(0, 10)
    const trend = 3100 * Math.pow(1.0021, i)
    const base = trend * WEEKDAY[date.getDay()] * (0.9 + 0.2 * hash('base', key))
    const since = SPIKE_AGE - age + 1
    const spike = since >= 0 ? 21000 * Math.exp(-since / 1.5) * (0.92 + 0.16 * hash('spk', key)) : 0
    out.push({
      date,
      base,
      spike,
      ppv: 2.25 + 0.35 * hash('ppv', key),
      bounce: 0.4 + 0.07 * hash('bnc', key),
      dur: 140 + 40 * hash('dur', key),
    })
  }
  return out
})()

// Quality multipliers for a filtered segment, stable per item.
function quality(f: NonNullable<Filter>) {
  const q = (k: string) => 0.78 + 0.44 * hash(k, f.dim, f.id)
  return { ppv: q('ppv'), bounce: q('bounce'), dur: q('dur') }
}

function segment(day: Day, f: Filter) {
  if (!f) return { b: day.base, s: day.spike }
  const it = findItem(f.dim, f.id)
  const jitter = 0.86 + 0.28 * hash('seg', f.dim, f.id, day.date.getTime())
  return { b: day.base * it.w * jitter, s: day.spike * it.s }
}

function toPoint(day: Day, f: Filter): Point {
  const { b, s } = segment(day, f)
  const q = f ? quality(f) : { ppv: 1, bounce: 1, dur: 1 }
  const visitors = b + s
  const pageviews = (b * day.ppv + s * 1.28) * q.ppv
  const bounces = Math.min(visitors, (b * day.bounce + s * 0.72) * q.bounce)
  const seconds = (b * day.dur + s * 52) * q.dur
  return {
    date: day.date,
    visitors: Math.round(visitors),
    pageviews: Math.round(Math.max(pageviews, visitors)),
    bounceRate: visitors ? bounces / visitors : 0,
    duration: visitors ? seconds / visitors : 0,
  }
}

export type Range = 7 | 30 | 90

export function series(range: Range, f: Filter, offset = 0): Point[] {
  const end = DAYS.length - offset * range
  return DAYS.slice(end - range, end).map((d) => toPoint(d, f))
}

export function totals(points: Point[]): Totals {
  let v = 0, pv = 0, bounces = 0, secs = 0
  for (const p of points) {
    v += p.visitors
    pv += p.pageviews
    bounces += p.bounceRate * p.visitors
    secs += p.duration * p.visitors
  }
  return {
    visitors: v,
    pageviews: pv,
    bounceRate: v ? bounces / v : 0,
    duration: v ? secs / v : 0,
  }
}

export type Row = { item: Item; visitors: number }

export function breakdown(dim: Dimension, range: Range, f: Filter): Row[] {
  const days = DAYS.slice(DAYS.length - range)
  let b = 0, s = 0
  for (const d of days) {
    const seg = segment(d, f)
    b += seg.b
    s += seg.s
  }
  const items = f && f.dim === dim ? [findItem(dim, f.id)] : ITEMS[dim]
  const rows = items.map((item) => {
    const scale = f && f.dim === dim ? { w: 1, s: 1 } : item
    // per-segment wobble so breakdowns are not exact copies of the weights
    const wobble = f ? 0.85 + 0.3 * hash('bd', dim, item.id, f.dim, f.id) : 1
    return { item, visitors: Math.round((b * scale.w * wobble + s * scale.s)) }
  })
  return rows.filter((r) => r.visitors > 0).sort((a, b) => b.visitors - a.visitors)
}

// Rough concurrent visitors from yesterday's volume.
export function liveBaseline(): number {
  const d = DAYS[DAYS.length - 1]
  return ((d.base + d.spike) * d.dur) / 86400
}
