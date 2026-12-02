import PhoneCard from "./components/PhoneCard"
import Calculator from "./components/Calculator"

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight">
      <img src="./favicon.svg" alt="" className="h-7 w-7" />
      Leftover
    </a>
  )
}

function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <div className="hidden items-center gap-8 text-sm text-ink-2 md:flex">
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#try" className="hover:text-ink">Try the math</a>
          <a href="#pricing" className="hover:text-ink">Pricing</a>
          <a href="#faq" className="hover:text-ink">FAQ</a>
        </div>
        <a
          href="#get"
          className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-tomato-dark"
        >
          Get the app
        </a>
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="mx-auto grid max-w-6xl items-center gap-16 px-5 pb-20 pt-14 md:pt-20 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <p className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-3 py-1 text-xs text-ink-2">
          <span className="h-1.5 w-1.5 rounded-full bg-moss" />
          For your first few years of paychecks
        </p>
        <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
          Know what's left
          <br />
          <span className="italic font-normal">before</span> payday.
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-2">
          Leftover sets aside rent, bills and savings the moment you get paid, then gives you one
          number: what you can actually spend today. No spreadsheets, no 14 budget categories.
        </p>
        <div id="get" className="mt-9 flex flex-wrap items-center gap-3">
          <a href="#" className="inline-flex items-center gap-2 rounded-full bg-tomato px-6 py-3.5 font-medium text-ink transition-colors hover:bg-tomato-dark hover:text-paper">
            Download for iPhone <Arrow />
          </a>
          <a href="#" className="inline-flex items-center gap-2 rounded-full border border-ink px-6 py-3.5 font-medium transition-colors hover:bg-ink hover:text-paper">
            Get it on Android
          </a>
        </div>
        <p className="mt-4 text-sm text-ink-2">Free forever for students. No credit card to start.</p>
      </div>
      <PhoneCard />
    </section>
  )
}

