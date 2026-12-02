import Receipt from "./Receipt"

const STEPS = [
  {
    title: "Link the card you already use",
    body: "Connect a debit or credit card in about two minutes. Spare can read your purchases but can't spend from your account.",
  },
  {
    title: "Spend like you normally do",
    body: "A $4.35 latte rounds up to $5.00, so 65¢ is set aside. Once your round-ups reach $5, we move them in one transfer.",
  },
  {
    title: "Spare invests the change",
    body: "Your round-ups buy fractional shares of low-cost index funds in the portfolio you picked. We rebalance it for you.",
  },
]

type Mix = { name: string; who: string; stocks: number; bonds: number; cash: number }

const MIXES: Mix[] = [
  { name: "Steady", who: "For money you may need within a few years.", stocks: 30, bonds: 60, cash: 10 },
  { name: "Balanced", who: "For goals five to ten years out.", stocks: 60, bonds: 37, cash: 3 },
  { name: "Growth", who: "For long horizons, and tolerance for big dips along the way.", stocks: 90, bonds: 9, cash: 1 },
]

const FAQ = [
  {
    q: "Is there a minimum to start?",
    a: "No. You can begin with a single round-up. Spare buys fractional shares, so even a few cents is invested.",
  },
  {
    q: "Can I take my money out?",
    a: "Yes, any time. Withdrawals reach your bank in two to three business days. There's no fee to withdraw.",
  },
  {
    q: "Is my money protected?",
    a: "Your investments are held in your name at our custodian and protected by SIPC up to $500,000 if the brokerage fails. SIPC doesn't protect against market losses.",
  },
  {
    q: "What if I overdraw my account?",
    a: "Spare checks your balance before every transfer. If it would drop below $100, we wait until it's back up.",
  },
  {
    q: "Can I change my portfolio later?",
    a: "Yes. Switch in the app whenever your plans change. We'll show you what would be sold before you confirm.",
  },
]

function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
        <circle cx="13" cy="13" r="12" fill="#B9831F" />
        <circle cx="13" cy="13" r="8.5" fill="none" stroke="#F3DFB0" strokeWidth="1.5" />
        <path d="M13 8v10M10 11h6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </svg>
      Spare
    </a>
  )
}

function Header() {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
      <Logo />
      <nav aria-label="Main" className="flex items-center gap-6 text-[0.95rem]">
        <ul className="hidden gap-6 md:flex">
          <li><a className="hover:text-brass" href="#how">How it works</a></li>
          <li><a className="hover:text-brass" href="#portfolios">Portfolios</a></li>
          <li><a className="hover:text-brass" href="#pricing">Pricing</a></li>
          <li><a className="hover:text-brass" href="#faq">Questions</a></li>
        </ul>
        <a href="#get" className="rounded-full bg-ink px-4 py-2 font-bold text-white hover:bg-[#2b3070]">
          Get the app
        </a>
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="mx-auto grid max-w-6xl items-center gap-14 px-5 pt-8 pb-24 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
      <div>
        <h1 className="display text-[clamp(3rem,8vw,6.25rem)] font-extrabold">
          Buy a coffee. Invest 65 cents.
        </h1>
        <p className="mt-7 max-w-[34rem] text-lg leading-relaxed text-ink-soft sm:text-xl">
          Spare rounds every card purchase up to the next dollar and invests the difference in a
          diversified portfolio. No minimum balance, nothing to remember.
        </p>
        <div id="get" className="mt-9 flex flex-wrap items-center gap-4">
          <a
            href="#pricing"
            className="rounded-full bg-brass px-7 py-3.5 text-lg font-bold text-white shadow-[0_6px_0_#8a6216] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[0_2px_0_#8a6216]"
          >
            Start investing your change
          </a>
          <p className="text-ink-soft">Free for 30 days, then $1 a month.</p>
        </div>
      </div>
      <Receipt />
    </section>
  )
}

