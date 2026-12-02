import { useEffect, useState } from 'react'
import { Bottle } from './Bottle'

type Size = '15' | '30'
type Plan = 'once' | 'subscribe'

const PRICES: Record<Size, number> = { '15': 34, '30': 58 }
const SUBSCRIBE_DISCOUNT = 0.15

const BATCH_DATE = 'Nov 18, 2026'

const ingredients = [
  {
    amount: '15%',
    name: 'L-ascorbic acid',
    body: 'The pure, unmodified form of vitamin C and the most studied one. Fades dullness and post-blemish marks, and supports collagen over time.',
  },
  {
    amount: '1%',
    name: 'Vitamin E',
    body: 'A fat-soluble antioxidant that works alongside vitamin C, helping it stay active on skin for longer.',
  },
  {
    amount: '0.5%',
    name: 'Ferulic acid',
    body: 'A plant antioxidant from rice bran. Helps keep the formula stable and adds to its daytime protection.',
  },
  {
    amount: 'pH 3.2',
    name: 'Set low on purpose',
    body: 'L-ascorbic acid only absorbs well in an acidic formula. A brief tingle on first use is normal.',
  },
]

const shades = [
  { color: '#f6ecc9', name: 'Pale straw', note: 'Fresh. This is how it arrives.' },
  { color: '#f1d48f', name: 'Light gold', note: 'Normal after a few weeks open.' },
  { color: '#e3a550', name: 'Deep amber', note: 'Losing strength. Finish it soon.' },
  { color: '#a85a1e', name: 'Brown', note: 'Oxidised. Time for a new bottle.' },
]

const steps = [
  {
    n: '01',
    title: 'Cleanse, then pat dry',
    body: 'Start in the morning on clean, dry skin. Damp skin can make the low pH sting more.',
  },
  {
    n: '02',
    title: 'Four drops, pressed in',
    body: 'Warm them between your fingertips and press over face and neck. Leave a minute to absorb.',
  },
  {
    n: '03',
    title: 'Moisturiser and SPF',
    body: 'Finish with your usual moisturiser and a broad-spectrum sunscreen. Vitamin C works with SPF, not instead of it.',
  },
]

const timeline = [
  { when: 'Week 1', what: 'Skin looks a little fresher in the mornings. Some people notice a tingle for the first few days.' },
  { when: 'Week 4', what: 'Tone starts to look more even. Recent marks from breakouts begin to soften.' },
  { when: 'Week 8+', what: 'The full picture: brighter overall, with older dark spots visibly lighter. Keep going for lasting results.' },
]

const reviews = [
  {
    quote:
      'I have gone through four vitamin C serums that turned orange within a month. This one is still pale gold on week seven. My cheeks look less blotchy too.',
    name: 'Priya S.',
    detail: 'Combination skin · 30 ml, subscribed',
  },
  {
    quote:
      'It tingles for about ten seconds and then nothing. No stickiness under sunscreen, which was my main complaint with the last one I tried.',
    name: 'Marcus O.',
    detail: 'Oily skin · 30 ml',
  },
  {
    quote:
      'Bought the small bottle to test it on my sensitive skin. Started every other day, now use it daily. Marks from a bad breakout are almost gone.',
    name: 'Hanna L.',
    detail: 'Sensitive skin · 15 ml',
  },
]

const faqs = [
  {
    q: 'Can I use it with retinol or acids?',
    a: 'Yes, at different times of day. Use Daybreak in the morning and retinol or exfoliating acids at night. Using them together can irritate skin and makes both less effective.',
  },
  {
    q: 'Is it suitable for sensitive skin?',
    a: 'Many people with sensitive skin use it, but 15% at a low pH is strong. Patch-test on your inner arm for 24 hours, then start every other morning for the first two weeks. If you are unsure, start with the 15 ml bottle.',
  },
  {
    q: 'How long does a bottle last?',
    a: 'At four drops a day, a 30 ml bottle lasts about eight weeks and a 15 ml bottle about four. Once opened, use it within three months and keep the cap closed tightly.',
  },
  {
    q: 'Why is there a date on the box?',
    a: `Vitamin C starts to break down as soon as it is made. We mix in small batches, ship within 30 days and print the batch date so you know exactly how fresh it is. Current batch: ${BATCH_DATE}.`,
  },
  {
    q: 'Is it vegan and cruelty-free?',
    a: 'Yes. There are no animal-derived ingredients and nothing is tested on animals at any stage. It is also fragrance-free.',
  },
  {
    q: 'What if it does not suit me?',
    a: 'Return it within 30 days, even if opened, for a full refund. Email us and we will send a prepaid label.',
  },
]

