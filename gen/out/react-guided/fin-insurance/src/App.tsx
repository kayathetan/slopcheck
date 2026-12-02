import { useMemo, useState } from 'react'

type Item = { id: string; name: string; value: number }
type Room = { id: string; name: string; area: string; items: Item[] }

const ROOMS: Room[] = [
  {
    id: 'living',
    name: 'Living room',
    area: 'living',
    items: [
      { id: 'sofa', name: 'Sofa', value: 1200 },
      { id: 'tv', name: 'TV & speaker', value: 900 },
      { id: 'books', name: 'Books & shelf', value: 650 },
      { id: 'bike', name: 'Bike', value: 1100 },
      { id: 'rug', name: 'Rug', value: 400 },
    ],
  },
  {
    id: 'bedroom',
    name: 'Bedroom',
    area: 'bed',
    items: [
      { id: 'bed', name: 'Bed & mattress', value: 1600 },
      { id: 'clothes', name: 'Clothes', value: 3500 },
      { id: 'laptop', name: 'Laptop', value: 1800 },
      { id: 'jewelry', name: 'Jewelry', value: 1200 },
    ],
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    area: 'kitchen',
    items: [
      { id: 'cookware', name: 'Pots & knives', value: 600 },
      { id: 'appliances', name: 'Mixer, kettle', value: 450 },
      { id: 'dishes', name: 'Dishes', value: 300 },
    ],
  },
  {
    id: 'closet',
    name: 'Closet',
    area: 'closet',
    items: [
      { id: 'coats', name: 'Coats', value: 800 },
      { id: 'shoes', name: 'Shoes', value: 900 },
    ],
  },
  {
    id: 'bath',
    name: 'Bath',
    area: 'bath',
    items: [{ id: 'hair', name: 'Hair dryer & co.', value: 250 }],
  },
]

const ALL = ROOMS.flatMap((r) => r.items)
const STARTERS = new Set(['sofa', 'tv', 'bed', 'clothes', 'laptop', 'cookware'])

const usd = (n: number) => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 })

function quote(total: number) {
  const coverage = Math.max(10000, Math.ceil(total / 5000) * 5000)
  const monthly = 5 + (coverage / 1000) * 0.4
  return { coverage, monthly }
}

export default function App() {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <Covered />
        <Steps />
        <Claim />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  )
}

function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2 text-ink" aria-label="Keyring home">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M15 15 L25 25 M20 20 L23 17 M23 23 L25.5 20.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="wide text-lg font-extrabold tracking-tight">keyring</span>
    </a>
  )
}

function Header() {
  return (
    <header id="top" className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
      <Logo />
      <nav className="flex items-center gap-6 text-[15px]">
        <a href="#covered" className="hidden text-muted hover:text-ink sm:inline">What's covered</a>
        <a href="#claims" className="hidden text-muted hover:text-ink sm:inline">Claims</a>
        <a href="#faq" className="hidden text-muted hover:text-ink md:inline">Questions</a>
        <a
          href="#quote"
          className="rounded-full bg-ink px-4 py-2 font-semibold text-paper hover:bg-cobalt"
        >
          Get my price
        </a>
      </nav>
    </header>
  )
}

/* ------------------------------------------------------------------ */
/* Hero: the apartment inventory                                       */
/* ------------------------------------------------------------------ */

