export type Discipline = 'Yoga' | 'Reformer' | 'Mat Pilates'

export type ClassType = {
  name: string
  discipline: Discipline
  length: string
  level: string
  description: string
}

export const classTypes: ClassType[] = [
  {
    name: 'Slow Flow',
    discipline: 'Yoga',
    length: '60 min',
    level: 'All levels',
    description:
      'Vinyasa at half speed. Longer holds, fewer chaturangas, and enough time to actually notice what your hips are doing.',
  },
  {
    name: 'Strong Flow',
    discipline: 'Yoga',
    length: '60 min',
    level: 'Some experience',
    description:
      'A heated-up sequence with arm balances and inversions offered, never required. Expect to sweat.',
  },
  {
    name: 'Yin & Breath',
    discipline: 'Yoga',
    length: '75 min',
    level: 'All levels',
    description:
      'Floor-based, prop-heavy, three to five minutes per shape. Ends with twenty minutes of guided breathing. Good on a Sunday night.',
  },
  {
    name: 'Reformer Foundations',
    discipline: 'Reformer',
    length: '50 min',
    level: 'New to reformer',
    description:
      'How the springs, straps and carriage work, and how to set up safely. Required before booking open reformer classes — or show us you’ve done it elsewhere.',
  },
  {
    name: 'Reformer',
    discipline: 'Reformer',
    length: '50 min',
    level: 'Post-foundations',
    description:
      'Full-body, spring-loaded and precise. Eight machines, so the teacher sees every rep.',
  },
  {
    name: 'Mat Pilates',
    discipline: 'Mat Pilates',
    length: '45 min',
    level: 'All levels',
    description:
      'Classical mat repertoire with small apparatus — rings, balls, bands. Deep core work you’ll feel the next morning.',
  },
  {
    name: 'Pre & Postnatal',
    discipline: 'Mat Pilates',
    length: '60 min',
    level: 'From 14 weeks',
    description:
      'Run by Ines, who is trained in pelvic health. Babies under crawling age welcome in the postnatal block.',
  },
]

export type Session = {
  time: string
  name: string
  teacher: string
  room: 'Long Room' | 'Reformer Room'
  spots: number
}

export const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
export type Day = (typeof days)[number]

export const timetable: Record<Day, Session[]> = {
  Mon: [
    { time: '06:45', name: 'Strong Flow', teacher: 'Theo', room: 'Long Room', spots: 3 },
    { time: '07:15', name: 'Reformer', teacher: 'Mara', room: 'Reformer Room', spots: 0 },
    { time: '12:15', name: 'Mat Pilates', teacher: 'Mara', room: 'Long Room', spots: 8 },
    { time: '18:00', name: 'Reformer', teacher: 'Josie', room: 'Reformer Room', spots: 2 },
    { time: '18:30', name: 'Slow Flow', teacher: 'Ruth', room: 'Long Room', spots: 6 },
  ],
  Tue: [
    { time: '07:00', name: 'Reformer Foundations', teacher: 'Josie', room: 'Reformer Room', spots: 4 },
    { time: '09:30', name: 'Pre & Postnatal', teacher: 'Ines', room: 'Long Room', spots: 5 },
    { time: '12:15', name: 'Slow Flow', teacher: 'Ruth', room: 'Long Room', spots: 9 },
    { time: '18:00', name: 'Strong Flow', teacher: 'Theo', room: 'Long Room', spots: 1 },
    { time: '19:00', name: 'Reformer', teacher: 'Mara', room: 'Reformer Room', spots: 0 },
  ],
  Wed: [
    { time: '06:45', name: 'Reformer', teacher: 'Josie', room: 'Reformer Room', spots: 1 },
    { time: '07:00', name: 'Slow Flow', teacher: 'Ruth', room: 'Long Room', spots: 7 },
    { time: '12:15', name: 'Mat Pilates', teacher: 'Ines', room: 'Long Room', spots: 10 },
    { time: '18:00', name: 'Reformer', teacher: 'Mara', room: 'Reformer Room', spots: 3 },
    { time: '19:30', name: 'Yin & Breath', teacher: 'Ruth', room: 'Long Room', spots: 4 },
  ],
  Thu: [
    { time: '06:45', name: 'Strong Flow', teacher: 'Theo', room: 'Long Room', spots: 5 },
    { time: '07:15', name: 'Reformer', teacher: 'Josie', room: 'Reformer Room', spots: 0 },
    { time: '09:30', name: 'Pre & Postnatal', teacher: 'Ines', room: 'Long Room', spots: 6 },
    { time: '18:00', name: 'Reformer Foundations', teacher: 'Mara', room: 'Reformer Room', spots: 5 },
    { time: '18:30', name: 'Mat Pilates', teacher: 'Mara', room: 'Long Room', spots: 2 },
  ],
  Fri: [
    { time: '07:00', name: 'Reformer', teacher: 'Mara', room: 'Reformer Room', spots: 2 },
    { time: '07:30', name: 'Slow Flow', teacher: 'Theo', room: 'Long Room', spots: 8 },
    { time: '12:15', name: 'Reformer', teacher: 'Josie', room: 'Reformer Room', spots: 4 },
    { time: '17:30', name: 'Strong Flow', teacher: 'Theo', room: 'Long Room', spots: 6 },
  ],
  Sat: [
    { time: '08:00', name: 'Reformer', teacher: 'Josie', room: 'Reformer Room', spots: 0 },
    { time: '09:00', name: 'Strong Flow', teacher: 'Theo', room: 'Long Room', spots: 2 },
    { time: '09:15', name: 'Reformer', teacher: 'Mara', room: 'Reformer Room', spots: 1 },
    { time: '10:30', name: 'Mat Pilates', teacher: 'Ines', room: 'Long Room', spots: 7 },
    { time: '11:00', name: 'Reformer Foundations', teacher: 'Josie', room: 'Reformer Room', spots: 6 },
  ],
  Sun: [
    { time: '09:30', name: 'Slow Flow', teacher: 'Ruth', room: 'Long Room', spots: 4 },
    { time: '10:00', name: 'Reformer', teacher: 'Mara', room: 'Reformer Room', spots: 3 },
    { time: '18:00', name: 'Yin & Breath', teacher: 'Ruth', room: 'Long Room', spots: 9 },
  ],
}