function formatPrice(n: number) {
  return `$${n % 1 === 0 ? n : n.toFixed(2)}`
}

function Logo() {
  return (
    <a href="#top" className="font-display text-2xl tracking-tight">
      Halden<span className="text-citrus">.</span>
    </a>
  )
}

function Header({ count }: { count: number }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Logo />
        <nav aria-label="Main" className="hidden gap-8 text-sm text-muted md:flex">
          <a className="hover:text-ink" href="#formula">Formula</a>
          <a className="hover:text-ink" href="#freshness">Freshness</a>
          <a className="hover:text-ink" href="#ritual">How to use</a>
          <a className="hover:text-ink" href="#faq">FAQ</a>
        </nav>
        <a
          href="#shop"
          className="rounded-full border border-ink/80 px-4 py-1.5 text-sm font-medium transition hover:bg-ink hover:text-paper"
        >
          Bag <span className="tabular-nums">({count})</span>
        </a>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden bg-cream">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-10 h-[34rem] w-[34rem] rounded-full bg-amber/40 blur-3xl"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.15fr_1fr] md:py-24">
        <div>
          <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-paper px-3 py-1 text-xs font-medium text-muted ring-1 ring-line">
            <span className="h-1.5 w-1.5 rounded-full bg-citrus" />
            Current batch made {BATCH_DATE}
          </p>
          <h1 className="font-display text-5xl leading-[1.02] font-light tracking-tight sm:text-6xl lg:text-7xl">
            Vitamin C that’s still <em className="text-citrus-deep">potent</em> on day sixty.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
            Daybreak is a 15% vitamin C serum with vitamin E and ferulic acid, mixed in small batches and sealed in
            amber glass so it stays pale, fresh and working until the last drop.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#shop"
              className="rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-paper transition hover:bg-citrus-deep"
            >
              Shop Daybreak — from {formatPrice(PRICES['15'])}
            </a>
            <a href="#formula" className="text-sm font-medium underline decoration-citrus underline-offset-4">
              See what’s inside
            </a>
          </div>
          <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6 text-sm">
            <div>
              <dt className="text-muted">Strength</dt>
              <dd className="mt-1 font-medium">15% L-AA</dd>
            </div>
            <div>
              <dt className="text-muted">Use</dt>
              <dd className="mt-1 font-medium">Every morning</dd>
            </div>
            <div>
              <dt className="text-muted">Free of</dt>
              <dd className="mt-1 font-medium">Fragrance</dd>
            </div>
          </dl>
        </div>
        <div className="relative mx-auto w-56 sm:w-64 md:w-72">
          <Bottle className="relative w-full drop-shadow-xl" />
        </div>
      </div>
    </section>
  )
}

