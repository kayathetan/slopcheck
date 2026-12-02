import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Bottle } from './Bottle'
import { FAMILIES, FRAGRANCES, SIZES, type Family, type Fragrance } from './data'

type BagLine = { key: string; name: string; label: string; price: number; qty: number }

const gbp = (n: number) => `£${n}`

export default function App() {
  const [bag, setBag] = useState<BagLine[]>([])
  const [bagOpen, setBagOpen] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)

  const count = bag.reduce((n, l) => n + l.qty, 0)
  const total = bag.reduce((n, l) => n + l.qty * l.price, 0)

  function add(key: string, name: string, label: string, price: number) {
    setBag((b) => {
      const hit = b.find((l) => l.key === key)
      if (hit) return b.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l))
      return [...b, { key, name, label, price, qty: 1 }]
    })
    setFlash(`${name}, ${label}, added to your bag`)
  }

  function remove(key: string) {
    setBag((b) => b.filter((l) => l.key !== key))
  }

  useEffect(() => {
    if (!flash) return
    const t = setTimeout(() => setFlash(null), 2600)
    return () => clearTimeout(t)
  }, [flash])

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <Header
        count={count}
        bagOpen={bagOpen}
        setBagOpen={setBagOpen}
        bag={bag}
        total={total}
        remove={remove}
      />
      <main id="main">
        <Hero />
        <Collection add={add} />
        <Discovery add={add} />
        <Method />
        <Atelier />
        <Letter />
      </main>
      <Footer />
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 z-40 -translate-x-1/2 bg-ink px-5 py-3 text-sm text-paper shadow-lg transition-all duration-300 ${
          flash ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        {flash}
      </div>
    </>
  )
}

/* ───────────────────────── Header ───────────────────────── */

