import { useMemo, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'

/* ------------------------------------------------------------------ */
/*  Pricing model (illustrative)                                       */
/* ------------------------------------------------------------------ */

const DEDUCTIBLES = [250, 500, 1000] as const
const LIABILITY = [100_000, 300_000, 500_000] as const

type Deductible = (typeof DEDUCTIBLES)[number]
type Liability = (typeof LIABILITY)[number]

function monthlyPrice(belongings: number, deductible: Deductible, liability: Liability) {
  const base = 4 + (belongings / 1000) * 0.42
  const dMult = deductible === 250 ? 1.14 : deductible === 500 ? 1 : 0.86
  const lAdd = liability === 100_000 ? 0 : liability === 300_000 ? 1.5 : 3
  return Math.max(9, Math.round(base * dMult + lAdd))
}

const usd = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

const short = (n: number) => (n >= 1000 ? `$${n / 1000}k` : `$${n}`)

/* ------------------------------------------------------------------ */
/*  Small pieces                                                       */
/* ------------------------------------------------------------------ */

function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight">
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <rect x="3" y="2" width="20" height="22" rx="2" fill="none" stroke="currentColor" strokeWidth="2.4" />
        <circle cx="17.5" cy="13.5" r="1.8" fill="var(--color-clay)" />
        <path d="M0 24.8h26" stroke="currentColor" strokeWidth="2.4" />
      </svg>
      Doorstep
    </a>
  )
}

function Eyebrow({ children, tone = 'clay' }: { children: ReactNode; tone?: 'clay' | 'butter' }) {
  return (
    <p
      className={`mb-4 text-xs font-bold uppercase tracking-[0.18em] ${
        tone === 'clay' ? 'text-clay' : 'text-butter'
      }`}
    >
      {children}
    </p>
  )
}

