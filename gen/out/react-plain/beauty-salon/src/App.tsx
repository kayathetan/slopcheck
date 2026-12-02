import { useEffect, useState } from 'react'
import Booking from './Booking'
import { dayNames, faqs, fmtDuration, fmtTime, hours, serviceGroups, slotsFor, stylists } from './data'

const nav = [
  ['Services', '#services'],
  ['Stylists', '#stylists'],
  ['Visit', '#visit'],
  ['FAQ', '#faq'],
] as const

function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header
      className={`sticky top-0 z-40 transition-colors ${scrolled || open ? 'border-b border-ink/10 bg-paper/95 backdrop-blur' : 'bg-paper'}`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="display text-2xl font-medium tracking-tight">
          Ferne<span className="text-oxblood">.</span>
        </a>
        <nav className="hidden items-center gap-8 text-sm md:flex" aria-label="Main">
          {nav.map(([l, h]) => (
            <a key={h} href={h} className="text-ink-soft transition-colors hover:text-ink">
              {l}
            </a>
          ))}
          <a href="#book" className="rounded-full bg-ink px-5 py-2.5 font-medium text-paper transition-colors hover:bg-oxblood">
            Book a chair
          </a>
        </nav>
        <button
          className="-mr-2 p-2 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
          </svg>
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" className="border-t border-ink/10 px-5 pb-6 pt-2 md:hidden" aria-label="Mobile">
          {[...nav, ['Book a chair', '#book'] as const].map(([l, h]) => (
            <a key={h} href={h} onClick={() => setOpen(false)} className="display block border-b border-ink/10 py-3 text-2xl">
              {l}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}

function Strands() {
  // Loose, hand-drawn-feeling curves suggesting a fall of hair.
  const paths = [
    'M40 -10 C 120 120, -20 220, 90 340 S 60 520, 150 640',
    'M80 -10 C 170 130, 20 230, 140 350 S 110 530, 200 640',
    'M120 -10 C 220 140, 70 240, 190 360 S 160 540, 250 640',
    'M160 -10 C 260 150, 120 250, 240 370 S 210 550, 300 640',
    'M200 -10 C 300 160, 170 260, 290 380 S 260 560, 350 640',
    'M240 -10 C 330 170, 220 270, 330 390 S 300 570, 390 640',
  ]
  return (
    <svg viewBox="0 0 400 620" className="h-full w-full" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          className="strand"
          stroke="currentColor"
          strokeWidth={i % 2 ? 1.25 : 2}
          strokeLinecap="round"
          style={{ animationDelay: `${i * 120}ms` }}
        />
      ))}
    </svg>
  )
}

function NextFree() {
  // Find the next day with an open slot for a standard cut & blow-dry.
  const now = new Date()
  let label = ''
  let times: number[] = []
  for (let i = 0; i < 10 && times.length === 0; i++) {
    const d = new Date(now)
    d.setDate(now.getDate() + i)
    d.setHours(0, 0, 0, 0)
    times = slotsFor(d, 60, 'any', now).slice(0, 3)
    label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : dayNames[d.getDay()]
  }
  return (
    <div className="rounded-sm bg-paper p-5 text-ink shadow-[0_1px_0_rgba(0,0,0,0.04),0_20px_40px_-20px_rgba(33,27,24,0.35)]">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">Next free for a cut</p>
      <p className="display mt-1 text-3xl">{label}</p>
      <div className="mt-3 flex gap-1.5">
        {times.map((t) => (
          <a
            key={t}
            href="#book"
            className="rounded-full border border-ink/20 px-3 py-1 text-sm tabular-nums transition-colors hover:border-oxblood hover:text-oxblood"
          >
            {fmtTime(t)}
          </a>
        ))}
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section id="top" className="mx-auto grid max-w-7xl gap-10 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:pb-28 lg:pt-16">
      <div className="lg:col-span-7 lg:pt-10">
        <p className="text-sm text-ink-soft">
          214 Gertrude Street, Fitzroy <span className="mx-2 text-stone">/</span> Since 2014
        </p>
        <h1 className="display mt-6 text-[clamp(3rem,8vw,6.75rem)] font-light leading-[0.92]">
          Hair that still looks good <em className="font-normal text-oxblood">in week six.</em>
        </h1>
        <p className="mt-8 max-w-lg text-lg leading-relaxed text-ink-soft">
          Ferne is a four-chair salon on the quiet end of Gertrude Street. We cut for how your hair grows, colour for how you
          actually live, and never rush the first fifteen minutes.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a href="#book" className="rounded-full bg-oxblood px-7 py-3.5 font-medium text-paper transition-colors hover:bg-oxblood-deep">
            Book an appointment
          </a>
          <a href="#services" className="group text-sm font-medium">
            See the price list <span className="inline-block transition-transform group-hover:translate-x-1">&rarr;</span>
          </a>
        </div>
      </div>
      <div className="relative lg:col-span-5">
        <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-oxblood text-clay/70 lg:aspect-auto lg:h-full lg:min-h-[560px]">
          <Strands />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-oxblood-deep/80 to-transparent p-6 pt-24">
            <p className="display max-w-[16ch] text-2xl italic leading-snug text-paper">
              "Cut dry, curl by curl. It's slower. It's worth it."
            </p>
            <p className="mt-2 text-sm text-paper/60">Aroha, curl specialist</p>
          </div>
        </div>
        <div className="absolute left-4 top-4 w-60 sm:-left-10 sm:top-8 sm:w-64 lg:-left-16">
          <NextFree />
        </div>
      </div>
    </section>
  )
}

