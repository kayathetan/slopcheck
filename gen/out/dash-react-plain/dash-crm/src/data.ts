export type Stage = 'Lead' | 'Qualified' | 'Proposal' | 'Negotiation' | 'Won' | 'Lost'

export const STAGES: Stage[] = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost']
export const OPEN_STAGES: Stage[] = ['Lead', 'Qualified', 'Proposal', 'Negotiation']

// Probability used for the weighted forecast.
export const STAGE_PROBABILITY: Record<Stage, number> = {
  Lead: 0.1,
  Qualified: 0.25,
  Proposal: 0.5,
  Negotiation: 0.75,
  Won: 1,
  Lost: 0,
}

export interface Rep {
  id: string
  name: string
  initials: string
  quota: number
}

export interface Deal {
  id: string
  company: string
  contact: string
  email: string
  value: number
  stage: Stage
  ownerId: string
  closeDate: string // ISO date
  lastTouch: string // ISO date
}

export interface Activity {
  id: string
  kind: 'call' | 'email' | 'meeting' | 'note'
  dealId: string
  ownerId: string
  at: string // ISO datetime
  text: string
}

export const REPS: Rep[] = [
  { id: 'r1', name: 'Maren Holt', initials: 'MH', quota: 240000 },
  { id: 'r2', name: 'Dev Raman', initials: 'DR', quota: 210000 },
  { id: 'r3', name: 'Ines Okafor', initials: 'IO', quota: 220000 },
  { id: 'r4', name: 'Tomás Lind', initials: 'TL', quota: 180000 },
]

export const DEALS: Deal[] = [
  { id: 'd01', company: 'Northwind Freight', contact: 'Alma Reyes', email: 'alma@northwind.io', value: 48000, stage: 'Negotiation', ownerId: 'r1', closeDate: '2026-12-18', lastTouch: '2026-12-04' },
  { id: 'd02', company: 'Halcyon Dental', contact: 'Peter Vass', email: 'p.vass@halcyondental.com', value: 12500, stage: 'Proposal', ownerId: 'r2', closeDate: '2026-12-22', lastTouch: '2026-12-01' },
  { id: 'd03', company: 'Ostrander & Kim LLP', contact: 'June Kim', email: 'jkim@ostranderkim.law', value: 31000, stage: 'Qualified', ownerId: 'r3', closeDate: '2027-01-15', lastTouch: '2026-11-28' },
  { id: 'd04', company: 'Brightwater Schools', contact: 'Sam Achebe', email: 'sachebe@brightwater.edu', value: 76000, stage: 'Proposal', ownerId: 'r1', closeDate: '2027-01-08', lastTouch: '2026-12-05' },
  { id: 'd05', company: 'Pelican Outfitters', contact: 'Rosa Duarte', email: 'rosa@pelicanoutfitters.com', value: 8900, stage: 'Lead', ownerId: 'r4', closeDate: '2027-02-02', lastTouch: '2026-11-19' },
  { id: 'd06', company: 'Graybar Logistics', contact: 'Owen Price', email: 'oprice@graybarlog.com', value: 54000, stage: 'Won', ownerId: 'r2', closeDate: '2026-11-21', lastTouch: '2026-11-21' },
  { id: 'd07', company: 'Fenwick Bakery Co.', contact: 'Lia Fenwick', email: 'lia@fenwickbakery.com', value: 6400, stage: 'Won', ownerId: 'r4', closeDate: '2026-11-09', lastTouch: '2026-11-09' },
  { id: 'd08', company: 'Telluride Health', contact: 'Marcus Webb', email: 'mwebb@telluridehealth.org', value: 92000, stage: 'Negotiation', ownerId: 'r3', closeDate: '2026-12-30', lastTouch: '2026-12-03' },
  { id: 'd09', company: 'Quarry Lane Studio', contact: 'Nadia Erikson', email: 'nadia@quarrylane.studio', value: 15000, stage: 'Lost', ownerId: 'r1', closeDate: '2026-11-14', lastTouch: '2026-11-14' },
  { id: 'd10', company: 'Mosswood Property', contact: 'Ken Ito', email: 'ken.ito@mosswood.co', value: 22000, stage: 'Qualified', ownerId: 'r2', closeDate: '2027-01-20', lastTouch: '2026-11-25' },
  { id: 'd11', company: 'Arcadia Robotics', contact: 'Priya Natarajan', email: 'priya@arcadiarobotics.ai', value: 118000, stage: 'Proposal', ownerId: 'r3', closeDate: '2027-01-29', lastTouch: '2026-12-02' },
  { id: 'd12', company: 'Harbor & Pine Hotels', contact: 'Gabe Moreau', email: 'gmoreau@harborpine.com', value: 39500, stage: 'Lead', ownerId: 'r1', closeDate: '2027-02-14', lastTouch: '2026-11-30' },
  { id: 'd13', company: 'Cinder Coffee Roasters', contact: 'Hana Lee', email: 'hana@cindercoffee.com', value: 7200, stage: 'Won', ownerId: 'r3', closeDate: '2026-10-28', lastTouch: '2026-10-28' },
  { id: 'd14', company: 'Velo City Bikes', contact: 'Arturo Gil', email: 'arturo@velocity.bike', value: 11800, stage: 'Lost', ownerId: 'r4', closeDate: '2026-11-03', lastTouch: '2026-11-03' },
  { id: 'd15', company: 'Summit Ridge Credit Union', contact: 'Diane Shaw', email: 'dshaw@summitridgecu.org', value: 64000, stage: 'Qualified', ownerId: 'r4', closeDate: '2027-01-31', lastTouch: '2026-12-04' },
  { id: 'd16', company: 'Lumen Architecture', contact: 'Felix Brandt', email: 'felix@lumen-arch.com', value: 27500, stage: 'Won', ownerId: 'r1', closeDate: '2026-12-02', lastTouch: '2026-12-02' },
  { id: 'd17', company: 'Kestrel Insurance', contact: 'Yara Haddad', email: 'yhaddad@kestrelins.com', value: 58000, stage: 'Lead', ownerId: 'r2', closeDate: '2027-03-01', lastTouch: '2026-11-22' },
  { id: 'd18', company: 'Driftwood Vet Clinics', contact: 'Ben Castillo', email: 'ben@driftwoodvet.com', value: 19800, stage: 'Negotiation', ownerId: 'r4', closeDate: '2026-12-12', lastTouch: '2026-11-26' },
  { id: 'd19', company: 'Oakhurst Manufacturing', contact: 'Greta Paulsen', email: 'gpaulsen@oakhurstmfg.com', value: 83000, stage: 'Won', ownerId: 'r3', closeDate: '2026-11-17', lastTouch: '2026-11-17' },
  { id: 'd20', company: 'Tidewater Marine', contact: 'Luis Ortega', email: 'lortega@tidewatermarine.com', value: 26000, stage: 'Proposal', ownerId: 'r2', closeDate: '2026-12-27', lastTouch: '2026-11-18' },
]

