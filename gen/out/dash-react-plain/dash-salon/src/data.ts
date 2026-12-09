export type Status = 'booked' | 'arrived' | 'in-chair' | 'done' | 'no-show'

export interface Stylist {
  id: string
  name: string
  role: string
  color: string // tailwind-safe hex used inline
}

export interface Service {
  id: string
  name: string
  minutes: number
  price: number
}

export interface Appointment {
  id: string
  client: string
  phone: string
  stylistId: string
  serviceId: string
  start: number // minutes from midnight
  status: Status
  note?: string
}

export const OPEN = 9 * 60
export const CLOSE = 19 * 60

export const stylists: Stylist[] = [
  { id: 'mara', name: 'Mara Ellis', role: 'Owner · Colour', color: '#b4532a' },
  { id: 'jun', name: 'Jun Park', role: 'Senior stylist', color: '#3f6b5c' },
  { id: 'theo', name: 'Theo Grant', role: 'Barber', color: '#4a5a8a' },
  { id: 'priya', name: 'Priya Shah', role: 'Stylist', color: '#8a4a72' },
]

export const services: Service[] = [
  { id: 'cut', name: 'Cut & finish', minutes: 45, price: 58 },
  { id: 'mens', name: 'Men’s cut', minutes: 30, price: 34 },
  { id: 'blow', name: 'Blow-dry', minutes: 30, price: 32 },
  { id: 'root', name: 'Root colour', minutes: 90, price: 85 },
  { id: 'balay', name: 'Balayage', minutes: 150, price: 190 },
  { id: 'gloss', name: 'Gloss & tone', minutes: 45, price: 48 },
  { id: 'beard', name: 'Beard trim', minutes: 15, price: 15 },
  { id: 'fringe', name: 'Fringe tidy', minutes: 15, price: 10 },
]

export const serviceById = (id: string) => services.find((s) => s.id === id)!
export const stylistById = (id: string) => stylists.find((s) => s.id === id)!

const t = (h: number, m = 0) => h * 60 + m

let seq = 0
const a = (
  client: string,
  phone: string,
  stylistId: string,
  serviceId: string,
  start: number,
  status: Status = 'booked',
  note?: string,
): Appointment => ({ id: `a${++seq}`, client, phone, stylistId, serviceId, start, status, note })

export const initialAppointments: Appointment[] = [
  a('Hannah Cole', '07700 900112', 'mara', 'balay', t(9, 0), 'done', 'Patch test 28 Nov – clear'),
  a('Ruth Okafor', '07700 900348', 'mara', 'gloss', t(11, 45), 'done'),
  a('Ines Duarte', '07700 900571', 'mara', 'root', t(13, 30), 'in-chair', 'Shade 6.3 + 20 vol'),
  a('Claire Bow', '07700 900203', 'mara', 'cut', t(15, 30)),
  a('Sofia Laine', '07700 900944', 'mara', 'root', t(16, 30), 'booked', 'First colour visit – needs patch test confirmation'),

  a('Ben Archer', '07700 900417', 'jun', 'cut', t(9, 30), 'done'),
  a('Lena Fox', '07700 900652', 'jun', 'blow', t(10, 30), 'no-show'),
  a('Maya Ito', '07700 900780', 'jun', 'cut', t(11, 15), 'done'),
  a('Oliver Kent', '07700 900233', 'jun', 'cut', t(14, 0), 'arrived'),
  a('Grace Hill', '07700 900519', 'jun', 'gloss', t(15, 0)),
  a('Nadia Rahim', '07700 900861', 'jun', 'blow', t(17, 0)),

  a('Sam Ortiz', '07700 900125', 'theo', 'mens', t(9, 0), 'done'),
  a('Dev Patel', '07700 900390', 'theo', 'mens', t(9, 30), 'done'),
  a('Tom Reed', '07700 900664', 'theo', 'beard', t(10, 0), 'done'),
  a('Arjun Mehta', '07700 900738', 'theo', 'mens', t(12, 0), 'done'),
  a('Luke Ward', '07700 900201', 'theo', 'mens', t(13, 45), 'in-chair'),
  a('Kai Brennan', '07700 900455', 'theo', 'mens', t(14, 30)),
  a('Felix Moore', '07700 900983', 'theo', 'beard', t(15, 0)),
  a('Ravi Nair', '07700 900312', 'theo', 'mens', t(17, 30)),

  a('Emma Shaw', '07700 900877', 'priya', 'cut', t(10, 0), 'done'),
  a('Zoe Grant', '07700 900146', 'priya', 'fringe', t(11, 0), 'done'),
  a('Alice Moon', '07700 900590', 'priya', 'blow', t(12, 30), 'done'),
  a('Jess Thorne', '07700 900722', 'priya', 'cut', t(14, 15), 'booked', 'Running 10 min late (texted)'),
  a('Holly West', '07700 900308', 'priya', 'gloss', t(16, 0)),
]

export const weekRevenue = [
  { day: 'Tue', amount: 1180 },
  { day: 'Wed', amount: 1420 },
  { day: 'Thu', amount: 1655 },
  { day: 'Fri', amount: 2210 },
  { day: 'Sat', amount: 2630 },
]

export interface StockItem {
  name: string
  onHand: number
  par: number
}

export const stock: StockItem[] = [
  { name: '20 vol developer (1L)', onHand: 2, par: 6 },
  { name: 'Lightener 500g', onHand: 1, par: 4 },
  { name: 'Gloss 9.01', onHand: 3, par: 4 },
  { name: 'Bond repair shampoo (retail)', onHand: 9, par: 8 },
  { name: 'Foils, pre-cut', onHand: 1, par: 3 },
]

export const fmtTime = (mins: number) => {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return `${h}:${m.toString().padStart(2, '0')}`
}

export const money = (n: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(n)
