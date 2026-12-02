import { useState } from 'react'

const ingredients = [
  {
    name: 'Magnesium glycinate',
    dose: '200 mg',
    note: 'The gentle, well-absorbed form. Supports muscle relaxation without the digestive drama of oxide.',
  },
  {
    name: 'L-theanine',
    dose: '200 mg',
    note: 'An amino acid from tea leaves. Takes the edge off a busy mind without sedating you.',
  },
  {
    name: 'Tart Montmorency cherry',
    dose: '480 mg',
    note: 'A concentrated extract, roughly equal to a glass of juice, minus the sugar.',
  },
  {
    name: 'Apigenin',
    dose: '50 mg',
    note: 'The calming flavonoid found in chamomile, at a dose you would need a lot of tea to reach.',
  },
  {
    name: 'Melatonin',
    dose: '0.3 mg',
    note: 'Yes, zero point three. The low dose studied for timing, not the 10 mg knockout on most shelves.',
  },
]

const night = [
  { time: '9:30 pm', title: 'Two capsules, water', body: 'About an hour before you want to be asleep. With or without food.' },
  { time: '10:00 pm', title: 'Lights down', body: 'Theanine and magnesium start to settle in. Most people describe it as "quieter", not "drowsy".' },
  { time: '10:30 pm', title: 'Asleep, ideally', body: 'Low-dose melatonin nudges your body clock instead of overriding it.' },
  { time: '6:45 am', title: 'Up, without the fog', body: 'No antihistamines, nothing that lingers. You should feel like you slept, not like you were sedated.' },
]

const reviews = [
  {
    quote:
      'I had tried the 5 mg melatonin gummies and woke up feeling hungover. This is subtler. Took about a week before I noticed I was falling asleep before the second episode.',
    name: 'Priya R.',
    detail: 'Night-shift nurse, 4 months in',
  },
  {
    quote:
      'Honestly it does not knock me out, which I was annoyed about at first. But I stopped waking up at 3 am, and that was the actual problem.',
    name: 'Marcus T.',
    detail: 'Subscriber since March',
  },
  {
    quote: 'The capsules are small enough that I can actually swallow two. That sounds minor. It was not.',
    name: 'Ellie W.',
    detail: 'Verified buyer',
  },
]

const faqs = [
  {
    q: 'Will I feel groggy in the morning?',
    a: 'It is formulated not to. There are no antihistamines (the ingredient in most over-the-counter sleep aids) and the melatonin dose is deliberately low. If you do feel heavy, try one capsule instead of two.',
  },
  {
    q: 'How long until it works?',
    a: 'Some people notice a difference the first night. For most, it takes one to two weeks of consistent use, since magnesium and timing effects build up. That is why we offer a 60-night guarantee rather than 30.',
  },
  {
    q: 'Can I take it with other medication?',
    a: 'Talk to your doctor first, especially if you take blood pressure medication, sedatives, antidepressants, or blood thinners. Not recommended during pregnancy or breastfeeding.',
  },
  {
    q: 'Is it habit-forming?',
    a: 'None of the ingredients are known to cause dependence. You can stop at any time; there is no taper needed.',
  },
  {
    q: 'What is the capsule made of?',
    a: 'Plant cellulose. Lowtide is vegan, gluten-free, and has no added sugar, colours or fillers beyond a small amount of rice flour.',
  },
]

function Moon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="currentColor" />
    </svg>
  )
}