export const teachers = [
  {
    name: 'Ruth Abara',
    role: 'Founder · Yoga',
    initials: 'RA',
    bio: 'Opened Halden in 2017 after a decade teaching in borrowed church halls. Teaches slow, teaches yin, and will tell you to bend your knees.',
    training: '500hr Vinyasa, Yin with Sarah Powers',
  },
  {
    name: 'Mara Lindqvist',
    role: 'Head of Pilates',
    initials: 'ML',
    bio: 'Former contemporary dancer. Runs the reformer programme and trains new instructors. Notices when your ribs flare.',
    training: 'Comprehensive Classical Pilates',
  },
  {
    name: 'Theo Marsh',
    role: 'Yoga',
    initials: 'TM',
    bio: 'Teaches the early Strong Flows. Climber, so expect more shoulder work than you planned for.',
    training: '300hr Vinyasa, Mobility Specialist',
  },
  {
    name: 'Josie Okafor',
    role: 'Reformer',
    initials: 'JO',
    bio: 'Physiotherapist by day. Good with old injuries and the people who carry them.',
    training: 'BSc Physiotherapy, STOTT Reformer',
  },
  {
    name: 'Ines Duarte',
    role: 'Mat & Pre/Postnatal',
    initials: 'ID',
    bio: 'Specialises in pregnancy and the year after. Mother of two; runs the Tuesday and Thursday 9:30s.',
    training: 'Pelvic Health Pilates, Mat Comprehensive',
  },
]

export type Price = {
  name: string
  price: string
  unit: string
  note: string
  includes: string[]
  featured?: boolean
}

export const prices: Price[] = [
  {
    name: 'First fortnight',
    price: '£45',
    unit: 'once',
    note: 'New to Halden',
    includes: ['Unlimited mat & yoga for 14 days', 'One Reformer Foundations', 'Free mat hire'],
    featured: true,
  },
  {
    name: 'Drop-in',
    price: '£18',
    unit: 'per class',
    note: 'Reformer £26',
    includes: ['Any yoga or mat class', 'Book up to 7 days ahead', 'Mat hire £2'],
  },
  {
    name: '10 classes',
    price: '£150',
    unit: 'valid 4 months',
    note: 'Reformer pack £220',
    includes: ['£15 per class', 'Shareable with one other person', 'Pause once for illness'],
  },
  {
    name: 'Membership',
    price: '£119',
    unit: 'per month',
    note: 'Add reformer ×4 for £60',
    includes: ['Unlimited yoga & mat', 'Book 14 days ahead', 'Free mat hire, 1 guest pass a month', 'Cancel with 30 days’ notice'],
  },
]

export const faqs = [
  {
    q: 'I’ve never done yoga or pilates. Where should I start?',
    a: 'Slow Flow or Mat Pilates. Both are taught for mixed levels and the teacher will give you an easier option for anything that doesn’t suit. For reformer, book Foundations first — it’s fifty minutes on how the machine works so you can enjoy the regular classes.',
  },
  {
    q: 'What do I need to bring?',
    a: 'Clothes you can move in and some water. We have mats, blocks, bolsters and straps for everyone. For reformer, grip socks are required — bring your own or buy a pair at the desk for £10.',
  },
  {
    q: 'What’s the cancellation policy?',
    a: 'Cancel up to 12 hours before a yoga or mat class and 24 hours before reformer and you get the credit back. Later than that, the class is used. If you’re on the waitlist and a spot opens, we’ll text you.',
  },
  {
    q: 'Can I come if I’m pregnant or recovering from an injury?',
    a: 'Usually, yes — tell the teacher before class. Our Pre & Postnatal sessions are designed for pregnancy from 14 weeks, and Josie runs one-to-ones for anyone working back from injury.',
  },
  {
    q: 'Is there anywhere to shower?',
    a: 'Two showers, with towels, shampoo and a hairdryer. There are lockers for valuables and a bike rack at the back.',
  },
]
