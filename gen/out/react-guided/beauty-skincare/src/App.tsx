import { useId, useState, type ReactNode } from 'react'

/* ---------- oxidation model (illustrative) ---------- */

const STOPS: [number, [number, number, number]][] = [
  [0, [255, 246, 207]],
  [40, [247, 213, 74]],
  [100, [227, 161, 58]],
  [150, [180, 106, 34]],
  [200, [122, 62, 16]],
]

function serumColor(age: number) {
  const a = Math.min(Math.max(age, 0), 200)
  for (let i = 0; i < STOPS.length - 1; i++) {
    const [x0, c0] = STOPS[i]
    const [x1, c1] = STOPS[i + 1]
    if (a <= x1) {
      const t = (a - x0) / (x1 - x0)
      const c = c0.map((v, k) => Math.round(v + (c1[k] - v) * t))
      return `rgb(${c.join(',')})`
    }
  }
  return 'rgb(122,62,16)'
}

const potency = (age: number) => Math.round(100 * Math.exp(-age / 250))

const SHELF_DAYS = 90 // typical time a pre-mixed serum spends between factory and your bathroom
const VIAL_DAYS = 28

/* ---------- components ---------- */

function Vial({ fill, label, sub }: { fill: string; label: string; sub: string }) {
  const clip = useId()
  return (
    <figure className="flex flex-col items-center gap-3">
      <svg viewBox="0 0 120 260" className="h-56 w-auto sm:h-72" role="img" aria-label={`${label}: ${sub}`}>
        <defs>
          <clipPath id={clip}>
            <path d="M22 108 Q22 92 38 88 L82 88 Q98 92 98 108 L98 238 Q98 252 84 252 L36 252 Q22 252 22 238 Z" />
          </clipPath>
        </defs>
        {/* bulb */}
        <path d="M44 4 Q60 -2 76 4 L76 40 L44 40 Z" fill="#18281f" />
        {/* collar */}
        <rect x="36" y="40" width="48" height="34" rx="4" fill="#18281f" />
        <rect x="50" y="74" width="20" height="14" fill="#d6e3dc" stroke="#18281f" strokeWidth="2" />
        {/* liquid */}
        <g clipPath={`url(#${clip})`}>
          <rect x="0" y="0" width="120" height="260" fill="#e8f0eb" />
          <rect className="liquid" x="0" y="118" width="120" height="150" fill={fill} />
          <path d="M0 118 Q30 112 60 118 T120 118 L120 124 L0 124 Z" fill="#ffffff" opacity="0.25" />
          <rect x="32" y="100" width="8" height="140" rx="4" fill="#ffffff" opacity="0.45" />
        </g>
        <path
          d="M22 108 Q22 92 38 88 L82 88 Q98 92 98 108 L98 238 Q98 252 84 252 L36 252 Q22 252 22 238 Z"
          fill="none"
          stroke="#18281f"
          strokeWidth="3"
        />
      </svg>
      <figcaption className="text-center">
        <span className="ui block text-sm font-semibold">{label}</span>
        <span className="ui block text-sm text-ink-soft">{sub}</span>
      </figcaption>
    </figure>
  )
}

function OxidationDemo() {
  const [day, setDay] = useState(14)
  const premixAge = SHELF_DAYS + day
  const rindAge = day % VIAL_DAYS
  const week = Math.floor(day / 7)

  return (
    <div className="rounded-[2rem] border-2 border-ink bg-paper-deep p-6 sm:p-8">
      <div className="grid grid-cols-2 gap-4">
        <Vial
          fill={serumColor(premixAge)}
          label="Pre-mixed serum"
          sub={`about ${potency(premixAge)}% active`}
        />
        <Vial
          fill={serumColor(rindAge)}
          label="Rind, mixed at home"
          sub={`about ${potency(rindAge)}% active`}
        />
      </div>

      <label htmlFor="day" className="ui mt-8 flex items-baseline justify-between text-sm">
        <span className="font-semibold">Days since you opened it</span>
        <span className="tabular-nums" aria-hidden="true">
          Day {day}
          {week > 0 && <span className="text-ink-soft"> (week {week})</span>}
        </span>
      </label>
      <input
        id="day"
        type="range"
        min={0}
        max={84}
        value={day}
        onChange={(e) => setDay(Number(e.target.value))}
        aria-valuetext={`Day ${day}`}
        className="oxi-range mt-3"
      />
      <p className="mt-4 text-sm leading-snug text-ink-soft" aria-live="polite">
        {rindAge === 0 && day > 0
          ? 'New vial day. You mix a fresh one and the clock starts over.'
          : 'Illustrative. Assumes a pre-mixed serum spends about 90 days in warehouses and on shelves before you open it.'}
      </p>
    </div>
  )
}