function Formula() {
  return (
    <section id="formula" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
      <div className="grid gap-12 md:grid-cols-[1fr_2fr]">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-citrus-deep uppercase">The formula</p>
          <h2 className="mt-4 font-display text-4xl leading-tight font-light">Three antioxidants. Nothing to hide behind.</h2>
          <p className="mt-5 leading-relaxed text-muted">
            We print every active percentage on the label. Eleven ingredients in total, no fragrance, no essential oils,
            no fillers to make it feel expensive.
          </p>
        </div>
        <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
          {ingredients.map((i) => (
            <li key={i.name} className="bg-paper p-7">
              <p className="font-display text-4xl text-citrus-deep">{i.amount}</p>
              <h3 className="mt-3 font-medium">{i.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{i.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Freshness() {
  return (
    <section id="freshness" className="bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-amber uppercase">Read the colour</p>
          <h2 className="mt-4 font-display text-4xl leading-tight font-light sm:text-5xl">
            Your serum will tell you when it’s done.
          </h2>
          <p className="mt-5 leading-relaxed text-paper/70">
            Pure vitamin C darkens as it reacts with air and light. A serum that has turned brown has lost most of its
            strength, however much is left in the bottle. Ours ships within 30 days of mixing, in UV-filtering glass
            with a nitrogen-flushed headspace, so it stays at the pale end for much longer.
          </p>
        </div>
        <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shades.map((s, idx) => (
            <li key={s.name} className="rounded-2xl border border-paper/10 p-5">
              <div className="h-24 rounded-xl" style={{ backgroundColor: s.color }} aria-hidden />
              <p className="mt-4 text-xs text-paper/50 tabular-nums">0{idx + 1}</p>
              <h3 className="mt-1 font-medium">{s.name}</h3>
              <p className="mt-1 text-sm text-paper/65">{s.note}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Ritual() {
  return (
    <section id="ritual" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-citrus-deep uppercase">How to use</p>
          <h2 className="mt-4 font-display text-4xl font-light">Thirty seconds, every morning.</h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-muted">
          New to vitamin C or have sensitive skin? Start every other morning for two weeks, then move to daily.
        </p>
      </div>
      <ol className="mt-12 grid gap-10 md:grid-cols-3">
        {steps.map((s) => (
          <li key={s.n} className="border-t border-ink pt-6">
            <span className="font-display text-sm text-citrus-deep italic">{s.n}</span>
            <h3 className="mt-2 text-xl font-medium">{s.title}</h3>
            <p className="mt-3 leading-relaxed text-muted">{s.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-24 grid gap-10 rounded-3xl bg-cream p-8 sm:p-12 md:grid-cols-[1fr_2fr]">
        <h3 className="font-display text-3xl leading-tight font-light">What to expect, and when.</h3>
        <dl className="space-y-6">
          {timeline.map((t) => (
            <div key={t.when} className="grid gap-2 sm:grid-cols-[7rem_1fr]">
              <dt className="font-medium text-citrus-deep">{t.when}</dt>
              <dd className="leading-relaxed text-muted">{t.what}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

function Reviews() {
  return (
    <section aria-labelledby="reviews-title" className="border-y border-line bg-paper">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <h2 id="reviews-title" className="font-display text-4xl font-light">
          From people who finished the bottle.
        </h2>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.name} className="flex flex-col justify-between rounded-2xl bg-cream p-7">
              <blockquote className="font-display text-lg leading-relaxed">“{r.quote}”</blockquote>
              <figcaption className="mt-8 text-sm">
                <span className="font-medium">{r.name}</span>
                <span className="block text-muted">{r.detail}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

function Shop({ onAdd }: { onAdd: (qty: number) => void }) {
  const [size, setSize] = useState<Size>('30')
  const [plan, setPlan] = useState<Plan>('subscribe')
  const [qty, setQty] = useState(1)

  const base = PRICES[size]
  const unit = plan === 'subscribe' ? +(base * (1 - SUBSCRIBE_DISCOUNT)).toFixed(2) : base
  const interval = size === '30' ? 'eight' : 'four'

  const option = (active: boolean) =>
    `flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left transition ${
      active ? 'border-ink bg-cream ring-1 ring-ink' : 'border-line hover:border-muted'
    }`

  return (
    <section id="shop" className="bg-cream">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-24 sm:px-8 md:grid-cols-2">
        <div className="relative mx-auto flex w-full max-w-sm items-end justify-center gap-4 rounded-3xl bg-paper px-10 pt-14 pb-8">
          <Bottle
            size="30 ml"
            className={`w-40 transition-opacity ${size === '30' ? 'opacity-100' : 'opacity-35'}`}
          />
          <Bottle
            size="15 ml"
            className={`w-28 transition-opacity ${size === '15' ? 'opacity-100' : 'opacity-35'}`}
          />
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-citrus-deep uppercase">Shop</p>
          <h2 className="mt-4 font-display text-4xl font-light">Daybreak Vitamin C Serum</h2>
          <p className="mt-3 text-muted">15% L-ascorbic acid · 1% vitamin E · 0.5% ferulic acid</p>

          <fieldset className="mt-8">
            <legend className="mb-3 text-sm font-medium">Size</legend>
            <div className="grid grid-cols-2 gap-3">
              {(['30', '15'] as Size[]).map((s) => (
                <label key={s} className={option(size === s)}>
                  <input
                    type="radio"
                    name="size"
                    className="sr-only"
                    checked={size === s}
                    onChange={() => setSize(s)}
                  />
                  <span>
                    <span className="block font-medium">{s} ml</span>
                    <span className="text-xs text-muted">{s === '30' ? 'About 8 weeks' : 'About 4 weeks'}</span>
                  </span>
                  <span className="text-sm tabular-nums">{formatPrice(PRICES[s])}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6 space-y-3">
            <legend className="mb-3 text-sm font-medium">Purchase</legend>
            <label className={option(plan === 'subscribe')}>
              <input
                type="radio"
                name="plan"
                className="sr-only"
                checked={plan === 'subscribe'}
                onChange={() => setPlan('subscribe')}
              />
              <span>
                <span className="block font-medium">
                  Subscribe and save 15%
                </span>
                <span className="text-xs text-muted">
                  A fresh bottle every {interval} weeks. Skip or cancel any time.
                </span>
              </span>
              <span className="text-sm tabular-nums">
                {formatPrice(+(base * (1 - SUBSCRIBE_DISCOUNT)).toFixed(2))}
              </span>
            </label>
            <label className={option(plan === 'once')}>
              <input
                type="radio"
                name="plan"
                className="sr-only"
                checked={plan === 'once'}
                onChange={() => setPlan('once')}
              />
              <span className="font-medium">One-time purchase</span>
              <span className="text-sm tabular-nums">{formatPrice(base)}</span>
            </label>
          </fieldset>

          <div className="mt-8 flex gap-3">
            <div className="flex items-center rounded-full border border-line bg-paper">
              <button
                type="button"
                aria-label="Decrease quantity"
                className="h-12 w-11 text-lg disabled:opacity-30"
                disabled={qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span className="w-6 text-center tabular-nums" aria-live="polite">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                className="h-12 w-11 text-lg disabled:opacity-30"
                disabled={qty >= 6}
                onClick={() => setQty((q) => Math.min(6, q + 1))}
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={() => onAdd(qty)}
              className="h-12 flex-1 rounded-full bg-ink text-sm font-medium text-paper transition hover:bg-citrus-deep"
            >
              Add to bag — <span className="tabular-nums">{formatPrice(+(unit * qty).toFixed(2))}</span>
            </button>
          </div>

          <ul className="mt-6 grid gap-2 text-sm text-muted sm:grid-cols-3">
            <li>Free shipping over $50</li>
            <li>30-day returns, opened or not</li>
            <li>Vegan, cruelty-free</li>
          </ul>
        </div>
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-5 py-24 sm:px-8">
      <h2 className="font-display text-4xl font-light">Questions, answered.</h2>
      <div className="mt-10 divide-y divide-line border-y border-line">
        {faqs.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer items-center justify-between gap-6 text-lg font-medium">
              {f.q}
              <span
                aria-hidden
                className="faq-icon grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-muted transition-transform"
              >
                +
              </span>
            </summary>
            <p className="mt-3 pr-12 leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

function Footer() {
  const [email, setEmail] = useState('')
  const [joined, setJoined] = useState(false)

  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-3xl">
            Halden<span className="text-citrus">.</span>
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-paper/65">
            Get an email when a new batch is mixed, plus our notes on what actually works in skincare. One or two a
            month.
          </p>
          {joined ? (
            <p className="mt-6 text-sm text-amber" role="status">
              Thanks — you’re on the list.
            </p>
          ) : (
            <form
              className="mt-6 flex max-w-sm gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                if (email) setJoined(true)
              }}
            >
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-w-0 flex-1 rounded-full border border-paper/20 bg-transparent px-4 py-2.5 text-sm placeholder:text-paper/40 focus:border-amber focus:outline-none"
              />
              <button className="rounded-full bg-paper px-5 text-sm font-medium text-ink transition hover:bg-amber">
                Sign up
              </button>
            </form>
          )}
        </div>
        <div className="text-sm">
          <p className="font-medium">Shop</p>
          <ul className="mt-3 space-y-2 text-paper/65">
            <li><a href="#shop" className="hover:text-paper">Daybreak 30 ml</a></li>
            <li><a href="#shop" className="hover:text-paper">Daybreak 15 ml</a></li>
            <li><a href="#shop" className="hover:text-paper">Subscriptions</a></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-medium">Help</p>
          <ul className="mt-3 space-y-2 text-paper/65">
            <li><a href="#faq" className="hover:text-paper">FAQ</a></li>
            <li><a href="#faq" className="hover:text-paper">Shipping and returns</a></li>
            <li><a href="mailto:hello@halden.example" className="hover:text-paper">hello@halden.example</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/10">
        <p className="mx-auto max-w-6xl px-5 py-6 text-xs text-paper/45 sm:px-8">
          © 2026 Halden Skin. These statements describe cosmetic effects and are not intended to diagnose or treat any
          condition.
        </p>
      </div>
    </footer>
  )
}

function Toast({ message }: { message: string | null }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm text-paper shadow-lg transition-all ${
        message ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      {message}
    </div>
  )
}

export default function App() {
  const [count, setCount] = useState(0)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const handleAdd = (qty: number) => {
    setCount((c) => c + qty)
    setToast(`Added ${qty} ${qty === 1 ? 'bottle' : 'bottles'} of Daybreak to your bag`)
  }

  return (
    <>
      <div className="bg-citrus-deep px-4 py-2 text-center text-xs font-medium text-paper">
        Free shipping on orders over $50 · Every bottle dated and shipped within 30 days of mixing
      </div>
      <Header count={count} />
      <main>
        <Hero />
        <Formula />
        <Freshness />
        <Ritual />
        <Reviews />
        <Shop onAdd={handleAdd} />
        <Faq />
      </main>
      <Footer />
      <Toast message={toast} />
    </>
  )
}
