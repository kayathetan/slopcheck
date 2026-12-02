import { useState } from 'react'

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

function Wordmark() {
  return (
    <a href="#top" className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
        <rect width="32" height="32" rx="6" fill="currentColor" />
        <path
          d="M9 17.5l4.5 4.5L23 11"
          fill="none"
          className="stroke-paper"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Settle
    </a>
  )
}

function Header() {
  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Wordmark />
        <nav className="hidden items-center gap-8 text-sm text-ink-soft md:flex">
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#reminders" className="hover:text-ink">Reminders</a>
          <a href="#pricing" className="hover:text-ink">Pricing</a>
          <a href="#faq" className="hover:text-ink">Questions</a>
        </nav>
        <div className="flex items-center gap-5 text-sm">
          <a href="#" className="hidden text-ink-soft hover:text-ink sm:inline">Sign in</a>
          <a
            href="#start"
            className="rounded-md bg-ink px-4 py-2 font-medium text-paper transition-colors hover:bg-stamp"
          >
            Start free
          </a>
        </div>
      </div>
    </header>
  )
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

const lineItems = [
  { desc: 'Brand identity — logo system & guidelines', qty: '1', rate: '2,400.00', amount: '2,400.00' },
  { desc: 'Website design, 6 page templates', qty: '6', rate: '350.00', amount: '2,100.00' },
  { desc: 'Revisions round (extra)', qty: '4 h', rate: '85.00', amount: '340.00' },
]

