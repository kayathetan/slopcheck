import Invoice from './Invoice'

const TIMELINE = [
  { day: 'Day 0', title: 'Sent', body: 'Your client gets an email with the invoice and a link to pay by card or bank transfer. No account needed.' },
  { day: 'Day 3', title: 'First nudge', body: 'If they haven’t opened it, Settle sends a short note asking them to take a look.' },
  { day: 'Day 13', title: 'Due tomorrow', body: 'A reminder goes out with the invoice attached, signed with your name, not ours.' },
  { day: 'Day 15', title: 'Overdue', body: 'An overdue notice, plus the late fee you agreed on if you turned it on. You can pause reminders any time.' },
]

const FEATURES = [
  { term: 'Invoice the hours you tracked', body: 'Log time against a client as you work. When the month ends, every unbilled hour becomes a line item in one step.' },
  { term: 'Card or bank transfer', body: 'Each invoice comes with its own payment link. Cards cost 2.9%, bank transfers 0.8% up to a $5 cap. Money reaches you in two working days.' },
  { term: 'Bill in your client’s currency', body: 'Invoice in any of 135 currencies. Your dashboard shows what you’ll receive in your own.' },
  { term: 'Tax rates set once', body: 'Add VAT, GST or sales tax to a client and it applies to every invoice you send them.' },
  { term: 'Retainers on repeat', body: 'Recurring invoices go out on the same day each month, with the same reminders.' },
  { term: 'A tidy year end', body: 'Export every invoice, payment and fee as a CSV your accountant can open without asking you questions.' },
]

const FAQ = [
  { q: 'Do my clients need a Settle account?', a: 'No. They open the invoice from an email and pay in the browser. They can download a PDF copy too.' },
  { q: 'Can I use my existing invoice numbers?', a: 'Yes. Set the next number when you sign up and Settle continues from there.' },
  { q: 'What if a client pays outside Settle?', a: 'Mark the invoice as paid and choose how they paid. Reminders stop straight away.' },
  { q: 'Can I leave whenever I like?', a: 'Yes. Pro is billed monthly and you can export everything before you cancel.' },
]

function Wordmark() {
  return (
    <a href="#top" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
      <svg width="22" height="26" viewBox="0 0 22 26" aria-hidden>
        <rect x="3" y="3" width="19" height="23" rx="2" fill="#F2D649" />
        <rect x="0" y="0" width="19" height="23" rx="2" fill="#1F2B6C" />
        <path d="M5 12.5l3 3 6-7" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Settle
    </a>
  )
}

