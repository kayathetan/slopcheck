export type Status = 'booked' | 'arrived' | 'roomed' | 'with' | 'done' | 'noshow'

export type Provider = { id: string; name: string; role: string }

export type Appt = {
  id: string
  patient: string
  age: number
  provider: string
  start: number // minutes since midnight
  length: number
  reason: string
  kind: 'new' | 'follow-up' | 'annual' | 'procedure' | 'telehealth'
  status: Status
  arrivedAt?: number
  roomedAt?: number
  room?: number
  note?: string
}

export const DAY_START = 8 * 60
export const DAY_END = 17 * 60
export const LUNCH = [12 * 60, 13 * 60] as const
export const ROOMS = [1, 2, 3, 4, 5, 6]
export const START_NOW = 10 * 60 + 42

export const providers: Provider[] = [
  { id: 'okafor', name: 'Dr. Okafor', role: 'Family medicine' },
  { id: 'lindqvist', name: 'Dr. Lindqvist', role: 'Internal medicine' },
  { id: 'reyes', name: 'M. Reyes, NP', role: 'Nurse practitioner' },
]

const t = (h: number, m = 0) => h * 60 + m

let n = 0
const a = (
  provider: string,
  start: number,
  length: number,
  patient: string,
  age: number,
  reason: string,
  kind: Appt['kind'],
  status: Status,
  extra: Partial<Appt> = {},
): Appt => ({ id: `a${++n}`, provider, start, length, patient, age, reason, kind, status, ...extra })

