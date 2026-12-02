import { useState, type FormEvent } from 'react'

type Fragrance = {
  id: string
  name: string
  line: string
  juice: string
  top: string
  heart: string
  base: string
  story: string
  batch: number
  left: number
}

const FRAGRANCES: Fragrance[] = [
  {
    id: 'wasserij',
    name: 'Wasserij',
    line: 'Sheets drying in a cold room',
    juice: '#d9dfe6',
    top: 'Aldehydes, bergamot, cold water',
    heart: 'Iris, starch, rice steam',
    base: 'White musk, cedar shavings',
    story:
      'Our studio was a laundry until 1987. This is the smell the walls still give off on wet mornings.',
    batch: 7,
    left: 112,
  },
  {
    id: 'tar-pear',
    name: 'Tar & Pear',
    line: 'Fruit left on a boat deck',
    juice: '#8a5a2b',
    top: 'Pear skin, cardamom',
    heart: 'Birch tar, black tea',
    base: 'Labdanum, oakmoss',
    story:
      'Sweet and smoky at once. Juicy for the first hour, then it settles into something like a varnished hull.',
    batch: 4,
    left: 38,
  },
  {
    id: 'late-orris',
    name: 'Late Orris',
    line: 'Powder on a suede glove',
    juice: '#c9b4cf',
    top: 'Carrot seed, violet leaf',
    heart: 'Orris butter, heliotrope',
    base: 'Suede, sandalwood',
    story:
      'Orris root rests for three years before it can be distilled. We use it at a concentration most houses can’t afford to.',
    batch: 3,
    left: 201,
  },
  {
    id: 'kelp-garden',
    name: 'Kelp Garden',
    line: 'Low tide behind a fig tree',
    juice: '#6f7d4e',
    top: 'Sea air, fig leaf',
    heart: 'Seaweed absolute, celery seed',
    base: 'Vetiver, ambrette',
    story:
      'Salty and green, not the blue “ocean” you know from shampoo. Closest to skin of anything we make.',
    batch: 5,
    left: 74,
  },
  {
    id: 'hayloft',
    name: 'Hayloft',
    line: 'Warm barn, end of August',
    juice: '#d9a441',
    top: 'Chamomile, dried apricot',
    heart: 'Hay absolute, beeswax',
    base: 'Tonka, tobacco leaf',
    story:
      'Our bestseller every winter. Honeyed and dry, it lasts well past a working day.',
    batch: 9,
    left: 260,
  },
]

const STAGES = [
  { key: 'top', when: 'First 15 minutes' },
  { key: 'heart', when: 'One to four hours' },
  { key: 'base', when: 'Six hours and after' },
] as const

const STEPS = [
  {
    title: 'Weighed by hand',
    body: 'Inès Varga composes every formula and weighs each batch herself, on a scale that reads to a hundredth of a gram.',
  },
  {
    title: 'Six weeks in the cellar',
    body: 'The concentrate rests in alcohol at 14 °C so the materials can bind. Rushing this is why cheap perfume falls apart.',
  },
  {
    title: 'Chilled and filtered',
    body: 'We cool it to −5 °C and filter out the waxes, keeping natural colour. That’s why no two batches look exactly alike.',
  },
  {
    title: 'Filled and numbered',
    body: 'Three hundred bottles per batch, each signed on the base. When a batch is gone, the next one is weeks away.',
  },
]

function Strip({
  f,
  index,
  active,
  onSelect,
}: {
  f: Fragrance
  index: number
  active: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      aria-label={`Smell ${f.name}`}
      className="group relative flex h-full flex-col items-center focus-visible:outline-none"
    >
      {/* clip on the rail */}
      <span className="z-10 h-3 w-5 rounded-b-sm bg-ink-soft" aria-hidden />
      <span
        className="strip-in relative -mt-1 flex w-11 flex-1 justify-center overflow-hidden bg-blotter shadow-[0_1px_0_rgba(35,29,51,0.15),0_18px_30px_-18px_rgba(35,29,51,0.45)] transition-transform duration-300 group-hover:translate-y-1.5 group-focus-visible:ring-2 group-focus-visible:ring-amber sm:w-14"
        style={{
          animationDelay: `${index * 110}ms`,
          clipPath: 'polygon(0 0, 100% 0, 100% 92%, 50% 100%, 0 92%)',
        }}
      >
        <span
          className="strip-juice absolute inset-x-0 bottom-0"
          style={{
            height: active ? '46%' : '0%',
            background: `linear-gradient(to top, ${f.juice}, ${f.juice}cc 70%, ${f.juice}00)`,
          }}
          aria-hidden
        />
        <span
          className={`relative mt-6 font-display text-lg whitespace-nowrap [writing-mode:vertical-rl] sm:text-xl ${
            active ? 'text-ink' : 'text-ink-soft'
          }`}
        >
          {f.name}
        </span>
      </span>
    </button>
  )
}