const steps = [
  {
    title: 'Pour the powder in',
    body: 'Each foil capsule holds 1.5 g of pure L-ascorbic acid. Tip it into the base bottle.',
  },
  {
    title: 'Shake for 20 seconds',
    body: 'Cap it and shake until the liquid runs clear with a faint yellow tint. That colour means it’s working.',
  },
  {
    title: 'Use it for 28 days',
    body: 'Three or four drops each morning, before sunscreen. When the vial runs low, mix the next capsule.',
  },
]

const formula = [
  ['L-ascorbic acid', '15%', 'The form of vitamin C your skin can use directly. Fades dark spots and supports collagen.'],
  ['Ferulic acid', '0.5%', 'Slows oxidation inside the vial and boosts the C’s protection against sun damage.'],
  ['Vitamin E (tocopherol)', '1%', 'Works with vitamin C to neutralise free radicals. Softens the feel on skin.'],
  ['Glycerin and propanediol', 'Base', 'Keep skin hydrated and help the powder dissolve fully.'],
  ['Final pH', '3.2', 'Low enough for L-ascorbic acid to absorb, buffered so it doesn’t sting most skin.'],
]

const reviews = [
  {
    quote:
      'My last serum went the colour of tea after a month and I kept using it anyway. This one stays pale until I mix the next one, which is oddly reassuring.',
    name: 'Priya R.',
    detail: 'Combination skin, 9 months',
  },
  {
    quote: 'The marks from old breakouts are noticeably lighter. It took about six weeks before I saw it.',
    name: 'Jonah M.',
    detail: 'Oily skin, 5 months',
  },
  {
    quote: 'Mixing takes less time than making coffee. I do it on the first Sunday of the month.',
    name: 'Elise D.',
    detail: 'Dry, sensitive skin, 1 year',
  },
]

const faqs = [
  {
    q: 'Why not just sell it pre-mixed?',
    a: 'L-ascorbic acid starts breaking down as soon as it’s dissolved in water. Pre-mixed serums lose strength in the months between the factory and your shelf. Keeping the powder dry until you mix it means you use it at full strength.',
  },
  {
    q: 'Will it sting?',
    a: 'A light tingle for the first week is common at 15%. If your skin is sensitive, use it every other morning for two weeks first. Stop if you see redness that lasts more than an hour.',
  },
  {
    q: 'Can I use it with retinol or niacinamide?',
    a: 'Yes. Use Rind in the morning and retinol at night. Niacinamide is fine to layer on top once Rind has absorbed, after about a minute.',
  },
  {
    q: 'What if my vial turns darker before 28 days?',
    a: 'Heat and sunlight speed oxidation. Keep the vial in a drawer, not on a sunny windowsill. If it turns orange early, mix a new capsule and email us. We’ll send a free replacement.',
  },
  {
    q: 'Can I pause or cancel refills?',
    a: 'Yes, from your account at any time. There’s no minimum number of deliveries.',
  },
]

function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`display inline-flex items-center gap-2 text-3xl font-bold ${className}`}>
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#f7d54a" stroke="currentColor" strokeWidth="2" />
        <path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.2" />
      </svg>
      rind
    </span>
  )
}

function Button({ href, children, tone = 'ink' }: { href: string; children: ReactNode; tone?: 'ink' | 'fresh' }) {
  const tones = {
    ink: 'bg-ink text-paper hover:bg-[#2b4033]',
    fresh: 'bg-fresh text-ink border-2 border-ink hover:bg-[#ffe27a]',
  }
  return (
    <a
      href={href}
      className={`ui inline-flex items-center justify-center rounded-full px-7 py-3.5 text-base font-semibold transition-colors ${tones[tone]}`}
    >
      {children}
    </a>
  )
}