export const initialAppts: Appt[] = [
  // Dr. Okafor
  a('okafor', t(8), 20, 'Hannah Whitlock', 34, 'Sore throat, 3 days', 'new', 'done'),
  a('okafor', t(8, 20), 20, 'George Pappas', 71, 'BP recheck', 'follow-up', 'done'),
  a('okafor', t(8, 40), 40, 'Lucía Ortega', 45, 'Annual physical', 'annual', 'done'),
  a('okafor', t(9, 20), 20, 'Tom Brannigan', 29, 'Ankle sprain follow-up', 'follow-up', 'noshow'),
  a('okafor', t(9, 40), 20, 'Priya Nair', 38, 'Migraine, med review', 'follow-up', 'done'),
  a('okafor', t(10), 40, 'Walter Kim', 66, 'Diabetes, A1c review', 'follow-up', 'done'),
  a('okafor', t(10, 40), 20, 'Ama Mensah', 8, 'Ear pain', 'new', 'with', { arrivedAt: t(10, 24), roomedAt: t(10, 35), room: 2 }),
  a('okafor', t(11), 20, 'Daniel Fry', 52, 'Rash on forearm', 'new', 'arrived', { arrivedAt: t(10, 31) }),
  a('okafor', t(11, 20), 20, 'Rosa Delgado', 61, 'Knee pain', 'follow-up', 'booked'),
  a('okafor', t(11, 40), 20, 'Isaac Levin', 19, 'Sports physical', 'annual', 'booked'),
  a('okafor', t(13), 40, 'Margaret Doyle', 77, 'Medicare wellness visit', 'annual', 'booked'),
  a('okafor', t(13, 40), 20, 'Kenji Watanabe', 41, 'Cough, 2 weeks', 'new', 'booked'),
  a('okafor', t(14), 20, 'Fatima Haddad', 33, 'Prenatal referral', 'new', 'booked'),
  a('okafor', t(14, 40), 20, 'Owen Price', 56, 'Lipid results', 'telehealth', 'booked'),
  a('okafor', t(15), 40, 'Beatriz Souza', 48, 'Skin tag removal', 'procedure', 'booked'),
  a('okafor', t(16), 20, 'Liam Gallagher', 24, 'Anxiety follow-up', 'telehealth', 'booked'),

  // Dr. Lindqvist
  a('lindqvist', t(8), 40, 'Harold Becker', 82, 'CHF follow-up', 'follow-up', 'done'),
  a('lindqvist', t(8, 40), 20, 'Nadia Petrova', 57, 'Thyroid labs', 'follow-up', 'done'),
  a('lindqvist', t(9), 40, 'Samuel Adeyemi', 63, 'New patient intake', 'new', 'done'),
  a('lindqvist', t(9, 40), 20, 'Clara Jensen', 70, 'Warfarin check', 'follow-up', 'done'),
  a('lindqvist', t(10), 40, 'Victor Moreau', 59, 'COPD, inhaler review', 'follow-up', 'with', { arrivedAt: t(9, 52), roomedAt: t(10, 6), room: 4, note: 'Running long. O2 sat 91%.' }),
  a('lindqvist', t(10, 40), 20, 'Ellen Marsh', 68, 'Dizziness', 'new', 'roomed', { arrivedAt: t(10, 12), roomedAt: t(10, 38), room: 5 }),
  a('lindqvist', t(11), 20, 'Joseph Abara', 74, 'BP medication change', 'follow-up', 'arrived', { arrivedAt: t(10, 9), note: 'Arrived 50 min early, needs ride at 12:15.' }),
  a('lindqvist', t(11, 20), 40, 'Ingrid Solberg', 66, 'Annual physical', 'annual', 'booked'),
  a('lindqvist', t(13), 20, 'Marcus Bell', 50, 'Gout flare', 'new', 'booked'),
  a('lindqvist', t(13, 20), 40, 'Yusuf Demir', 72, 'Post-hospital follow-up', 'follow-up', 'booked'),
  a('lindqvist', t(14), 20, 'Grace Liu', 45, 'Fatigue workup', 'new', 'booked'),
  a('lindqvist', t(14, 40), 20, 'Patrick Nolan', 67, 'A1c review', 'follow-up', 'booked'),
  a('lindqvist', t(15, 20), 40, 'Dorothy Fields', 88, 'Fall risk assessment', 'annual', 'booked'),

  // NP Reyes
  a('reyes', t(8, 30), 20, 'Chloe Martin', 26, 'UTI symptoms', 'new', 'done'),
  a('reyes', t(9), 20, 'Ben Carter', 4, 'Well child, 4 yr', 'annual', 'done'),
  a('reyes', t(9, 20), 20, 'Aisha Rahman', 31, 'Contraception consult', 'telehealth', 'done'),
  a('reyes', t(9, 40), 20, 'Noah Feldman', 15, 'Acne follow-up', 'follow-up', 'noshow'),
  a('reyes', t(10), 20, 'Sofia Rossi', 22, 'Flu-like symptoms', 'new', 'done'),
  a('reyes', t(10, 20), 20, 'Ethan Brooks', 9, 'Asthma check', 'follow-up', 'with', { arrivedAt: t(10, 14), roomedAt: t(10, 26), room: 1 }),
  a('reyes', t(10, 40), 20, 'Mia Tanaka', 2, 'Well child, 2 yr', 'annual', 'arrived', { arrivedAt: t(10, 36) }),
  a('reyes', t(11), 20, 'Leo Schwartz', 35, 'Wound check', 'follow-up', 'booked'),
  a('reyes', t(11, 20), 20, 'Zara Ahmed', 28, 'Travel vaccines', 'procedure', 'booked'),
  a('reyes', t(13), 20, 'Henry Clarke', 6, 'Fever, cough', 'new', 'booked'),
  a('reyes', t(13, 20), 20, 'Olivia Grant', 17, 'Sports physical', 'annual', 'booked'),
  a('reyes', t(14), 20, 'Mateo Cruz', 1, 'Well child, 12 mo', 'annual', 'booked'),
  a('reyes', t(14, 40), 20, 'Ruby Evans', 44, 'Sinus pressure', 'telehealth', 'booked'),
  a('reyes', t(15, 20), 20, 'Jack Murphy', 12, 'ADHD med check', 'follow-up', 'booked'),
  a('reyes', t(16), 20, 'Emma Novak', 30, 'Pap smear', 'procedure', 'booked'),
]

export const fmt = (mins: number) => {
  const h = Math.floor(mins / 60)
  const m = Math.floor(mins % 60)
  const h12 = ((h + 11) % 12) + 1
  return `${h12}:${String(m).padStart(2, '0')}${h < 12 ? 'a' : 'p'}`
}

export const statusLabel: Record<Status, string> = {
  booked: 'Booked',
  arrived: 'Waiting',
  roomed: 'In room',
  with: 'With provider',
  done: 'Checked out',
  noshow: 'No-show',
}
