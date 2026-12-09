export type Channel = 'Email' | 'Chat' | 'Phone'
export type Priority = 'Urgent' | 'High' | 'Normal' | 'Low'
export type Status = 'Open' | 'Pending' | 'Solved'

export interface Agent {
  id: string
  name: string
  initials: string
}

export interface Ticket {
  id: number
  subject: string
  customer: string
  company: string
  channel: Channel
  priority: Priority
  status: Status
  assignee: string | null
  /** minutes before NOW the ticket was created */
  ageMin: number
  /** minutes before NOW of the last update */
  updatedMin: number
  /** minutes until first-response / next-response SLA is due (negative = breached) */
  slaMin: number
  csat: number | null
}

export interface DayStat {
  date: Date
  created: number
  solved: number
  frtMedianMin: number
  csat: number
}

// Fixed clock so the numbers on screen are stable between reloads.
export const NOW = new Date('2026-12-07T10:30:00')

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = rng(20261207)
const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rand() * xs.length)]

export const AGENTS: Agent[] = [
  { id: 'mo', name: 'Maya Okafor', initials: 'MO' },
  { id: 'jl', name: 'Jonas Lindqvist', initials: 'JL' },
  { id: 'pr', name: 'Priya Raman', initials: 'PR' },
  { id: 'dc', name: 'Diego Castillo', initials: 'DC' },
  { id: 'hs', name: 'Hana Sato', initials: 'HS' },
  { id: 'tb', name: 'Theo Brandt', initials: 'TB' },
]

const SUBJECTS = [
  'Invoice shows the wrong VAT number',
  'Cannot log in after password reset',
  'Webhook deliveries failing with 502',
  'Request to add seats mid-cycle',
  'CSV export cuts off at 10,000 rows',
  'SSO setup with Okta — redirect loop',
  'Charged twice for November',
  'How do I transfer workspace ownership?',
  'API rate limit lower than plan says',
  'Mobile app crashes on Android 15',
  'Need a signed DPA for procurement',
  'Email notifications going to spam',
  'Downgrade plan and keep historical data',
  'Custom domain SSL certificate pending',
  'Bulk import stuck at 0%',
  'Team member never got the invite email',
  'Refund for unused annual months',
  'Dashboard loads slowly for large projects',
  'Two-factor codes rejected',
  'Integration with Slack disconnected',
  'Cancel subscription at end of term',
  'Audit log missing entries from Friday',
  'Search returns archived items',
  'Change billing contact',
]

const PEOPLE = [
  ['Ruth Abernathy', 'Northwind Freight'],
  ['Kofi Mensah', 'Lumen Health'],
  ['Elena Petrova', 'Brightline Studio'],
  ['Marcus Hale', 'Fernwood Capital'],
  ['Ayesha Qureshi', 'Tallgrass Labs'],
  ['Tom Becker', 'Ridgeway Logistics'],
  ['Sofia Moreau', 'Atelier Moreau'],
  ['Liam O’Connor', 'Harbor & Pine'],
  ['Mei Chen', 'Quanta Robotics'],
  ['Daniel Ortiz', 'Copperleaf Retail'],
  ['Grace Kim', 'Seabright Schools'],
  ['Omar Haddad', 'Mosaic Payments'],
  ['Ingrid Solberg', 'Fjord Analytics'],
  ['Nate Wallace', 'Pinecrest Clinic'],
  ['Yuki Tanaka', 'Kumo Games'],
  ['Beatriz Lima', 'Vela Travel'],
] as const

const PRIORITY_WEIGHTS: [Priority, number][] = [
  ['Urgent', 0.08],
  ['High', 0.22],
  ['Normal', 0.5],
  ['Low', 0.2],
]

function weightedPriority(): Priority {
  let r = rand()
  for (const [p, w] of PRIORITY_WEIGHTS) {
    if ((r -= w) < 0) return p
  }
  return 'Normal'
}

const SLA_TARGET_MIN: Record<Priority, number> = {
  Urgent: 60,
  High: 240,
  Normal: 480,
  Low: 1440,
}

function makeTickets(n: number): Ticket[] {
  const out: Ticket[] = []
  for (let i = 0; i < n; i++) {
    const [customer, company] = pick(PEOPLE)
    const priority = weightedPriority()
    const r = rand()
    const status: Status = r < 0.46 ? 'Open' : r < 0.68 ? 'Pending' : 'Solved'
    const ageMin = Math.floor(Math.pow(rand(), 1.6) * 60 * 24 * 6) + 4
    const updatedMin = Math.floor(rand() * Math.min(ageMin, 60 * 20))
    const slaMin = SLA_TARGET_MIN[priority] - updatedMin - Math.floor(rand() * 90)
    const assignee = status === 'Open' && rand() < 0.22 ? null : pick(AGENTS).id
    out.push({
      id: 48210 + n - i,
      subject: pick(SUBJECTS),
      customer,
      company,
      channel: pick(['Email', 'Email', 'Chat', 'Chat', 'Phone'] as const),
      priority,
      status,
      assignee,
      ageMin,
      updatedMin,
      slaMin: status === 'Solved' ? 0 : slaMin,
      csat: status === 'Solved' ? (rand() < 0.88 ? 1 : 0) : null,
    })
  }
  return out.sort((a, b) => a.updatedMin - b.updatedMin)
}

export const TICKETS: Ticket[] = makeTickets(64)

function makeDays(n: number): DayStat[] {
  const days: DayStat[] = []
  for (let i = n - 1; i >= 0; i--) {
    const date = new Date(NOW)
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - i)
    const weekend = date.getDay() === 0 || date.getDay() === 6
    const trend = 1 + (n - i) * 0.006
    const base = (weekend ? 58 : 142) * trend
    const created = Math.round(base + (rand() - 0.5) * base * 0.3)
    const solved = Math.round(created * (0.9 + rand() * 0.18))
    days.push({
      date,
      created,
      solved,
      frtMedianMin: Math.round((weekend ? 74 : 38) + (rand() - 0.5) * 22),
      csat: Math.round((0.86 + rand() * 0.09) * 1000) / 10,
    })
  }
  return days
}

export const DAYS: DayStat[] = makeDays(60)

export function agentById(id: string | null) {
  return AGENTS.find((a) => a.id === id) ?? null
}