export default function App() {
  const [activeId, setActiveId] = useState(FRAGRANCES[2].id)
  const [bag, setBag] = useState(0)
  const [lastAdded, setLastAdded] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [joined, setJoined] = useState(false)
  const [emailError, setEmailError] = useState<string | null>(null)

  const active = FRAGRANCES.find((f) => f.id === activeId)!

  function add(label: string) {
    setBag((n) => n + 1)
    setLastAdded(label)
  }

  function join(e: FormEvent) {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setEmailError('Enter an email address like name@example.com.')
      return
    }
    setEmailError(null)
    setJoined(true)
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="#" className="font-display text-3xl leading-none">
          Halde
        </a>
        <nav className="flex items-center gap-5 text-[15px] sm:gap-8">
          <a href="#fragrances" className="hidden hover:text-amber sm:inline">
            Fragrances
          </a>
          <a href="#discovery" className="hidden hover:text-amber sm:inline">
            Discovery set
          </a>
          <a href="#studio" className="hidden hover:text-amber sm:inline">
            Visit the studio
          </a>
          <span
            className="rounded-full border border-ink/25 px-3.5 py-1.5"
            aria-live="polite"
          >
            Bag ({bag})
          </span>
        </nav>
      </header>

      {/* Hero */}
      <main>
        <section
          id="fragrances"
          className="mx-auto grid max-w-6xl gap-10 px-5 pt-6 pb-16 sm:px-8 lg:grid-cols-[1fr_auto] lg:gap-16 lg:pt-10"
        >
          <div className="flex flex-col justify-between gap-10">
            <div>
              <h1 className="max-w-[13ch] font-display text-[clamp(2.6rem,6.4vw,5.25rem)] leading-[0.98] tracking-[-0.01em]">
                Five perfumes, made in Ghent, three hundred bottles at a time.
              </h1>
              <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-ink-soft">
                Halde is one perfumer and a former laundry on the Lieve canal.
                Pick a strip to smell how each fragrance changes on skin.
              </p>
            </div>

            {/* Selected fragrance: notes as they evaporate */}
            <div aria-live="polite">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h2 className="font-display text-4xl">{active.name}</h2>
                <p className="text-ink-soft italic">{active.line}</p>
              </div>
              <ol className="mt-6 grid border-t border-ink/20 sm:grid-cols-3">
                {STAGES.map((s, i) => (
                  <li
                    key={s.key}
                    className={`relative py-4 pr-4 sm:pt-5 ${
                      i > 0 ? 'border-t border-ink/20 sm:border-t-0' : ''
                    }`}
                  >
                    <span
                      className="absolute -top-[5px] left-0 hidden h-[9px] w-[9px] rounded-full sm:block"
                      style={{
                        background: active.juice,
                        boxShadow: '0 0 0 1px rgba(35,29,51,0.35)',
                        opacity: 1 - i * 0.28,
                      }}
                      aria-hidden
                    />
                    <p className="text-sm text-ink-soft">{s.when}</p>
                    <p className="mt-1 text-[17px] leading-snug">{active[s.key]}</p>
                  </li>
                ))}
              </ol>
              <p className="max-w-[60ch] leading-relaxed text-ink-soft">{active.story}</p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                <button
                  type="button"
                  onClick={() => add(`${active.name}, 50 ml`)}
                  className="rounded-full bg-ink px-6 py-3 text-blotter transition-colors hover:bg-vetiver"
                >
                  Add {active.name} to bag, €145
                </button>
                <p className="text-sm text-ink-soft">
                  50 ml extrait. Batch {active.batch}: {active.left} of 300 bottles left.
                </p>
              </div>
            </div>
          </div>

          {/* The rail of blotter strips */}
          <div className="relative order-first lg:order-none">
            <div className="h-1.5 rounded-full bg-ink-soft/70" aria-hidden />
            <div
              role="group"
              aria-label="Choose a fragrance"
              className="-mt-1 flex h-[300px] justify-around gap-2 overflow-hidden px-3 pt-0 sm:h-[400px] lg:h-[620px] lg:gap-4 lg:px-6"
            >
              {FRAGRANCES.map((f, i) => (
                <Strip
                  key={f.id}
                  f={f}
                  index={i}
                  active={f.id === activeId}
                  onSelect={() => setActiveId(f.id)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Discovery set */}
        <section id="discovery" className="bg-ink text-blotter">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 sm:px-8 md:grid-cols-[1.1fr_1fr]">
            <div>
              <h2 className="max-w-[16ch] font-display text-[clamp(2.2rem,4.6vw,3.6rem)] leading-[1.02]">
                Wear all five for a week before you choose.
              </h2>
              <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-orris">
                The discovery set has a 2 ml vial of each fragrance, enough for
                four or five days apiece. The €28 comes off your first full
                bottle.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <button
                  type="button"
                  onClick={() => add('Discovery set')}
                  className="rounded-full bg-amber-pale px-6 py-3 text-ink transition-colors hover:bg-blotter"
                >
                  Add discovery set to bag, €28
                </button>
                <p className="text-sm text-orris-deep">Free shipping in the EU</p>
              </div>
              {lastAdded && (
                <p className="mt-5 text-sm text-amber-pale" role="status">
                  Added to bag: {lastAdded}.
                </p>
              )}
            </div>

            {/* vials, tinted with each juice */}
            <div className="flex items-end justify-center gap-3 sm:gap-5" aria-hidden>
              {FRAGRANCES.map((f, i) => (
                <div key={f.id} className="flex flex-col items-center gap-3">
                  <div className="h-4 w-7 rounded-t-[3px] bg-[#0e0b16] sm:w-9" />
                  <div
                    className="relative w-9 overflow-hidden rounded-b-[14px] border border-blotter/30 sm:w-12"
                    style={{ height: 170 + (i % 2) * 18 }}
                  >
                    <div
                      className="absolute inset-x-0 bottom-0"
                      style={{ height: '78%', background: f.juice, opacity: 0.85 }}
                    />
                    <div className="absolute inset-y-2 left-1.5 w-1 rounded-full bg-blotter/25" />
                  </div>
                  <span className="text-xs text-orris-deep">{f.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How a batch is made: a real sequence */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <h2 className="max-w-[20ch] font-display text-[clamp(2rem,4vw,3.1rem)] leading-[1.05]">
            Every batch takes about two months.
          </h2>
          <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-l-2 border-amber pl-5">
                <span className="font-display text-2xl text-amber">{i + 1}</span>
                <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Studio + batch letter */}
        <section
          id="studio"
          className="border-t border-ink/15 bg-orris-deep/50"
        >
          <div className="mx-auto grid max-w-6xl gap-14 px-5 py-20 sm:px-8 md:grid-cols-2">
            <div>
              <h2 className="font-display text-4xl">Come and smell them in person</h2>
              <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-ink-soft">
                The studio is open on Saturdays from 11 to 5. Inès is usually
                there and happy to talk you through the formulas.
              </p>
              <address className="mt-6 leading-relaxed not-italic">
                Halde
                <br />
                Lievekaai 14
                <br />
                9000 Ghent, Belgium
              </address>
              <a
                href="https://maps.google.com/?q=Lievekaai+14+Ghent"
                className="mt-4 inline-block underline decoration-amber decoration-2 underline-offset-4 hover:text-amber"
              >
                Get directions
              </a>
            </div>

            <div>
              <h2 className="font-display text-4xl">Know when a batch is ready</h2>
              <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-ink-soft">
                One email when a new batch is bottled, about once a month. Popular
                batches tend to sell out within a week.
              </p>
              {joined ? (
                <p className="mt-7 text-lg" role="status">
                  You’re on the list. We’ll write to {email} when the next batch
                  is bottled.
                </p>
              ) : (
                <form onSubmit={join} noValidate className="mt-7">
                  <label htmlFor="email" className="block text-sm text-ink-soft">
                    Email address
                  </label>
                  <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={!!emailError}
                      aria-describedby={emailError ? 'email-error' : undefined}
                      className="min-w-0 flex-1 rounded-full border border-ink/30 bg-blotter px-5 py-3 placeholder:text-ink-soft/60"
                      placeholder="name@example.com"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-ink px-6 py-3 text-blotter transition-colors hover:bg-vetiver"
                    >
                      Join the list
                    </button>
                  </div>
                  {emailError && (
                    <p id="email-error" className="mt-3 text-sm text-[#8f2d2d]">
                      {emailError}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm text-ink-soft sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <p className="font-display text-2xl text-ink">Halde</p>
        <p>Independent perfumery in Ghent since 2019. No animal testing, ever.</p>
        <a href="mailto:studio@halde.example" className="hover:text-amber">
          studio@halde.example
        </a>
      </footer>
    </div>
  )
}