export const ACTIVITIES: Activity[] = [
  { id: 'a01', kind: 'meeting', dealId: 'd04', ownerId: 'r1', at: '2026-12-05T15:30', text: 'Walked district IT through rollout plan; they want pricing for 14 sites.' },
  { id: 'a02', kind: 'email', dealId: 'd01', ownerId: 'r1', at: '2026-12-04T10:12', text: 'Sent redlined MSA back. Legal flagged the liability cap.' },
  { id: 'a03', kind: 'call', dealId: 'd15', ownerId: 'r4', at: '2026-12-04T09:00', text: 'Discovery call with Diane. Budget confirmed for Q1.' },
  { id: 'a04', kind: 'note', dealId: 'd08', ownerId: 'r3', at: '2026-12-03T16:45', text: 'Procurement needs SOC 2 report before signature.' },
  { id: 'a05', kind: 'email', dealId: 'd11', ownerId: 'r3', at: '2026-12-02T11:20', text: 'Proposal v2 sent with 3-year option.' },
  { id: 'a06', kind: 'call', dealId: 'd16', ownerId: 'r1', at: '2026-12-02T14:05', text: 'Signed. Kickoff booked for Dec 9.' },
  { id: 'a07', kind: 'email', dealId: 'd02', ownerId: 'r2', at: '2026-12-01T08:40', text: 'Followed up on proposal; Peter is out until the 8th.' },
  { id: 'a08', kind: 'meeting', dealId: 'd12', ownerId: 'r1', at: '2026-11-30T13:00', text: 'Intro with ops lead at Harbor & Pine.' },
]

// Closed-won revenue by month, last 12 months (thousands).
export const MONTHLY_WON: { month: string; value: number; target: number }[] = [
  { month: 'Jan', value: 96, target: 110 },
  { month: 'Feb', value: 118, target: 110 },
  { month: 'Mar', value: 131, target: 120 },
  { month: 'Apr', value: 102, target: 120 },
  { month: 'May', value: 144, target: 130 },
  { month: 'Jun', value: 139, target: 130 },
  { month: 'Jul', value: 121, target: 140 },
  { month: 'Aug', value: 157, target: 140 },
  { month: 'Sep', value: 162, target: 150 },
  { month: 'Oct', value: 148, target: 150 },
  { month: 'Nov', value: 161, target: 160 },
  { month: 'Dec', value: 28, target: 160 },
]

export const TODAY = new Date('2026-12-06T12:00')

export const isOpen = (d: Deal) => OPEN_STAGES.includes(d.stage)

export const weighted = (deals: Deal[]) =>
  deals.reduce((s, d) => s + (isOpen(d) ? d.value * STAGE_PROBABILITY[d.stage] : 0), 0)

export const repById = (id: string) => REPS.find((r) => r.id === id)!

export const STAGE_STYLE: Record<Stage, string> = {
  Lead: 'bg-stone-100 text-stone-700',
  Qualified: 'bg-sky-50 text-sky-800',
  Proposal: 'bg-indigo-50 text-indigo-800',
  Negotiation: 'bg-amber-50 text-amber-800',
  Won: 'bg-emerald-50 text-emerald-800',
  Lost: 'bg-rose-50 text-rose-800',
}