function Bottle() {
  return (
    <svg viewBox="0 0 320 420" className="w-full h-auto" aria-label="Lowtide bottle">
      <defs>
        <linearGradient id="glass" x1="0" x2="1">
          <stop offset="0" stopColor="#6b3a22" />
          <stop offset="0.35" stopColor="#9a5a34" />
          <stop offset="0.6" stopColor="#7a4227" />
          <stop offset="1" stopColor="#4a2616" />
        </linearGradient>
        <linearGradient id="cap" x1="0" x2="1">
          <stop offset="0" stopColor="#1b223a" />
          <stop offset="0.5" stopColor="#323d63" />
          <stop offset="1" stopColor="#141a2e" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="405" rx="110" ry="10" fill="#000" opacity="0.25" />
      <rect x="95" y="30" width="130" height="62" rx="10" fill="url(#cap)" />
      {Array.from({ length: 14 }).map((_, i) => (
        <line key={i} x1={103 + i * 9} x2={103 + i * 9} y1="36" y2="86" stroke="#000" opacity="0.18" strokeWidth="2" />
      ))}
      <path d="M90 100 Q90 92 98 92 H222 Q230 92 230 100 V112 Q262 120 262 160 V380 Q262 402 240 402 H80 Q58 402 58 380 V160 Q58 120 90 112 Z" fill="url(#glass)" />
      <rect x="74" y="190" width="172" height="160" rx="4" fill="#f3eee4" />
      <text x="160" y="236" textAnchor="middle" fontFamily="Fraunces Variable, serif" fontSize="34" fill="#141a2e" fontStyle="italic">
        Lowtide
      </text>
      <line x1="104" x2="216" y1="252" y2="252" stroke="#141a2e" strokeWidth="1" opacity="0.4" />
      <text x="160" y="276" textAnchor="middle" fontFamily="DM Sans Variable, sans-serif" fontSize="11" letterSpacing="3" fill="#141a2e">
        NIGHT CAPSULES
      </text>
      <path d="M96 312 q16 -10 32 0 t32 0 t32 0 t32 0" stroke="#b8654a" strokeWidth="2" fill="none" />
      <path d="M96 324 q16 -10 32 0 t32 0 t32 0 t32 0" stroke="#b8654a" strokeWidth="2" fill="none" opacity="0.5" />
      <text x="160" y="342" textAnchor="middle" fontFamily="DM Sans Variable, sans-serif" fontSize="9" letterSpacing="1.5" fill="#141a2e" opacity="0.7">
        60 CAPSULES · 30 NIGHTS
      </text>
      <path d="M78 130 Q74 250 80 380" stroke="#fff" strokeWidth="6" opacity="0.12" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Nav() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-paper">
        <a href="#" className="flex items-center gap-2 font-serif text-2xl italic">
          <Moon className="h-5 w-5 text-moon" />
          Lowtide
        </a>
        <nav className="hidden gap-8 text-sm text-paper/75 md:flex">
          <a href="#inside" className="hover:text-paper">What's inside</a>
          <a href="#night" className="hover:text-paper">How to take it</a>
          <a href="#reviews" className="hover:text-paper">Reviews</a>
          <a href="#faq" className="hover:text-paper">FAQ</a>
        </nav>
        <a href="#buy" className="rounded-full border border-paper/30 px-4 py-2 text-sm hover:bg-paper hover:text-ink transition-colors">
          Shop
        </a>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink text-paper">
      <div className="grain pointer-events-none absolute inset-0" />
      {/* stars */}
      <div className="pointer-events-none absolute inset-0">
        {[
          [12, 22], [24, 12], [38, 30], [8, 58], [52, 16], [66, 9], [44, 48], [18, 80], [30, 66], [58, 72],
        ].map(([l, t], i) => (
          <span
            key={i}
            className="absolute h-[3px] w-[3px] rounded-full bg-paper"
            style={{ left: `${l}%`, top: `${t}%`, opacity: 0.25 + (i % 4) * 0.15 }}
          />
        ))}
      </div>
      <div className="absolute -right-24 top-16 h-[420px] w-[420px] rounded-full bg-moon/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-10 pt-36 md:grid-cols-[1.2fr_1fr] md:pt-44">
        <div>
          <p className="mb-6 text-xs uppercase tracking-[0.25em] text-dusk">Non-habit-forming sleep support</p>
          <h1 className="font-serif text-5xl leading-[1.02] tracking-tight md:text-7xl">
            Let the day
            <br />
            <span className="italic text-moon">go out</span> slowly.
          </h1>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-paper/75">
            Five ingredients at doses that match the research, including a small amount of melatonin, not a sledgehammer.
            Fall asleep easier, stay asleep longer, wake up clear.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <a href="#buy" className="rounded-full bg-moon px-7 py-4 font-medium text-ink transition hover:bg-paper">
              Try 30 nights, $38
            </a>
            <a href="#inside" className="text-sm text-paper/70 underline decoration-paper/30 underline-offset-4 hover:text-paper">
              See the full formula
            </a>
          </div>
          <p className="mt-6 text-sm text-paper/50">60-night guarantee · Free shipping over $50</p>
        </div>
        <div className="relative mx-auto w-64 md:w-80">
          <Bottle />
        </div>
      </div>

      {/* tide */}
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="relative block h-20 w-full md:h-28" aria-hidden>
        <path d="M0 60 C240 110 480 10 720 50 C960 90 1200 20 1440 60 V120 H0 Z" fill="#2a3456" opacity="0.6" />
        <path d="M0 80 C260 40 520 120 760 80 C1000 40 1220 100 1440 76 V120 H0 Z" fill="#f3eee4" />
      </svg>
    </section>
  )
}

