// Deterministic sample data so the dashboard looks the same on every load.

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

const rand = mulberry32(20261207)
const between = (lo: number, hi: number) => lo + rand() * (hi - lo)

export const today = new Date()
today.setHours(0, 0, 0, 0)

export function daysAgo(n: number) {
  const d = new Date(today)
  d.setDate(d.getDate() - n)
  return d
}

export function dateKey(d: Date) {
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export type Night = {
  date: Date // the morning the night ended
  bedtime: number // minutes after 18:00
  deep: number
  rem: number
  light: number
  awake: number
}

export const nights: Night[] = Array.from({ length: 28 }, (_, i) => {
  const date = daysAgo(27 - i)
  const weekend = date.getDay() === 0 || date.getDay() === 6
  const total = between(360, 470) + (weekend ? 35 : 0)
  const deep = total * between(0.13, 0.22)
  const rem = total * between(0.18, 0.25)
  const awake = between(8, 42)
  return {
    date,
    bedtime: between(255, 330) + (weekend ? 40 : 0), // ~22:15 – 23:30
    deep: Math.round(deep),
    rem: Math.round(rem),
    light: Math.round(total - deep - rem),
    awake: Math.round(awake),
  }
})

export const asleep = (n: Night) => n.deep + n.rem + n.light

// Heart rate every 10 minutes for today, shaped by a daily rhythm plus a run at 07:10.
export const heartRate: { minute: number; bpm: number }[] = Array.from({ length: 144 }, (_, i) => {
  const minute = i * 10
  const h = minute / 60
  let base = 62 + 10 * Math.sin(((h - 9) / 24) * Math.PI * 2)
  if (h < 6.5) base = 54 + between(-2, 3)
  if (h >= 7.1 && h < 7.7) base = 138 + between(-8, 14)
  if (h >= 7.7 && h < 8) base = 96
  if (h >= 12.3 && h < 12.8) base += 18 // walk at lunch
  return { minute, bpm: Math.round(base + between(-4, 4)) }
})

export const restingHR = Array.from({ length: 28 }, () => Math.round(between(54, 61)))

export const steps: { date: Date; count: number }[] = Array.from({ length: 84 }, (_, i) => {
  const date = daysAgo(83 - i)
  const rest = rand() < 0.12
  return { date, count: Math.round(rest ? between(1800, 4200) : between(5200, 14200)) }
})

export type Workout = { date: Date; kind: string; minutes: number; detail: string }

export const workouts: Workout[] = [
  { date: daysAgo(0), kind: 'Run', minutes: 34, detail: '5.6 km · 6:04 /km' },
  { date: daysAgo(1), kind: 'Yoga', minutes: 45, detail: 'Vinyasa, studio' },
  { date: daysAgo(3), kind: 'Strength', minutes: 50, detail: 'Upper body' },
  { date: daysAgo(4), kind: 'Run', minutes: 28, detail: '4.4 km · 6:21 /km' },
  { date: daysAgo(6), kind: 'Cycle', minutes: 72, detail: '24.1 km · hilly' },
]

export const HABITS = ['Stretch 10 min', 'Outside before noon', 'No screens after 22:00', 'Read 20 pages'] as const

export const MOODS = [
  { value: 1, label: 'Low' },
  { value: 2, label: 'Flat' },
  { value: 3, label: 'Okay' },
  { value: 4, label: 'Good' },
  { value: 5, label: 'Great' },
] as const

// Seeded history for the six days before today.
export const moodHistory: Record<string, { mood: number; note: string }> = {
  [dateKey(daysAgo(6))]: { mood: 3, note: 'Long meetings' },
  [dateKey(daysAgo(5))]: { mood: 4, note: '' },
  [dateKey(daysAgo(4))]: { mood: 2, note: 'Slept badly, headache' },
  [dateKey(daysAgo(3))]: { mood: 4, note: 'Lifted, felt strong' },
  [dateKey(daysAgo(2))]: { mood: 5, note: 'Dinner with Sam' },
  [dateKey(daysAgo(1))]: { mood: 4, note: '' },
}

export const habitHistory: Record<string, boolean[]> = Object.fromEntries(
  Array.from({ length: 6 }, (_, i) => [
    dateKey(daysAgo(6 - i)),
    HABITS.map(() => rand() < 0.68),
  ]),
)

export function fmtDuration(min: number) {
  const h = Math.floor(min / 60)
  const m = Math.round(min % 60)
  return `${h}h ${m.toString().padStart(2, '0')}m`
}

export function fmtClock(minutesAfter18: number) {
  const total = (18 * 60 + Math.round(minutesAfter18)) % (24 * 60)
  return `${Math.floor(total / 60).toString().padStart(2, '0')}:${(total % 60).toString().padStart(2, '0')}`
}

export const weekday = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short' })
export const shortDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