export default function App() {
  return (
    <div id="top" className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded focus:bg-sheet focus:px-3 focus:py-2">
        Skip to content
      </a>

      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Wordmark />
        <nav aria-label="Main" className="flex items-center gap-6 text-[0.9375rem]">
          <a href="#how" className="hidden hover:underline sm:inline">How it works</a>
          <a href="#pricing" className="hidden hover:underline sm:inline">Pricing</a>
          <a href="#signin" className="hidden hover:underline sm:inline">Sign in</a>
          <a href="#start" className="rounded-md bg-ink px-4 py-2 font-semibold text-sheet hover:bg-ink-soft">
            Start invoicing
          </a>
        </nav>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-10 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pt-16">
          <div>
            <h1 className="text-[clamp(2.75rem,6.4vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">
              Send the invoice.
              <br />
              We’ll do the chasing.
            </h1>
            <p className="mt-7 max-w-[30rem] text-lg leading-relaxed text-ink-soft">
              Settle is invoicing for freelancers. It writes the invoice from your hours, takes the payment and sends
              the reminders, so you never have to write “just following up” again.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a id="start" href="#pricing" className="rounded-md bg-ink px-6 py-3.5 text-base font-semibold text-sheet hover:bg-ink-soft">
                Start invoicing free
              </a>
              <p className="text-sm text-ink-soft">Free for up to 3 clients. No card needed.</p>
            </div>
            <p className="mt-12 hidden max-w-[22rem] text-sm leading-relaxed text-ink-soft lg:block">
              The invoice on the right is live. Change the hours, then send it.
            </p>
          </div>

          <Invoice />
        </section>

        {/* Timeline */}
        <section id="how" className="bg-sheet">
          <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
            <h2 className="max-w-[36rem] text-[clamp(2rem,3.6vw,2.75rem)] font-extrabold leading-[1.05] tracking-[-0.025em]">
              What happens after you press send
            </h2>
            <p className="mt-4 max-w-[34rem] text-lg leading-relaxed text-ink-soft">
              A 14-day invoice, start to finish. Each message is polite, short and comes from your email address.
            </p>

            <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-8 md:before:absolute md:before:inset-x-0 md:before:top-[0.375rem] md:before:h-0.5 md:before:bg-rule md:before:content-['']">
              {TIMELINE.map((t) => (
                <li key={t.day} className="relative pl-6 md:pl-0">
                  <span aria-hidden className="absolute left-0 top-1 h-3.5 w-3.5 rounded-full border-[3px] border-ink bg-sheet md:relative md:top-0 md:block" />
                  <p className="tnum text-sm font-semibold text-ink-soft md:mt-5">{t.day}</p>
                  <h3 className="mt-1 text-xl font-bold tracking-tight">{t.title}</h3>
                  <p className="mt-2 max-w-[18rem] leading-relaxed text-ink-soft">{t.body}</p>
                </li>
              ))}
            </ol>

            <p className="mt-14 border-t-2 border-ink pt-5 text-lg font-semibold">
              When the money lands, the invoice is marked paid, reminders stop and your client gets a receipt.
            </p>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[18rem_1fr]">
            <h2 className="text-[clamp(2rem,3.6vw,2.75rem)] font-extrabold leading-[1.05] tracking-[-0.025em]">
              The rest of the paperwork
            </h2>
            <dl className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <div key={f.term} className="border-t border-ink/25 pt-4">
                  <dt className="text-lg font-bold tracking-tight">{f.term}</dt>
                  <dd className="mt-2 max-w-[26rem] leading-relaxed text-ink-soft">{f.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Testimonial */}
        <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
          <figure className="max-w-[46rem] lg:ml-[20rem]">
            <blockquote className="text-[clamp(1.5rem,2.6vw,2rem)] font-semibold leading-snug tracking-[-0.015em]">
              “I used to leave invoices unpaid for a month because I hated writing the reminder. Now I don’t think
              about them. My average wait went from 38 days to 11.”
            </blockquote>
            <figcaption className="mt-6 text-ink-soft">
              Dani Herrera, freelance brand designer in Lisbon
            </figcaption>
          </figure>
        </section>

        {/* Pricing */}
        <section id="pricing" className="bg-canary">
          <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
            <h2 className="text-[clamp(2rem,3.6vw,2.75rem)] font-extrabold leading-[1.05] tracking-[-0.025em]">
              Two plans, both monthly
            </h2>
            <p className="mt-4 max-w-[32rem] text-lg leading-relaxed">
              Payment fees are the same on both. We never take a cut of what you charge.
            </p>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <div className="rounded-[3px] border-2 border-ink p-8">
                <h3 className="text-2xl font-bold tracking-tight">Free</h3>
                <p className="tnum mt-3 text-5xl font-extrabold tracking-tight">$0</p>
                <p className="mt-1 text-ink-soft">For your first few clients</p>
                <ul className="mt-7 space-y-2.5 leading-snug">
                  <li>Up to 3 active clients</li>
                  <li>Unlimited invoices</li>
                  <li>Card and bank payments</li>
                  <li>Automatic reminders</li>
                </ul>
                <a href="#start" className="mt-9 inline-block rounded-md border-2 border-ink px-5 py-3 font-semibold hover:bg-ink hover:text-sheet">
                  Start invoicing free
                </a>
              </div>

              <div className="rounded-[3px] bg-ink p-8 text-sheet">
                <h3 className="text-2xl font-bold tracking-tight">Pro</h3>
                <p className="tnum mt-3 text-5xl font-extrabold tracking-tight">
                  $12<span className="text-xl font-semibold"> a month</span>
                </p>
                <p className="mt-1 text-sheet/75">For a full client list</p>
                <ul className="mt-7 space-y-2.5 leading-snug">
                  <li>Unlimited clients</li>
                  <li>Recurring invoices for retainers</li>
                  <li>Late fees and custom reminder wording</li>
                  <li>Your logo and colours on every invoice</li>
                </ul>
                <a href="#start" className="mt-9 inline-block rounded-md bg-canary px-5 py-3 font-semibold text-ink hover:bg-sheet">
                  Try Pro free for 30 days
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[18rem_1fr]">
            <h2 className="text-[clamp(2rem,3.6vw,2.75rem)] font-extrabold leading-[1.05] tracking-[-0.025em]">
              Questions
            </h2>
            <div className="max-w-[40rem]">
              {FAQ.map((f) => (
                <details key={f.q} className="group border-b border-ink/25 py-5 first:border-t">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden className="text-2xl font-normal leading-none transition-transform group-open:rotate-45 motion-reduce:transition-none">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-ink-soft">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-ink text-sheet">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[clamp(1.75rem,3vw,2.25rem)] font-extrabold leading-tight tracking-[-0.02em]">
              Your next invoice could be paid by Friday.
            </p>
            <a href="#start" className="mt-6 inline-block rounded-md bg-canary px-6 py-3.5 font-semibold text-ink hover:bg-sheet">
              Start invoicing free
            </a>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-sheet/75">
            <a href="#how" className="hover:text-sheet">How it works</a>
            <a href="#pricing" className="hover:text-sheet">Pricing</a>
            <a href="#privacy" className="hover:text-sheet">Privacy</a>
            <a href="#terms" className="hover:text-sheet">Terms</a>
            <span>© 2026 Settle</span>
          </nav>
        </div>
      </footer>
    </div>
  )
}
