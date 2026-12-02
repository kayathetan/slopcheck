import { useId, useMemo, useState, type CSSProperties } from 'react'

const money = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

type Jar = { key: string; name: string; note: string; amount: number; color: string }

const FIXED = { rent: 850, bills: 140, groceries: 300 }
const MIN_PAY = 1200
const MAX_PAY = 4500

function splitPaycheck(pay: number) {
  const fixed = FIXED.rent + FIXED.bills + FIXED.groceries
  const afterFixed = pay - fixed
  const savings = Math.max(0, Math.min(Math.round(pay * 0.1), afterFixed))
  const spending = Math.max(0, afterFixed - savings)
  const shortfall = Math.max(0, -afterFixed)

  const jars: Jar[] = [
    { key: 'rent', name: 'Rent', note: 'Due on the 1st', amount: FIXED.rent, color: 'bg-coral' },
    { key: 'bills', name: 'Bills', note: 'Phone, transit, streaming', amount: FIXED.bills, color: 'bg-lilac' },
    { key: 'food', name: 'Groceries', note: 'About $70 a week', amount: FIXED.groceries, color: 'bg-mint' },
    { key: 'save', name: 'Savings', note: '10% off the top', amount: savings, color: 'bg-ink' },
    { key: 'spend', name: 'Spending', note: 'Yours, guilt-free', amount: spending, color: 'bg-butter' },
  ]
  return { jars, spending, shortfall, perDay: spending / 30 }
}

function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2 text-2xl font-black tracking-tight">
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
        <rect x="2" y="2" width="26" height="26" rx="8" fill="#1b1e4b" />
        <rect x="7" y="16" width="4" height="7" rx="1.5" fill="#ff7b6b" />
        <rect x="13" y="11" width="4" height="12" rx="1.5" fill="#4fd1a0" />
        <rect x="19" y="7" width="4" height="16" rx="1.5" fill="#ffd447" />
      </svg>
      Spare
    </a>
  )
}

