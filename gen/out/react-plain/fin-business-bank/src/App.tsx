import { useState, type FormEvent } from "react";
import AccountMock from "./components/AccountMock";
import RunwayCalculator from "./components/RunwayCalculator";

const features = [
  {
    no: "01",
    title: "Treasury on autopilot",
    body: "Set a floor for your operating account. Everything above it sweeps into short-term US Treasuries overnight and comes back the moment you need it.",
    meta: "4.12% current yield · T+0 liquidity",
  },
  {
    no: "02",
    title: "Cards with rules, not receipts",
    body: "Issue virtual or physical cards to anyone in seconds. Set per-card limits, lock them to a vendor, and require a receipt photo before the next swipe goes through.",
    meta: "Unlimited cards · 1.5% cashback",
  },
  {
    no: "03",
    title: "$5M of FDIC coverage",
    body: "Deposits are spread across our partner bank network so a single bank failure doesn't become your company's problem. You'll see exactly where every dollar sits.",
    meta: "20× the standard limit",
  },
  {
    no: "04",
    title: "Wires that don't need a phone call",
    body: "Domestic and international wires, ACH, and checks, all free. Two-person approval for anything over a threshold you choose.",
    meta: "Same-day domestic · 40 currencies",
  },
  {
    no: "05",
    title: "Books that close themselves",
    body: "Transactions sync to QuickBooks, Xero, or NetSuite with categories, receipts, and memos attached. Your accountant gets read-only access, not your password.",
    meta: "Two-way sync · audit log",
  },
  {
    no: "06",
    title: "Permissions that match your org chart",
    body: "Admins, approvers, bookkeepers, and card-only employees. Your board observer can see runway without being able to move a cent.",
    meta: "SSO · SCIM on Series plan",
  },
];

const faqs = [
  {
    q: "Is Keel a bank?",
    a: "No. Keel is a financial technology company. Banking services are provided by Tidewater National Bank and other partner banks, Members FDIC. That's how most startup-focused accounts work; we're just upfront about it.",
  },
  {
    q: "Who can open an account?",
    a: "US-incorporated companies (C-Corp or LLC) with an EIN. You don't need to have raised money yet; plenty of our customers open an account the week they incorporate.",
  },
  {
    q: "How long does it take?",
    a: "The application takes about 8 minutes. Most companies are approved within one business day. We'll ask for your formation documents, EIN letter, and ID for anyone who owns 25% or more.",
  },
  {
    q: "What happens to money in Treasury if I need it?",
    a: "Sell-backs settle the same business day. If your operating balance drops below the floor you set, we sweep funds back automatically before payroll or a wire can bounce.",
  },
  {
    q: "Are there really no fees?",
    a: "No monthly fees, no minimum balance, no fees on domestic or international wires. We make money from card interchange and a small spread on treasury yield, which is disclosed in your account.",
  },
];

function Logo({ className = "" }: { className?: string }) {
  return (
    <a href="#" className={`flex items-center gap-2 ${className}`} aria-label="Keel home">
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
        <path d="M3 7h18l-3 8H6L3 7Z" fill="currentColor" />
        <path d="M12 15v6" stroke="currentColor" strokeWidth={2.2} />
      </svg>
      <span className="font-display text-[26px] leading-none">Keel</span>
    </a>
  );
}

function EmailForm({ dark = false }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (email) setSent(true);
  }

  if (sent) {
    return (
      <p className={`max-w-md text-[15px] ${dark ? "text-paper/90" : "text-ink-2"}`}>
        Check <span className="font-medium">{email}</span> for a link to start your application. It takes about 8 minutes.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
      <label className="sr-only" htmlFor={dark ? "email-dark" : "email"}>
        Work email
      </label>
      <input
        id={dark ? "email-dark" : "email"}
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        className={`h-12 flex-1 rounded-lg border px-4 text-[15px] outline-none transition focus:ring-2 ${
          dark
            ? "border-paper/25 bg-paper/5 text-paper placeholder:text-paper/45 focus:ring-paper/40"
            : "border-ink/20 bg-[#fbfaf6] placeholder:text-ink-3 focus:ring-moss/30"
        }`}
      />
      <button
        type="submit"
        className={`h-12 rounded-lg px-5 text-[15px] font-medium transition ${
          dark ? "bg-paper text-ink hover:bg-white" : "bg-ink text-paper hover:bg-moss"
        }`}
      >
        Open an account
      </button>
    </form>
  );
}

