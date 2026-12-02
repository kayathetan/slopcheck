export type Discipline = 'yoga' | 'reformer'

export type Session = {
  time: string
  length: number
  name: string
  teacher: string
  room: 'Upper room' | 'Reformer room'
  discipline: Discipline
  spots: number
}

export const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
export type Day = (typeof days)[number]

export const dayNames: Record<Day, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
  Sun: 'Sunday',
}

const y = (time: string, length: number, name: string, teacher: string, spots: number): Session => ({
  time, length, name, teacher, spots, room: 'Upper room', discipline: 'yoga',
})
const r = (time: string, length: number, name: string, teacher: string, spots: number): Session => ({
  time, length, name, teacher, spots, room: 'Reformer room', discipline: 'reformer',
})

export const timetable: Record<Day, Session[]> = {
  Mon: [
    r('06:45', 50, 'Reformer foundations', 'Ines', 4),
    y('07:00', 60, 'Morning vinyasa', 'Callum', 9),
    r('12:15', 45, 'Lunch reformer', 'Ines', 0),
    y('18:00', 75, 'Slow flow', 'Morag', 6),
    r('19:30', 50, 'Reformer strength', 'Priya', 2),
  ],
  Tue: [
    y('06:45', 60, 'Ashtanga half primary', 'Callum', 11),
    r('09:30', 50, 'Reformer foundations', 'Priya', 5),
    r('17:45', 50, 'Jump board', 'Ines', 1),
    y('19:00', 60, 'Yin', 'Morag', 14),
  ],
  Wed: [
    r('06:45', 50, 'Reformer strength', 'Priya', 3),
    y('09:30', 75, 'Gentle yoga', 'Morag', 8),
    y('12:15', 45, 'Lunch vinyasa', 'Callum', 10),
    r('18:00', 50, 'Reformer foundations', 'Ines', 6),
    y('19:30', 90, 'Yin and breathwork', 'Morag', 4),
  ],
  Thu: [
    y('07:00', 60, 'Morning vinyasa', 'Callum', 12),
    r('12:15', 45, 'Lunch reformer', 'Priya', 2),
    r('18:00', 50, 'Jump board', 'Ines', 0),
    y('19:15', 75, 'Slow flow', 'Callum', 7),
  ],
  Fri: [
    r('06:45', 50, 'Reformer strength', 'Ines', 5),
    y('09:30', 60, 'Pregnancy yoga', 'Morag', 6),
    y('17:30', 60, 'Friday unwind', 'Morag', 13),
  ],
  Sat: [
    r('08:30', 50, 'Reformer foundations', 'Priya', 0),
    y('09:00', 90, 'Long vinyasa', 'Callum', 3),
    r('09:45', 50, 'Reformer strength', 'Priya', 4),
    y('11:15', 60, 'Beginners yoga', 'Morag', 9),
  ],
  Sun: [
    y('09:30', 75, 'Slow flow', 'Callum', 10),
    r('10:30', 50, 'Reformer stretch', 'Ines', 6),
    y('17:00', 90, 'Yin and breathwork', 'Morag', 5),
  ],
}

export const yogaClasses = [
  { name: 'Morning vinyasa', pace: 'Brisk', note: 'Linked movement and breath, sun salutations, a short rest. You leave warm.' },
  { name: 'Slow flow', pace: 'Steady', note: 'Fewer poses held for longer, with time to set up properly. Good after a desk day.' },
  { name: 'Ashtanga half primary', pace: 'Brisk', note: 'The traditional sequence, led, up to the seated poses. Some practice helps.' },
  { name: 'Yin', pace: 'Still', note: 'Floor poses held three to five minutes with bolsters and blocks. Quiet and deep.' },
  { name: 'Beginners yoga', pace: 'Steady', note: 'The names, the shapes and how to modify them. Bring questions.' },
  { name: 'Pregnancy yoga', pace: 'Gentle', note: 'From 14 weeks. Taught by Morag, who trained with the Birthlight school.' },
]

export const reformerClasses = [
  { name: 'Reformer foundations', pace: 'Steady', note: 'How to set the springs, footbar and straps, then a full-body class. Start here.' },
  { name: 'Reformer strength', pace: 'Brisk', note: 'Heavier springs, fewer reps, longer holds. Expect shaky legs.' },
  { name: 'Jump board', pace: 'Brisk', note: 'Low-impact cardio lying down. Six minutes of jumping, then the rest of the class.' },
  { name: 'Reformer stretch', pace: 'Gentle', note: 'Light springs used for assisted stretching. A good Sunday reset.' },
]

export const teachers = [
  {
    name: 'Morag Laing',
    initials: 'ML',
    teaches: 'Yin, slow flow, pregnancy yoga',
    bio: 'Taught in Glasgow for twelve years before opening Lowtide. Her classes run quiet and her adjustments are always offered, never assumed.',
    tone: 'bg-moss text-chalk',
    width: 'md:col-span-5',
  },
  {
    name: 'Callum Reid',
    initials: 'CR',
    teaches: 'Vinyasa, ashtanga',
    bio: 'A former rower who came to yoga for his back and stayed. Clear cues, steady counts, a lot of attention on the breath.',
    tone: 'bg-plum text-chalk',
    width: 'md:col-span-4',
  },
  {
    name: 'Ines Duarte',
    initials: 'ID',
    teaches: 'Reformer foundations, jump board',
    bio: 'Physiotherapist and comprehensively trained pilates teacher. If something twinges, tell her — she will have an alternative.',
    tone: 'bg-lilac text-plum',
    width: 'md:col-span-4',
  },
  {
    name: 'Priya Nair',
    initials: 'PN',
    teaches: 'Reformer strength, foundations',
    bio: 'Came from contemporary dance. Her strength classes are hard and well-paced, and she learns your name by week two.',
    tone: 'bg-saffron text-plum',
    width: 'md:col-span-5',
  },
]

export const prices = [
  { name: 'First week', price: '£25', detail: 'Unlimited classes for seven days from your first booking. New students only.', yoga: true, reformer: true },
  { name: 'Single yoga class', price: '£14', detail: 'Valid for 30 days.', yoga: true, reformer: false },
  { name: 'Single reformer class', price: '£22', detail: 'Valid for 30 days.', yoga: false, reformer: true },
  { name: '10 yoga classes', price: '£115', detail: 'Valid for four months. Shareable with one other person.', yoga: true, reformer: false },
  { name: '10 reformer classes', price: '£190', detail: 'Valid for four months.', yoga: false, reformer: true },
  { name: 'Monthly, unlimited', price: '£129', detail: 'All yoga, plus eight reformer classes a month. Cancel with a month’s notice.', yoga: true, reformer: true },
]

export const faqs = [
  {
    q: 'I have never done reformer pilates. Which class do I book?',
    a: 'Reformer foundations. We take the first ten minutes to show you how to change the springs and footbar safely, and the teacher will check your setup before you start.',
  },
  {
    q: 'What should I bring?',
    a: 'Clothes you can move in. Mats, blocks, bolsters and blankets are provided. Reformer classes need grip socks — we sell them at the desk for £8, or bring your own.',
  },
  {
    q: 'Is the yoga room heated?',
    a: 'It is kept warm, around 24°C, not hot. We do not run hot yoga.',
  },
  {
    q: 'How late can I cancel?',
    a: 'Up to 12 hours before a yoga class and 24 hours before a reformer class, and the credit goes back to your account. Later than that, the class is used.',
  },
  {
    q: 'I have an injury or I am pregnant. Can I come?',
    a: 'Usually, yes. Tell your teacher before class starts. For reformer classes, Ines is happy to talk it through by email first.',
  },
]