function Splitter() {
  const [pay, setPay] = useState(2600)
  const id = useId()
  const { jars, perDay, shortfall } = useMemo(() => splitPaycheck(pay), [pay])
  const fill = ((pay - MIN_PAY) / (MAX_PAY - MIN_PAY)) * 100
  const total = Math.max(pay, jars.reduce((s, j) => s + j.amount, 0))

  return (
    <div className="rounded-[28px] border-[3px] border-ink bg-paper p-6 shadow-[8px_8px_0_var(--color-ink)] sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <label htmlFor={id} className="text-lg font-semibold">
          What you take home a month
        </label>
        <output htmlFor={id} className="num text-4xl font-black tracking-tight sm:text-5xl">
          {money(pay)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={MIN_PAY}
        max={MAX_PAY}
        step={50}
        value={pay}
        onChange={(e) => setPay(Number(e.target.value))}
        className="pay-range mt-5"
        style={{ '--fill': `${fill}%` } as CSSProperties}
      />

      {/* Jars */}
      <div className="mt-8 grid grid-cols-5 gap-2 sm:gap-3" aria-hidden="true">
        {jars.map((jar, i) => {
          const share = jar.amount / total
          return (
            <div key={jar.key} className="flex flex-col">
              <div className="relative flex h-44 flex-col justify-end overflow-hidden rounded-t-2xl rounded-b-lg border-[3px] border-ink bg-sky sm:h-56">
                <div className="jar-seg flex flex-col justify-end" style={{ flexGrow: share }}>
                  <div
                    className={`pour h-full min-h-[6px] ${jar.color}`}
                    style={{ animationDelay: `${150 + i * 110}ms` }}
                  />
                </div>
                <div className="jar-seg" style={{ flexGrow: 1 - share, order: -1 }} />
              </div>
              <span className="num mt-2 text-sm font-bold sm:text-base">{Math.round(share * 100)}%</span>
            </div>
          )
        })}
      </div>

      <ul className="mt-5 divide-y-2 divide-ink/10">
        {jars.map((jar) => (
          <li key={jar.key} className="flex items-center gap-3 py-2.5">
            <span className={`h-4 w-4 shrink-0 rounded-full border-2 border-ink ${jar.color}`} aria-hidden="true" />
            <span className="font-bold">{jar.name}</span>
            <span className="hidden text-ink-soft sm:inline">{jar.note}</span>
            <span className="num ml-auto font-bold">{money(jar.amount)}</span>
          </li>
        ))}
      </ul>

      <div
        className={`mt-5 rounded-2xl p-4 ${shortfall > 0 ? 'bg-coral/30' : 'bg-butter'}`}
        aria-live="polite"
      >
        {shortfall > 0 ? (
          <p className="font-semibold">
            This month is {money(shortfall)} short. Spare would flag it now, two weeks before rent's due, so you
            can pick up a shift or move a bill.
          </p>
        ) : (
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold">Safe to spend today:</span>
            <span className="num text-3xl font-black tracking-tight">{money(perDay)}</span>
          </p>
        )}
      </div>
    </div>
  )
}

const steps = [
  {
    title: 'Link your bank',
    body: 'Spare spots your paycheck by itself, whether it comes every two weeks, monthly, or whenever a client pays you.',
  },
  {
    title: 'Fill your jars once',
    body: "Tell it what rent costs and what you want saved. It suggests the rest from what you've actually spent in the last three months.",
  },
  {
    title: 'Spend the daily number',
    body: "Every morning you get one figure: what you can spend today without touching rent. Spend less and tomorrow's goes up.",
  },
]

const situations = [
  {
    title: 'Rent comes out before payday',
    body: 'Spare holds rent aside from the paycheck before, so the 1st never catches you at $12.',
    color: 'bg-coral',
  },
  {
    title: 'Your hours change every week',
    body: 'Gig and shift income gets averaged over the last eight weeks, so a slow week shrinks your daily number gently instead of all at once.',
    color: 'bg-lilac',
  },
  {
    title: 'Dinner with friends, split six ways',
    body: "Log what you paid, tag who owes you, and Spare moves it back into Spending when they pay you back.",
    color: 'bg-mint',
  },
  {
    title: "Subscriptions you forgot you had",
    body: "A list of everything that charges you on repeat, with the date it'll hit next. Cancel from the same screen.",
    color: 'bg-butter',
  },
]

const faqs = [
  {
    q: 'Is my bank login safe?',
    a: "Spare connects through Plaid and never sees or stores your bank password. It has read-only access: it can see transactions, it can't move money.",
  },
  {
    q: 'Do I need a lot of money for this to work?',
    a: "No. Spare is built for paychecks under $4,000 a month, where every $50 matters. If a month doesn't add up, it tells you early instead of letting you find out at checkout.",
  },
  {
    q: 'What if I already have a budget spreadsheet?',
    a: 'Import it as a CSV. Your categories become jars, and you stop typing in every coffee by hand.',
  },
  {
    q: 'Can I cancel Plus anytime?',
    a: "Yes, in two taps from Settings. You keep everything you've set up and drop back to the free plan.",
  },
]

export default function App() {
  return (
    <div id="top" className="overflow-x-clip">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <nav className="flex items-center gap-6 text-[15px] font-semibold">
          <a href="#how" className="hidden hover:underline sm:inline">
            How it works
          </a>
          <a href="#pricing" className="hidden hover:underline sm:inline">
            Pricing
          </a>
          <a
            href="#download"
            className="rounded-full bg-ink px-5 py-2.5 text-paper transition-colors hover:bg-ink-soft"
          >
            Get Spare
          </a>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-8 pb-20 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pt-14 lg:pb-28">
          <div>
            <h1 className="text-[clamp(3rem,7.4vw,6.25rem)] leading-[0.92] font-black tracking-[-0.045em]">
              Your paycheck, sorted the day it&nbsp;lands.
            </h1>
            <p className="mt-7 max-w-[34ch] text-xl leading-relaxed text-ink-soft sm:text-[1.375rem]">
              Spare splits every paycheck into rent, bills, groceries and savings, then tells you one number:
              what's safe to spend today.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#download"
                className="rounded-full border-[3px] border-ink bg-butter px-7 py-3.5 text-lg font-bold shadow-[4px_4px_0_var(--color-ink)] transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--color-ink)] active:translate-y-0.5 active:shadow-[1px_1px_0_var(--color-ink)]"
              >
                Download for free
              </a>
              <span className="text-ink-soft">iPhone and Android. No card needed.</span>
            </div>
          </div>

          <div>
            <Splitter />
            <p className="mt-6 pl-1 text-sm text-ink-soft">
              Drag to try it with your own take-home pay. Example uses $850 rent; you set your own in the app.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="bg-ink text-paper">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
            <h2 className="max-w-[18ch] text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1] font-black tracking-[-0.035em]">
              Ten minutes to set up. Then it runs itself.
            </h2>
            <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
              {steps.map((s, i) => (
                <li key={s.title} className="border-t-[3px] border-paper/25 pt-6">
                  <span className="num block text-6xl font-black text-butter">{i + 1}</span>
                  <h3 className="mt-4 text-2xl font-bold tracking-tight">{s.title}</h3>
                  <p className="mt-3 max-w-[40ch] text-lg leading-relaxed text-paper/75">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Daily number */}
        <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
          <div className="order-2 lg:order-1">
            <PhoneCard />
          </div>
          <div className="order-1 lg:order-2">
            <h2 className="max-w-[16ch] text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1] font-black tracking-[-0.035em]">
              One number instead of a spreadsheet.
            </h2>
            <p className="mt-6 max-w-[46ch] text-xl leading-relaxed text-ink-soft">
              Most budgets fail because checking them feels like homework. Spare does the math in the background
              and shows you what you can spend today. Under it, green means you're ahead. That's the whole check-in.
            </p>
            <ul className="mt-8 space-y-3 text-lg">
              <li className="flex gap-3">
                <Check /> Updates the moment you tap your card
              </li>
              <li className="flex gap-3">
                <Check /> Rolls leftover money into tomorrow
              </li>
              <li className="flex gap-3">
                <Check /> Warns you two weeks before a short month
              </li>
            </ul>
          </div>
        </section>

        {/* Situations */}
        <section className="bg-paper">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
            <h2 className="max-w-[20ch] text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1] font-black tracking-[-0.035em]">
              Made for money that doesn't arrive neatly.
            </h2>
            <div className="mt-14 divide-y-[3px] divide-ink border-y-[3px] border-ink">
              {situations.map((s) => (
                <div key={s.title} className="grid gap-3 py-8 md:grid-cols-[auto_1fr_1.2fr] md:items-baseline md:gap-8">
                  <span className={`h-5 w-5 rounded-full border-[3px] border-ink ${s.color}`} aria-hidden="true" />
                  <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{s.title}</h3>
                  <p className="max-w-[48ch] text-lg leading-relaxed text-ink-soft">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
          <h2 className="max-w-[18ch] text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1] font-black tracking-[-0.035em]">
            Free to start. Three dollars if you want more.
          </h2>
          <div className="mt-14 grid gap-6 md:grid-cols-2 md:gap-8">
            <div className="rounded-[28px] border-[3px] border-ink bg-sky p-8">
              <h3 className="text-2xl font-bold">Free</h3>
              <p className="num mt-3 text-6xl font-black tracking-tight">$0</p>
              <p className="mt-1 text-ink-soft">forever</p>
              <ul className="mt-8 space-y-3 text-lg">
                <li className="flex gap-3"><Check /> One bank account</li>
                <li className="flex gap-3"><Check /> Five jars</li>
                <li className="flex gap-3"><Check /> Daily safe-to-spend number</li>
              </ul>
            </div>
            <div className="rounded-[28px] border-[3px] border-ink bg-paper p-8 shadow-[8px_8px_0_var(--color-ink)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-2xl font-bold">Plus</h3>
                <span className="rounded-full bg-mint px-3 py-1 text-sm font-bold">Free with a student email</span>
              </div>
              <p className="num mt-3 text-6xl font-black tracking-tight">$3</p>
              <p className="mt-1 text-ink-soft">a month, or $30 a year</p>
              <ul className="mt-8 space-y-3 text-lg">
                <li className="flex gap-3"><Check /> Unlimited accounts and jars</li>
                <li className="flex gap-3"><Check /> Bill splitting with friends</li>
                <li className="flex gap-3"><Check /> Subscription tracker and cancel links</li>
                <li className="flex gap-3"><Check /> Irregular income smoothing</li>
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-4xl px-5 pb-20 sm:px-8 lg:pb-28">
          <h2 className="text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.05] font-black tracking-[-0.03em]">
            Questions people ask first
          </h2>
          <div className="mt-8 divide-y-2 divide-ink/15 border-y-2 border-ink/15">
            {faqs.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-xl font-bold">
                  {f.q}
                  <span className="plus grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink text-2xl leading-none" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="max-w-[60ch] pb-6 text-lg leading-relaxed text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Download */}
        <section id="download" className="px-3 pb-3 sm:px-5 sm:pb-5">
          <div className="rounded-[36px] bg-butter px-6 py-20 sm:px-12 lg:py-28">
            <div className="mx-auto max-w-7xl">
              <h2 className="max-w-[14ch] text-[clamp(2.75rem,6.4vw,5.5rem)] leading-[0.95] font-black tracking-[-0.045em]">
                Know what's yours before you spend it.
              </h2>
              <div className="mt-10 flex flex-wrap gap-4">
                <StoreButton store="App Store" />
                <StoreButton store="Google Play" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Logo />
        <p className="max-w-[60ch] text-sm leading-relaxed">
          Spare is a budgeting tool, not a bank. Bank connections are read-only and provided by Plaid. © 2026
          Spare Money, Inc.
        </p>
      </footer>
    </div>
  )
}

function Check() {
  return (
    <svg className="mt-1 h-5 w-5 shrink-0" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="10" fill="#4fd1a0" />
      <path d="M5.5 10.5l3 3 6-6.5" fill="none" stroke="#1b1e4b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function StoreButton({ store }: { store: string }) {
  return (
    <a
      href="#download"
      className="flex flex-col rounded-2xl bg-ink px-6 py-3 text-paper transition-colors hover:bg-ink-soft"
    >
      <span className="text-sm text-paper/70">Get it on</span>
      <span className="text-xl font-bold">{store}</span>
    </a>
  )
}

function PhoneCard() {
  const days = [38, 41, 22, 47, 44, 51, 46]
  const max = Math.max(...days)
  return (
    <div className="mx-auto w-full max-w-[360px] rounded-[44px] border-[3px] border-ink bg-ink p-3 shadow-[10px_10px_0_var(--color-lilac)]">
      <div className="rounded-[34px] bg-paper px-6 pt-8 pb-7">
        <p className="text-sm font-semibold text-ink-soft">Tuesday, Dec 2</p>
        <p className="mt-6 font-semibold">Safe to spend today</p>
        <p className="num text-7xl font-black tracking-[-0.05em]">$46</p>
        <p className="mt-2 inline-flex rounded-full bg-mint/40 px-3 py-1 text-sm font-bold">
          $9 ahead of last week
        </p>
        <div className="mt-8 flex h-28 items-end gap-2" role="img" aria-label="Daily spending allowance for the past week, between $22 and $51">
          {days.map((d, i) => (
            <div
              key={i}
              className={`flex-1 rounded-t-lg ${i === days.length - 1 ? 'bg-butter border-2 border-ink' : 'bg-sky-deep'}`}
              style={{ height: `${(d / max) * 100}%` }}
            />
          ))}
        </div>
        <div className="mt-6 space-y-3 border-t-2 border-ink/10 pt-5 text-[15px]">
          <div className="flex justify-between">
            <span>Oat latte</span>
            <span className="num font-bold">−$5.40</span>
          </div>
          <div className="flex justify-between">
            <span>Bus pass top-up</span>
            <span className="num text-ink-soft">from Bills</span>
          </div>
        </div>
      </div>
    </div>
  )
}