function InvoiceDocument() {
  return (
    <div className="relative">
      {/* sheet beneath, for a little depth */}
      <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-[1.5deg] rounded-sm bg-paper-deep" aria-hidden="true" />
      <figure
        className="relative rounded-sm border border-rule bg-[#fffdf8] p-7 shadow-[0_1px_0_#d6cdbb,0_24px_48px_-24px_rgba(28,26,23,0.35)] sm:p-9"
        aria-label="Example invoice marked paid"
      >
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="font-display text-xl font-semibold">Mara Okafor Studio</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
              14 Gilbert Lane, Leeds LS6 2QT
              <br />
              mara@okafor.studio
            </p>
          </div>
          <div className="text-right font-mono text-xs text-ink-soft">
            <p className="text-[0.7rem] tracking-[0.2em] text-ink">INVOICE</p>
            <p className="mt-1">No. 2026-031</p>
            <p>Issued 3 Mar 2026</p>
            <p>Due 17 Mar 2026</p>
          </div>
        </div>

        <div className="mt-7 text-xs">
          <p className="font-mono tracking-[0.15em] text-ink-soft">BILL TO</p>
          <p className="mt-1 font-medium">Harrow &amp; Pine Ltd.</p>
          <p className="text-ink-soft">accounts@harrowpine.co.uk</p>
        </div>

        <table className="mt-7 w-full text-left text-xs">
          <thead>
            <tr className="border-b border-ink font-mono text-[0.65rem] tracking-[0.15em] text-ink-soft">
              <th className="pb-2 font-normal">DESCRIPTION</th>
              <th className="hidden pb-2 text-right font-normal sm:table-cell">QTY</th>
              <th className="hidden pb-2 text-right font-normal sm:table-cell">RATE</th>
              <th className="pb-2 text-right font-normal">AMOUNT</th>
            </tr>
          </thead>
          <tbody className="font-mono tabular">
            {lineItems.map((item) => (
              <tr key={item.desc} className="border-b border-rule">
                <td className="py-2.5 pr-3 font-sans">{item.desc}</td>
                <td className="hidden py-2.5 text-right sm:table-cell">{item.qty}</td>
                <td className="hidden py-2.5 text-right sm:table-cell">{item.rate}</td>
                <td className="py-2.5 text-right">{item.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ml-auto mt-4 w-full max-w-56 space-y-1 font-mono text-xs tabular">
          <div className="flex justify-between text-ink-soft">
            <dt>Subtotal</dt>
            <dd>4,840.00</dd>
          </div>
          <div className="flex justify-between text-ink-soft">
            <dt>VAT 20%</dt>
            <dd>968.00</dd>
          </div>
          <div className="flex justify-between border-t border-ink pt-2 text-sm font-medium text-ink">
            <dt>Total GBP</dt>
            <dd>£5,808.00</dd>
          </div>
        </dl>

        <div
          className="stamp pointer-events-none absolute bottom-24 left-8 rounded-md border-[3px] border-stamp px-4 py-1.5 font-mono text-stamp opacity-90 sm:left-12"
          aria-hidden="true"
        >
          <p className="text-2xl font-medium tracking-[0.25em]">PAID</p>
          <p className="text-center text-[0.6rem] tracking-[0.15em]">21 MAR 2026</p>
        </div>
      </figure>
    </div>
  )
}

function Hero() {
  return (
    <section id="top" className="mx-auto grid max-w-6xl items-center gap-16 px-6 pb-24 pt-16 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
      <div>
        <p className="font-mono text-xs tracking-[0.2em] text-ledger">INVOICING FOR FREELANCERS</p>
        <h1 className="mt-5 font-display text-5xl font-medium leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
          Get paid for the work you <em className="font-normal text-stamp">already did.</em>
        </h1>
        <p className="mt-7 max-w-lg text-lg leading-relaxed text-ink-soft">
          Settle sends the invoice, follows up when it&rsquo;s late, and tells you the moment the
          money lands. You don&rsquo;t write the awkward email. You don&rsquo;t check your bank
          app at midnight.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a
            href="#start"
            className="rounded-md bg-ink px-6 py-3.5 font-medium text-paper transition-colors hover:bg-stamp"
          >
            Send your first invoice
          </a>
          <a href="#how" className="group font-medium underline decoration-rule decoration-2 underline-offset-4 hover:decoration-ink">
            See how it works <span className="inline-block transition-transform group-hover:translate-x-0.5">&rarr;</span>
          </a>
        </div>
        <p className="mt-5 text-sm text-ink-soft">Free for your first three clients. No card needed.</p>
      </div>
      <InvoiceDocument />
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Life of an invoice                                                  */
/* ------------------------------------------------------------------ */

const timeline = [
  {
    date: '3 Mar',
    label: 'Sent',
    body: 'Built from your tracked hours in about a minute. Goes out from your name, with your logo, as a link and a PDF.',
  },
  {
    date: '4 Mar',
    label: 'Opened',
    body: 'You see when they open it. No more wondering whether it landed in a spam folder.',
  },
  {
    date: '17 Mar',
    label: 'Due',
    body: 'A short, friendly heads-up goes out the morning it’s due. Most invoices get paid here.',
  },
  {
    date: '20 Mar',
    label: 'Nudged',
    body: 'Still nothing? Settle follows up in the tone you picked. You can read it first or let it go.',
  },
  {
    date: '21 Mar',
    label: 'Paid',
    body: 'Paid by card or bank transfer, matched to the invoice, and marked off. Reminders stop on their own.',
    final: true,
  },
]

function HowItWorks() {
  return (
    <section id="how" className="border-y border-rule bg-paper-deep/60">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-[0.2em] text-ledger">HOW IT WORKS</p>
          <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
            Eighteen days in the life of invoice No.&nbsp;2026-031.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">
            You did one thing: pressed send. Here&rsquo;s everything else.
          </p>
        </div>

        <ol className="mt-16 grid gap-10 md:grid-cols-5 md:gap-6">
          {timeline.map((step, i) => (
            <li key={step.label} className="relative">
              <div className="flex items-center gap-3">
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 font-mono text-xs ${
                    step.final ? 'border-stamp bg-stamp text-paper' : 'border-ink bg-paper text-ink'
                  }`}
                >
                  {step.final ? '✓' : i + 1}
                </span>
                {i < timeline.length - 1 && (
                  <span className="hidden h-px flex-1 border-t-2 border-dashed border-rule md:block" aria-hidden="true" />
                )}
              </div>
              <p className="mt-5 font-mono text-xs tracking-[0.15em] text-ink-soft">{step.date.toUpperCase()}</p>
              <h3 className={`mt-1 font-display text-2xl font-medium ${step.final ? 'text-stamp' : ''}`}>{step.label}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Reminder tone picker                                                */
/* ------------------------------------------------------------------ */

type Tone = 'gentle' | 'direct' | 'firm'

const tones: Record<Tone, { label: string; when: string; subject: string; body: string[] }> = {
  gentle: {
    label: 'Gentle',
    when: '3 days late',
    subject: 'Quick note on invoice 2026-031',
    body: [
      'Hi Daniel,',
      'Hope the launch prep is going well. Just a quick note that invoice 2026-031 for £5,808.00 was due on 17 March. It may simply have slipped through, so here’s the link again.',
      'Thanks so much,\nMara',
    ],
  },
  direct: {
    label: 'Direct',
    when: '10 days late',
    subject: 'Invoice 2026-031 is now 10 days overdue',
    body: [
      'Hi Daniel,',
      'Invoice 2026-031 for £5,808.00 was due on 17 March and is now 10 days overdue. Could you let me know when I can expect payment? You can pay by card or bank transfer from the link below.',
      'Thanks,\nMara',
    ],
  },
  firm: {
    label: 'Firm',
    when: '30 days late',
    subject: 'Final reminder: invoice 2026-031 (30 days overdue)',
    body: [
      'Hi Daniel,',
      'Invoice 2026-031 for £5,808.00 is now 30 days past its due date. Under the terms we agreed, late payment interest applies from this point. Please arrange payment this week, or reply to let me know if something is holding it up.',
      'Regards,\nMara Okafor',
    ],
  },
}

function Reminders() {
  const [tone, setTone] = useState<Tone>('gentle')
  const t = tones[tone]

  return (
    <section id="reminders" className="mx-auto grid max-w-6xl gap-14 px-6 py-24 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
      <div className="lg:pt-6">
        <p className="font-mono text-xs tracking-[0.2em] text-ledger">REMINDERS</p>
        <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
          Chasing money, without sounding like a debt collector.
        </h2>
        <p className="mt-5 text-lg leading-relaxed text-ink-soft">
          Every reminder is written in plain language and signed by you. Set how patient you want
          to be, edit the wording once, and Settle escalates on schedule. It never sends anything
          after the invoice is paid.
        </p>

        <div className="mt-9" role="radiogroup" aria-label="Reminder tone">
          <p className="mb-3 text-sm font-medium">Try a tone</p>
          <div className="inline-flex rounded-lg border border-ink p-1">
            {(Object.keys(tones) as Tone[]).map((key) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={tone === key}
                onClick={() => setTone(key)}
                className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                  tone === key ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
                }`}
              >
                {tones[key].label}
                <span className={`ml-2 hidden font-mono text-[0.65rem] sm:inline ${tone === key ? 'text-paper/70' : 'text-ink-soft/70'}`}>
                  {tones[key].when}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-rule bg-[#fffdf8] shadow-[0_24px_48px_-28px_rgba(28,26,23,0.35)]" aria-live="polite">
        <div className="space-y-2 border-b border-rule px-6 py-4 text-sm">
          <div className="flex gap-3">
            <span className="w-14 shrink-0 text-ink-soft">From</span>
            <span>Mara Okafor &lt;mara@okafor.studio&gt;</span>
          </div>
          <div className="flex gap-3">
            <span className="w-14 shrink-0 text-ink-soft">To</span>
            <span>Daniel Harrow &lt;accounts@harrowpine.co.uk&gt;</span>
          </div>
          <div className="flex gap-3">
            <span className="w-14 shrink-0 text-ink-soft">Subject</span>
            <span className="font-medium">{t.subject}</span>
          </div>
        </div>
        <div className="space-y-4 px-6 py-6 text-[0.95rem] leading-relaxed">
          {t.body.map((para, i) => (
            <p key={`${tone}-${i}`} className="whitespace-pre-line">
              {para}
            </p>
          ))}
          <div className="mt-6! flex items-center justify-between rounded-md border border-rule bg-paper px-4 py-3">
            <div>
              <p className="font-mono text-xs text-ink-soft">INVOICE 2026-031</p>
              <p className="font-mono text-sm font-medium tabular">£5,808.00</p>
            </div>
            <span className="rounded-md bg-ledger px-4 py-2 text-sm font-medium text-paper">Pay now</span>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* What's included — ledger rows                                       */
/* ------------------------------------------------------------------ */

const features = [
  {
    term: 'Time to invoice',
    detail: 'Log hours as you go, or paste them in from Toggl or Harvest. Turn a week of work into line items in one click.',
  },
  {
    term: 'Card and bank payments',
    detail: 'Clients pay by card, Apple Pay, or bank transfer straight from the invoice. Money goes to your account, not ours.',
  },
  {
    term: 'Any currency',
    detail: 'Bill a client in Berlin in euros and one in Austin in dollars. Your totals still add up in your home currency.',
  },
  {
    term: 'Retainers',
    detail: 'Set a monthly invoice once. It goes out on the 1st, and you get a note when it’s paid.',
  },
  {
    term: 'Expenses',
    detail: 'Snap a receipt, attach it to a client, and it shows up on their next invoice at cost or with your markup.',
  },
  {
    term: 'Tax time',
    detail: 'Export a year of invoices, payments, and VAT or sales tax as a CSV your accountant will actually thank you for.',
  },
]

function Features() {
  return (
    <section className="border-t border-rule">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-24 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-ledger">ALSO INCLUDED</p>
          <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight">
            The rest of the paperwork.
          </h2>
          <p className="mt-4 leading-relaxed text-ink-soft">
            Not an accounting suite. Just the parts of running a one-person business that sit
            between finishing the work and spending the money.
          </p>
        </div>
        <dl className="border-t border-ink">
          {features.map((f) => (
            <div key={f.term} className="grid gap-2 border-b border-rule py-6 sm:grid-cols-[13rem_1fr] sm:gap-8">
              <dt className="font-display text-xl font-medium">{f.term}</dt>
              <dd className="leading-relaxed text-ink-soft">{f.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Pricing                                                             */
/* ------------------------------------------------------------------ */

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-ledger" aria-hidden="true">
      <path d="M3 8.5l3 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Pricing() {
  const [yearly, setYearly] = useState(true)
  const price = yearly ? 10 : 12

  return (
    <section id="pricing" className="border-t border-rule bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-xl">
            <p className="font-mono text-xs tracking-[0.2em] text-paper/60">PRICING</p>
            <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
              One price. We don&rsquo;t take a cut of your invoices.
            </h2>
          </div>
          <div className="inline-flex rounded-lg border border-paper/30 p-1 text-sm" role="radiogroup" aria-label="Billing period">
            {[
              { v: false, l: 'Monthly' },
              { v: true, l: 'Yearly' },
            ].map((opt) => (
              <button
                key={opt.l}
                type="button"
                role="radio"
                aria-checked={yearly === opt.v}
                onClick={() => setYearly(opt.v)}
                className={`rounded-md px-4 py-2 font-medium transition-colors ${
                  yearly === opt.v ? 'bg-paper text-ink' : 'text-paper/70 hover:text-paper'
                }`}
              >
                {opt.l}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-lg border border-paper/20 bg-paper/20 md:grid-cols-2">
          <div className="bg-ink p-8 sm:p-10">
            <h3 className="font-display text-2xl font-medium">Starter</h3>
            <p className="mt-1 text-paper/60">For your first few clients.</p>
            <p className="mt-8 flex items-baseline gap-2">
              <span className="font-display text-6xl font-medium">£0</span>
              <span className="text-paper/60">forever</span>
            </p>
            <ul className="mt-8 space-y-3 text-sm">
              {['Up to 3 active clients', 'Unlimited invoices', 'Card and bank payments', 'Gentle reminders'].map((x) => (
                <li key={x} className="flex gap-3"><Check />{x}</li>
              ))}
            </ul>
            <a
              href="#start"
              className="mt-10 block rounded-md border border-paper/40 px-5 py-3 text-center font-medium transition-colors hover:border-paper hover:bg-paper hover:text-ink"
            >
              Start free
            </a>
          </div>

          <div className="bg-ink p-8 sm:p-10">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-medium">Solo</h3>
              <span className="rounded-full border border-stamp px-3 py-0.5 font-mono text-[0.65rem] tracking-[0.15em] text-stamp">
                MOST FREELANCERS
              </span>
            </div>
            <p className="mt-1 text-paper/60">For a full client list.</p>
            <p className="mt-8 flex items-baseline gap-2">
              <span className="font-display text-6xl font-medium tabular">£{price}</span>
              <span className="text-paper/60">/ month{yearly && ', billed yearly'}</span>
            </p>
            <ul className="mt-8 space-y-3 text-sm">
              {[
                'Unlimited clients',
                'All three reminder tones, fully editable',
                'Retainers and recurring invoices',
                'Multi-currency and expenses',
                'Tax exports and accountant access',
              ].map((x) => (
                <li key={x} className="flex gap-3"><Check />{x}</li>
              ))}
            </ul>
            <a
              href="#start"
              className="mt-10 block rounded-md bg-stamp px-5 py-3 text-center font-medium text-paper transition-colors hover:bg-paper hover:text-ink"
            >
              Try Solo free for 30 days
            </a>
          </div>
        </div>

        <p className="mt-6 text-sm text-paper/60">
          Card payments carry the processor&rsquo;s standard fee (around 1.5% + 20p in the UK). Settle adds nothing on top.
          Bank transfers are free.
        </p>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

const faqs = [
  {
    q: 'Will my clients need an account?',
    a: 'No. They get an email with a link to the invoice. They can pay, download a PDF, or forward it to their accounts team without signing up for anything.',
  },
  {
    q: 'Can I stop a reminder from going out?',
    a: 'Yes. You can review every reminder before it sends, pause reminders for one client, or turn them off entirely. If a client replies to a reminder, Settle pauses the sequence until you say otherwise.',
  },
  {
    q: 'I already have invoices in another tool. Can I bring them?',
    a: 'Import clients and past invoices from a CSV, or directly from FreeAgent, QuickBooks, and Wave. Your invoice numbering carries on from where it left off.',
  },
  {
    q: 'Is it compliant for VAT and sales tax?',
    a: 'Invoices include the fields HMRC, the EU, and US states expect: tax IDs, rates per line, and reverse-charge wording where it applies. Settle doesn’t file returns for you, but it hands your accountant everything they need.',
  },
  {
    q: 'What happens if I stop paying?',
    a: 'You drop back to Starter. Nothing is deleted. You can still see every invoice and export it, you just can’t add a fourth active client.',
  },
]

function FAQ() {
  return (
    <section id="faq" className="mx-auto grid max-w-6xl gap-12 px-6 py-24 lg:grid-cols-[1fr_2fr]">
      <div>
        <p className="font-mono text-xs tracking-[0.2em] text-ledger">QUESTIONS</p>
        <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight">Things people ask first.</h2>
        <p className="mt-4 leading-relaxed text-ink-soft">
          Something else? Write to{' '}
          <a href="mailto:hello@settle.example" className="text-ink underline decoration-rule underline-offset-4 hover:decoration-ink">
            hello@settle.example
          </a>
          . A person answers, usually the same day.
        </p>
      </div>
      <div className="border-t border-ink">
        {faqs.map((f) => (
          <details key={f.q} className="group border-b border-rule">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-xl font-medium [&::-webkit-details-marker]:hidden">
              {f.q}
              <span className="font-mono text-lg text-ink-soft transition-transform group-open:rotate-45" aria-hidden="true">
                +
              </span>
            </summary>
            <p className="max-w-2xl pb-6 leading-relaxed text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Closing CTA + footer                                                */
/* ------------------------------------------------------------------ */

function Signup() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  return (
    <section id="start" className="border-t border-rule bg-paper-deep/60">
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h2 className="font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">
          Your next invoice could be the last one you chase.
        </h2>
        {sent ? (
          <p className="mx-auto mt-10 max-w-md rounded-md border border-ledger bg-paper px-5 py-4 text-ledger" role="status">
            Check <span className="font-medium">{email}</span> for a sign-in link. It&rsquo;s valid for 30 minutes.
          </p>
        ) : (
          <form
            className="mx-auto mt-10 flex max-w-md flex-col gap-3 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault()
              if (email) setSent(true)
            }}
          >
            <label htmlFor="email" className="sr-only">Email address</label>
            <input
              id="email"
              type="email"
              required
              placeholder="you@yourstudio.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 rounded-md border border-ink/30 bg-[#fffdf8] px-4 py-3.5 placeholder:text-ink-soft/60 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/15"
            />
            <button type="submit" className="rounded-md bg-ink px-6 py-3.5 font-medium text-paper transition-colors hover:bg-stamp">
              Start free
            </button>
          </form>
        )}
        <p className="mt-4 text-sm text-ink-soft">Free for three clients. Upgrade when you outgrow it, or don&rsquo;t.</p>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 text-sm text-ink-soft md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <span className="text-ink"><Wordmark /></span>
          <span>Invoicing for people who work for themselves.</span>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          <a href="#pricing" className="hover:text-ink">Pricing</a>
          <a href="#" className="hover:text-ink">Help centre</a>
          <a href="#" className="hover:text-ink">Privacy</a>
          <a href="#" className="hover:text-ink">Terms</a>
          <span>&copy; 2026 Settle</span>
        </nav>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <HowItWorks />
        <Reminders />
        <Features />
        <Pricing />
        <FAQ />
        <Signup />
      </main>
      <Footer />
    </>
  )
}