/* ---------- page ---------- */

export default function App() {
  return (
    <>
      <a href="#main" className="ui sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:bg-paper focus:p-2">
        Skip to content
      </a>

      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <a href="#" aria-label="Rind home">
          <Wordmark />
        </a>
        <nav aria-label="Main" className="ui hidden gap-8 text-base md:flex">
          <a href="#how" className="hover:underline underline-offset-4">How it works</a>
          <a href="#formula" className="hover:underline underline-offset-4">Formula</a>
          <a href="#pricing" className="hover:underline underline-offset-4">Pricing</a>
          <a href="#faq" className="hover:underline underline-offset-4">Questions</a>
        </nav>
        <Button href="#pricing">Get the kit</Button>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-24 pt-8 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
          <div>
            <h1 className="display text-[clamp(3.25rem,9vw,7rem)] font-bold">
              Vitamin C goes off. Mix yours fresh.
            </h1>
            <p className="mt-8 max-w-[34rem] text-xl leading-relaxed text-ink-soft">
              Most vitamin C serums are mixed months before you open them, and they lose strength the whole time.
              Rind keeps the vitamin C as a dry powder until you mix a new vial at home every 28 days.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-5">
              <Button href="#pricing" tone="fresh">Get the starter kit, $58</Button>
              <a href="#how" className="ui text-base font-semibold underline underline-offset-4">
                See how mixing works
              </a>
            </div>
          </div>
          <OxidationDemo />
        </section>

        {/* Colour scale */}
        <section className="bg-ink text-paper">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <h2 className="heading max-w-2xl text-4xl font-semibold sm:text-5xl">
              The colour tells you how much is left.
            </h2>
            <p className="mt-6 max-w-[36rem] text-lg text-paper/75">
              As vitamin C oxidises, it turns from nearly clear to orange to brown. Darker serum has less active
              vitamin C, and the browned version can irritate skin. Check your current bottle against this.
            </p>
            <ol className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl sm:grid-cols-5" aria-label="Serum colour by age">
              {[
                [0, 'Pale straw', 'Full strength'],
                [40, 'Lemon', 'Still effective'],
                [100, 'Orange', 'Losing strength'],
                [150, 'Amber', 'Mostly spent'],
                [200, 'Brown', 'Replace it'],
              ].map(([age, name, verdict]) => (
                <li key={name} className="flex flex-col">
                  <span className="block h-24 sm:h-32" style={{ background: serumColor(age as number) }} />
                  <span className="bg-[#22362a] px-4 py-3">
                    <span className="ui block font-semibold">{name}</span>
                    <span className="ui block text-sm text-paper/70">{verdict}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-8 px-6 py-24">
          <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
            <div>
              <h2 className="heading text-4xl font-semibold sm:text-5xl">One minute, once a month</h2>
              <p className="mt-5 max-w-sm text-ink-soft">
                The kit comes with a glass base bottle and three powder capsules, enough for twelve weeks.
              </p>
            </div>
            <ol className="grid gap-10 sm:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title}>
                  <span
                    className="display flex h-14 w-14 items-center justify-center rounded-full border-2 border-ink text-3xl font-bold"
                    style={{ background: serumColor(i * 30) }}
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  <h3 className="heading mt-5 text-2xl font-semibold">{s.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-ink-soft">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Formula */}
        <section id="formula" className="scroll-mt-8 border-y-2 border-ink bg-glass">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <h2 className="heading max-w-xl text-4xl font-semibold sm:text-5xl">Five things in the formula that matter</h2>
            <p className="mt-5 max-w-[36rem] text-ink-soft">
              No fragrance, essential oils or drying alcohol. The full ingredient list is printed on every box.
            </p>
            <table className="mt-12 w-full border-collapse text-left">
              <caption className="sr-only">Key ingredients and amounts</caption>
              <thead className="ui text-sm text-ink-soft">
                <tr className="border-b-2 border-ink">
                  <th scope="col" className="py-3 pr-4 font-semibold">Ingredient</th>
                  <th scope="col" className="py-3 pr-4 font-semibold">Amount</th>
                  <th scope="col" className="hidden py-3 font-semibold md:table-cell">What it does</th>
                </tr>
              </thead>
              <tbody>
                {formula.map(([name, amt, why]) => (
                  <tr key={name} className="border-b border-ink/25 align-top">
                    <th scope="row" className="py-5 pr-4">
                      <span className="heading block text-xl font-semibold sm:text-2xl">{name}</span>
                      <span className="mt-1 block text-base font-normal text-ink-soft md:hidden">{why}</span>
                    </th>
                    <td className="display py-5 pr-4 text-3xl font-bold tabular-nums sm:text-4xl">{amt}</td>
                    <td className="hidden max-w-md py-5 text-base text-ink-soft md:table-cell">{why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Reviews */}
        <section className="mx-auto max-w-6xl px-6 py-24">
          <h2 className="heading text-4xl font-semibold sm:text-5xl">From people using it now</h2>
          <p className="ui mt-3 text-base text-ink-soft">4.7 out of 5 from 2,180 verified buyers</p>
          <div className="mt-12 grid gap-12 md:grid-cols-3">
            {reviews.map((r) => (
              <figure key={r.name} className="border-l-4 border-fresh pl-6">
                <blockquote className="text-lg italic leading-relaxed">“{r.quote}”</blockquote>
                <figcaption className="ui mt-4 text-sm">
                  <span className="font-semibold">{r.name}</span>
                  <span className="block text-ink-soft">{r.detail}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-8 px-6 pb-24">
          <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] border-2 border-ink lg:grid-cols-2">
            <div className="bg-fresh p-8 sm:p-12">
              <h2 className="heading text-4xl font-semibold sm:text-5xl">Starter kit</h2>
              <p className="display mt-6 text-7xl font-bold">$58</p>
              <ul className="mt-8 space-y-3 text-lg">
                <li>UV-filtering glass base bottle with dropper, 30 ml</li>
                <li>Three powder capsules, one per month</li>
                <li>Twelve weeks of morning use</li>
              </ul>
              <div className="mt-10">
                <Button href="#">Get the starter kit</Button>
              </div>
              <p className="ui mt-4 text-sm">Free shipping in the US. Return it within 60 days if it isn’t for you.</p>
            </div>
            <div className="bg-paper p-8 sm:p-12">
              <h2 className="heading text-4xl font-semibold sm:text-5xl">Refills</h2>
              <p className="display mt-6 text-7xl font-bold">
                $42<span className="ui ml-2 text-xl font-normal text-ink-soft">every 12 weeks</span>
              </p>
              <ul className="mt-8 space-y-3 text-lg">
                <li>Three capsules and a fresh base liquid</li>
                <li>Ships just before your last vial runs out</li>
                <li>Skip, pause or cancel from your account</li>
              </ul>
              <p className="mt-10 max-w-sm text-base text-ink-soft">
                Refills start automatically after your kit unless you turn them off at checkout.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-8 px-6 pb-28">
          <h2 className="heading text-4xl font-semibold sm:text-5xl">Questions</h2>
          <div className="mt-10 border-t-2 border-ink">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-ink/25">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5">
                  <span className="heading text-xl font-semibold sm:text-2xl">{f.q}</span>
                  <span className="faq-mark display text-3xl leading-none" aria-hidden="true">+</span>
                </summary>
                <p className="max-w-[38rem] pb-6 text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-ink text-paper">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-14 md:flex-row md:items-end md:justify-between">
          <div>
            <Wordmark className="text-paper" />
            <p className="mt-3 max-w-xs text-base text-paper/70">Vitamin C serum you mix fresh. Made in small batches in Portland, Oregon.</p>
          </div>
          <nav aria-label="Footer" className="ui flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <a href="#" className="hover:underline underline-offset-4">Full ingredient list</a>
            <a href="#" className="hover:underline underline-offset-4">Shipping and returns</a>
            <a href="#" className="hover:underline underline-offset-4">Contact us</a>
            <a href="#" className="hover:underline underline-offset-4">Privacy</a>
          </nav>
        </div>
      </footer>
    </>
  )
}
