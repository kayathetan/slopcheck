import { useState, type FormEvent } from 'react'
import Calculator from './Calculator'
import { faqs, portfolios, roundUp, samplePurchases } from './data'

const money = (n: number) => `$${n.toFixed(2)}`

function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2 font-display text-2xl font-semibold text-ink">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <circle cx="16" cy="16" r="14" fill="var(--color-coin)" />
        <circle cx="16" cy="16" r="10" fill="none" stroke="var(--color-ink)" strokeWidth="1.5" strokeDasharray="2 2.2" />
        <path d="M12 19.5c.8 1.2 2.2 1.8 4 1.8 2.2 0 3.6-1 3.6-2.6 0-3.6-7.2-1.8-7.2-5.6 0-1.5 1.4-2.6 3.5-2.6 1.6 0 2.8.6 3.5 1.6" fill="none" stroke="var(--color-ink)" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      Spare
    </a>
  )
}

function Nav() {
  return (
    <header className="sticky top-0 z-20 border-b border-ink/10 bg-paper/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4" aria-label="Main">
        <Logo />
        <ul className="hidden items-center gap-8 text-sm text-ink-soft md:flex">
          <li><a className="hover:text-ink" href="#how">How it works</a></li>
          <li><a className="hover:text-ink" href="#calculator">Calculator</a></li>
          <li><a className="hover:text-ink" href="#portfolios">Portfolios</a></li>
          <li><a className="hover:text-ink" href="#pricing">Pricing</a></li>
          <li><a className="hover:text-ink" href="#faq">FAQ</a></li>
        </ul>
        <a
          href="#join"
          className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-moss-deep"
        >
          Get early access
        </a>
      </nav>
    </header>
  )
}

