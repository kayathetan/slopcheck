export type Purchase = { merchant: string; amount: number; time: string }

export const samplePurchases: Purchase[] = [
  { merchant: 'Corner Bakery', amount: 4.35, time: 'Mon 8:12' },
  { merchant: 'Metro fare', amount: 2.9, time: 'Mon 8:40' },
  { merchant: 'Greenway Grocer', amount: 37.18, time: 'Tue 18:05' },
  { merchant: 'Second Story Books', amount: 12.49, time: 'Wed 13:22' },
  { merchant: 'Noodle counter', amount: 9.75, time: 'Thu 12:31' },
  { merchant: 'Hardware store', amount: 6.06, time: 'Sat 10:14' },
]

export const roundUp = (amount: number) => {
  const cents = Math.round(amount * 100)
  const up = Math.ceil(cents / 100) * 100 - cents
  return up / 100
}

export type Allocation = { label: string; pct: number; color: string }

export type Portfolio = {
  name: string
  blurb: string
  forWho: string
  allocation: Allocation[]
}

export const portfolios: Portfolio[] = [
  {
    name: 'Steady',
    blurb: 'Mostly bonds. Smaller swings, slower growth.',
    forWho: 'Money you might need in the next few years.',
    allocation: [
      { label: 'US stocks', pct: 20, color: 'var(--color-moss)' },
      { label: 'International stocks', pct: 10, color: 'var(--color-coin)' },
      { label: 'US bonds', pct: 50, color: 'var(--color-ink-soft)' },
      { label: 'Inflation-protected bonds', pct: 20, color: 'var(--color-clay)' },
    ],
  },
  {
    name: 'Balanced',
    blurb: 'The classic 60/40 split. A middle path.',
    forWho: 'Goals five to ten years out.',
    allocation: [
      { label: 'US stocks', pct: 40, color: 'var(--color-moss)' },
      { label: 'International stocks', pct: 20, color: 'var(--color-coin)' },
      { label: 'US bonds', pct: 30, color: 'var(--color-ink-soft)' },
      { label: 'Inflation-protected bonds', pct: 10, color: 'var(--color-clay)' },
    ],
  },
  {
    name: 'Growth',
    blurb: 'Mostly stocks. Bigger swings, more long-run upside.',
    forWho: 'Money you won’t touch for a decade or more.',
    allocation: [
      { label: 'US stocks', pct: 60, color: 'var(--color-moss)' },
      { label: 'International stocks', pct: 30, color: 'var(--color-coin)' },
      { label: 'US bonds', pct: 10, color: 'var(--color-ink-soft)' },
      { label: 'Inflation-protected bonds', pct: 0, color: 'var(--color-clay)' },
    ],
  },
]

export const faqs: { q: string; a: string }[] = [
  {
    q: 'When does my spare change actually get invested?',
    a: 'Round-ups collect in a holding balance. Once they reach $5, we sweep them into your portfolio on the next trading day. Small amounts are bought as fractional shares, so every cent is put to work.',
  },
  {
    q: 'Can I lose money?',
    a: 'Yes. Investments go up and down, and you could get back less than you put in. That’s true of every portfolio we offer, including Steady. If you need the money soon, a savings account is a better home for it.',
  },
  {
    q: 'What happens if Spare goes out of business?',
    a: 'Your investments are held in your name at a separate custodian broker, not on our balance sheet. Brokerage accounts are covered by SIPC up to $500,000 if a member firm fails. SIPC does not protect against market losses.',
  },
  {
    q: 'Can I take my money out?',
    a: 'Any time, with no withdrawal fee. Selling takes one trading day and the transfer to your bank usually lands two to three business days after that.',
  },
  {
    q: 'What does the ETF expense ratio mean for me?',
    a: 'The funds in our portfolios charge their own small annual fee, between 0.03% and 0.10% depending on the portfolio. On a $1,000 balance that’s 30¢ to $1 a year. It’s taken inside the fund, not billed to you separately.',
  },
  {
    q: 'Can I pause round-ups?',
    a: 'Yes — pause them for a week, a month, or indefinitely from the app. You can also set a weekly cap so a big shopping week doesn’t pull more than you expected.',
  },
]