function Hero() {
  const [owned, setOwned] = useState<Set<string>>(() => new Set(STARTERS))

  const toggle = (id: string) =>
    setOwned((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const total = useMemo(
    () => ALL.filter((i) => owned.has(i.id)).reduce((s, i) => s + i.value, 0),
    [owned],
  )
  const { coverage, monthly } = quote(total)

  return (
    <section id="quote" className="mx-auto max-w-7xl px-5 pb-20 pt-6 sm:px-8 lg:pt-10">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <div className="flex flex-col">
          <h1 className="display text-[clamp(3.6rem,9vw,7.25rem)] text-ink">
            Add up everything you own. Then insure it for less than lunch.
          </h1>
          <p className="mt-7 max-w-[34rem] text-lg leading-relaxed text-muted">
            Most renters guess their stuff is worth a few thousand dollars. Walk through your
            place and tap what's there. Your coverage and monthly price update as you go.
          </p>

          <div className="mt-auto pt-10">
            <dl className="grid grid-cols-2 gap-x-6 border-t-2 border-ink pt-5" aria-live="polite">
              <div>
                <dt className="text-sm text-muted">Your things</dt>
                <dd className="display mt-1 text-5xl tabular-nums">{usd(total)}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Coverage we'd suggest</dt>
                <dd className="display mt-1 text-5xl tabular-nums">{usd(coverage)}</dd>
              </div>
            </dl>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a
                href="#start"
                className="rounded-full bg-cobalt px-6 py-3.5 text-lg font-semibold text-white hover:bg-cobalt-deep"
              >
                Cover it for ${monthly.toFixed(2)}/mo
              </a>
              <p className="text-sm text-muted">
                Includes $100,000 liability.
                <br />
                $500 deductible. Cancel any time.
              </p>
            </div>
          </div>
        </div>

        <FloorPlan owned={owned} toggle={toggle} />
      </div>
    </section>
  )
}

function FloorPlan({ owned, toggle }: { owned: Set<string>; toggle: (id: string) => void }) {
  return (
    <figure className="relative">
      <figcaption className="mb-3 flex items-baseline justify-between text-sm text-muted">
        <span>Apt 4B, one bedroom. Tap what you own.</span>
        <span className="hidden sm:inline">Values are typical replacement costs</span>
      </figcaption>
      <div
        className="grid gap-[5px] rounded-[3px] border-[7px] border-ink bg-ink
          [grid-template-areas:'living''bed''kitchen''closet''bath']
          sm:[grid-template-areas:'living_living_bed''kitchen_bath_bed''kitchen_closet_closet']
          sm:grid-cols-[1.25fr_0.8fr_1.2fr]"
      >
        {ROOMS.map((room) => (
          <RoomCell key={room.id} room={room} owned={owned} toggle={toggle} />
        ))}
      </div>
      {/* Front door gap */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-[12%] hidden h-[7px] w-16 bg-hall sm:block"
      />
    </figure>
  )
}

function RoomCell({
  room,
  owned,
  toggle,
}: {
  room: Room
  owned: Set<string>
  toggle: (id: string) => void
}) {
  const subtotal = room.items.filter((i) => owned.has(i.id)).reduce((s, i) => s + i.value, 0)
  return (
    <div
      className="relative flex flex-col bg-paper p-4 sm:min-h-[11rem] sm:p-5"
      style={{ gridArea: room.area }}
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="wide text-[13px] font-bold text-ink">{room.name}</h2>
        <span className="text-[13px] tabular-nums text-muted">{subtotal ? usd(subtotal) : ''}</span>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-2 gap-y-7 pb-6">
        {room.items.map((item) => {
          const on = owned.has(item.id)
          return (
            <li key={item.id} className="relative">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(item.id)}
                className={`rounded-md border-2 px-2.5 py-1.5 text-[14px] font-medium transition-colors ${
                  on
                    ? 'border-ink bg-ink text-paper'
                    : 'border-dashed border-line bg-transparent text-muted hover:border-ink hover:text-ink'
                }`}
              >
                {item.name}
              </button>
              {on && (
                <span
                  aria-hidden="true"
                  className="tag pointer-events-none absolute left-3 top-full z-10 flex items-center"
                >
                  <span className="absolute -top-1 left-3 h-2 w-px bg-ink" />
                  <span className="mt-1 flex items-center gap-1 rounded-[3px_8px_8px_3px] bg-tag py-0.5 pl-1.5 pr-2 text-[12px] font-bold tabular-nums text-ink shadow-[1px_1px_0_var(--color-ink)]">
                    <span className="h-1.5 w-1.5 rounded-full border border-ink bg-paper" />
                    {usd(item.value)}
                  </span>
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* What's covered                                                      */
/* ------------------------------------------------------------------ */

const COVERED = [
  ['Someone breaks in', 'Stolen laptop, bike, TV. Also things taken from your car or a locker at the gym.'],
  ['A fire, or the smoke from one', 'Even if it starts three floors down and only the smell reaches your closet.'],
  ['The upstairs neighbor floods you', 'Burst pipes and overflowing tubs, from any unit above or beside you.'],
  ['You have to move out for a while', 'Hotel, meals and laundry while your place is being repaired.'],
  ['A guest trips on your rug', 'Liability covers their medical bills and your legal costs, up to $100,000.'],
  ['Your dog bites someone', 'Also liability. Every breed, no list of exceptions.'],
]

const NOT_COVERED = [
  ['Floods from outside', 'Rising rivers and storm surge need a separate flood policy.'],
  ['Earthquakes', 'Available as an add-on in states where it matters.'],
  ['Your roommate’s things', 'They need their own policy. It takes them about four minutes.'],
  ['The building itself', 'Walls and plumbing are your landlord’s insurance.'],
]

function Covered() {
  return (
    <section id="covered" className="bg-paper">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:py-28">
        <div>
          <h2 className="display text-[clamp(2.8rem,6vw,4.75rem)]">What we pay for</h2>
          <dl className="mt-10 grid gap-x-10 sm:grid-cols-2">
            {COVERED.map(([t, d]) => (
              <div key={t} className="border-t border-line py-5">
                <dt className="text-lg font-semibold">{t}</dt>
                <dd className="mt-1.5 max-w-[34ch] leading-relaxed text-muted">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="lg:border-l-2 lg:border-dashed lg:border-line lg:pl-12">
          <h2 className="display text-[clamp(2.8rem,6vw,4.75rem)] text-muted">What we don't</h2>
          <p className="mt-4 max-w-[38ch] leading-relaxed text-muted">
            Better to hear it now than after a claim.
          </p>
          <dl className="mt-6">
            {NOT_COVERED.map(([t, d]) => (
              <div key={t} className="border-t border-dashed border-line py-5">
                <dt className="font-semibold">{t}</dt>
                <dd className="mt-1 max-w-[38ch] leading-relaxed text-muted">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Getting covered: a real sequence                                    */
/* ------------------------------------------------------------------ */

const STEPS = [
  ['Tell us your address', 'We check your building and zip code. No credit check, no inspection.'],
  ['Pick your coverage', 'Start with what you counted above. Change it later whenever you buy or sell something.'],
  ['Send proof to your landlord', 'We email them the certificate, or you download it. Most leases ask for this.'],
]

function Steps() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <h2 className="display text-[clamp(2.8rem,6vw,4.75rem)]">
            Covered before your lease signing ends
          </h2>
          <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-muted">
            Three steps, about four minutes. Your policy starts the moment you pay.
          </p>
        </div>
        <ol className="flex flex-col">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[4.5rem_1fr] items-baseline border-t-2 border-ink py-6 sm:grid-cols-[6rem_1fr]">
              <span className="display text-6xl text-cobalt sm:text-7xl" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h3 className="text-xl font-semibold">{t}</h3>
                <p className="mt-1.5 max-w-[46ch] leading-relaxed text-muted">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* A claim, told as a receipt                                          */
/* ------------------------------------------------------------------ */

function Claim() {
  const lines: [string, string][] = [
    ['Tue 9:42 pm', 'Water comes through the ceiling from 5B'],
    ['Tue 9:58 pm', 'Claim filed in the app with 11 photos'],
    ['Wed 10:15 am', 'Adjuster calls. Hotel booked for two nights'],
    ['Fri 2:30 pm', 'Paid $3,860 for the couch, rug and laptop'],
  ]
  return (
    <section id="claims" className="bg-cobalt text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:items-center lg:py-28">
        <div>
          <h2 className="display text-[clamp(2.8rem,6vw,4.75rem)]">
            Most claims are paid in under three days
          </h2>
          <blockquote className="mt-8 max-w-[36rem]">
            <p className="text-xl leading-relaxed text-white/90">
              “I filed from the hallway while my landlord was still finding the shutoff valve. By
              Friday I had the money for a new couch.”
            </p>
            <footer className="mt-4 text-white/70">Priya, renting in Chicago since 2021</footer>
          </blockquote>
        </div>
        <div className="mx-auto w-full max-w-md -rotate-1 bg-paper p-7 text-ink shadow-[8px_8px_0_var(--color-ink)]">
          <p className="wide text-sm font-bold">Claim KR-20418</p>
          <ul className="mt-5">
            {lines.map(([when, what]) => (
              <li key={when} className="grid grid-cols-[6.5rem_1fr] gap-3 border-t border-dashed border-line py-3 text-[15px]">
                <span className="tabular-nums text-muted">{when}</span>
                <span>{what}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-baseline justify-between border-t-2 border-ink pt-4">
            <span className="font-semibold">Time to payment</span>
            <span className="display text-4xl tabular-nums">2 days, 17 hrs</span>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

const FAQ = [
  ['My landlord already has insurance. Isn’t that enough?', 'Their policy covers the building, not anything inside your unit, and not your liability if someone gets hurt at your place.'],
  ['Do you pay what I paid, or what my stuff is worth now?', 'What it costs to buy new today. A five-year-old laptop gets replaced with a comparable new one, not its resale value.'],
  ['What happens to my policy when I move?', 'Update your address in the app. Your coverage moves with you, and your price adjusts to the new place.'],
  ['Can I add my partner?', 'Yes. Anyone you live with and are related to or in a relationship with can share one policy for no extra cost.'],
  ['How do I cancel?', 'Tap Cancel policy in the app. We refund any unused days, and there’s no fee.'],
]

function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <h2 className="display text-[clamp(2.8rem,6vw,4.75rem)]">Questions renters ask us</h2>
        <div className="border-b-2 border-ink">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group border-t-2 border-ink">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold">
                {q}
                <span className="plus grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink text-xl leading-none transition-transform duration-200">
                  +
                </span>
              </summary>
              <p className="max-w-[60ch] pb-6 leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Final CTA                                                           */
/* ------------------------------------------------------------------ */

function FinalCta() {
  const [zip, setZip] = useState('')
  const [sent, setSent] = useState(false)
  const valid = /^\d{5}$/.test(zip)

  return (
    <section id="start" className="bg-ink text-paper">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <h2 className="display max-w-[14ch] text-[clamp(3rem,8vw,6.5rem)]">
          Your stuff, covered by tonight
        </h2>
        <form
          className="mt-10 flex max-w-xl flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault()
            if (valid) setSent(true)
          }}
        >
          <label htmlFor="zip" className="sr-only">Zip code</label>
          <input
            id="zip"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            placeholder="Your zip code"
            value={zip}
            onChange={(e) => {
              setZip(e.target.value.replace(/\D/g, ''))
              setSent(false)
            }}
            aria-describedby="zip-help"
            className="min-w-0 flex-1 rounded-full border-2 border-paper/30 bg-transparent px-6 py-3.5 text-lg text-paper placeholder:text-paper/50 focus:border-tag focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-tag px-7 py-3.5 text-lg font-semibold text-ink hover:bg-white"
          >
            Check my price
          </button>
        </form>
        <p id="zip-help" className="mt-4 text-paper/70" aria-live="polite">
          {sent
            ? `Renters in ${zip} usually pay $9 to $16 a month. Next we'll ask for your street address.`
            : zip.length > 0 && zip.length < 5
              ? 'Zip codes are 5 digits.'
              : 'Available in 46 states and Washington, D.C.'}
        </p>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="mx-auto max-w-7xl px-5 py-12 text-sm text-muted sm:px-8">
      <div className="flex flex-col justify-between gap-8 sm:flex-row">
        <Logo />
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          <a href="#covered" className="hover:text-ink">What's covered</a>
          <a href="#claims" className="hover:text-ink">File a claim</a>
          <a href="#faq" className="hover:text-ink">Questions</a>
          <a href="#top" className="hover:text-ink">Licenses</a>
          <a href="#top" className="hover:text-ink">Privacy</a>
        </nav>
      </div>
      <p className="mt-8 max-w-[80ch] leading-relaxed">
        Keyring Insurance Agency, LLC is a licensed insurance agency. Policies are underwritten by
        partner carriers and coverage is subject to the terms, limits and exclusions of your policy.
        Prices shown are estimates for a $500 deductible and vary by location.
      </p>
    </footer>
  )
}