function Receipt() {
  const total = samplePurchases.reduce((s, p) => s + roundUp(p.amount), 0)
  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div
        className="absolute -right-4 -top-5 z-10 rotate-6 rounded-full bg-clay px-4 py-2 font-mono text-xs uppercase tracking-wider text-paper shadow-md"
        aria-hidden
      >
        Swept Friday
      </div>
      <div className="rotate-[-1.5deg] drop-shadow-[0_18px_24px_rgba(28,42,34,0.22)]">
      <div className="receipt-edge bg-white px-7 pb-12 pt-7 font-mono text-sm">
        <div className="flex items-center justify-between border-b border-dashed border-ink/25 pb-3 text-xs uppercase tracking-widest text-ink-soft">
          <span>This week</span>
          <span>Round-ups</span>
        </div>
        <ul className="divide-y divide-dashed divide-ink/10">
          {samplePurchases.map((p, i) => (
            <li
              key={p.merchant}
              className="drop-in flex items-center justify-between py-2.5"
              style={{ animationDelay: `${150 + i * 120}ms` }}
            >
              <div>
                <p className="text-ink">{p.merchant}</p>
                <p className="text-xs text-ink-soft/70">
                  {p.time} · {money(p.amount)}
                </p>
              </div>
              <span className="tabular text-moss">+{money(roundUp(p.amount))}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-baseline justify-between border-t-2 border-ink pt-3">
          <span className="text-xs uppercase tracking-widest">Invested</span>
          <span className="font-display text-3xl font-semibold tabular">{money(total)}</span>
        </div>
      </div>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section id="top" className="mx-auto grid max-w-6xl items-center gap-16 px-6 pb-24 pt-16 lg:grid-cols-[1.2fr_1fr] lg:pt-24">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-moss">Micro-investing, minus the jargon</p>
        <h1 className="mt-5 font-display text-5xl leading-[1.02] tracking-tight text-ink sm:text-7xl">
          Your change,
          <br />
          <span className="italic text-moss">put to work.</span>
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-soft">
          Spare rounds up every card purchase to the next dollar and invests the difference in a
          diversified portfolio of index funds. A $4.35 croissant becomes 65¢ for future you.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-4">
          <a
            href="#join"
            className="rounded-full bg-moss px-6 py-3.5 font-medium text-paper transition-colors hover:bg-moss-deep"
          >
            Start with $1
          </a>
          <a href="#calculator" className="group font-medium text-ink underline decoration-coin decoration-2 underline-offset-4">
            See what it adds up to <span className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
          </a>
        </div>
        <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-ink/10 pt-6">
          <div>
            <dt className="text-xs text-ink-soft">Minimum to start</dt>
            <dd className="mt-1 font-display text-2xl">$1</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">Monthly fee</dt>
            <dd className="mt-1 font-display text-2xl">$0–3</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">Withdrawal fee</dt>
            <dd className="mt-1 font-display text-2xl">None</dd>
          </div>
        </dl>
      </div>
      <Receipt />
    </section>
  )
}

const steps = [
  {
    title: 'Link the card you already use',
    body: 'Connect a debit or credit card through a read-only bank link. We see transaction amounts, never your login.',
  },
  {
    title: 'Every purchase rounds up',
    body: 'Spend $2.90 on the train and 10¢ is set aside. Want it faster? Switch on 2× or 3× round-ups, or add a weekly deposit.',
  },
  {
    title: 'At $5, it’s invested',
    body: 'Once your round-ups pass $5 we buy fractional shares of low-cost index funds in the portfolio you picked.',
  },
]

function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-6xl px-6 py-24">
      <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-moss">How it works</p>
          <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Three steps, then you forget about it.</h2>
          <p className="mt-4 text-ink-soft">
            The best investing habit is one you don’t have to remember. Spare runs in the background
            on money you’d never miss.
          </p>
        </div>
        <ol className="divide-y divide-ink/10 border-y border-ink/10">
          {steps.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[3.5rem_1fr] gap-4 py-8 sm:grid-cols-[5rem_1fr]">
              <span className="font-display text-5xl italic leading-none text-coin">{i + 1}</span>
              <div>
                <h3 className="text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 max-w-xl leading-relaxed text-ink-soft">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Portfolios() {
  const [active, setActive] = useState(1)
  const p = portfolios[active]
  const parts = p.allocation.filter((a) => a.pct > 0)
  return (
    <section id="portfolios" className="mx-auto max-w-6xl px-6 py-24">
      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-moss">Portfolios</p>
        <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Pick a mix. We keep it balanced.</h2>
        <p className="mt-4 text-lg text-ink-soft">
          Three portfolios built from broad, low-cost index ETFs. No stock-picking, no trending
          tickers. We rebalance automatically when your mix drifts more than 5%.
        </p>
      </div>

      <div className="mt-12 rounded-2xl border border-ink/10 bg-white/50 p-6 sm:p-10">
        <div role="tablist" aria-label="Portfolios" className="flex flex-wrap gap-2">
          {portfolios.map((pf, i) => (
            <button
              key={pf.name}
              role="tab"
              id={`tab-${pf.name}`}
              aria-selected={i === active}
              aria-controls="portfolio-panel"
              onClick={() => setActive(i)}
              className={`rounded-full border px-5 py-2 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss ${
                i === active ? 'border-ink bg-ink text-paper' : 'border-ink/20 text-ink-soft hover:border-ink/50 hover:text-ink'
              }`}
            >
              {pf.name}
            </button>
          ))}
        </div>

        <div id="portfolio-panel" role="tabpanel" aria-labelledby={`tab-${p.name}`} className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h3 className="font-display text-3xl">{p.name}</h3>
            <p className="mt-3 text-lg">{p.blurb}</p>
            <p className="mt-2 text-ink-soft">
              <span className="font-medium text-ink">Good for: </span>
              {p.forWho}
            </p>
          </div>
          <div>
            <div className="flex h-14 overflow-hidden rounded-lg" aria-hidden>
              {parts.map((a) => (
                <div
                  key={a.label}
                  style={{ width: `${a.pct}%`, background: a.color }}
                  className="transition-[width] duration-500 ease-out"
                />
              ))}
            </div>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {p.allocation.map((a) => (
                <li key={a.label} className="flex items-center justify-between gap-3 border-b border-ink/10 pb-2">
                  <span className="flex items-center gap-2.5 text-sm">
                    <span className="size-3 rounded-sm" style={{ background: a.color }} aria-hidden />
                    {a.label}
                  </span>
                  <span className={`font-mono text-sm tabular ${a.pct === 0 ? 'text-ink-soft/50' : ''}`}>{a.pct}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

function Pricing() {
  return (
    <section id="pricing" className="bg-moss-deep text-paper">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-coin">Pricing</p>
            <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">A flat fee would eat small balances. So we don’t charge one.</h2>
            <p className="mt-5 leading-relaxed text-paper/75">
              $1 a month sounds tiny, but on a $300 balance it’s 4% a year — more than many
              portfolios earn. That’s why Spare is free until you’ve built up $1,000.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-paper/15 p-7">
              <h3 className="text-lg font-semibold">Spare</h3>
              <p className="mt-4 font-display text-5xl">$0</p>
              <p className="mt-1 text-sm text-paper/70">under $1,000, then $1/mo</p>
              <ul className="mt-6 space-y-2.5 text-sm text-paper/85">
                <li>Round-ups, 1× to 3×</li>
                <li>Recurring deposits</li>
                <li>All three portfolios</li>
                <li>Automatic rebalancing</li>
              </ul>
            </div>
            <div className="rounded-2xl bg-paper p-7 text-ink">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Spare Plus</h3>
                <span className="rounded-full bg-coin-soft px-2.5 py-0.5 font-mono text-xs">Optional</span>
              </div>
              <p className="mt-4 font-display text-5xl">$3</p>
              <p className="mt-1 text-sm text-ink-soft">per month</p>
              <ul className="mt-6 space-y-2.5 text-sm">
                <li>Everything in Spare</li>
                <li>Roth or traditional IRA</li>
                <li>Kids’ custodial account</li>
                <li>Round-ups from up to 5 cards</li>
              </ul>
            </div>
            <p className="text-xs leading-relaxed text-paper/60 sm:col-span-2">
              No trading commissions, transfer fees or withdrawal fees. Funds charge their own
              expense ratios of 0.03%–0.10% a year, paid inside the fund.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function FAQ() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-6 py-24">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-moss">Questions</p>
      <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">The fine print, in plain print.</h2>
      <div className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
        {faqs.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium marker:hidden [&::-webkit-details-marker]:hidden">
              {f.q}
              <span className="font-mono text-xl text-moss transition-transform group-open:rotate-45" aria-hidden>+</span>
            </summary>
            <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

function Join() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (email) setSent(true)
  }
  return (
    <section id="join" className="mx-auto max-w-6xl px-6 pb-24">
      <div className="relative overflow-hidden rounded-3xl bg-coin-soft px-8 py-16 sm:px-14">
        <svg className="absolute -right-16 -top-16 size-72 text-coin/40" viewBox="0 0 100 100" aria-hidden>
          {[46, 38, 30, 22].map((r) => (
            <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 3" />
          ))}
        </svg>
        <div className="relative max-w-xl">
          <h2 className="font-display text-4xl leading-tight sm:text-5xl">Start with the change in your pocket.</h2>
          <p className="mt-4 text-lg text-ink-soft">
            We’re opening accounts in waves. Leave your email and we’ll send an invite when it’s
            your turn.
          </p>
          {sent ? (
            <p className="mt-8 rounded-xl bg-paper px-5 py-4 font-medium" role="status">
              You’re on the list. We’ll write to <span className="font-mono">{email}</span>.
            </p>
          ) : (
            <form onSubmit={submit} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <label htmlFor="email" className="sr-only">Email address</label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 rounded-full border border-ink/20 bg-paper px-5 py-3.5 outline-none focus:border-moss focus:ring-2 focus:ring-moss/30"
              />
              <button type="submit" className="rounded-full bg-ink px-6 py-3.5 font-medium text-paper transition-colors hover:bg-moss-deep">
                Request invite
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-ink/10">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <Logo />
          <ul className="flex flex-wrap gap-6 text-sm text-ink-soft">
            <li><a className="hover:text-ink" href="#how">How it works</a></li>
            <li><a className="hover:text-ink" href="#pricing">Pricing</a></li>
            <li><a className="hover:text-ink" href="#faq">FAQ</a></li>
          </ul>
        </div>
        <p className="mt-10 max-w-4xl text-xs leading-relaxed text-ink-soft/80">
          Spare is a concept product shown for demonstration purposes; it is not a registered
          investment adviser or broker-dealer and does not offer accounts. Investing involves risk,
          including possible loss of principal. Past performance does not guarantee future results.
          Hypothetical projections are illustrative only and do not reflect actual investment
          results. SIPC coverage protects against the failure of a member brokerage, not against
          declines in market value.
        </p>
        <p className="mt-4 text-xs text-ink-soft/60">© {new Date().getFullYear()} Spare</p>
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
        <HowItWorks />
        <Calculator />
        <Portfolios />
        <Pricing />
        <FAQ />
        <Join />
      </main>
      <Footer />
    </>
  )
}