export default function App() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-rule/60 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Logo />
          <nav className="hidden items-center gap-8 text-[14px] text-ink-2 md:flex">
            <a href="#product" className="hover:text-ink">Product</a>
            <a href="#runway" className="hover:text-ink">Runway</a>
            <a href="#pricing" className="hover:text-ink">Pricing</a>
            <a href="#faq" className="hover:text-ink">FAQ</a>
          </nav>
          <div className="flex items-center gap-4 text-[14px]">
            <a href="#" className="hidden text-ink-2 hover:text-ink sm:block">Log in</a>
            <a href="#apply" className="rounded-lg bg-ink px-4 py-2 font-medium text-paper transition hover:bg-moss">
              Open account
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl gap-16 px-5 pb-24 pt-16 md:pt-24 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          <div>
            <p className="mb-6 inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.14em] text-ink-3">
              <span className="size-1.5 rounded-full bg-signal" />
              Business banking for startups
            </p>
            <h1 className="font-display text-[56px] leading-[0.98] tracking-[-0.01em] sm:text-[76px]">
              A bank account for companies that <em className="text-moss">haven't made money yet.</em>
            </h1>
            <p className="mt-7 max-w-lg text-[17px] leading-relaxed text-ink-2">
              Keel holds your raise, earns yield on what you're not spending, and tells you how many months you have left. No
              monthly fees, no minimums, and no relationship manager asking for a coffee.
            </p>
            <div id="apply" className="mt-9 scroll-mt-28">
              <EmailForm />
              <p className="mt-3 text-[13px] text-ink-3">Approval in about one business day. US C-Corps and LLCs.</p>
            </div>
          </div>
          <div className="lg:pl-6">
            <AccountMock />
          </div>
        </section>

        {/* Facts strip */}
        <section className="border-y border-rule/70 bg-paper-2/50">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 divide-rule/70 px-5 md:grid-cols-4 md:divide-x">
            {[
              ["$0", "monthly fees, ever"],
              ["$5M", "FDIC coverage per company¹"],
              ["4.12%", "treasury yield on idle cash²"],
              ["9,400+", "startups bank with Keel"],
            ].map(([n, l]) => (
              <div key={l} className="py-7 md:px-6 md:first:pl-0">
                <dt className="sr-only">{l}</dt>
                <dd className="tabular font-display text-4xl">{n}</dd>
                <dd className="mt-1 text-[13px] text-ink-3">{l}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Features */}
        <section id="product" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-28">
          <div className="grid gap-6 md:grid-cols-[1fr_1.4fr] md:items-end">
            <h2 className="font-display text-5xl leading-[1.02] sm:text-6xl">Everything finance needs before you hire finance.</h2>
            <p className="max-w-xl text-[16px] leading-relaxed text-ink-2 md:justify-self-end">
              Your first finance hire usually shows up around Series B. Until then, someone is running the company's money in
              between product reviews. Keel is built for that person.
            </p>
          </div>

          <ol className="mt-16 border-t border-ink/80">
            {features.map((f) => (
              <li
                key={f.no}
                className="group grid gap-3 border-b border-rule py-8 md:grid-cols-[80px_1fr_1.4fr_220px] md:gap-8"
              >
                <span className="font-mono text-[13px] text-ink-3">{f.no}</span>
                <h3 className="text-[20px] font-medium leading-snug tracking-tight">{f.title}</h3>
                <p className="text-[15px] leading-relaxed text-ink-2">{f.body}</p>
                <p className="font-mono text-[12px] leading-relaxed text-moss-2 md:text-right">{f.meta}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Runway */}
        <section id="runway" className="scroll-mt-20 bg-paper-2/60 py-28">
          <div className="mx-auto max-w-6xl px-5">
            <div className="mb-12 max-w-2xl">
              <p className="mb-4 font-mono text-[12px] uppercase tracking-[0.14em] text-ink-3">Runway, not just a balance</p>
              <h2 className="font-display text-5xl leading-[1.02] sm:text-6xl">The number your board actually asks about.</h2>
              <p className="mt-5 text-[16px] leading-relaxed text-ink-2">
                Keel calculates net burn from your real transactions, separates one-off wires from recurring spend, and updates
                your runway every morning. Try the math with your own numbers.
              </p>
            </div>
            <RunwayCalculator />
          </div>
        </section>

        {/* Testimonial */}
        <section className="mx-auto max-w-5xl px-5 py-28">
          <figure>
            <blockquote className="font-display text-[34px] leading-[1.15] sm:text-[44px]">
              “We moved our seed round over on a Tuesday. By Friday the extra yield had covered our AWS bill for the month, and I
              stopped keeping runway in a spreadsheet I was scared to open.”
            </blockquote>
            <figcaption className="mt-8 flex items-center gap-4">
              <span className="grid size-11 place-items-center rounded-full bg-moss font-display text-lg text-paper">DO</span>
              <div className="text-[14px]">
                <p className="font-medium">Dana Okafor</p>
                <p className="text-ink-3">Co-founder & CEO, Fernway · Seed, 14 people</p>
              </div>
            </figcaption>
          </figure>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-20 border-t border-rule/70 py-28">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="max-w-2xl font-display text-5xl leading-[1.02] sm:text-6xl">Free until you're big enough to want more.</h2>

            <div className="mt-14 grid gap-6 md:grid-cols-2">
              <Plan
                name="Standard"
                price="$0"
                cadence="per month"
                blurb="For pre-seed through Series A."
                items={[
                  "Operating and treasury accounts",
                  "Unlimited virtual and physical cards",
                  "Free domestic and international wires",
                  "QuickBooks and Xero sync",
                  "Up to 3 approval rules",
                  "Email support, median reply under 2 hours",
                ]}
              />
              <Plan
                featured
                name="Series"
                price="$250"
                cadence="per month"
                blurb="For teams with a controller, a board, and an audit."
                items={[
                  "Everything in Standard",
                  "NetSuite sync and multi-entity accounts",
                  "Unlimited approval policies",
                  "SSO, SCIM, and granular roles",
                  "Board-ready runway reports",
                  "A named support lead with a phone number",
                ]}
              />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 bg-paper-2/60 py-28">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-[1fr_1.6fr]">
            <div>
              <h2 className="font-display text-5xl leading-[1.02]">Questions founders ask first.</h2>
              <p className="mt-5 text-[15px] text-ink-2">
                Something else? Email <a href="mailto:hello@keel.example" className="underline decoration-rule underline-offset-4 hover:decoration-ink">hello@keel.example</a>, a person will answer.
              </p>
            </div>
            <div className="border-t border-ink/80">
              {faqs.map((f) => (
                <details key={f.q} className="group border-b border-rule">
                  <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 text-[18px] font-medium tracking-tight">
                    {f.q}
                    <span className="faq-plus font-mono text-xl text-ink-3 transition-transform duration-200" aria-hidden>
                      +
                    </span>
                  </summary>
                  <p className="-mt-2 max-w-2xl pb-7 text-[15px] leading-relaxed text-ink-2">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-moss text-paper">
          <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-24 md:flex-row md:items-end md:justify-between">
            <h2 className="max-w-xl font-display text-5xl leading-[1.02] sm:text-6xl">
              Open an account in the time it takes to <em>review a pull request.</em>
            </h2>
            <div className="w-full md:max-w-md">
              <EmailForm dark />
              <p className="mt-3 text-[13px] text-paper/60">No credit check. No minimum deposit.</p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-ink text-paper/70">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <div className="flex flex-col justify-between gap-10 md:flex-row">
            <div className="text-paper">
              <Logo />
              <p className="mt-3 max-w-xs text-[14px] text-paper/60">Business banking for startups. San Francisco and New York.</p>
            </div>
            <div className="grid grid-cols-2 gap-x-16 gap-y-2 text-[14px] sm:grid-cols-3">
              {["Product", "Pricing", "Treasury", "Cards", "Security", "Careers", "Blog", "Status", "Legal"].map((l) => (
                <a key={l} href="#" className="hover:text-paper">
                  {l}
                </a>
              ))}
            </div>
          </div>
          <div className="mt-14 space-y-3 border-t border-paper/15 pt-8 text-[12px] leading-relaxed text-paper/45">
            <p>
              Keel is a financial technology company, not a bank. Banking services provided by Tidewater National Bank, Member
              FDIC. The Keel Visa® Debit Card is issued by Tidewater National Bank pursuant to a license from Visa U.S.A. Inc.
            </p>
            <p>
              ¹ Deposits are eligible for up to $5M in FDIC insurance through a program sweep network of partner banks. FDIC
              insurance covers the failure of an insured bank only. ² Treasury is offered through Keel Advisers LLC, an SEC-registered
              investment adviser. Investments are not FDIC insured, are not bank guaranteed, and may lose value. Yield shown is
              the 7-day annualized yield as of Dec 1, 2026, net of fees.
            </p>
            <p>© 2026 Keel Financial, Inc. Keel is a fictional company created for demonstration purposes.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Plan(props: { name: string; price: string; cadence: string; blurb: string; items: string[]; featured?: boolean }) {
  const f = props.featured;
  return (
    <div className={`flex flex-col rounded-2xl p-8 md:p-10 ${f ? "bg-ink text-paper" : "border border-ink/15 bg-[#fbfaf6]"}`}>
      <div className="flex items-baseline justify-between">
        <h3 className="text-[15px] font-medium uppercase tracking-[0.12em]">{props.name}</h3>
        <p className={`text-[14px] ${f ? "text-paper/60" : "text-ink-3"}`}>{props.blurb}</p>
      </div>
      <p className="mt-8 font-display text-7xl leading-none">
        {props.price}
        <span className={`ml-2 font-sans text-base ${f ? "text-paper/60" : "text-ink-3"}`}>{props.cadence}</span>
      </p>
      <ul className={`mt-10 space-y-3 border-t pt-8 text-[15px] ${f ? "border-paper/15" : "border-rule"}`}>
        {props.items.map((i) => (
          <li key={i} className="flex gap-3">
            <svg viewBox="0 0 16 16" className={`mt-1 size-4 shrink-0 ${f ? "text-[#9fd3b6]" : "text-moss-2"}`} aria-hidden>
              <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth={1.8} />
            </svg>
            {i}
          </li>
        ))}
      </ul>
      <a
        href="#apply"
        className={`mt-10 rounded-lg py-3 text-center text-[15px] font-medium transition ${
          f ? "bg-paper text-ink hover:bg-white" : "bg-ink text-paper hover:bg-moss"
        }`}
      >
        {f ? "Talk to us" : "Open an account"}
      </a>
    </div>
  );
}