function Header({
  count,
  bagOpen,
  setBagOpen,
  bag,
  total,
  remove,
}: {
  count: number
  bagOpen: boolean
  setBagOpen: (v: boolean) => void
  bag: BagLine[]
  total: number
  remove: (key: string) => void
}) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!bagOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setBagOpen(false)
    const onClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setBagOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [bagOpen, setBagOpen])

  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-10">
        <a href="#" className="font-display text-2xl tracking-tight" aria-label="Ferrow, home">
          Ferrow
        </a>
        <nav aria-label="Primary" className="hidden gap-8 text-sm text-ink-soft md:flex">
          <a className="hover:text-ink" href="#collection">Fragrances</a>
          <a className="hover:text-ink" href="#discovery">Discovery set</a>
          <a className="hover:text-ink" href="#method">How we make them</a>
          <a className="hover:text-ink" href="#atelier">Visit</a>
        </nav>
        <div className="relative" ref={panelRef}>
          <button
            type="button"
            onClick={() => setBagOpen(!bagOpen)}
            aria-expanded={bagOpen}
            aria-controls="bag-panel"
            className="text-sm font-medium"
          >
            Bag <span className="tabular-nums">({count})</span>
          </button>
          {bagOpen && (
            <div
              id="bag-panel"
              className="absolute right-0 mt-4 w-[min(22rem,calc(100vw-2.5rem))] border border-rule bg-paper p-5 shadow-xl"
            >
              {bag.length === 0 ? (
                <p className="text-sm text-ink-soft">
                  Your bag is empty. The discovery set is a good place to start.
                </p>
              ) : (
                <>
                  <ul className="divide-y divide-rule">
                    {bag.map((l) => (
                      <li key={l.key} className="flex items-baseline justify-between gap-3 py-3 text-sm">
                        <div>
                          <p className="font-medium">{l.name}</p>
                          <p className="text-ink-soft">
                            {l.label} · {l.qty} × {gbp(l.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(l.key)}
                          className="text-xs text-ink-soft underline underline-offset-2 hover:text-oxblood"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex justify-between border-t border-ink pt-3 text-sm font-medium">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{gbp(total)}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">
                    {total >= 90 ? 'Free UK delivery on this order.' : `Free UK delivery from £90.`}
                  </p>
                  <button
                    type="button"
                    className="mt-4 w-full bg-ink py-3 text-sm font-medium text-paper hover:bg-oxblood"
                  >
                    Checkout
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

/* ───────────────────────── Hero ───────────────────────── */

function Hero() {
  const lead = FRAGRANCES[2]
  return (
    <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-14 pb-20 md:grid-cols-12 md:px-10 md:pt-24 md:pb-28">
      <div className="md:col-span-7 md:pt-6">
        <p className="text-sm text-ink-soft">Independent perfumers · Margate, Kent · since 2019</p>
        <h1 className="mt-6 font-display text-5xl leading-[1.02] font-light tracking-tight text-balance sm:text-6xl lg:text-[5.5rem]">
          Perfume that smells of <em className="text-oxblood">somewhere</em>.
        </h1>
        <p className="mt-8 max-w-lg text-lg leading-relaxed text-ink-soft">
          Six fragrances, each built around a particular place and poured by hand in numbered
          batches of a few hundred bottles. When a batch is gone, it’s gone until the next
          maceration is ready.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <a
            href="#collection"
            className="bg-ink px-7 py-4 text-sm font-medium text-paper transition-colors hover:bg-oxblood"
          >
            See the six fragrances
          </a>
          <a
            href="#discovery"
            className="text-sm font-medium underline decoration-rule decoration-2 underline-offset-[6px] hover:decoration-oxblood"
          >
            Try all six for £28
          </a>
        </div>
      </div>

      <figure className="relative md:col-span-5">
        <div className="relative flex aspect-[4/5] items-end justify-center overflow-hidden bg-paper-deep">
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#d9cdb8] to-transparent"
          />
          <Bottle
            juice={lead.juice}
            number={lead.number}
            name={lead.name}
            className="relative mb-[12%] w-[46%] drop-shadow-[0_24px_24px_rgba(31,26,23,0.18)]"
          />
        </div>
        <figcaption className="mt-4 flex justify-between text-xs text-ink-soft">
          <span>
            No. {lead.number} {lead.name}, batch {lead.batch.number}
          </span>
          <span className="text-oxblood">{lead.batch.left} of {lead.batch.bottles} left</span>
        </figcaption>
      </figure>
    </section>
  )
}

/* ───────────────────────── Collection ───────────────────────── */

function Collection({ add }: { add: (k: string, n: string, l: string, p: number) => void }) {
  const [family, setFamily] = useState<Family | 'All'>('All')
  const list = useMemo(
    () => (family === 'All' ? FRAGRANCES : FRAGRANCES.filter((f) => f.family === family)),
    [family],
  )

  return (
    <section id="collection" className="scroll-mt-16 border-t border-rule">
      <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-4xl font-light tracking-tight md:text-5xl">The six</h2>
            <p className="mt-4 max-w-md text-ink-soft">
              Eau de parfum at 20% concentration. Every bottle carries its batch number and the
              date it was poured.
            </p>
          </div>
          <div role="group" aria-label="Filter by family" className="flex flex-wrap gap-2">
            {(['All', ...FAMILIES] as const).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={family === f}
                onClick={() => setFamily(f)}
                className={`border px-4 py-2 text-sm transition-colors ${
                  family === f
                    ? 'border-ink bg-ink text-paper'
                    : 'border-rule text-ink-soft hover:border-ink hover:text-ink'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-14 grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((f) => (
            <FragranceCard key={f.id} f={f} add={add} />
          ))}
        </ul>
      </div>
    </section>
  )
}

function FragranceCard({
  f,
  add,
}: {
  f: Fragrance
  add: (k: string, n: string, l: string, p: number) => void
}) {
  const [size, setSize] = useState<(typeof SIZES)[number]['ml']>(50)
  const price = SIZES.find((s) => s.ml === size)!.price
  const soldOut = f.batch.left === 0
  const low = !soldOut && f.batch.left < 40

  return (
    <li className="flex flex-col">
      <div className="flex aspect-square items-center justify-center bg-paper-deep">
        <Bottle juice={f.juice} number={f.number} name={f.name} className="w-[38%]" />
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <h3 className="font-display text-2xl">
          <span className="mr-2 text-base text-ink-soft tabular-nums">{f.number}</span>
          {f.name}
        </h3>
        <span className="text-xs tracking-wide text-ink-soft uppercase">{f.family}</span>
      </div>
      <p className="mt-2 leading-relaxed text-ink-soft">{f.line}</p>

      <dl className="mt-5 grid grid-cols-[4.5rem_1fr] gap-y-1.5 border-t border-rule pt-4 text-sm">
        <dt className="text-ink-soft">Top</dt>
        <dd>{f.top.join(', ')}</dd>
        <dt className="text-ink-soft">Heart</dt>
        <dd>{f.heart.join(', ')}</dd>
        <dt className="text-ink-soft">Base</dt>
        <dd>{f.base.join(', ')}</dd>
      </dl>

      <div className="mt-auto pt-6">
        <p className={`mb-3 text-xs ${soldOut || low ? 'text-oxblood' : 'text-ink-soft'}`}>
          {soldOut
            ? `Batch ${f.batch.number} sold out. Batch ${f.batch.number + 1} is macerating, due February.`
            : `Batch ${f.batch.number}: ${f.batch.left} of ${f.batch.bottles} bottles left`}
        </p>
        <div className="flex items-stretch gap-2">
          <fieldset className="flex border border-rule" disabled={soldOut}>
            <legend className="sr-only">Size for {f.name}</legend>
            {SIZES.map((s) => (
              <label
                key={s.ml}
                className={`cursor-pointer px-3 py-2.5 text-sm tabular-nums has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-oxblood ${
                  size === s.ml ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
                } ${soldOut ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                <input
                  type="radio"
                  name={`size-${f.id}`}
                  value={s.ml}
                  checked={size === s.ml}
                  onChange={() => setSize(s.ml)}
                  className="sr-only"
                />
                {s.ml}ml
              </label>
            ))}
          </fieldset>
          {soldOut ? (
            <button
              type="button"
              className="flex-1 border border-ink px-4 text-sm font-medium hover:bg-ink hover:text-paper"
              onClick={() => document.getElementById('letter')?.scrollIntoView()}
            >
              Tell me when it’s back
            </button>
          ) : (
            <button
              type="button"
              onClick={() => add(`${f.id}-${size}`, f.name, `${size}ml`, price)}
              className="flex flex-1 items-center justify-between bg-ink px-4 text-sm font-medium text-paper transition-colors hover:bg-oxblood"
            >
              <span>Add to bag</span>
              <span className="tabular-nums">{gbp(price)}</span>
            </button>
          )}
        </div>
      </div>
    </li>
  )
}

/* ───────────────────────── Discovery ───────────────────────── */

function Discovery({ add }: { add: (k: string, n: string, l: string, p: number) => void }) {
  return (
    <section id="discovery" className="scroll-mt-16 bg-oxblood-deep text-paper">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:px-10 md:py-24">
        <div className="flex items-end justify-center gap-3 sm:gap-4" aria-hidden>
          {FRAGRANCES.map((f, i) => (
            <div
              key={f.id}
              className="flex w-10 flex-col items-center sm:w-12"
              style={{ marginBottom: i % 2 ? '1.5rem' : 0 }}
            >
              <div className="h-5 w-6 bg-[#2a2220] sm:w-7" />
              <div
                className="h-28 w-full rounded-b-sm border border-white/20 sm:h-36"
                style={{ background: `linear-gradient(to right, ${f.juice}, ${f.juice}cc)` }}
              />
              <span className="mt-2 font-display text-xs text-paper/70">{f.number}</span>
            </div>
          ))}
        </div>
        <div>
          <p className="text-sm text-paper/60">Not sure where to start?</p>
          <h2 className="mt-3 font-display text-4xl font-light tracking-tight md:text-5xl">
            The discovery set
          </h2>
          <p className="mt-5 max-w-md leading-relaxed text-paper/80">
            All six fragrances in 2ml sprays, about a week of wear each. Inside the box is a code
            for £28 off your first full bottle, so the set ends up costing nothing if you find one
            you love.
          </p>
          <ul className="mt-6 space-y-1.5 text-sm text-paper/70">
            <li>6 × 2ml glass atomisers</li>
            <li>Printed notes card for each scent</li>
            <li>Posted in a letterbox-sized box, 2nd class free</li>
          </ul>
          <button
            type="button"
            onClick={() => add('discovery', 'Discovery set', '6 × 2ml', 28)}
            className="mt-9 bg-paper px-7 py-4 text-sm font-medium text-ink transition-colors hover:bg-white"
          >
            Add discovery set · £28
          </button>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── Method ───────────────────────── */

const STEPS = [
  {
    title: 'A place first',
    body: 'Every Ferrow scent starts as a notebook entry about somewhere real: a beach at low water, a church vestry, the neighbour’s garden at 11pm. The brief is the place, not a list of notes.',
  },
  {
    title: 'Eighteen months of mods',
    body: 'Hedge School went through 214 versions before it smelled of nettles without smelling of cut grass. We wear the trials for weeks, in the rain, on the train, before anything is fixed.',
  },
  {
    title: 'Eight weeks in the dark',
    body: 'Each batch is compounded on site and left to macerate in steel for eight weeks, then chilled and filtered. It costs us shelf space, and you can smell the difference.',
  },
  {
    title: 'Poured and numbered by hand',
    body: 'We fill, crimp and label every bottle at the bench in Margate. The batch number and pour date go on the base, so you know exactly which run you’re wearing.',
  },
]

function Method() {
  return (
    <section id="method" className="scroll-mt-16">
      <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="font-display text-4xl font-light tracking-tight md:text-5xl">
              How we make them
            </h2>
            <p className="mt-5 text-ink-soft">
              Two perfumers, one bench, no outside labs. Slower and more expensive than the
              alternative, and that’s the reason we do it.
            </p>
          </div>
          <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2 md:col-span-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t border-ink pt-5">
                <span className="font-display text-sm text-oxblood tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 font-display text-2xl">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-ink-soft">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>

        <blockquote className="mx-auto mt-24 max-w-3xl text-center">
          <p className="font-display text-2xl leading-snug font-light text-balance md:text-[2rem]">
            “Vestry is the first perfume I’ve worn that made a stranger stop me in a queue to ask
            what it was. Three bottles in, I still don’t have a good answer.”
          </p>
          <footer className="mt-6 text-sm text-ink-soft">Customer since batch 2</footer>
        </blockquote>
      </div>
    </section>
  )
}

/* ───────────────────────── Atelier ───────────────────────── */

function Atelier() {
  return (
    <section id="atelier" className="scroll-mt-16 border-y border-rule bg-paper-deep">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:grid-cols-2 md:px-10 md:py-24">
        <div>
          <h2 className="font-display text-4xl font-light tracking-tight md:text-5xl">
            Come and smell them properly
          </h2>
          <p className="mt-5 max-w-md leading-relaxed text-ink-soft">
            The shop is the front room of the workshop. Paper strips are fine, but skin is better:
            we’ll spray you, send you off for a walk along the front, and you can decide when you
            come back.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-ink-soft">Address</dt>
            <dd className="mt-2 leading-relaxed">
              14 King Street
              <br />
              Margate CT9 1DA
            </dd>
          </div>
          <div>
            <dt className="text-ink-soft">Open</dt>
            <dd className="mt-2 leading-relaxed">
              Thu–Sat, 11–6
              <br />
              Sun, 12–4
            </dd>
          </div>
          <div>
            <dt className="text-ink-soft">Bespoke</dt>
            <dd className="mt-2 leading-relaxed">
              Two-hour sessions by appointment, £180
            </dd>
          </div>
          <div className="col-span-2 sm:col-span-3">
            <a
              href="https://maps.google.com/?q=14+King+Street+Margate"
              className="inline-block border-b border-ink pb-0.5 font-medium hover:border-oxblood hover:text-oxblood"
              target="_blank"
              rel="noreferrer"
            >
              Get directions
            </a>
          </div>
        </dl>
      </div>
    </section>
  )
}

/* ───────────────────────── Newsletter ───────────────────────── */

function Letter() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'done'>('idle')

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState('error')
      return
    }
    setState('done')
  }

  return (
    <section id="letter" className="scroll-mt-16">
      <div className="mx-auto max-w-3xl px-5 py-20 text-center md:py-28">
        <h2 className="font-display text-4xl font-light tracking-tight md:text-5xl">
          The batch letter
        </h2>
        <p className="mx-auto mt-5 max-w-lg leading-relaxed text-ink-soft">
          One email when a new batch is poured, usually every six weeks. Subscribers get 48 hours’
          first access before it goes on the site. Nothing else.
        </p>
        {state === 'done' ? (
          <p role="status" className="mt-10 font-display text-xl">
            Thank you. The next letter goes out when batch 13 of Hedge School is ready.
          </p>
        ) : (
          <form onSubmit={submit} noValidate className="mx-auto mt-10 max-w-md">
            <div className="flex border border-ink">
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (state === 'error') setState('idle')
                }}
                aria-invalid={state === 'error'}
                aria-describedby={state === 'error' ? 'email-error' : undefined}
                className="min-w-0 flex-1 bg-transparent px-4 py-3.5 placeholder:text-ink-soft/60 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-ink px-6 text-sm font-medium text-paper transition-colors hover:bg-oxblood"
              >
                Sign up
              </button>
            </div>
            {state === 'error' && (
              <p id="email-error" className="mt-3 text-left text-sm text-oxblood">
                That email address doesn’t look right. Check it and try again.
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  )
}

/* ───────────────────────── Footer ───────────────────────── */

function Footer() {
  return (
    <footer className="bg-ink text-paper/70">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 py-14 text-sm md:flex-row md:justify-between md:px-10">
        <div>
          <p className="font-display text-3xl text-paper">Ferrow</p>
          <p className="mt-3 max-w-xs leading-relaxed">
            Small-batch perfume, made in Margate. Vegan, never tested on animals, bottles made in
            Italy from 30% recycled glass.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-14 gap-y-2">
          <a className="hover:text-paper" href="#collection">Fragrances</a>
          <a className="hover:text-paper" href="#">Delivery &amp; returns</a>
          <a className="hover:text-paper" href="#discovery">Discovery set</a>
          <a className="hover:text-paper" href="#">Refills</a>
          <a className="hover:text-paper" href="#atelier">Visit the shop</a>
          <a className="hover:text-paper" href="#">Stockists</a>
          <a className="hover:text-paper" href="#">Instagram</a>
          <a className="hover:text-paper" href="mailto:hello@ferrow.co.uk">hello@ferrow.co.uk</a>
        </div>
      </div>
      <div className="mx-auto max-w-7xl border-t border-paper/10 px-5 py-6 text-xs text-paper/50 md:px-10">
        © 2026 Ferrow Perfumery Ltd.
      </div>
    </footer>
  )
}
