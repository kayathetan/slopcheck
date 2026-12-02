import { useState } from 'react'
import {
  classTypes,
  days,
  faqs,
  prices,
  teachers,
  timetable,
  type Day,
  type Discipline,
  type Session,
} from './data'

const todayKey: Day = days[(new Date().getDay() + 6) % 7]

const nav = [
  { href: '#classes', label: 'Classes' },
  { href: '#timetable', label: 'Timetable' },
  { href: '#teachers', label: 'Teachers' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#visit', label: 'Visit' },
]

function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
        <a href="#top" className="flex items-baseline gap-2">
          <span className="display text-2xl font-medium">Halden</span>
          <span className="hidden text-xs uppercase tracking-[0.18em] text-ink-soft sm:inline">
            Yoga · Pilates
          </span>
        </a>
        <nav className="hidden items-center gap-7 text-sm md:flex">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className="text-ink-soft transition-colors hover:text-ink">
              {n.label}
            </a>
          ))}
          <a
            href="#pricing"
            className="rounded-full bg-ink px-4 py-2 text-paper transition-colors hover:bg-moss"
          >
            Try two weeks
          </a>
        </nav>
        <button
          className="text-sm font-medium md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-nav"
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" className="border-t border-line bg-paper px-5 py-4 md:hidden">
          {nav.map((n) => (
            <a
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className="block py-2.5 text-lg"
            >
              {n.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}

function Hero() {
  const today = timetable[todayKey]
  return (
    <section id="top" className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-14 md:grid-cols-12 md:px-8 md:pt-24">
      <div className="md:col-span-7">
        <p className="mb-6 text-sm text-ink-soft">Mill Lane studio · est. 2017</p>
        <h1 className="display text-5xl font-light leading-[1.02] sm:text-6xl lg:text-7xl">
          A small room for
          <br />
          <em className="font-normal text-clay">slow strength.</em>
        </h1>
        <p className="mt-8 max-w-md text-lg leading-relaxed text-ink-soft">
          Yoga and reformer pilates, seven days a week. Classes cap at fourteen on the mat and
          eight on the reformers, so your teacher knows your name by the second visit.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href="#timetable"
            className="rounded-full bg-clay px-6 py-3 font-medium text-paper transition-colors hover:bg-ink"
          >
            See this week’s classes
          </a>
          <a href="#pricing" className="group text-sm font-medium">
            New here? Two weeks for £45{' '}
            <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
          </a>
        </div>
      </div>

      <aside className="md:col-span-5 md:pl-6">
        <div className="rounded-t-[10rem] bg-moss px-7 pb-7 pt-20 text-paper">
          <p className="text-center text-xs uppercase tracking-[0.2em] text-paper/70">
            Today at Halden
          </p>
          <p className="display mt-2 text-center text-3xl font-light">{new Date().toLocaleDateString('en-GB', { weekday: 'long' })}</p>
          <ul className="mt-8 divide-y divide-paper/15 border-y border-paper/15">
            {today.map((s) => (
              <li key={s.time + s.name} className="flex items-baseline justify-between gap-4 py-3 text-sm">
                <span className="w-12 tabular-nums text-paper/70">{s.time}</span>
                <span className="flex-1">{s.name}</span>
                <span className="text-paper/70">{s.spots === 0 ? 'Waitlist' : `${s.spots} left`}</span>
              </li>
            ))}
          </ul>
          <a href="#timetable" className="mt-5 block text-center text-sm underline underline-offset-4 decoration-paper/40 hover:decoration-paper">
            Full timetable
          </a>
        </div>
      </aside>
    </section>
  )
}

const filters: ('All' | Discipline)[] = ['All', 'Yoga', 'Reformer', 'Mat Pilates']

function Classes() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')
  const shown = classTypes.filter((c) => filter === 'All' || c.discipline === filter)
  return (
    <section id="classes" className="border-t border-line bg-paper-dark/50">
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <h2 className="display text-4xl font-light md:text-5xl">Classes</h2>
            <p className="mt-4 max-w-lg text-ink-soft">
              Seven formats across two rooms. If you’re not sure which suits you, Slow Flow and Mat
              Pilates are the easiest places to start.
            </p>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter classes">
            {filters.map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                  filter === f
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line text-ink-soft hover:border-ink hover:text-ink'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-14 border-t border-ink/80">
          {shown.map((c) => (
            <li
              key={c.name}
              className="grid gap-3 border-b border-line py-7 md:grid-cols-12 md:gap-8"
            >
              <div className="md:col-span-4">
                <h3 className="display text-2xl">{c.name}</h3>
                <p className="mt-1 text-sm text-clay">{c.discipline}</p>
              </div>
              <p className="leading-relaxed text-ink-soft md:col-span-6">{c.description}</p>
              <dl className="flex gap-4 text-sm md:col-span-2 md:flex-col md:gap-1 md:text-right">
                <div>
                  <dt className="sr-only">Length</dt>
                  <dd>{c.length}</dd>
                </div>
                <div>
                  <dt className="sr-only">Level</dt>
                  <dd className="text-ink-soft">{c.level}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Timetable() {
  const [day, setDay] = useState<Day>(todayKey)
  const [booked, setBooked] = useState<Set<string>>(new Set())
  const [waitlisted, setWaitlisted] = useState<Set<string>>(new Set())

  const toggle = (set: Set<string>, setter: (s: Set<string>) => void, key: string) => {
    const next = new Set(set)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    setter(next)
  }

  const action = (s: Session) => {
    const key = `${day}-${s.time}-${s.name}`
    if (s.spots === 0) {
      const on = waitlisted.has(key)
      return (
        <button
          onClick={() => toggle(waitlisted, setWaitlisted, key)}
          className={`w-full rounded-full border px-4 py-2 text-sm transition-colors sm:w-32 ${
            on ? 'border-ink-soft bg-paper-dark' : 'border-line hover:border-ink'
          }`}
        >
          {on ? 'On waitlist ✓' : 'Join waitlist'}
        </button>
      )
    }
    const on = booked.has(key)
    return (
      <button
        onClick={() => toggle(booked, setBooked, key)}
        className={`w-full rounded-full px-4 py-2 text-sm font-medium transition-colors sm:w-32 ${
          on ? 'bg-moss text-paper' : 'bg-ink text-paper hover:bg-clay'
        }`}
      >
        {on ? 'Booked ✓' : 'Book'}
      </button>
    )
  }

  return (
    <section id="timetable" className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <h2 className="display text-4xl font-light md:text-5xl">This week</h2>
        <p className="text-sm text-ink-soft">
          {booked.size > 0
            ? `${booked.size} class${booked.size > 1 ? 'es' : ''} booked this session`
            : 'Bookings open seven days ahead'}
        </p>
      </div>

      <div className="mt-10 grid grid-cols-7 border-b border-line" role="tablist" aria-label="Day">
        {days.map((d) => (
          <button
            key={d}
            role="tab"
            aria-selected={day === d}
            onClick={() => setDay(d)}
            className={`relative py-3 text-sm transition-colors ${
              day === d ? 'font-medium text-ink' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {d}
            {d === todayKey && <span className="ml-1 hidden text-xs text-clay sm:inline">today</span>}
            {day === d && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-clay" />}
          </button>
        ))}
      </div>

      <ul>
        {timetable[day].map((s) => (
          <li
            key={s.time + s.name}
            className="grid grid-cols-[4rem_1fr] items-center gap-x-4 gap-y-3 border-b border-line py-5 sm:grid-cols-[5rem_1fr_auto_auto] sm:gap-x-8"
          >
            <span className="display text-xl tabular-nums">{s.time}</span>
            <div>
              <p className="font-medium">{s.name}</p>
              <p className="text-sm text-ink-soft">
                with {s.teacher} · {s.room}
              </p>
            </div>
            <span
              className={`col-start-2 text-sm sm:col-start-auto ${
                s.spots === 0 ? 'text-ink-soft' : s.spots <= 2 ? 'text-clay' : 'text-ink-soft'
              }`}
            >
              {s.spots === 0 ? 'Full' : s.spots <= 2 ? `Only ${s.spots} left` : `${s.spots} spaces`}
            </span>
            <div className="col-start-2 sm:col-start-auto">{action(s)}</div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Teachers() {
  return (
    <section id="teachers" className="bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <div className="grid gap-6 md:grid-cols-12">
          <h2 className="display text-4xl font-light md:col-span-5 md:text-5xl">
            Five teachers, <em className="text-clay-soft">no rotating cast.</em>
          </h2>
          <p className="leading-relaxed text-paper/70 md:col-span-6 md:col-start-7">
            Everyone who teaches at Halden teaches here most days. That means they remember your
            dodgy knee and can tell when you’re ready to try the harder version.
          </p>
        </div>
        <ul className="mt-16 grid gap-px overflow-hidden rounded-lg bg-paper/15 sm:grid-cols-2 lg:grid-cols-3">
          {teachers.map((t, i) => (
            <li key={t.name} className="flex flex-col bg-ink p-7">
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-full display text-lg ${
                  i % 2 === 0 ? 'bg-clay text-paper' : 'bg-paper-dark text-ink'
                }`}
                aria-hidden
              >
                {t.initials}
              </div>
              <h3 className="display mt-6 text-2xl">{t.name}</h3>
              <p className="text-sm text-clay-soft">{t.role}</p>
              <p className="mt-4 flex-1 leading-relaxed text-paper/75">{t.bio}</p>
              <p className="mt-6 border-t border-paper/15 pt-4 text-xs text-paper/55">{t.training}</p>
            </li>
          ))}
          <li className="flex flex-col justify-end bg-moss p-7">
            <p className="display text-2xl leading-snug">Private sessions</p>
            <p className="mt-3 leading-relaxed text-paper/75">
              One-to-one or with a friend, in either room. £70 for an hour, packs of five for £320.
            </p>
            <a href="mailto:hello@haldenstudio.co.uk" className="mt-6 text-sm underline underline-offset-4">
              Email to arrange
            </a>
          </li>
        </ul>
      </div>
    </section>
  )
}

function Pricing() {
  return (
    <section id="pricing" className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
      <h2 className="display text-4xl font-light md:text-5xl">Pricing</h2>
      <p className="mt-4 max-w-lg text-ink-soft">
        No joining fee. Students, NHS staff and over-65s get 20% off any pack or membership — just
        show ID at the desk.
      </p>
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {prices.map((p) => (
          <div
            key={p.name}
            className={`flex flex-col rounded-xl p-6 ${
              p.featured ? 'bg-clay text-paper' : 'border border-line bg-paper'
            }`}
          >
            <p className={`text-sm ${p.featured ? 'text-paper/80' : 'text-ink-soft'}`}>{p.note}</p>
            <h3 className="mt-1 text-lg font-medium">{p.name}</h3>
            <p className="mt-6 flex items-baseline gap-2">
              <span className="display text-5xl font-light">{p.price}</span>
              <span className={`text-sm ${p.featured ? 'text-paper/80' : 'text-ink-soft'}`}>{p.unit}</span>
            </p>
            <ul className={`mt-6 flex-1 space-y-2 border-t pt-5 text-sm ${p.featured ? 'border-paper/30' : 'border-line'}`}>
              {p.includes.map((i) => (
                <li key={i} className="flex gap-2">
                  <span aria-hidden className={p.featured ? 'text-paper/70' : 'text-clay'}>
                    –
                  </span>
                  {i}
                </li>
              ))}
            </ul>
            <a
              href="#timetable"
              className={`mt-8 rounded-full py-2.5 text-center text-sm font-medium transition-colors ${
                p.featured ? 'bg-paper text-ink hover:bg-ink hover:text-paper' : 'bg-ink text-paper hover:bg-moss'
              }`}
            >
              {p.featured ? 'Start your fortnight' : 'Choose'}
            </a>
          </div>
        ))}
      </div>
    </section>
  )
}

function Visit() {
  return (
    <section id="visit" className="border-y border-line bg-paper-dark/50">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 py-20 md:grid-cols-2 md:px-8 md:py-28">
        <div>
          <h2 className="display text-4xl font-light md:text-5xl">Finding us</h2>
          <address className="mt-8 not-italic leading-relaxed">
            First floor, 14 Mill Lane
            <br />
            Above Fenwick &amp; Daughters bakery
            <br />
            Bristol BS3 4JP
          </address>
          <p className="mt-6 leading-relaxed text-ink-soft">
            Eight minutes from Bedminster station. The door is the green one to the left of the
            bakery — ring the bell and come up. There’s a lift for anyone who needs it.
          </p>
          <dl className="mt-10 grid grid-cols-2 gap-y-3 text-sm sm:max-w-sm">
            <dt className="text-ink-soft">Mon – Thu</dt>
            <dd>06:30 – 21:00</dd>
            <dt className="text-ink-soft">Friday</dt>
            <dd>06:30 – 19:00</dd>
            <dt className="text-ink-soft">Saturday</dt>
            <dd>07:30 – 13:00</dd>
            <dt className="text-ink-soft">Sunday</dt>
            <dd>09:00 – 19:30</dd>
          </dl>
          <p className="mt-10 text-sm">
            <a href="tel:+441179460321" className="underline underline-offset-4">0117 946 0321</a>
            <span className="mx-3 text-line">|</span>
            <a href="mailto:hello@haldenstudio.co.uk" className="underline underline-offset-4">
              hello@haldenstudio.co.uk
            </a>
          </p>
        </div>

        <div>
          <h3 className="text-sm uppercase tracking-[0.18em] text-ink-soft">Questions</h3>
          <div className="mt-6 border-t border-ink/80">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-line py-5">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-medium [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="mt-0.5 text-xl leading-none text-clay transition-transform group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-3 pr-8 leading-relaxed text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  return (
    <footer className="mx-auto max-w-6xl px-5 py-16 md:px-8">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <p className="display text-3xl font-light">Halden</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-soft">
            A once-a-month letter: new classes, workshops, and the occasional cancelled-class
            spot going cheap.
          </p>
        </div>
        {done ? (
          <p className="self-end text-sm">Thanks — first letter lands at the start of next month.</p>
        ) : (
          <form
            className="flex self-end border-b border-ink"
            onSubmit={(e) => {
              e.preventDefault()
              if (email) setDone(true)
            }}
          >
            <label htmlFor="email" className="sr-only">Email address</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              className="flex-1 bg-transparent py-3 outline-none placeholder:text-ink-soft/70"
            />
            <button className="py-3 pl-4 text-sm font-medium hover:text-clay">Sign up</button>
          </form>
        )}
      </div>
      <div className="mt-14 flex flex-col justify-between gap-3 text-xs text-ink-soft sm:flex-row">
        <p>© {new Date().getFullYear()} Halden Studio Ltd.</p>
        <p className="flex gap-5">
          <a href="https://instagram.com" className="hover:text-ink">Instagram</a>
          <a href="#visit" className="hover:text-ink">Studio policies</a>
          <a href="#visit" className="hover:text-ink">Accessibility</a>
        </p>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Classes />
        <Timetable />
        <Teachers />
        <Pricing />
        <Visit />
      </main>
      <Footer />
    </>
  )
}