function Proof() {
  const items = [
    ['Third-party tested', 'Every batch, for purity and potency'],
    ['No grogginess', 'Zero antihistamines'],
    ['Vegan capsules', 'No sugar, dyes or gelatin'],
    ['Made in the USA', 'In a cGMP-certified facility'],
  ]
  return (
    <section className="mx-auto grid max-w-6xl grid-cols-2 gap-y-8 px-6 py-12 md:grid-cols-4">
      {items.map(([t, s]) => (
        <div key={t} className="border-l border-ink/15 pl-5">
          <p className="font-serif text-lg">{t}</p>
          <p className="mt-1 text-sm text-ink/60">{s}</p>
        </div>
      ))}
    </section>
  )
}

function Inside() {
  return (
    <section id="inside" className="mx-auto max-w-6xl px-6 py-24">
      <div className="grid gap-16 md:grid-cols-[1fr_1.4fr]">
        <div className="md:sticky md:top-12 md:self-start">
          <p className="text-xs uppercase tracking-[0.25em] text-clay">The formula</p>
          <h2 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">
            Nothing hidden in a <span className="italic">“proprietary blend.”</span>
          </h2>
          <p className="mt-6 max-w-sm leading-relaxed text-ink/70">
            Every ingredient, every milligram, per serving of two capsules. If we can't tell you exactly how much is in
            there, it shouldn't be in there.
          </p>
        </div>
        <ol className="divide-y divide-ink/15 border-y border-ink/15">
          {ingredients.map((ing, i) => (
            <li key={ing.name} className="grid grid-cols-[2.5rem_1fr_auto] gap-x-4 py-7">
              <span className="pt-1 font-serif text-sm text-ink/40">0{i + 1}</span>
              <div>
                <h3 className="font-serif text-2xl">{ing.name}</h3>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink/65">{ing.note}</p>
              </div>
              <span className="whitespace-nowrap pt-1 font-medium tabular-nums">{ing.dose}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Night() {
  return (
    <section id="night" className="bg-ink-2 text-paper">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-dusk">A typical night</p>
            <h2 className="mt-4 max-w-xl font-serif text-4xl leading-tight md:text-5xl">
              Quieter, <span className="italic text-moon">not</span> knocked out.
            </h2>
          </div>
          <p className="max-w-sm text-paper/65">
            Lowtide works with your body's own wind-down rather than forcing it. Here's what that looks like.
          </p>
        </div>

        <div className="relative mt-16 grid gap-10 md:grid-cols-4 md:gap-6">
          <div className="absolute left-0 right-0 top-[7px] hidden h-px bg-gradient-to-r from-moon/60 via-dusk/40 to-moon/60 md:block" />
          {night.map((n, i) => (
            <div key={n.time} className="relative">
              <span
                className={`relative z-10 block h-[15px] w-[15px] rounded-full border-2 ${
                  i === night.length - 1 ? 'border-moon bg-moon' : 'border-moon bg-ink-2'
                }`}
              />
              <p className="mt-6 font-serif text-3xl tabular-nums text-moon">{n.time}</p>
              <h3 className="mt-2 font-medium">{n.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-paper/60">{n.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Honest() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-24 text-center">
      <Moon className="mx-auto h-6 w-6 text-clay" />
      <p className="mt-8 font-serif text-3xl leading-snug md:text-4xl">
        A capsule can't undo a 1 a.m. phone scroll or a 4 p.m. espresso. What it can do is make the good habits{' '}
        <span className="italic text-clay">easier to keep.</span>
      </p>
      <p className="mx-auto mt-6 max-w-lg text-ink/60">
        Every bottle comes with a one-page guide to the basics that matter most: light, temperature, caffeine timing, and a
        consistent wake-up.
      </p>
    </section>
  )
}

function Reviews() {
  return (
    <section id="reviews" className="bg-paper-2">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif text-4xl md:text-5xl">From people who sleep now</h2>
          <p className="text-sm text-ink/60">
            <span className="text-clay">★★★★★</span> 4.7 average from 2,184 reviews
          </p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {reviews.map((r, i) => (
            <figure
              key={r.name}
              className={`flex flex-col justify-between rounded-2xl bg-paper p-8 ${i === 1 ? 'md:translate-y-8' : ''}`}
            >
              <blockquote className="font-serif text-xl leading-relaxed">“{r.quote}”</blockquote>
              <figcaption className="mt-8 text-sm">
                <span className="font-medium">{r.name}</span>
                <span className="block text-ink/55">{r.detail}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

const plans = [
  { id: 'once', label: 'One bottle', sub: '30 nights', price: 38, per: 'one-time' },
  { id: 'sub', label: 'Subscribe', sub: '30 nights, every month', price: 32, per: '/ month', tag: 'Save 15%' },
  { id: 'three', label: 'Three bottles', sub: '90 nights', price: 96, per: 'one-time', tag: 'Best value' },
] as const

function Buy() {
  const [plan, setPlan] = useState<(typeof plans)[number]['id']>('sub')
  const current = plans.find((p) => p.id === plan)!

  return (
    <section id="buy" className="mx-auto max-w-6xl px-6 py-28">
      <div className="grid items-center gap-14 rounded-3xl bg-ink p-8 text-paper md:grid-cols-[0.8fr_1fr] md:p-14">
        <div className="relative mx-auto w-48 md:w-64">
          <div className="absolute inset-0 -z-0 rounded-full bg-moon/15 blur-3xl" />
          <div className="relative">
            <Bottle />
          </div>
        </div>
        <div>
          <h2 className="font-serif text-4xl md:text-5xl">
            Start with <span className="italic text-moon">tonight.</span>
          </h2>
          <p className="mt-4 text-paper/65">
            Take it for 60 nights. If you're not sleeping better, email us and we'll refund you, even if the bottle is
            empty.
          </p>

          <fieldset className="mt-8 space-y-3">
            <legend className="sr-only">Choose a plan</legend>
            {plans.map((p) => (
              <label
                key={p.id}
                className={`flex cursor-pointer items-center justify-between rounded-xl border px-5 py-4 transition ${
                  plan === p.id ? 'border-moon bg-ink-3' : 'border-paper/15 hover:border-paper/35'
                }`}
              >
                <span className="flex items-center gap-4">
                  <input
                    type="radio"
                    name="plan"
                    value={p.id}
                    checked={plan === p.id}
                    onChange={() => setPlan(p.id)}
                    className="h-4 w-4 accent-[#f2d9a0]"
                  />
                  <span>
                    <span className="flex items-center gap-2 font-medium">
                      {p.label}
                      {'tag' in p && (
                        <span className="rounded-full bg-clay/90 px-2 py-0.5 text-[11px] font-medium text-paper">{p.tag}</span>
                      )}
                    </span>
                    <span className="block text-sm text-paper/55">{p.sub}</span>
                  </span>
                </span>
                <span className="text-right">
                  <span className="font-serif text-2xl">${p.price}</span>
                  <span className="block text-xs text-paper/50">{p.per}</span>
                </span>
              </label>
            ))}
          </fieldset>

          <button className="mt-8 w-full rounded-full bg-moon py-4 font-medium text-ink transition hover:bg-paper">
            Add to cart · ${current.price}
          </button>
          <p className="mt-4 text-center text-xs text-paper/45">
            {plan === 'sub' ? 'Skip, pause or cancel anytime from your account.' : 'Free shipping on orders over $50.'}
          </p>
        </div>
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-6 pb-28">
      <h2 className="font-serif text-4xl md:text-5xl">Questions</h2>
      <div className="mt-10 divide-y divide-ink/15 border-y border-ink/15">
        {faqs.map((f) => (
          <details key={f.q} className="group py-6">
            <summary className="flex cursor-pointer items-center justify-between gap-6 font-serif text-xl">
              {f.q}
              <span className="faq-plus text-2xl font-light text-clay transition-transform">+</span>
            </summary>
            <p className="mt-4 max-w-2xl leading-relaxed text-ink/70">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="bg-ink text-paper/70">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div>
            <a href="#" className="flex items-center gap-2 font-serif text-3xl italic text-paper">
              <Moon className="h-6 w-6 text-moon" />
              Lowtide
            </a>
            <p className="mt-3 max-w-xs text-sm">Sleep support, formulated plainly.</p>
          </div>
          <form className="w-full max-w-sm" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="email" className="text-sm text-paper">
              A short letter on sleep, once a month
            </label>
            <div className="mt-3 flex border-b border-paper/30">
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                className="flex-1 bg-transparent py-2 text-paper placeholder:text-paper/35 focus:outline-none"
              />
              <button className="text-sm text-moon hover:text-paper">Subscribe</button>
            </div>
          </form>
        </div>
        <div className="mt-14 flex flex-wrap gap-x-8 gap-y-2 text-sm">
          <a href="#" className="hover:text-paper">Shipping & returns</a>
          <a href="#" className="hover:text-paper">Lab results</a>
          <a href="#" className="hover:text-paper">Contact</a>
          <a href="#" className="hover:text-paper">Privacy</a>
        </div>
        <p className="mt-10 border-t border-paper/10 pt-6 text-xs leading-relaxed text-paper/40">
          *These statements have not been evaluated by the Food and Drug Administration. This product is not intended to
          diagnose, treat, cure, or prevent any disease. Consult your healthcare provider before use if you are pregnant,
          nursing, taking medication, or have a medical condition. © {new Date().getFullYear()} Lowtide.
        </p>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Proof />
        <Inside />
        <Night />
        <Honest />
        <Reviews />
        <Buy />
        <Faq />
      </main>
      <Footer />
    </>
  )
}
