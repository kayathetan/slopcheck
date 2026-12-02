import { useEffect, useRef, useState } from 'react'

/* ---------- the evening, minute by minute from 9:00 pm ---------- */

const EVENING = [
  { at: 0, text: 'The day is still on. Dishes, one more email, the bright kitchen light.' },
  { at: 30, text: 'Take two capsules with water or something warm.' },
  { at: 60, text: 'L-theanine takes the edge off. Thoughts slow down instead of looping.' },
  { at: 90, text: 'Magnesium and apigenin settle in. Lights out feels easy, not forced.' },
  { at: 135, text: 'Asleep. Nothing in here hangs around until your alarm.' },
]
const SPAN = 150 // 9:00 pm to 11:30 pm
const RESTING = 90

function clock(min: number) {
  const total = 21 * 60 + min
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${h > 12 ? h - 12 : h}:${m.toString().padStart(2, '0')} pm`
}

function mix(a: string, b: string, t: number) {
  const pa = a.match(/\w\w/g)!.map((x) => parseInt(x, 16))
  const pb = b.match(/\w\w/g)!.map((x) => parseInt(x, 16))
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(' ')})`
}

/* ---------- hero: the dimmer ---------- */

function Hero({ bag }: { bag: number }) {
  const [minute, setMinute] = useState(0)
  const touched = useRef(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setMinute(RESTING)
      return
    }
    let raf = 0
    const start = performance.now() + 500
    const dur = 2600
    const tick = (now: number) => {
      if (touched.current) return
      const p = Math.min(Math.max((now - start) / dur, 0), 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setMinute(Math.round(eased * RESTING))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const t = minute / SPAN
  const bg = mix('c7c2dc', '161935', Math.min(t * 1.15, 1))
  const dark = t > 0.42
  const fg = dark ? 'var(--color-moth)' : 'var(--color-ink)'
  const moment = [...EVENING].reverse().find((e) => minute >= e.at)!
  const glow = Math.min(t * 1.4, 1)

  return (
    <header
      className="relative overflow-hidden"
      style={{ background: bg, color: fg, transition: 'color 300ms' }}
    >
      {/* the bedside lamp */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-10 h-[46rem] w-[46rem] rounded-full md:-right-20"
        style={{
          background:
            'radial-gradient(circle, rgb(242 185 94 / 0.55) 0%, rgb(242 185 94 / 0.18) 32%, transparent 64%)',
          opacity: glow,
        }}
      />

      <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-6 md:px-10">
        <a href="#" className="font-display text-2xl">
          Dimmer
        </a>
        <div className="flex items-center gap-7 text-[15px]">
          <a href="#inside" className="hidden hover:underline underline-offset-4 md:inline">
            What’s in it
          </a>
          <a href="#take" className="hidden hover:underline underline-offset-4 md:inline">
            How to take it
          </a>
          <a href="#questions" className="hidden hover:underline underline-offset-4 md:inline">
            Questions
          </a>
          <a
            href="#buy"
            className="rounded-full border px-4 py-1.5 font-medium"
            style={{ borderColor: 'currentColor' }}
          >
            Bag{bag > 0 ? ` (${bag})` : ''}
          </a>
        </div>
      </nav>

      <div className="relative mx-auto max-w-6xl px-6 pb-14 pt-16 md:px-10 md:pb-20 md:pt-24">
        <h1 className="font-display text-[clamp(3.5rem,11vw,9.5rem)] leading-[0.92] tracking-[-0.02em]">
          Turn the
          <br />
          day down.
        </h1>
        <p className="mt-8 max-w-[34ch] text-lg leading-relaxed md:text-xl" style={{ opacity: 0.85 }}>
          Two capsules an hour before bed. Magnesium, L-theanine and apigenin to quiet a busy
          head. No melatonin, so no foggy mornings.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-5">
          <a
            href="#buy"
            className="rounded-full bg-lamp px-7 py-3.5 text-[17px] font-semibold text-ink transition-transform hover:-translate-y-0.5"
          >
            Get 30 nights for $38
          </a>
          <span className="text-[15px]" style={{ opacity: 0.75 }}>
            Sleep better in 30 nights or your money back
          </span>
        </div>

        {/* dimmer control */}
        <div className="mt-20 md:mt-28">
          <p className="flex min-h-[3.5rem] max-w-2xl items-baseline gap-4 text-lg md:text-xl">
            <span className="font-display shrink-0 text-2xl text-lamp md:text-3xl">{clock(minute)}</span>
            <span style={{ opacity: 0.9 }}>{moment.text}</span>
          </p>
          <div
            className="relative mt-5 rounded-full"
            style={{
              background: dark ? 'rgb(236 232 243 / 0.10)' : 'rgb(30 34 64 / 0.10)',
            }}
          >
            <div
              aria-hidden
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                width: `calc(${t * 100}% + ${28 - t * 56}px + 28px)`,
                background: 'rgb(242 185 94 / 0.22)',
              }}
            />
            <input
              type="range"
              min={0}
              max={SPAN}
              step={5}
              value={minute}
              aria-label="Time of evening"
              aria-valuetext={clock(minute)}
              onChange={(e) => {
                touched.current = true
                setMinute(Number(e.target.value))
              }}
              className="dimmer relative"
            />
          </div>
          <div className="mt-3 flex justify-between text-sm" style={{ opacity: 0.7 }}>
            <span>9:00 pm</span>
            <span className="hidden sm:inline">Drag to see your evening on Dimmer</span>
            <span>11:30 pm</span>
          </div>
        </div>
      </div>
    </header>
  )
}

/* ---------- what's in it ---------- */

const FACTS = [
  { name: 'Magnesium', note: 'as magnesium bisglycinate', amount: '200 mg', dv: '48%' },
  { name: 'L-theanine', note: 'from green tea, Suntheanine®', amount: '200 mg', dv: '†' },
  { name: 'Apigenin', note: 'from chamomile flower', amount: '50 mg', dv: '†' },
  { name: 'Glycine', note: '', amount: '500 mg', dv: '†' },
]

function Inside() {
  return (
    <section id="inside" className="mx-auto max-w-6xl scroll-mt-6 px-6 py-24 md:px-10 md:py-32">
      <div className="grid gap-16 md:grid-cols-[1fr_minmax(0,26rem)] md:gap-24">
        <div className="max-w-xl">
          <h2 className="font-display text-4xl leading-[1.05] md:text-6xl">Four ingredients. Nothing to knock you out.</h2>
          <div className="mt-8 space-y-5 text-lg leading-[1.7] text-ink/85">
            <p>
              Melatonin tells your body it’s night. That’s useful for jet lag, less so for a mind that
              won’t switch off at 11 pm. Dimmer works on the switching off.
            </p>
            <p>
              Magnesium glycinate is the gentle form that won’t upset your stomach. L-theanine eases
              the racing-thoughts feeling without making you drowsy on its own. Apigenin, the active
              compound in chamomile, and glycine help your body cool down and settle into sleep.
            </p>
            <p>
              Every batch is tested by an independent lab for heavy metals and dose accuracy. The
              results for your bottle are a QR code away.
            </p>
          </div>
        </div>

        {/* a real supplement facts panel */}
        <figure className="self-start border-2 border-ink bg-moth p-5 text-ink">
          <figcaption className="font-display border-b-[10px] border-ink pb-2 text-3xl">Supplement Facts</figcaption>
          <dl className="border-b-[5px] border-ink py-2 text-[15px]">
            <div className="flex justify-between">
              <dt>Serving size</dt>
              <dd>2 capsules</dd>
            </div>
            <div className="flex justify-between">
              <dt>Servings per bottle</dt>
              <dd>30</dd>
            </div>
          </dl>
          <div className="flex justify-between border-b border-ink py-1.5 text-sm font-semibold">
            <span>Amount per serving</span>
            <span>% Daily Value</span>
          </div>
          <ul>
            {FACTS.map((f) => (
              <li key={f.name} className="flex items-baseline justify-between gap-4 border-b border-ink/40 py-2.5">
                <span>
                  <span className="font-semibold">{f.name}</span> {f.amount}
                  {f.note && <span className="block text-sm text-heather">{f.note}</span>}
                </span>
                <span className="font-semibold">{f.dv}</span>
              </li>
            ))}
          </ul>
          <p className="border-t-[5px] border-ink pt-2 text-[13px] leading-snug">
            † Daily Value not established.
            <br />
            Other ingredients: hypromellose (plant capsule), rice flour.
          </p>
        </figure>
      </div>
    </section>
  )
}

/* ---------- how to take it ---------- */

function Take() {
  const rows = [
    ['When', 'Two capsules, 30 to 60 minutes before you want to be asleep.'],
    ['With', 'Water or a warm drink. Food is fine but not needed.'],
    ['What to expect', 'Most people notice calmer evenings the first night. Magnesium builds up, so give it two weeks for the full effect.'],
    ['Stopping', 'Stop whenever you like. Nothing in Dimmer is habit-forming.'],
    ['Check first', 'If you’re pregnant, nursing, or take sedatives or blood pressure medication, ask your doctor.'],
  ]
  return (
    <section id="take" className="scroll-mt-6 bg-dusk">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-24 md:grid-cols-[minmax(0,20rem)_1fr] md:gap-24 md:px-10 md:py-28">
        <h2 className="font-display text-4xl leading-[1.05] md:text-5xl">How to take it</h2>
        <dl className="divide-y divide-ink/20 border-y border-ink/20">
          {rows.map(([k, v]) => (
            <div key={k} className="grid gap-1 py-5 md:grid-cols-[11rem_1fr] md:gap-8">
              <dt className="font-semibold">{k}</dt>
              <dd className="max-w-[52ch] leading-relaxed text-ink/85">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/* ---------- people ---------- */

const PEOPLE = [
  {
    quote: 'I used to lie there replaying meetings. Now I read four pages and I’m gone.',
    who: 'Priya, product manager, 6 months on Dimmer',
  },
  {
    quote: 'Melatonin left me feeling hungover until lunch. This doesn’t. That was the whole point for me.',
    who: 'Tomás, nurse on rotating shifts',
  },
  {
    quote: 'Not a sledgehammer. More like someone turned the volume down on my evening.',
    who: 'Hannah, 3 months on Dimmer',
  },
]

function People() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32">
      <h2 className="font-display max-w-xl text-4xl leading-[1.05] md:text-5xl">
        From people who used to watch the ceiling
      </h2>
      <div className="mt-14 grid gap-12 md:grid-cols-3 md:gap-10">
        {PEOPLE.map((p) => (
          <blockquote key={p.who} className="border-l-2 border-lamp pl-6">
            <p className="font-display text-2xl leading-snug">“{p.quote}”</p>
            <footer className="mt-5 text-[15px] text-heather">{p.who}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  )
}

/* ---------- buy ---------- */

function Bottle() {
  return (
    <svg viewBox="0 0 240 340" className="h-auto w-full max-w-[17rem]" role="img" aria-label="A bottle of Dimmer">
      <defs>
        <radialGradient id="g" cx="0.5" cy="0.55" r="0.6">
          <stop offset="0" stopColor="#f2b95e" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f2b95e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="120" cy="190" r="150" fill="url(#g)" />
      <rect x="78" y="28" width="84" height="44" rx="8" fill="#ece8f3" />
      <rect x="40" y="66" width="160" height="250" rx="34" fill="#1e2240" />
      <rect x="40" y="140" width="160" height="110" fill="#c7c2dc" />
      <text x="120" y="190" textAnchor="middle" fontFamily="Young Serif, serif" fontSize="34" fill="#1e2240">
        Dimmer
      </text>
      <text x="120" y="220" textAnchor="middle" fontFamily="Instrument Sans, sans-serif" fontSize="13" fill="#1e2240">
        60 capsules
      </text>
      <circle cx="120" cy="284" r="9" fill="#f2b95e" />
    </svg>
  )
}

function Buy({ onAdd }: { onAdd: () => void }) {
  const [plan, setPlan] = useState<'sub' | 'once'>('sub')
  const [added, setAdded] = useState(false)
  const plans = {
    sub: { label: 'Every 30 nights', price: '$32', detail: 'Ships monthly. Skip or cancel from your account anytime.' },
    once: { label: 'One bottle', price: '$38', detail: '30 nights. Free shipping over $50.' },
  }

  return (
    <section id="buy" className="scroll-mt-6 bg-night text-moth">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-24 md:grid-cols-2 md:gap-24 md:px-10 md:py-32">
        <div className="flex justify-center md:order-2">
          <Bottle />
        </div>
        <div>
          <h2 className="font-display text-4xl leading-[1.05] md:text-6xl">Try 30 nights</h2>
          <p className="mt-5 max-w-[42ch] text-lg leading-relaxed text-moth/80">
            If you’re not sleeping better by the end of the bottle, email us and we’ll refund you.
            Keep the bottle.
          </p>

          <fieldset className="mt-10 space-y-3">
            <legend className="sr-only">Choose how to buy</legend>
            {(Object.keys(plans) as Array<keyof typeof plans>).map((k) => {
              const p = plans[k]
              const on = plan === k
              return (
                <label
                  key={k}
                  className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-5 transition-colors ${
                    on ? 'border-lamp bg-lamp/10' : 'border-moth/25 hover:border-moth/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="plan"
                    value={k}
                    checked={on}
                    onChange={() => {
                      setPlan(k)
                      setAdded(false)
                    }}
                    className="mt-1.5 size-4 accent-[#f2b95e]"
                  />
                  <span className="flex-1">
                    <span className="flex items-baseline justify-between gap-4">
                      <span className="text-lg font-semibold">{p.label}</span>
                      <span className="font-display text-2xl">{p.price}</span>
                    </span>
                    <span className="mt-1 block text-[15px] text-moth/70">{p.detail}</span>
                  </span>
                </label>
              )
            })}
          </fieldset>

          <button
            type="button"
            onClick={() => {
              onAdd()
              setAdded(true)
            }}
            className="mt-8 w-full rounded-full bg-lamp px-7 py-4 text-[17px] font-semibold text-ink transition-transform hover:-translate-y-0.5 sm:w-auto"
          >
            Add to bag, {plans[plan].price}
          </button>
          <p className="mt-4 min-h-6 text-[15px] text-lamp" role="status">
            {added ? `Added to bag: ${plans[plan].label.toLowerCase()}.` : ''}
          </p>
        </div>
      </div>
    </section>
  )
}

/* ---------- questions ---------- */

const FAQ = [
  [
    'Will I feel groggy in the morning?',
    'It’s very unlikely. None of the ingredients are sedatives and none of them stay active long enough to reach your morning. That’s the main reason we left out melatonin.',
  ],
  [
    'Can I take it with melatonin or other sleep aids?',
    'Many people do, but check with your doctor first, especially for prescription sleep medication or anything sedating.',
  ],
  [
    'Is it vegan?',
    'Yes. Plant capsules, no animal products, and no gluten, soy or dairy.',
  ],
  [
    'How do I cancel a subscription?',
    'Open your account and choose Cancel subscription. There’s no call and no exit survey. You can also skip a month instead.',
  ],
  [
    'What if it doesn’t work for me?',
    'Email hello@dimmer.example within 45 days of your first order and we’ll refund it in full. You don’t need to send anything back.',
  ],
]

function Questions() {
  return (
    <section id="questions" className="mx-auto max-w-6xl scroll-mt-6 px-6 py-24 md:px-10 md:py-32">
      <div className="grid gap-12 md:grid-cols-[minmax(0,20rem)_1fr] md:gap-24">
        <h2 className="font-display text-4xl leading-[1.05] md:text-5xl">Questions</h2>
        <div className="border-t border-ink/20">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group border-b border-ink/20">
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-lg font-medium">
                {q}
                <span aria-hidden className="faq-mark font-display text-2xl leading-none transition-transform duration-200">
                  +
                </span>
              </summary>
              <p className="max-w-[58ch] pb-6 leading-relaxed text-ink/80">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="bg-dusk">
      <div className="mx-auto max-w-6xl px-6 py-14 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <p className="font-display text-5xl">Dimmer</p>
          <ul className="flex flex-wrap gap-6 text-[15px]">
            <li><a href="#inside" className="hover:underline underline-offset-4">What’s in it</a></li>
            <li><a href="#take" className="hover:underline underline-offset-4">How to take it</a></li>
            <li><a href="#questions" className="hover:underline underline-offset-4">Questions</a></li>
            <li><a href="mailto:hello@dimmer.example" className="hover:underline underline-offset-4">hello@dimmer.example</a></li>
          </ul>
        </div>
        <p className="mt-12 max-w-[80ch] text-[13px] leading-relaxed text-heather">
          These statements have not been evaluated by the Food and Drug Administration. This product
          is not intended to diagnose, treat, cure, or prevent any disease. Keep out of reach of
          children.
        </p>
      </div>
    </footer>
  )
}

export default function App() {
  const [bag, setBag] = useState(0)
  return (
    <>
      <Hero bag={bag} />
      <main>
        <Inside />
        <Take />
        <People />
        <Buy onAdd={() => setBag((b) => b + 1)} />
        <Questions />
      </main>
      <Footer />
    </>
  )
}
