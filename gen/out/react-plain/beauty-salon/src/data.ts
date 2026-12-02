export type Service = {
  id: string
  name: string
  detail: string
  minutes: number
  price: number
  from?: boolean
}

export type ServiceGroup = {
  id: string
  label: string
  note: string
  items: Service[]
}

export const serviceGroups: ServiceGroup[] = [
  {
    id: 'cut',
    label: 'Cut & finish',
    note: 'Every cut includes a consult, wash, scalp massage and blow-dry. Curly cuts are done dry, curl by curl.',
    items: [
      { id: 'cut-short', name: 'Short cut', detail: 'Crops, pixies, clipper work and fades', minutes: 45, price: 75 },
      { id: 'cut-restyle', name: 'Cut & blow-dry', detail: 'Mid to long length, including a full restyle', minutes: 60, price: 105 },
      { id: 'cut-curly', name: 'Curly cut', detail: 'Dry cut, then a wash and diffuse with a styling lesson', minutes: 90, price: 140 },
      { id: 'cut-fringe', name: 'Fringe tidy', detail: 'Between visits, ten minutes, no wash', minutes: 15, price: 20 },
      { id: 'blowdry', name: 'Blow-dry', detail: 'Smooth, bouncy, or tousled waves', minutes: 45, price: 65 },
    ],
  },
  {
    id: 'colour',
    label: 'Colour',
    note: 'New colour clients need a patch test at least 48 hours beforehand. Pop in any day we are open, it takes two minutes.',
    items: [
      { id: 'col-regrowth', name: 'Regrowth tint', detail: 'Roots only, up to 2cm', minutes: 90, price: 120 },
      { id: 'col-gloss', name: 'Gloss & tone', detail: 'Refreshes faded colour and adds shine', minutes: 45, price: 70 },
      { id: 'col-balayage', name: 'Balayage', detail: 'Hand-painted, soft grow-out. Toner included', minutes: 180, price: 290, from: true },
      { id: 'col-foils', name: 'Half head of foils', detail: 'Brightness around the face and part line', minutes: 120, price: 185, from: true },
      { id: 'col-correction', name: 'Colour correction', detail: 'Quoted at a free consult first', minutes: 240, price: 380, from: true },
    ],
  },
  {
    id: 'treat',
    label: 'Treatments',
    note: 'Any treatment can be added to a cut or colour appointment. Allow an extra 15 minutes.',
    items: [
      { id: 'tr-bond', name: 'Bond repair', detail: 'For hair that has been bleached or heat-styled a lot', minutes: 30, price: 55 },
      { id: 'tr-scalp', name: 'Scalp ritual', detail: 'Exfoliation, steam and a long massage', minutes: 45, price: 80 },
      { id: 'tr-keratin', name: 'Smoothing treatment', detail: 'Cuts frizz for about three months, formaldehyde-free', minutes: 150, price: 320, from: true },
      { id: 'tr-updo', name: 'Up-do or event styling', detail: 'Weddings and formals. A trial is recommended', minutes: 60, price: 120, from: true },
    ],
  },
]

export const allServices = serviceGroups.flatMap((g) => g.items)

export type Stylist = {
  id: string
  name: string
  role: string
  years: number
  bio: string
  good: string[]
  tone: string
}

export const stylists: Stylist[] = [
  {
    id: 'mira',
    name: 'Mira Kostas',
    role: 'Owner, colourist',
    years: 16,
    bio: 'Opened Ferne in 2014 after years in salons on Chapel Street. Mira will happily talk you out of a colour that won’t suit your routine.',
    good: ['Balayage', 'Blondes', 'Colour correction'],
    tone: 'bg-oxblood text-paper',
  },
  {
    id: 'theo',
    name: 'Theo Nguyen',
    role: 'Senior stylist',
    years: 11,
    bio: 'Precise, quiet, quick with clippers. Most of our short-hair regulars have been seeing Theo for years.',
    good: ['Short cuts', 'Fades', 'Bobs'],
    tone: 'bg-ink text-paper',
  },
  {
    id: 'aroha',
    name: 'Aroha Pene',
    role: 'Curl specialist',
    years: 8,
    bio: 'Trained in dry cutting in Auckland and Sydney. Aroha teaches every curly client how to recreate the shape at home.',
    good: ['Curly cuts', 'Coils', 'Diffusing'],
    tone: 'bg-clay text-ink',
  },
  {
    id: 'sam',
    name: 'Sam Riordan',
    role: 'Stylist',
    years: 4,
    bio: 'Sam handles our wedding and formal bookings and does a very good lived-in brunette.',
    good: ['Event styling', 'Brunettes', 'Blow-dries'],
    tone: 'bg-stone text-ink',
  },
]

/** Opening hours in minutes from midnight, indexed by JS day (0 = Sunday). */
export const hours: (null | { open: number; close: number })[] = [
  { open: 10 * 60, close: 16 * 60 },
  null,
  { open: 9 * 60, close: 17 * 60 + 30 },
  { open: 9 * 60, close: 17 * 60 + 30 },
  { open: 9 * 60, close: 20 * 60 },
  { open: 9 * 60, close: 20 * 60 },
  { open: 8 * 60 + 30, close: 16 * 60 },
]

export const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const faqs = [
  {
    q: 'Do you take walk-ins?',
    a: 'Sometimes. Fringe tidies and blow-dries can usually be squeezed in on weekday mornings. For anything else, book ahead. Thursday and Friday evenings fill up about two weeks out.',
  },
  {
    q: 'What is your cancellation policy?',
    a: 'Please give us 24 hours’ notice. Late cancellations and no-shows are charged 50% of the booked service. We’ll always waive it for genuine emergencies.',
  },
  {
    q: 'Why do I need a patch test?',
    a: 'Some people react to hair dye, and the reaction can show up 48 hours later. It’s a small dab behind the ear. Drop in any time we’re open, no appointment needed.',
  },
  {
    q: 'Should I come with clean hair?',
    a: 'For colour, hair washed a day or two before is ideal. For curly cuts, come with your curls styled the way you normally wear them, with no ponytail or clips, so we can see how they sit.',
  },
  {
    q: 'Is the salon accessible?',
    a: 'Yes. Entry from Gertrude Street is step-free, our basins recline and we have an accessible bathroom. Let us know if you need anything else and we’ll sort it out.',
  },
  {
    q: 'Do you price by hair length or gender?',
    a: 'Neither. We price by the service and the time it takes. A short cut is a short cut, whoever is wearing it.',
  },
]

export function fmtTime(mins: number) {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  const suffix = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return m === 0 ? `${h12}${suffix}` : `${h12}:${String(m).padStart(2, '0')}${suffix}`
}

export function fmtDuration(mins: number) {
  if (mins < 60) return `${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `${h} hr ${m}` : `${h} hr`
}

/** Deterministic "already booked" check so the slot grid looks lived in. */
function isTaken(dateKey: string, mins: number, stylistId: string) {
  let h = 2166136261
  const s = `${dateKey}|${mins}|${stylistId}`
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) % 100 < 55
}

export function dateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function slotsFor(date: Date, duration: number, stylistId: string, now = new Date()) {
  const h = hours[date.getDay()]
  if (!h) return []
  const key = dateKey(date)
  const isToday = key === dateKey(now)
  const nowMins = now.getHours() * 60 + now.getMinutes() + 60
  const out: number[] = []
  for (let t = h.open; t + duration <= h.close; t += 30) {
    if (isToday && t < nowMins) continue
    if (isTaken(key, t, stylistId)) continue
    out.push(t)
  }
  return out
}