function Check({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={`h-5 w-5 shrink-0 ${className}`} aria-hidden="true">
      <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Cross({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={`h-5 w-5 shrink-0 ${className}`} aria-hidden="true">
      <path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Nav                                                                */
/* ------------------------------------------------------------------ */

function Nav() {
  const [open, setOpen] = useState(false)
  const links = [
    ['What’s covered', '#covered'],
    ['Pricing', '#quote'],
    ['Claims', '#claims'],
    ['FAQ', '#faq'],
  ]
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm font-semibold md:flex">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="text-ink-soft transition hover:text-ink">
              {label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-5 md:flex">
          <a href="#" className="text-sm font-semibold text-ink-soft hover:text-ink">
            Log in
          </a>
          <a
            href="#quote"
            className="rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-paper transition hover:bg-moss"
          >
            Get a quote
          </a>
        </div>
        <button
          className="rounded-md p-2 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>
      {open && (
        <nav className="border-t border-ink/10 px-5 pb-5 md:hidden">
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="block border-b border-ink/10 py-3 font-semibold"
            >
              {label}
            </a>
          ))}
          <a
            href="#quote"
            onClick={() => setOpen(false)}
            className="mt-4 block rounded-full bg-ink py-3 text-center font-bold text-paper"
          >
            Get a quote
          </a>
        </nav>
      )}
    </header>
  )
}

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */

const RECEIPT = [
  ['Laptop + monitor', 2150],
  ['Sofa, bed & frame', 3400],
  ['Clothes, shoes, coats', 4800],
  ['Bike', 900],
  ['Kitchen everything', 1650],
  ['TV, speakers, consoles', 1900],
  ['Books, records, art', 1300],
  ['Rug, lamps, plants, etc.', 2240],
] as const

function Receipt() {
  const total = RECEIPT.reduce((s, [, v]) => s + v, 0)
  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div className="absolute -right-3 -top-4 z-10 rotate-6 rounded-full bg-butter px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-ink shadow-sm">
        Covered for {usd(monthlyPrice(total, 500, 100_000))}/mo
      </div>
      <div className="relative -rotate-2 bg-white px-7 pb-10 pt-8 font-mono text-[13px] text-ink shadow-[0_30px_60px_-20px_rgba(29,35,32,0.35)]">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 -bottom-2 h-2"
          style={{
            background:
              'linear-gradient(-45deg, transparent 6px, #fff 0) 0 0 / 12px 100% repeat-x, linear-gradient(45deg, transparent 6px, #fff 0) 0 0 / 12px 100% repeat-x',
          }}
        />
        <p className="text-center font-display text-lg font-semibold not-italic">Apt 3B · Inventory</p>
        <p className="mb-5 text-center text-[11px] uppercase tracking-widest text-ink-soft">
          what it’d cost to replace
        </p>
        <ul className="space-y-1.5">
          {RECEIPT.map(([item, value]) => (
            <li key={item} className="flex items-baseline gap-2">
              <span>{item}</span>
              <span className="flex-1 translate-y-[-3px] border-b border-dotted border-ink/30" />
              <span className="tabular-nums">{usd(value)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t-2 border-dashed border-ink/40 pt-3">
          <div className="flex justify-between text-base font-bold">
            <span>TOTAL</span>
            <span className="tabular-nums">{usd(total)}</span>
          </div>
          <p className="mt-1 text-[11px] text-ink-soft">Your landlord’s policy covers: $0.00</p>
        </div>
      </div>
    </div>
  )
}

function Hero() {
  const [zip, setZip] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const valid = /^\d{5}$/.test(zip)

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    if (valid) document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="top" className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 pb-20 pt-14 md:grid-cols-[1.15fr_1fr] md:pb-28 md:pt-20">
        <div>
          <Eyebrow>Renters insurance, minus the runaround</Eyebrow>
          <h1 className="font-display text-5xl font-medium leading-[1.02] tracking-tight text-balance md:text-7xl">
            Your landlord insured the building.{' '}
            <em className="font-normal text-clay">Not your stuff.</em>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-soft">
            Doorstep covers your belongings, your liability, and a place to stay if your apartment becomes
            unlivable. Plans start at <strong className="text-ink">$9 a month</strong>, and you can cancel
            any time with a refund for unused days.
          </p>

          <form onSubmit={onSubmit} className="mt-9 max-w-md" noValidate>
            <label htmlFor="zip" className="mb-2 block text-sm font-bold">
              Where do you rent?
            </label>
            <div className="flex gap-2 rounded-full border-2 border-ink bg-white p-1.5 focus-within:ring-4 focus-within:ring-butter/60">
              <input
                id="zip"
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={5}
                placeholder="ZIP code"
                value={zip}
                onChange={(e) => setZip(e.target.value.replace(/\D/g, ''))}
                aria-invalid={submitted && !valid}
                aria-describedby="zip-help"
                className="min-w-0 flex-1 bg-transparent px-4 text-lg outline-none placeholder:text-ink/40"
              />
              <button
                type="submit"
                className="rounded-full bg-clay px-6 py-3 font-bold text-white transition hover:bg-ink"
              >
                Check my price
              </button>
            </div>
            <p id="zip-help" className={`mt-2 text-sm ${submitted && !valid ? 'text-clay' : 'text-ink-soft'}`}>
              {submitted && !valid
                ? 'Enter a 5-digit ZIP code.'
                : submitted && valid
                  ? `Good news: we write policies in ${zip}. Tune your coverage below.`
                  : 'Takes about two minutes. No phone call, no credit check.'}
            </p>
          </form>
        </div>

        <Receipt />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Proof strip                                                        */
/* ------------------------------------------------------------------ */

function Strip() {
  const items = [
    ['Replacement cost', 'We pay what it costs to buy new — not a depreciated garage-sale value.'],
    ['Covered anywhere', 'Your bike, phone and laptop are protected outside your apartment too.'],
    ['Landlord-ready', 'Add your landlord as an interested party and send proof in one click.'],
    ['Monthly, no lock-in', 'Cancel whenever. Moving? Your policy moves with you.'],
  ]
  return (
    <section className="border-y border-ink/10 bg-paper-2/60">
      <div className="mx-auto grid max-w-6xl gap-px px-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([title, body]) => (
          <div key={title} className="py-8 lg:px-6 lg:first:pl-0">
            <h3 className="font-display text-lg font-semibold">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Scenarios                                                          */
/* ------------------------------------------------------------------ */

const SCENARIOS = [
  {
    key: 'leak',
    tab: 'The pipe upstairs bursts',
    story:
      'Water comes through your ceiling overnight. Your couch, your rug and your laptop on the floor are soaked.',
    coverage: 'Personal property',
    pays: 'Replacing the couch, rug and laptop at today’s prices, minus your deductible.',
    example: [
      ['Sofa', 1400],
      ['Rug', 380],
      ['Laptop', 1600],
      ['Deductible', -500],
    ],
  },
  {
    key: 'theft',
    tab: 'Your bike is stolen downtown',
    story: 'You locked it outside a café. You came out to a cut lock and an empty rack.',
    coverage: 'Off-premises property',
    pays: 'A new bike of like kind and quality, even though it wasn’t stolen from home.',
    example: [
      ['Bike', 1100],
      ['Lock', 90],
      ['Deductible', -500],
    ],
  },
  {
    key: 'fire',
    tab: 'A kitchen fire forces you out',
    story:
      'A grease fire next door leaves your unit with smoke damage. The building says repairs take three weeks.',
    coverage: 'Loss of use',
    pays: 'Hotel or short-term rental, plus the extra cost of eating out, while your place is repaired.',
    example: [
      ['21 nights lodging', 2730],
      ['Extra meal costs', 420],
      ['Laundry & cleaning', 260],
    ],
  },
  {
    key: 'guest',
    tab: 'A friend slips at your place',
    story: 'Your friend trips on a loose rug at your birthday dinner and breaks their wrist.',
    coverage: 'Liability + medical payments',
    pays: 'Their medical bills, and your legal costs if they (or their insurer) sue.',
    example: [
      ['ER visit & cast', 3200],
      ['Follow-up care', 850],
    ],
  },
] as const

function Scenarios() {
  const [active, setActive] = useState(0)
  const s = SCENARIOS[active]
  const total = s.example.reduce((sum, [, v]) => sum + v, 0)

  return (
    <section id="covered" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
      <div className="max-w-2xl">
        <Eyebrow>What’s covered</Eyebrow>
        <h2 className="font-display text-4xl font-medium leading-tight tracking-tight md:text-5xl">
          Insurance is easier to understand as a bad day.
        </h2>
        <p className="mt-4 text-lg text-ink-soft">
          Pick one. Here’s what a standard Doorstep policy does about it.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[320px_1fr]">
        <div role="tablist" aria-label="Scenarios" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:pb-0">
          {SCENARIOS.map((sc, i) => (
            <button
              key={sc.key}
              role="tab"
              id={`tab-${sc.key}`}
              aria-selected={i === active}
              aria-controls={`panel-${sc.key}`}
              onClick={() => setActive(i)}
              className={`shrink-0 rounded-2xl border-2 px-5 py-4 text-left font-semibold transition ${
                i === active
                  ? 'border-ink bg-ink text-paper'
                  : 'border-ink/15 text-ink-soft hover:border-ink/40 hover:text-ink'
              }`}
            >
              <span className="mr-2 font-display text-sm opacity-60">0{i + 1}</span>
              {sc.tab}
            </button>
          ))}
        </div>

        <div
          role="tabpanel"
          id={`panel-${s.key}`}
          aria-labelledby={`tab-${s.key}`}
          className="grid gap-8 rounded-3xl bg-moss p-8 text-paper md:grid-cols-[1.2fr_1fr] md:p-10"
        >
          <div>
            <p className="font-display text-2xl leading-snug md:text-3xl">“{s.story}”</p>
            <div className="mt-8 border-t border-paper/20 pt-6">
              <Eyebrow tone="butter">Covered under · {s.coverage}</Eyebrow>
              <p className="text-paper/85">{s.pays}</p>
            </div>
          </div>
          <div className="self-start rounded-2xl bg-paper p-6 text-ink">
            <p className="mb-4 text-xs font-bold uppercase tracking-widest text-ink-soft">Example claim</p>
            <ul className="space-y-2 text-sm">
              {s.example.map(([label, v]) => (
                <li key={label} className="flex justify-between">
                  <span className={v < 0 ? 'text-ink-soft' : ''}>{label}</span>
                  <span className={`tabular-nums ${v < 0 ? 'text-ink-soft' : ''}`}>
                    {v < 0 ? `−${usd(-v)}` : usd(v)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-baseline justify-between border-t border-ink/15 pt-4">
              <span className="font-bold">We pay</span>
              <span className="font-display text-3xl font-semibold text-clay tabular-nums">{usd(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Quote builder                                                      */
/* ------------------------------------------------------------------ */

function Segmented<T extends number>({
  label,
  options,
  value,
  onChange,
  format,
  hint,
}: {
  label: string
  options: readonly T[]
  value: T
  onChange: (v: T) => void
  format: (v: T) => string
  hint: string
}) {
  return (
    <fieldset>
      <legend className="mb-1 font-bold">{label}</legend>
      <p className="mb-3 text-sm text-ink-soft">{hint}</p>
      <div className="grid grid-cols-3 gap-2">
        {options.map((o) => (
          <label
            key={o}
            className={`cursor-pointer rounded-xl border-2 py-3 text-center font-semibold transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-butter/60 ${
              o === value ? 'border-ink bg-ink text-paper' : 'border-ink/15 bg-white hover:border-ink/40'
            }`}
          >
            <input
              type="radio"
              name={label}
              className="sr-only"
              checked={o === value}
              onChange={() => onChange(o)}
            />
            {format(o)}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Quote() {
  const [belongings, setBelongings] = useState(25_000)
  const [deductible, setDeductible] = useState<Deductible>(500)
  const [liability, setLiability] = useState<Liability>(100_000)
  const [annual, setAnnual] = useState(false)

  const monthly = useMemo(
    () => monthlyPrice(belongings, deductible, liability),
    [belongings, deductible, liability],
  )
  const annualPrice = Math.round(monthly * 12 * 0.9)
  const min = 10_000
  const max = 100_000
  const fill = ((belongings - min) / (max - min)) * 100

  return (
    <section id="quote" className="scroll-mt-16 bg-paper-2/70 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="max-w-2xl">
          <Eyebrow>Pricing</Eyebrow>
          <h2 className="font-display text-4xl font-medium leading-tight tracking-tight md:text-5xl">
            Build the policy. Watch the price.
          </h2>
          <p className="mt-4 text-lg text-ink-soft">
            No “call for a quote.” Every option changes the number in real time, so you know exactly what
            you’re paying for.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-10 rounded-3xl bg-paper p-7 md:p-10">
            <div>
              <div className="mb-1 flex items-baseline justify-between gap-4">
                <label htmlFor="belongings" className="font-bold">
                  How much is your stuff worth?
                </label>
                <output htmlFor="belongings" className="font-display text-2xl font-semibold tabular-nums">
                  {usd(belongings)}
                </output>
              </div>
              <p className="mb-5 text-sm text-ink-soft">
                Most one-bedrooms land between $20k and $35k. Use the receipt above as a gut check.
              </p>
              <input
                id="belongings"
                type="range"
                min={min}
                max={max}
                step={5_000}
                value={belongings}
                onChange={(e) => setBelongings(Number(e.target.value))}
                style={{ '--fill': `${fill}%` } as CSSProperties}
                className="w-full"
              />
              <div className="mt-2 flex justify-between text-xs font-semibold text-ink-soft">
                <span>{short(min)}</span>
                <span>{short(max)}</span>
              </div>
            </div>

            <Segmented
              label="Deductible"
              hint="What you pay before we do. Higher deductible, lower price."
              options={DEDUCTIBLES}
              value={deductible}
              onChange={setDeductible}
              format={(v) => usd(v)}
            />

            <Segmented
              label="Liability coverage"
              hint="If someone’s hurt at your place or you damage someone else’s property."
              options={LIABILITY}
              value={liability}
              onChange={setLiability}
              format={(v) => short(v)}
            />
          </div>

          <aside className="flex flex-col rounded-3xl bg-ink p-7 text-paper md:p-10 lg:sticky lg:top-24 lg:self-start">
            <div className="flex rounded-full bg-paper/10 p-1 text-sm font-bold">
              {[false, true].map((a) => (
                <button
                  key={String(a)}
                  onClick={() => setAnnual(a)}
                  aria-pressed={annual === a}
                  className={`flex-1 rounded-full py-2 transition ${
                    annual === a ? 'bg-paper text-ink' : 'text-paper/70 hover:text-paper'
                  }`}
                >
                  {a ? 'Yearly · save 10%' : 'Monthly'}
                </button>
              ))}
            </div>

            <div className="mt-8" aria-live="polite">
              <p className="text-sm text-paper/60">Your estimated price</p>
              <p className="font-display text-7xl font-medium tabular-nums tracking-tight">
                {annual ? usd(annualPrice) : usd(monthly)}
                <span className="ml-1 font-sans text-lg font-semibold text-paper/60">
                  /{annual ? 'yr' : 'mo'}
                </span>
              </p>
            </div>

            <ul className="mt-8 space-y-3 border-t border-paper/15 pt-6 text-sm">
              {[
                `${usd(belongings)} personal property, replacement cost`,
                `${short(liability)} personal liability`,
                `${usd(Math.round(belongings * 0.3))} loss of use (temporary housing)`,
                '$1,000 medical payments to others',
                `${usd(deductible)} deductible`,
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <Check className="text-butter" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>

            <a
              href="#"
              className="mt-10 block rounded-full bg-clay py-4 text-center text-lg font-bold text-white transition hover:bg-butter hover:text-ink"
            >
              Continue with this plan
            </a>
            <p className="mt-3 text-center text-xs text-paper/50">
              Estimate only. Final price depends on your address and history.
            </p>
          </aside>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Claims                                                             */
/* ------------------------------------------------------------------ */

function Claims() {
  const steps = [
    {
      t: 'Tell us what happened',
      d: 'Open the app, describe the loss, and add photos or receipts if you have them. No hold music.',
      time: '~5 min',
    },
    {
      t: 'A real adjuster reviews it',
      d: 'A licensed adjuster — a person with a name — owns your claim from start to finish and texts you updates.',
      time: 'Same or next business day',
    },
    {
      t: 'Get paid',
      d: 'Approved claims are paid by direct deposit. Small, simple claims often close the same day.',
      time: '1–3 business days',
    },
  ]
  return (
    <section id="claims" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <Eyebrow>Claims</Eyebrow>
          <h2 className="font-display text-4xl font-medium leading-tight tracking-tight md:text-5xl">
            The part that actually matters.
          </h2>
          <p className="mt-4 text-lg text-ink-soft">
            Cheap insurance is easy. Insurance that shows up when your ceiling is dripping is the whole point.
          </p>
        </div>
        <ol className="relative space-y-10 border-l-2 border-ink/15 pl-10">
          {steps.map((s, i) => (
            <li key={s.t} className="relative">
              <span className="absolute -left-[3.3rem] flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-paper font-display font-semibold">
                {i + 1}
              </span>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h3 className="font-display text-2xl font-semibold">{s.t}</h3>
                <span className="rounded-full bg-clay-soft px-3 py-0.5 text-xs font-bold text-clay">{s.time}</span>
              </div>
              <p className="mt-2 max-w-lg text-ink-soft">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Honest section                                                     */
/* ------------------------------------------------------------------ */

function FinePrint() {
  const yes = [
    'Fire, smoke and lightning',
    'Theft and vandalism, at home or away',
    'Water damage from burst pipes and appliances',
    'Windstorm and hail',
    'Temporary housing if your place is unlivable',
    'Injuries to guests and damage you cause to others',
  ]
  const no = [
    ['Floods from outside', 'Needs separate flood insurance (we can point you to it).'],
    ['Earthquakes', 'Available as an add-on in most states.'],
    ['Your roommate’s things', 'Unless they’re named on the policy too.'],
    ['Bedbugs, mold, wear and tear', 'Maintenance issues aren’t sudden losses.'],
    ['The building itself', 'That’s your landlord’s policy.'],
  ]
  return (
    <section className="bg-moss-deep py-24 text-paper">
      <div className="mx-auto max-w-6xl px-5">
        <div className="max-w-2xl">
          <Eyebrow tone="butter">No surprises</Eyebrow>
          <h2 className="font-display text-4xl font-medium leading-tight tracking-tight md:text-5xl">
            What we cover, and what we don’t.
          </h2>
          <p className="mt-4 text-lg text-paper/70">
            You should know where the edges are before you need them, not after.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-paper/15 p-8">
            <h3 className="mb-6 font-display text-2xl">Covered</h3>
            <ul className="space-y-4">
              {yes.map((t) => (
                <li key={t} className="flex gap-3">
                  <Check className="mt-0.5 text-butter" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-paper/15 p-8">
            <h3 className="mb-6 font-display text-2xl">Not covered</h3>
            <ul className="space-y-4">
              {no.map(([t, d]) => (
                <li key={t} className="flex gap-3">
                  <Cross className="mt-0.5 text-clay-soft" />
                  <span>
                    {t}
                    <span className="block text-sm text-paper/60">{d}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  FAQ                                                                */
/* ------------------------------------------------------------------ */

const FAQS = [
  [
    'My landlord requires renters insurance. Will this work?',
    'Yes. Most leases ask for $100k in liability coverage, which every Doorstep plan includes. Add your landlord or property manager as an interested party during checkout and we’ll email them proof of coverage automatically.',
  ],
  [
    'What’s the difference between replacement cost and actual cash value?',
    'Actual cash value pays what your stuff is worth today after depreciation — a four-year-old laptop might get you $200. Replacement cost pays what it takes to buy a comparable new one. Doorstep policies use replacement cost by default.',
  ],
  [
    'Do I need a full inventory of my belongings?',
    'No, but it helps. Our app lets you walk through your place and snap photos in a few minutes. It makes claims faster, and it’s a good reality check on how much coverage you need.',
  ],
  [
    'Can I cover my roommate or partner?',
    'You can add another adult who lives with you to the same policy. Keep in mind a claim then affects both of you, so some roommates prefer separate policies.',
  ],
  [
    'What about expensive jewelry, cameras or instruments?',
    'Standard policies have limits for high-value categories (for example, $1,500 for jewelry theft). You can schedule individual items for their full value starting at about $2/month.',
  ],
  [
    'How do I cancel?',
    'In the app, any time. If you paid yearly, we refund the unused portion. No fees, no retention call.',
  ],
] as const

function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-24">
      <Eyebrow>FAQ</Eyebrow>
      <h2 className="font-display text-4xl font-medium leading-tight tracking-tight md:text-5xl">
        Questions renters actually ask.
      </h2>
      <div className="mt-10 divide-y divide-ink/15 border-y border-ink/15">
        {FAQS.map(([q, a]) => (
          <details key={q} className="group py-5">
            <summary className="flex cursor-pointer items-start justify-between gap-6 text-lg font-bold">
              {q}
              <span
                aria-hidden="true"
                className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink text-sm transition group-open:rotate-45 group-open:bg-ink group-open:text-paper"
              >
                +
              </span>
            </summary>
            <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  CTA + Footer                                                       */
/* ------------------------------------------------------------------ */

function Cta() {
  return (
    <section className="px-5 pb-24">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-clay px-8 py-16 text-white md:px-16 md:py-20">
        <div className="grid items-end gap-10 md:grid-cols-[1.5fr_1fr]">
          <h2 className="font-display text-4xl font-medium leading-[1.05] tracking-tight text-balance md:text-6xl">
            Covered before your coffee gets cold.
          </h2>
          <div>
            <p className="mb-6 text-lg text-white/85">
              Get a price in two minutes and a policy you can show your landlord today.
            </p>
            <a
              href="#quote"
              className="inline-block rounded-full bg-ink px-8 py-4 text-lg font-bold text-paper transition hover:bg-paper hover:text-ink"
            >
              Get my quote
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const cols = {
    Product: ['Renters insurance', 'Scheduled items', 'Earthquake add-on', 'For landlords'],
    Help: ['File a claim', 'Policy documents', 'Contact us', 'Accessibility'],
    Company: ['About', 'Careers', 'Licenses', 'Press'],
  }
  return (
    <footer className="border-t border-ink/10 bg-paper-2/60">
      <div className="mx-auto max-w-6xl px-5 py-14">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-ink-soft">
              Renters insurance that explains itself. Made for people who rent, by people who rent.
            </p>
          </div>
          {Object.entries(cols).map(([h, links]) => (
            <div key={h}>
              <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-ink-soft">{h}</h4>
              <ul className="space-y-2 text-sm">
                {links.map((l) => (
                  <li key={l}>
                    <a href="#" className="hover:text-clay">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 border-t border-ink/10 pt-6 text-xs leading-relaxed text-ink-soft">
          <p>
            Doorstep is a fictional product shown for demonstration. Prices and coverage on this page are
            illustrative estimates, not an offer of insurance. Actual coverage is subject to the terms,
            conditions and exclusions of the policy issued, and availability varies by state.
          </p>
          <p className="mt-3">© {new Date().getFullYear()} Doorstep Insurance Agency. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

/* ------------------------------------------------------------------ */

export default function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Strip />
        <Scenarios />
        <Quote />
        <Claims />
        <FinePrint />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </>
  )
}