function Approach() {
  const items = [
    {
      t: 'A proper consult, every time',
      d: 'Fifteen minutes before we touch your hair. We ask how you style it on a Tuesday morning, not just how you want it to look today.',
    },
    {
      t: 'Colour that grows out softly',
      d: 'Hand-painted, root-smudged and toned to your skin. Most of our balayage clients come back every four to six months, not every six weeks.',
    },
    {
      t: 'Curls are not an extra',
      d: 'Curly, coily and wavy hair is a big part of what we do. Same price per service, with a stylist trained to cut it dry.',
    },
  ]
  return (
    <section className="border-y border-ink/10 bg-paper-deep">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-3 lg:gap-10">
        {items.map((it, i) => (
          <div key={it.t}>
            <span className="display text-5xl font-light text-oxblood/80">{String(i + 1).padStart(2, '0')}</span>
            <h2 className="display mt-4 text-2xl">{it.t}</h2>
            <p className="mt-3 leading-relaxed text-ink-soft">{it.d}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function Services({ onPick }: { onPick: (id: string) => void }) {
  const [tab, setTab] = useState(serviceGroups[0].id)
  const group = serviceGroups.find((g) => g.id === tab)!
  return (
    <section id="services" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="display text-5xl font-light leading-none sm:text-6xl">Price list</h2>
          <p className="mt-6 max-w-sm leading-relaxed text-ink-soft">
            Prices are for our senior stylists. Sessions with Mira are $20 more. "From" prices depend on length and thickness,
            and we'll always confirm before we start.
          </p>
          <div role="tablist" aria-label="Service categories" className="mt-10 flex gap-1 lg:flex-col lg:items-start">
            {serviceGroups.map((g) => (
              <button
                key={g.id}
                role="tab"
                aria-selected={tab === g.id}
                aria-controls={`panel-${g.id}`}
                id={`tab-${g.id}`}
                onClick={() => setTab(g.id)}
                className={`rounded-full px-4 py-2 text-sm transition-colors lg:-ml-4 lg:text-base ${
                  tab === g.id ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
        <div className="lg:col-span-8" role="tabpanel" id={`panel-${group.id}`} aria-labelledby={`tab-${group.id}`}>
          <ul className="divide-y divide-ink/10 border-y border-ink/10">
            {group.items.map((s) => (
              <li key={s.id}>
                <a
                  href="#book"
                  onClick={() => onPick(s.id)}
                  className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-5 sm:py-6"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="display text-xl transition-colors group-hover:text-oxblood sm:text-2xl">{s.name}</span>
                    <span className="leader hidden h-3 flex-1 sm:block" aria-hidden="true" />
                  </div>
                  <span className="display text-xl tabular-nums sm:text-2xl">
                    {s.from && <span className="mr-1 font-sans text-sm text-ink-soft">from</span>}${s.price}
                  </span>
                  <span className="mt-1 text-sm text-ink-soft">
                    {s.detail} <span className="mx-1.5 text-stone">&middot;</span> {fmtDuration(s.minutes)}
                  </span>
                  <span className="mt-1 text-right text-sm font-medium text-oxblood opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    Book &rarr;
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-xl text-sm leading-relaxed text-ink-soft">{group.note}</p>
        </div>
      </div>
    </section>
  )
}

function Stylists() {
  return (
    <section id="stylists" className="bg-ink text-paper">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <h2 className="display text-5xl font-light leading-none sm:text-6xl">Four chairs, four people</h2>
          <p className="max-w-sm text-paper/60">
            No juniors learning on your head. Everyone here has at least four years behind the chair.
          </p>
        </div>
        <div className="mt-16 grid gap-px overflow-hidden rounded-sm bg-paper/10 sm:grid-cols-2 lg:grid-cols-4">
          {stylists.map((s) => (
            <article key={s.id} className="flex flex-col bg-ink p-6 lg:p-7">
              <div className={`flex aspect-square w-20 items-center justify-center rounded-full ${s.tone}`}>
                <span className="display text-3xl">
                  {s.name
                    .split(' ')
                    .map((p) => p[0])
                    .join('')}
                </span>
              </div>
              <h3 className="display mt-6 text-2xl">{s.name}</h3>
              <p className="mt-1 text-sm text-clay">
                {s.role}, {s.years} years
              </p>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-paper/70">{s.bio}</p>
              <ul className="mt-6 flex flex-wrap gap-1.5">
                {s.good.map((g) => (
                  <li key={g} className="rounded-full border border-paper/20 px-2.5 py-1 text-xs text-paper/80">
                    {g}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Words() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
      <figure className="mx-auto max-w-4xl">
        <blockquote className="display text-3xl font-light leading-snug sm:text-5xl sm:leading-[1.15]">
          "I've had curly hair for thirty-four years and this is the first time someone{' '}
          <em className="text-oxblood">taught me</em> what to do with it. I left with a cut and a plan."
        </blockquote>
        <figcaption className="mt-8 text-ink-soft">
          Priya S., Northcote <span className="mx-2 text-stone">/</span> client since 2021
        </figcaption>
      </figure>
      <div className="mx-auto mt-20 grid max-w-4xl gap-10 border-t border-ink/10 pt-10 sm:grid-cols-2">
        <figure>
          <blockquote className="leading-relaxed">
            "Mira talked me out of going platinum and into something I can keep up with. Six months later I'm still getting
            compliments."
          </blockquote>
          <figcaption className="mt-3 text-sm text-ink-soft">Jess L., Collingwood</figcaption>
        </figure>
        <figure>
          <blockquote className="leading-relaxed">
            "Booked a Friday 6:30 with Theo after work. In and out in forty minutes, best fade I've had in Melbourne."
          </blockquote>
          <figcaption className="mt-3 text-sm text-ink-soft">Marcus T., Fitzroy North</figcaption>
        </figure>
      </div>
    </section>
  )
}

function Visit() {
  const today = new Date().getDay()
  const order = [2, 3, 4, 5, 6, 0, 1]
  return (
    <section id="visit" className="border-t border-ink/10 bg-paper-deep">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 py-24 sm:px-8 lg:grid-cols-12 lg:py-32">
        <div className="lg:col-span-5">
          <h2 className="display text-5xl font-light leading-none sm:text-6xl">Find us</h2>
          <address className="mt-8 not-italic leading-relaxed">
            <span className="display text-2xl">214 Gertrude Street</span>
            <br />
            Fitzroy VIC 3065
          </address>
          <div className="mt-6 space-y-1 text-ink-soft">
            <p>
              <a href="tel:+61355502148" className="hover:text-oxblood">
                (03) 5550 2148
              </a>
            </p>
            <p>
              <a href="mailto:hello@fernehair.com.au" className="hover:text-oxblood">
                hello@fernehair.com.au
              </a>
            </p>
          </div>
          <dl className="mt-10 space-y-5 text-sm leading-relaxed">
            <div>
              <dt className="font-medium">By tram</dt>
              <dd className="text-ink-soft">Route 86 to Gertrude St, or route 11 to Brunswick St and walk two minutes.</dd>
            </div>
            <div>
              <dt className="font-medium">By train</dt>
              <dd className="text-ink-soft">Parliament station, then a twelve-minute walk up Gertrude Street.</dd>
            </div>
            <div>
              <dt className="font-medium">Parking</dt>
              <dd className="text-ink-soft">Two-hour metered parking on Gertrude St and free one-hour parking on Napier St.</dd>
            </div>
          </dl>
          <a
            href="https://www.google.com/maps/search/?api=1&query=214+Gertrude+Street+Fitzroy+VIC+3065"
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-block text-sm font-medium text-oxblood underline underline-offset-4"
          >
            Open in Google Maps
          </a>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <h3 className="text-sm font-medium uppercase tracking-[0.18em] text-ink-soft">Opening hours</h3>
          <table className="mt-6 w-full text-left">
            <tbody>
              {order.map((d) => {
                const h = hours[d]
                const isToday = d === today
                return (
                  <tr key={d} className={`border-b border-ink/10 ${isToday ? 'text-oxblood' : ''}`}>
                    <th scope="row" className="display py-4 text-xl font-normal sm:text-2xl">
                      {dayNames[d]}
                      {isToday && <span className="ml-3 align-middle font-sans text-xs uppercase tracking-wider">Today</span>}
                    </th>
                    <td className={`py-4 text-right tabular-nums ${h ? '' : 'text-ink-soft'}`}>
                      {h ? `${fmtTime(h.open)} to ${fmtTime(h.close)}` : 'Closed'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="mt-6 text-sm text-ink-soft">
            Late nights Thursday and Friday until 8pm. Closed on public holidays, including Melbourne Cup Day.
          </p>
        </div>
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
      <div className="grid gap-12 lg:grid-cols-12">
        <h2 className="display text-5xl font-light leading-none sm:text-6xl lg:col-span-4">Good to know</h2>
        <div className="divide-y divide-ink/10 border-y border-ink/10 lg:col-span-8">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 [&::-webkit-details-marker]:hidden">
                <span className="display text-xl sm:text-2xl">{f.q}</span>
                <span
                  className="text-2xl leading-none text-oxblood transition-transform duration-200 group-open:rotate-45"
                  aria-hidden="true"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="bg-oxblood-deep text-paper/70">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 text-sm sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div>
          <p className="display text-4xl text-paper">
            Ferne<span className="text-clay">.</span>
          </p>
          <p className="mt-3">Hair studio, 214 Gertrude Street, Fitzroy</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-paper">
            Instagram
          </a>
          <a href="mailto:hello@fernehair.com.au" className="hover:text-paper">
            Email
          </a>
          <a href="#book" className="hover:text-paper">
            Gift vouchers
          </a>
          <span>&copy; {new Date().getFullYear()} Ferne Hair Pty Ltd</span>
        </div>
      </div>
      <p className="mx-auto max-w-7xl px-5 pb-10 text-xs text-paper/40 sm:px-8">
        We acknowledge the Wurundjeri Woi-wurrung people of the Kulin Nation, the Traditional Owners of the land on which we
        work.
      </p>
    </footer>
  )
}

export default function App() {
  const [serviceId, setServiceId] = useState('cut-restyle')
  return (
    <>
      <a href="#book" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-paper focus:p-3">
        Skip to booking
      </a>
      <Header />
      <main>
        <Hero />
        <Approach />
        <Services onPick={setServiceId} />
        <Stylists />
        <Words />
        <section id="book" className="bg-oxblood text-paper">
          <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
            <div className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <h2 className="display text-5xl font-light leading-none sm:text-6xl">Book a chair</h2>
              <p className="max-w-sm text-paper/70">
                Pick a time and we'll text to confirm. Prefer to talk? Call{' '}
                <a href="tel:+61355502148" className="underline underline-offset-4">
                  (03) 5550 2148
                </a>
                .
              </p>
            </div>
            <Booking serviceId={serviceId} onServiceChange={setServiceId} />
          </div>
        </section>
        <Visit />
        <Faq />
      </main>
      <Footer />
    </>
  )
}