function HowItWorks() {
  return (
    <section id="how" className="border-t border-mist">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <h2 className="display max-w-2xl text-5xl font-extrabold sm:text-6xl">Set it up once. It runs in the background.</h2>
        <ol className="mt-14 grid gap-12 md:grid-cols-3 md:gap-10">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative">
              <span className="tnum flex h-11 w-11 items-center justify-center rounded-full border-2 border-brass font-display text-xl font-extrabold text-brass">
                {i + 1}
              </span>
              <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-3 max-w-[32ch] leading-relaxed text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function MixBar({ m }: { m: Mix }) {
  const parts = [
    { label: "Stocks", v: m.stocks, c: "bg-ink" },
    { label: "Bonds", v: m.bonds, c: "bg-fern" },
    { label: "Cash", v: m.cash, c: "bg-brass" },
  ]
  return (
    <div
      className="flex h-4 w-full gap-[2px] overflow-hidden rounded-full"
      role="img"
      aria-label={parts.map((p) => `${p.v}% ${p.label.toLowerCase()}`).join(", ")}
    >
      {parts.map((p) => (
        <span key={p.label} className={p.c} style={{ width: `${p.v}%` }} />
      ))}
    </div>
  )
}

function Portfolios() {
  return (
    <section id="portfolios" className="bg-white">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="display text-5xl font-extrabold sm:text-6xl">Choose how much risk you're comfortable with</h2>
          <p className="mt-6 max-w-[38ch] text-lg leading-relaxed text-ink-soft">
            Answer five questions and we'll suggest a mix. Each one is built from index funds with an average
            expense ratio of 0.06%.
          </p>
          <dl className="mt-8 flex gap-6 text-sm">
            {[
              ["Stocks", "bg-ink"],
              ["Bonds", "bg-fern"],
              ["Cash", "bg-brass"],
            ].map(([l, c]) => (
              <div key={l} className="flex items-center gap-2">
                <dt className={`h-3 w-3 rounded-full ${c}`} aria-hidden />
                <dd>{l}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ul className="divide-y divide-mist border-y border-mist">
          {MIXES.map((m) => (
            <li key={m.name} className="grid gap-4 py-7 sm:grid-cols-[9rem_1fr] sm:items-center">
              <div>
                <h3 className="font-display text-2xl font-semibold tracking-tight">{m.name}</h3>
                <p className="tnum text-sm text-ink-soft">
                  {m.stocks} / {m.bonds} / {m.cash}
                </p>
              </div>
              <div>
                <MixBar m={m} />
                <p className="mt-3 text-ink-soft">{m.who}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Pricing() {
  const plans = [
    {
      name: "Spare",
      price: 1,
      blurb: "Everything you need to start.",
      items: ["Round-ups from up to 3 cards", "One investment account", "Recurring deposits from $5", "Withdraw any time, free"],
      cta: "Start free trial",
    },
    {
      name: "Spare Plus",
      price: 3,
      blurb: "For saving toward more than one thing.",
      items: [
        "Everything in Spare",
        "Retirement account (Roth or traditional IRA)",
        "Up to 5 goals, each with its own portfolio",
        "Custodial accounts for your kids",
      ],
      cta: "Start free trial",
    },
  ]
  return (
    <section id="pricing" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
      <h2 className="display max-w-3xl text-5xl font-extrabold sm:text-6xl">One flat monthly fee. No percentage of your balance.</h2>
      <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-ink-soft">
        Both plans are free for the first 30 days. Cancel in the app and you keep everything you've invested.
      </p>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {plans.map((p, i) => (
          <article
            key={p.name}
            className={
              i === 0
                ? "rounded-[1.75rem] border-2 border-ink p-8"
                : "rounded-[1.75rem] bg-ink p-8 text-white"
            }
          >
            <h3 className="font-display text-2xl font-semibold tracking-tight">{p.name}</h3>
            <p className={i === 0 ? "mt-1 text-ink-soft" : "mt-1 text-mist"}>{p.blurb}</p>
            <p className="tnum mt-6 flex items-baseline gap-1">
              <span className="display text-7xl font-extrabold">${p.price}</span>
              <span className={i === 0 ? "text-ink-soft" : "text-mist"}>a month</span>
            </p>
            <ul className="mt-7 space-y-3">
              {p.items.map((it) => (
                <li key={it} className="flex gap-3">
                  <svg className="mt-1 shrink-0" width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                    <circle cx="8" cy="8" r="7" fill={i === 0 ? "#B9831F" : "#F3DFB0"} />
                    <path d="M5 8.2l2 2 4-4.2" stroke={i === 0 ? "#fff" : "#1D2150"} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {it}
                </li>
              ))}
            </ul>
            <a
              href="#top"
              className={
                i === 0
                  ? "mt-9 inline-block rounded-full bg-ink px-6 py-3 font-bold text-white hover:bg-[#2b3070]"
                  : "mt-9 inline-block rounded-full bg-brass px-6 py-3 font-bold text-white hover:bg-[#a5731a]"
              }
            >
              {p.cta}
            </a>
          </article>
        ))}
      </div>
    </section>
  )
}

function Questions() {
  return (
    <section id="faq" className="border-t border-mist">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.6fr]">
        <h2 className="display text-5xl font-extrabold sm:text-6xl">Questions people ask before they start</h2>
        <div className="divide-y divide-mist border-y border-mist">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-xl font-semibold tracking-tight [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink text-lg leading-none transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-[60ch] leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="bg-ink text-mist">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <div className="text-white">
            <Logo />
            <p className="mt-4 max-w-[30ch] text-mist">Investing for people who'd rather not think about investing.</p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <li><a className="hover:text-white" href="#how">How it works</a></li>
            <li><a className="hover:text-white" href="#pricing">Pricing</a></li>
            <li><a className="hover:text-white" href="#faq">Questions</a></li>
            <li><a className="hover:text-white" href="#top">Legal</a></li>
            <li><a className="hover:text-white" href="#top">Contact support</a></li>
          </ul>
        </div>
        <p className="mt-12 max-w-[90ch] border-t border-white/15 pt-8 text-xs leading-relaxed text-mist/80">
          Spare is a fictional product shown for demonstration. Investing involves risk, including possible loss of
          principal. Past performance does not guarantee future results. Projections on this page are hypothetical and
          do not reflect actual investment results. Advisory services would be offered by a registered investment
          adviser; brokerage services by a member of FINRA and SIPC.
        </p>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <a href="#how" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <Header />
      <main>
        <Hero />
        <HowItWorks />
        <Portfolios />
        <Pricing />
        <Questions />
      </main>
      <Footer />
    </>
  )
}