function Problem() {
  const lines = [
    ["Your balance says", "$1,240"],
    ["Rent due on the 1st", "−$875"],
    ["Phone + streaming + gym", "−$118"],
    ["Card you forgot about", "−$64"],
  ]
  return (
    <section className="border-y border-ink bg-ink text-paper">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-2 md:items-center">
        <div>
          <h2 className="font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Your bank balance is lying to you.
          </h2>
          <p className="mt-5 max-w-md text-paper/70 leading-relaxed">
            It shows money that's already spoken for. So you buy the concert tickets on the 20th and
            panic on the 28th. Leftover subtracts what's coming before it shows you anything.
          </p>
        </div>
        <div className="rounded-2xl border border-paper/15 p-6 font-mono text-sm sm:p-8">
          {lines.map(([l, v]) => (
            <div key={l} className="flex justify-between border-b border-paper/10 py-3">
              <span className="text-paper/70">{l}</span>
              <span className="tnum">{v}</span>
            </div>
          ))}
          <div className="flex items-baseline justify-between pt-5">
            <span className="font-sans font-medium">Actually yours</span>
            <span className="tnum font-display text-4xl font-semibold text-tomato">$183</span>
          </div>
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    {
      n: "01",
      title: "Connect your account",
      body: "Link your checking account through Plaid in about a minute. Read-only — Leftover can see transactions, never move your money.",
    },
    {
      n: "02",
      title: "Confirm what's fixed",
      body: "We spot recurring charges like rent, loans and subscriptions automatically. You tick the ones that are real and set a savings amount.",
    },
    {
      n: "03",
      title: "Check one number",
      body: "Every morning you get your safe-to-spend for the day. Underspend and it rolls forward. Overspend and tomorrow adjusts — no guilt trip.",
    },
  ]
  return (
    <section id="how" className="mx-auto max-w-6xl px-5 py-24">
      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-tomato-dark">How it works</p>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Set it up once. Then just glance at it.
        </h2>
      </div>
      <ol className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-3">
        {steps.map((s) => (
          <li key={s.n} className="bg-paper p-8">
            <span className="font-mono text-sm text-ink-2">{s.n}</span>
            <h3 className="mt-8 font-display text-2xl font-semibold">{s.title}</h3>
            <p className="mt-3 leading-relaxed text-ink-2">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function TryIt() {
  return (
    <section id="try" className="bg-paper-2 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-tomato-dark">Try the math</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              What's your daily number?
            </h2>
          </div>
          <p className="max-w-sm text-ink-2">
            Drag the sliders. Nothing here is saved or sent anywhere — it's just arithmetic.
          </p>
        </div>
        <div className="mt-12">
          <Calculator />
        </div>
      </div>
    </section>
  )
}

function Features() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-tomato-dark">Built for how you actually live</p>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Roommates, side gigs, and irregular paychecks included.
        </h2>
      </div>

      <div className="mt-14 grid gap-5 md:grid-cols-6">
        <article className="rounded-3xl bg-moss p-8 text-paper md:col-span-4">
          <h3 className="font-display text-2xl font-semibold">Splits that settle themselves</h3>
          <p className="mt-3 max-w-md text-paper/80 leading-relaxed">
            Add your roommates once. When the internet bill hits, Leftover counts only your share and
            nudges everyone else with a Venmo or Cash App link.
          </p>
          <div className="mt-8 flex flex-wrap gap-2 text-sm">
            {["Internet $70 → you $23.33", "Costco run $96 → you $32", "Electric $54 → you $18"].map((t) => (
              <span key={t} className="tnum rounded-full border border-paper/30 px-3 py-1.5 font-mono text-xs">
                {t}
              </span>
            ))}
          </div>
        </article>

        <article className="rounded-3xl border border-ink p-8 md:col-span-2">
          <h3 className="font-display text-2xl font-semibold">Subscription sweep</h3>
          <p className="mt-3 leading-relaxed text-ink-2">
            The free trial you forgot? We list every recurring charge and flag ones you haven't used in 30 days.
          </p>
          <p className="tnum mt-6 font-display text-4xl font-semibold text-tomato-dark">$38/mo</p>
          <p className="text-sm text-ink-2">average found in the first week</p>
        </article>

        <article className="rounded-3xl border border-ink p-8 md:col-span-2">
          <h3 className="font-display text-2xl font-semibold">Uneven income mode</h3>
          <p className="mt-3 leading-relaxed text-ink-2">
            Tips, freelance, gig shifts. Leftover budgets off your lowest typical month, so a slow week doesn't sink you.
          </p>
        </article>

        <article className="rounded-3xl bg-butter p-8 md:col-span-2">
          <h3 className="font-display text-2xl font-semibold">Jars, not categories</h3>
          <p className="mt-3 leading-relaxed text-ink/75">
            Save toward specific things — a flight home, a new laptop, a three-month cushion — and watch each one fill.
          </p>
        </article>

        <article className="rounded-3xl border border-ink p-8 md:col-span-2">
          <h3 className="font-display text-2xl font-semibold">Heads-up, not shame</h3>
          <p className="mt-3 leading-relaxed text-ink-2">
            One quiet alert when you're on pace to run short — three days early, while there's still time to adjust.
          </p>
        </article>
      </div>
    </section>
  )
}

function Quotes() {
  const quotes = [
    {
      q: "I used to check my balance like four times a day and still overdraft. Now I check one number and I haven't paid an overdraft fee since August.",
      who: "Dani R.",
      meta: "24 · Line cook · Chicago",
    },
    {
      q: "The roommate split alone is worth it. Nobody has to be the person who sends the awkward 'hey you owe me' text anymore.",
      who: "Marcus T.",
      meta: "22 · Grad student · Austin",
    },
    {
      q: "First job out of school and I had no idea what was 'normal' to spend. Seeing $31 a day made it concrete.",
      who: "Priya S.",
      meta: "23 · Junior analyst · Philadelphia",
    },
  ]
  return (
    <section className="border-t border-line py-24">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          From people a few paychecks in.
        </h2>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {quotes.map((t) => (
            <figure key={t.who} className="border-t-2 border-ink pt-6">
              <blockquote className="font-display text-xl leading-snug">"{t.q}"</blockquote>
              <figcaption className="mt-6 text-sm">
                <span className="font-medium">{t.who}</span>
                <span className="block text-ink-2">{t.meta}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="mt-1 shrink-0">
      <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Pricing() {
  const free = ["Daily safe-to-spend", "1 linked account", "Bill & subscription detection", "3 savings jars"]
  const plus = [
    "Everything in Free",
    "Unlimited accounts & jars",
    "Roommate splits + payment nudges",
    "Uneven income mode",
    "Export to CSV",
  ]
  return (
    <section id="pricing" className="bg-paper-2 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-tomato-dark">Pricing</p>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Cheaper than one overdraft fee.
          </h2>
          <p className="mt-4 text-ink-2">Plus is free with a valid .edu email for as long as you're enrolled.</p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-ink bg-paper p-8 sm:p-10">
            <h3 className="font-display text-2xl font-semibold">Free</h3>
            <p className="mt-4 flex items-baseline gap-1">
              <span className="font-display text-5xl font-semibold">$0</span>
              <span className="text-ink-2">/ forever</span>
            </p>
            <ul className="mt-8 space-y-3">
              {free.map((f) => (
                <li key={f} className="flex gap-3"><Check />{f}</li>
              ))}
            </ul>
            <a href="#get" className="mt-10 inline-flex w-full justify-center rounded-full border border-ink px-6 py-3.5 font-medium transition-colors hover:bg-ink hover:text-paper">
              Start free
            </a>
          </div>

          <div className="relative rounded-3xl bg-ink p-8 text-paper sm:p-10">
            <span className="absolute right-8 top-8 rounded-full bg-butter px-3 py-1 text-xs font-medium text-ink">
              Free for students
            </span>
            <h3 className="font-display text-2xl font-semibold">Plus</h3>
            <p className="mt-4 flex items-baseline gap-1">
              <span className="font-display text-5xl font-semibold">$3</span>
              <span className="text-paper/60">/ month, or $30 / year</span>
            </p>
            <ul className="mt-8 space-y-3">
              {plus.map((f) => (
                <li key={f} className="flex gap-3"><span className="text-tomato"><Check /></span>{f}</li>
              ))}
            </ul>
            <a href="#get" className="mt-10 inline-flex w-full justify-center rounded-full bg-tomato px-6 py-3.5 font-medium text-ink transition-colors hover:bg-paper">
              Try Plus free for 30 days
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

function FAQ() {
  const items = [
    {
      q: "Is it safe to connect my bank?",
      a: "We connect through Plaid, the same service used by Venmo and most major finance apps. Access is read-only, so Leftover can't move money. Your data is encrypted in transit and at rest, and we never sell it.",
    },
    {
      q: "What if I get paid on different days or amounts?",
      a: "Turn on uneven income mode. Leftover looks at your last few months, budgets off a conservative baseline, and treats anything above that as a bonus you can save or spend.",
    },
    {
      q: "I have student loans and a credit card. Does that work?",
      a: "Yes. Minimum payments count as fixed bills automatically. You can also set an extra payoff amount and it's set aside each payday, just like savings.",
    },
    {
      q: "Do I have to categorize every transaction?",
      a: "No. That's the point. Fixed bills are set aside; everything else just comes out of your daily number. You can tag things if you want, but you never have to.",
    },
    {
      q: "Can I cancel Plus anytime?",
      a: "Yes, from the app in two taps. You keep Plus until the end of the period you paid for, then drop back to Free with your data intact.",
    },
  ]
  return (
    <section id="faq" className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-[1fr_1.6fr]">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-tomato-dark">FAQ</p>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Fair questions.</h2>
        <p className="mt-4 text-ink-2">
          Something else? Email <a className="underline underline-offset-4 hover:text-ink" href="mailto:hello@leftover.app">hello@leftover.app</a> — a person reads it.
        </p>
      </div>
      <div className="border-t border-ink">
        {items.map((i) => (
          <details key={i.q} className="group border-b border-line py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium [&::-webkit-details-marker]:hidden">
              {i.q}
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-ink text-sm transition-transform group-open:rotate-45" aria-hidden="true">
                +
              </span>
            </summary>
            <p className="mt-3 max-w-xl leading-relaxed text-ink-2">{i.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-24">
        <h2 className="max-w-3xl font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl">
          Payday shouldn't be the <span className="italic font-normal text-tomato">only</span> good day.
        </h2>
        <div className="mt-10 flex flex-wrap gap-3">
          <a href="#" className="inline-flex items-center gap-2 rounded-full bg-tomato px-6 py-3.5 font-medium text-ink transition-colors hover:bg-paper">
            Download Leftover <Arrow />
          </a>
        </div>
        <div className="mt-24 flex flex-col justify-between gap-6 border-t border-paper/15 pt-8 text-sm text-paper/60 md:flex-row">
          <p>© {new Date().getFullYear()} Leftover Money, Inc. Leftover is not a bank.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-paper">Privacy</a>
            <a href="#" className="hover:text-paper">Terms</a>
            <a href="#" className="hover:text-paper">Security</a>
            <a href="#" className="hover:text-paper">Careers</a>
          </div>
        </div>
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
        <Problem />
        <HowItWorks />
        <TryIt />
        <Features />
        <Quotes />
        <Pricing />
        <FAQ />
      </main>
      <Footer />
    </>
  )
}
