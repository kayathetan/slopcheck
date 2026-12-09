// Sample data for a single studio. Deterministic so the dashboard reads the same on every load.

export type Style = 'Vinyasa' | 'Hatha' | 'Yin' | 'Restorative' | 'Power' | 'Prenatal'

export type Student = {
  id: string
  name: string
  pass: 'Unlimited' | '10-class' | 'Intro week' | 'Drop-in'
  visits: number
  note?: string
}

export type ClassSession = {
  id: string
  start: string // "07:00"
  minutes: number
  title: string
  style: Style
  teacher: string
  room: 'Main room' | 'Loft'
  capacity: number
  roster: Student[]
  waitlist: string[]
}

let seed = 17
function rand() {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

const FIRST = [
  'Maya', 'Jonah', 'Priya', 'Lena', 'Tomás', 'Hana', 'Owen', 'Ines', 'Ravi', 'Clara',
  'Felix', 'Noor', 'Sam', 'Aiko', 'Dev', 'Greta', 'Luis', 'Ada', 'Kofi', 'Mira',
  'Ellis', 'Yara', 'Ben', 'Sofia', 'Theo', 'June', 'Amir', 'Rosa', 'Kai', 'Nell',
]
const LAST = [
  'Okafor', 'Lindqvist', 'Rao', 'Moreau', 'Byrne', 'Sato', 'Haddad', 'Novak', 'Price', 'Castillo',
  'Weber', 'Achebe', 'Larsen', 'Kim', 'Duarte', 'Fischer', 'Mensah', 'Quinn', 'Varga', 'Ellison',
]
const PASSES: Student['pass'][] = ['Unlimited', 'Unlimited', 'Unlimited', '10-class', '10-class', 'Intro week', 'Drop-in']
const NOTES = ['Knee injury — offer props', 'First class ever', 'Prefers spot by the window', 'Pregnant, 2nd trimester', 'Lower-back sensitivity']

let sid = 0
function student(): Student {
  const pass = PASSES[Math.floor(rand() * PASSES.length)]
  const visits = pass === 'Intro week' ? 1 + Math.floor(rand() * 3) : pass === 'Drop-in' ? 1 + Math.floor(rand() * 6) : 8 + Math.floor(rand() * 140)
  const s: Student = {
    id: `s${sid++}`,
    name: `${FIRST[Math.floor(rand() * FIRST.length)]} ${LAST[Math.floor(rand() * LAST.length)]}`,
    pass,
    visits,
  }
  if (rand() < 0.12) s.note = NOTES[Math.floor(rand() * NOTES.length)]
  if (pass === 'Intro week' && visits === 1) s.note = 'First class ever'
  return s
}

function session(
  id: string, start: string, minutes: number, title: string, style: Style,
  teacher: string, room: ClassSession['room'], capacity: number, booked: number, wait: number,
): ClassSession {
  return {
    id, start, minutes, title, style, teacher, room, capacity,
    roster: Array.from({ length: booked }, student),
    waitlist: Array.from({ length: wait }, () => student().name),
  }
}

export const TODAY_LABEL = 'Monday, 7 December'

export const today: ClassSession[] = [
  session('c1', '06:30', 60, 'Sunrise Flow', 'Vinyasa', 'Ana Ruiz', 'Main room', 24, 24, 3),
  session('c2', '07:45', 45, 'Express Power', 'Power', 'Marcus Lee', 'Loft', 14, 11, 0),
  session('c3', '09:30', 75, 'Slow Hatha', 'Hatha', 'Ruth Adeyemi', 'Main room', 24, 15, 0),
  session('c4', '12:15', 45, 'Lunch Break Flow', 'Vinyasa', 'Ana Ruiz', 'Main room', 24, 9, 0),
  session('c5', '16:00', 60, 'Prenatal', 'Prenatal', 'Ruth Adeyemi', 'Loft', 12, 7, 0),
  session('c6', '17:30', 60, 'Power Hour', 'Power', 'Marcus Lee', 'Main room', 24, 24, 6),
  session('c7', '18:45', 75, 'Yin & Breath', 'Yin', 'Sun-hee Park', 'Main room', 24, 22, 0),
  session('c8', '20:15', 60, 'Candlelight Restore', 'Restorative', 'Sun-hee Park', 'Loft', 12, 12, 2),
]

// The clock the dashboard pretends it is, so "now" / "next" states are stable.
export const NOW = '12:05'

// Check-ins per day, oldest first, ending today (today is partial).
export const checkins14 = [
  { day: 'Tue 24', n: 138 }, { day: 'Wed 25', n: 151 }, { day: 'Thu 26', n: 97 },
  { day: 'Fri 27', n: 112 }, { day: 'Sat 28', n: 171 }, { day: 'Sun 29', n: 144 },
  { day: 'Mon 30', n: 129 }, { day: 'Tue 1', n: 146 }, { day: 'Wed 2', n: 158 },
  { day: 'Thu 3', n: 149 }, { day: 'Fri 4', n: 121 }, { day: 'Sat 5', n: 183 },
  { day: 'Sun 6', n: 162 }, { day: 'Mon 7', n: 46 },
]

// Average fill % by weekday × time slot, last 4 weeks. null = no class scheduled.
export const SLOTS = ['06:30', '07:45', '09:30', '12:15', '16:00', '17:30', '18:45', '20:15']
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const fill: (number | null)[][] = [
  // 06:30 07:45 09:30 12:15 16:00 17:30 18:45 20:15
  [97, 74, 61, 38, 55, 100, 91, 96], // Mon
  [92, 70, 58, 42, null, 100, 95, 83], // Tue
  [95, 77, 66, 35, 61, 100, 93, 88], // Wed
  [88, 63, 49, 31, null, 96, 84, 71], // Thu
  [71, 52, 57, 29, 44, 79, 62, null], // Fri
  [null, 83, 100, 98, 72, 67, null, null], // Sat
  [null, null, 100, 94, 81, 70, 88, 92], // Sun
]

export type Membership = { label: string; count: number; change: number }
export const memberships: Membership[] = [
  { label: 'Unlimited monthly', count: 212, change: 9 },
  { label: '10-class pack', count: 96, change: -4 },
  { label: 'Intro week', count: 31, change: 12 },
  { label: 'Paused', count: 18, change: 3 },
]

export type FollowUp = { name: string; reason: string; detail: string; kind: 'intro' | 'expiring' | 'lapsed' }
export const followUps: FollowUp[] = [
  { name: 'Hana Sato', reason: 'Intro week ends tomorrow', detail: '3 classes taken · loved Yin', kind: 'intro' },
  { name: 'Owen Byrne', reason: 'Intro week ends tomorrow', detail: '1 class taken', kind: 'intro' },
  { name: 'Clara Moreau', reason: '10-class pack: 1 left', detail: 'Last visit Sat', kind: 'expiring' },
  { name: 'Dev Rao', reason: 'Card declined on renewal', detail: 'Unlimited · retry Wed', kind: 'expiring' },
  { name: 'Greta Novak', reason: 'No visit in 24 days', detail: 'Was 3×/week until Nov', kind: 'lapsed' },
  { name: 'Kofi Mensah', reason: 'No visit in 19 days', detail: 'Unlimited member since 2023', kind: 'lapsed' },
]

export type Teacher = { name: string; classes: number; avgFill: number; rating: number; subNeeded?: string }
export const teachers: Teacher[] = [
  { name: 'Ana Ruiz', classes: 9, avgFill: 84, rating: 4.9 },
  { name: 'Marcus Lee', classes: 7, avgFill: 91, rating: 4.7, subNeeded: 'Thu 17:30' },
  { name: 'Ruth Adeyemi', classes: 8, avgFill: 68, rating: 4.8 },
  { name: 'Sun-hee Park', classes: 6, avgFill: 93, rating: 5.0 },
]

export const revenue = { mtd: 14280, target: 52000, lastMonthSamePoint: 12940 }
