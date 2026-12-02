import { useState, type ReactNode } from 'react'

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

type Stage = 'Lead' | 'Proposal' | 'Signed' | 'Renewing'

const deals: {
  client: string
  work: string
  value: string
  stage: Stage
  owner: string
  next: string
  late?: boolean
}[] = [
  { client: 'Harbor & Pine Coffee', work: 'Brand refresh + packaging', value: '$18,400', stage: 'Proposal', owner: 'MA', next: 'Follow up on revised scope', late: true },
  { client: 'Fieldnote Studio', work: 'Website rebuild', value: '$32,000', stage: 'Lead', owner: 'JT', next: 'Intro call Thu 10:30' },
  { client: 'Osprey Physio', work: 'Monthly SEO retainer', value: '$2,750/mo', stage: 'Renewing', owner: 'RK', next: 'Renewal in 19 days' },
  { client: 'Kettle & Vine', work: 'Launch campaign', value: '$11,200', stage: 'Signed', owner: 'MA', next: 'Kickoff deck due Mon' },
  { client: 'Northloop Bikes', work: 'Social retainer', value: '$4,100/mo', stage: 'Renewing', owner: 'JT', next: 'Usage review before renewal', late: true },
  { client: 'Mercer Legal', work: 'Pitch deck design', value: '$6,500', stage: 'Lead', owner: 'RK', next: 'Waiting on brief' },
]

const stageStyle: Record<Stage, string> = {
  Lead: 'bg-paper-2 text-ink-2',
  Proposal: 'bg-ochre/15 text-[#8a5f14]',
  Signed: 'bg-moss/15 text-moss',
  Renewing: 'bg-signal/12 text-signal',
}

const features = [
  {
    n: '01',
    title: 'A pipeline that matches how agencies actually sell',
    body: 'Projects and retainers live side by side. A one-off brand refresh and a monthly SEO contract are different kinds of money, and Docket treats them that way — so your forecast stops lying to you.',
    aside: ['Project and retainer deal types', 'Stages you name yourself', 'Weighted forecast by month'],
  },
  {
    n: '02',
    title: 'Renewals you see coming, not ones that surprise you',
    body: 'Every retainer has an end date and a health note. Docket flags the ones 30 days out, shows hours used against hours sold, and reminds the account owner before the client starts shopping around.',
    aside: ['30 / 14 / 3-day renewal nudges', 'Hours sold vs. used', 'Churn reasons you can actually report on'],
  },
  {
    n: '03',
    title: 'Client memory that outlives whoever took the call',
    body: 'Notes, decisions and "we promised them X" moments attach to the client, not to someone’s inbox. When a strategist goes on leave or moves on, the next person reads one page and knows the relationship.',
    aside: ['Forward any email to the client record', 'Pinned decisions', 'Contact history across every project'],
  },
  {
    n: '04',
    title: 'Handoffs from sales to delivery in one click',
    body: 'When a deal is signed, Docket hands your PM the scope, the budget, the contacts and the awkward bits from the sales calls. It pushes the project into the tools your team already uses.',
    aside: ['Handoff brief template', 'Asana, Linear, ClickUp, Basecamp', 'Slack channel created on sign'],
  },
]

const replaces = [
  ['The pipeline spreadsheet', 'that only the founder updates'],
  ['The shared inbox', 'where client context goes to die'],
  ['The renewal reminder', 'living in someone’s personal calendar'],
  ['The enterprise CRM', 'you paid for and nobody opened'],
]

const faqs = [
  {
    q: 'We’re four people. Is this overkill?',
    a: 'No — that’s who we built it for. Most teams set up their pipeline in an afternoon by importing a spreadsheet. There are no required fields beyond a client name.',
  },
  {
    q: 'Can we bring our data from HubSpot, Pipedrive or a spreadsheet?',
    a: 'Yes. CSV import maps columns automatically, and we have direct importers for HubSpot and Pipedrive that keep notes and contact history. If something goes wrong, email us and a person will fix it.',
  },
  {
    q: 'Do you charge per seat?',
    a: 'No. You pay one flat price for the studio. Add your freelancers and contractors as guests for free — they see only the clients you share with them.',
  },
  {
    q: 'Does Docket do invoicing or time tracking?',
    a: 'Not directly. We sync hours from Harvest, Toggl and Clockify, and push signed deals to Xero and QuickBooks. We’d rather connect to the tools you’ve chosen than do them badly ourselves.',
  },
  {
    q: 'What happens to our data if we leave?',
    a: 'Export everything — clients, contacts, deals, notes and files — as CSV and JSON at any time, from settings. No support ticket, no exit fee.',
  },
]

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

function Wordmark({ className = '' }: { className?: string }) {
  return (
    <a href="#top" className={`inline-flex items-baseline gap-1.5 font-serif text-2xl font-medium tracking-tight ${className}`}>
      <span aria-hidden className="inline-block h-2.5 w-2.5 translate-y-[-2px] rounded-full bg-signal" />
      Docket
    </a>
  )
}

function Button({
  children,
  href = '#pricing',
  variant = 'solid',
}: {
  children: ReactNode
  href?: string
  variant?: 'solid' | 'line'
}) {
  const base = 'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-medium transition-colors'
  const styles =
    variant === 'solid'
      ? 'bg-ink text-paper hover:bg-signal'
      : 'border border-ink/25 text-ink hover:border-ink'
  return (
    <a href={href} className={`${base} ${styles}`}>
      {children}
    </a>
  )
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-rule/70 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Wordmark />
        <nav className="hidden items-center gap-8 text-[15px] text-ink-2 md:flex">
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#pricing" className="hover:text-ink">Pricing</a>
          <a href="#faq" className="hover:text-ink">Questions</a>
        </nav>
        <div className="flex items-center gap-5">
          <a href="#" className="hidden text-[15px] text-ink-2 hover:text-ink sm:inline">Sign in</a>
          <Button>Try it free</Button>
        </div>
      </div>
    </header>
  )
}

function PipelineMock() {
  const [filter, setFilter] = useState<Stage | 'All'>('All')
  const rows = filter === 'All' ? deals : deals.filter((d) => d.stage === filter)
  const tabs: (Stage | 'All')[] = ['All', 'Lead', 'Proposal', 'Signed', 'Renewing']

  return (
    <div className="overflow-hidden rounded-lg border border-ink/15 bg-[#fbf9f4] shadow-[0_1px_0_rgba(0,0,0,0.04),0_24px_48px_-24px_rgba(40,30,10,0.25)]">
      {/* window bar */}
      <div className="flex items-center justify-between border-b border-rule px-4 py-2.5">
        <div className="flex items-center gap-3 text-sm">
          <span className="font-medium">Pipeline</span>
          <span className="text-ink-3">·</span>
          <span className="text-ink-3">Northside Creative</span>
        </div>
        <span className="font-mono text-xs text-ink-3">Q1 forecast $214k</span>
      </div>

      {/* filters */}
      <div role="tablist" aria-label="Filter deals by stage" className="flex gap-1 overflow-x-auto border-b border-rule px-3 py-2">
        {tabs.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={filter === t}
            onClick={() => setFilter(t)}
            className={`shrink-0 rounded-md px-2.5 py-1 text-[13px] transition-colors ${
              filter === t ? 'bg-ink text-paper' : 'text-ink-2 hover:bg-paper-2'
            }`}
          >
            {t}
            <span className="ml-1.5 font-mono text-[11px] opacity-60">
              {t === 'All' ? deals.length : deals.filter((d) => d.stage === t).length}
            </span>
          </button>
        ))}
      </div>

      {/* table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-[13px]">
          <thead className="text-[11px] uppercase tracking-wider text-ink-3">
            <tr className="border-b border-rule">
              <th className="px-4 py-2 font-medium">Client</th>
              <th className="px-4 py-2 font-medium">Stage</th>
              <th className="px-4 py-2 text-right font-medium">Value</th>
              <th className="px-4 py-2 font-medium">Next step</th>
              <th className="px-4 py-2 font-medium">Owner</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.client} className="border-b border-rule/70 last:border-0 hover:bg-paper/70">
                <td className="px-4 py-3">
                  <div className="font-medium text-ink">{d.client}</div>
                  <div className="text-ink-3">{d.work}</div>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded px-1.5 py-0.5 text-[12px] font-medium ${stageStyle[d.stage]}`}>{d.stage}</span>
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">{d.value}</td>
                <td className="px-4 py-3">
                  <span className={d.late ? 'text-signal' : 'text-ink-2'}>
                    {d.late && <span aria-label="overdue">● </span>}
                    {d.next}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-paper-2 font-mono text-[10px] text-ink-2">
                    {d.owner}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section id="top" className="mx-auto max-w-6xl px-5 pt-16 pb-20 sm:px-8 sm:pt-24">
      <p className="mb-6 font-mono text-xs uppercase tracking-[0.18em] text-ink-3">
        A CRM for agencies of 2 to 40 people
      </p>
      <h1 className="max-w-4xl font-serif text-[2.75rem] leading-[1.04] font-normal tracking-[-0.02em] text-balance sm:text-6xl lg:text-[5.25rem]">
        Know which clients are renewing, which are drifting, and{' '}
        <em className="text-signal">who promised what.</em>
      </h1>
      <div className="mt-10 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
        <p className="max-w-xl text-lg leading-relaxed text-ink-2">
          Docket keeps your leads, retainers, renewals and client history in one calm place. It takes an afternoon to set
          up, and nobody on your team needs training to use it.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Button>Try it free for 14 days</Button>
          <Button href="#how" variant="line">See how it works</Button>
        </div>
      </div>
      <p className="mt-4 text-sm text-ink-3 md:text-right">No card required. Import from a spreadsheet, HubSpot or Pipedrive.</p>

      <div className="mt-14">
        <PipelineMock />
        <p className="mt-3 font-mono text-xs text-ink-3">↑ Try the stage filters. This is the screen most teams live in.</p>
      </div>
    </section>
  )
}

function Replaces() {
  return (
    <section className="border-y border-rule bg-paper-2/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-[minmax(0,280px)_1fr]">
        <h2 className="font-serif text-3xl leading-tight">What Docket quietly replaces</h2>
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {replaces.map(([thing, detail]) => (
            <li key={thing} className="border-t border-ink/15 py-4">
              <span className="text-ink line-through decoration-signal decoration-2">{thing}</span>{' '}
              <span className="text-ink-3">{detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function RenewalFragment() {
  const items = [
    { c: 'Osprey Physio', d: '19 days', used: 78 },
    { c: 'Northloop Bikes', d: '26 days', used: 112 },
    { c: 'Tallow Candles', d: '41 days', used: 54 },
  ]
  return (
    <div className="rounded-md border border-rule bg-[#fbf9f4] p-4 text-[13px]">
      <div className="mb-3 flex justify-between text-[11px] uppercase tracking-wider text-ink-3">
        <span>Renewals</span>
        <span>Hours used</span>
      </div>
      {items.map((i) => (
        <div key={i.c} className="flex items-center gap-3 border-t border-rule/70 py-2.5">
          <div className="flex-1">
            <div className="font-medium">{i.c}</div>
            <div className="text-ink-3">in {i.d}</div>
          </div>
          <div className="w-28">
            <div className="h-1.5 rounded-full bg-paper-2">
              <div
                className={`h-1.5 rounded-full ${i.used > 100 ? 'bg-signal' : 'bg-moss'}`}
                style={{ width: `${Math.min(i.used, 100)}%` }}
              />
            </div>
          </div>
          <span className={`w-10 text-right font-mono ${i.used > 100 ? 'text-signal' : 'text-ink-2'}`}>{i.used}%</span>
        </div>
      ))}
    </div>
  )
}

function NoteFragment() {
  return (
    <div className="rounded-md border border-rule bg-[#fbf9f4] p-4 text-[13px]">
      <div className="mb-3 text-[11px] uppercase tracking-wider text-ink-3">Harbor &amp; Pine · Pinned</div>
      <ol className="space-y-3 border-l border-rule pl-4">
        <li>
          <div className="font-mono text-[11px] text-ink-3">Mar 4 · Maya A.</div>
          <div className="text-ink-2">Agreed: two rounds of packaging revisions, not three. Dana signed off on call.</div>
        </li>
        <li>
          <div className="font-mono text-[11px] text-ink-3">Feb 19 · Jonah T.</div>
          <div className="text-ink-2">They hate green. Like, really hate it. Do not show green.</div>
        </li>
      </ol>
    </div>
  )
}

function ForecastFragment() {
  const months = [
    { m: 'Jan', p: 38, r: 22 },
    { m: 'Feb', p: 52, r: 24 },
    { m: 'Mar', p: 30, r: 27 },
    { m: 'Apr', p: 61, r: 27 },
    { m: 'May', p: 44, r: 31 },
  ]
  return (
    <div className="rounded-md border border-rule bg-[#fbf9f4] p-4 text-[13px]">
      <div className="mb-4 flex items-center justify-between text-[11px] uppercase tracking-wider text-ink-3">
        <span>Weighted forecast ($k)</span>
        <span className="flex gap-3 normal-case tracking-normal">
          <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-ink" />Projects</span>
          <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-ochre" />Retainers</span>
        </span>
      </div>
      <div className="flex h-36 items-end gap-4">
        {months.map((x) => (
          <div key={x.m} className="flex flex-1 flex-col items-center gap-2">
            <div className="flex w-full flex-col justify-end" style={{ height: '7.5rem' }}>
              <div className="w-full rounded-t-sm bg-ink" style={{ height: `${x.p * 1.1}%` }} title={`Projects $${x.p}k`} />
              <div className="w-full bg-ochre" style={{ height: `${x.r * 1.1}%` }} title={`Retainers $${x.r}k`} />
            </div>
            <span className="font-mono text-[11px] text-ink-3">{x.m}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function HandoffFragment() {
  return (
    <div className="rounded-md border border-rule bg-[#fbf9f4] p-4 text-[13px]">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-wider text-ink-3">Handoff brief · Kettle &amp; Vine</span>
        <span className="rounded bg-moss/15 px-1.5 py-0.5 text-[11px] font-medium text-moss">Signed</span>
      </div>
      <dl className="grid grid-cols-[88px_1fr] gap-x-3 gap-y-2">
        <dt className="text-ink-3">Budget</dt>
        <dd className="font-mono">$11,200 · 3 phases</dd>
        <dt className="text-ink-3">Contacts</dt>
        <dd>Sam Reyes (decides), Lou Hart (approves copy)</dd>
        <dt className="text-ink-3">Watch out</dt>
        <dd className="text-signal">Hard launch date: Apr 12. No slack in the schedule.</dd>
      </dl>
      <div className="mt-4 flex gap-2 border-t border-rule pt-3 font-mono text-[11px] text-ink-3">
        <span>→ Asana project created</span>
        <span>→ #kettle-vine</span>
      </div>
    </div>
  )
}

function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
      <div className="mb-16 max-w-2xl">
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-ink-3">How it works</p>
        <h2 className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
          Four things, done properly. Nothing you’ll need a consultant to configure.
        </h2>
      </div>

      <div className="divide-y divide-rule border-y border-rule">
        {features.map((f, i) => (
          <article key={f.n} className="grid gap-8 py-12 md:grid-cols-12">
            <div className="font-mono text-sm text-signal md:col-span-1">{f.n}</div>
            <div className="md:col-span-6">
              <h3 className="font-serif text-2xl leading-snug sm:text-[1.7rem]">{f.title}</h3>
              <p className="mt-4 max-w-xl leading-relaxed text-ink-2">{f.body}</p>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-3">
                {f.aside.map((a) => (
                  <li key={a} className="before:mr-2 before:text-ink/40 before:content-['—']">{a}</li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-5">
              {i === 0 && <ForecastFragment />}
              {i === 1 && <RenewalFragment />}
              {i === 2 && <NoteFragment />}
              {i === 3 && <HandoffFragment />}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function Quote() {
  return (
    <section className="bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <blockquote className="max-w-4xl">
          <p className="font-serif text-3xl leading-[1.25] font-normal sm:text-[2.6rem]">
            “We lost a $60k retainer because the renewal date lived in my head and I was on holiday. Since Docket, we
            haven’t been surprised by a renewal once — and our account leads finally own their clients.”
          </p>
          <footer className="mt-10 flex items-center gap-4 text-sm">
            <span className="inline-grid h-10 w-10 place-items-center rounded-full bg-signal font-mono text-xs">PO</span>
            <span>
              <span className="block font-medium">Priya Okafor</span>
              <span className="text-paper/60">Founder, Northside Creative · 14 people</span>
            </span>
          </footer>
        </blockquote>

        <dl className="mt-20 grid gap-8 border-t border-paper/15 pt-10 sm:grid-cols-3">
          {[
            ['1 afternoon', 'median setup time for a team under 15'],
            ['$0', 'for guests, freelancers and contractors'],
            ['2 people', 'in our support team. You’ll talk to one of them.'],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="font-serif text-4xl">{k}</dt>
              <dd className="mt-2 max-w-[16rem] text-sm text-paper/60">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

function Pricing() {
  const [yearly, setYearly] = useState(true)
  const plans = [
    {
      name: 'Studio',
      who: 'Up to 10 team members',
      monthly: 49,
      items: ['Unlimited clients and deals', 'Renewal tracking and reminders', 'Email forwarding to client records', 'CSV, HubSpot and Pipedrive import', 'Unlimited free guests'],
    },
    {
      name: 'Agency',
      who: 'Up to 40 team members',
      monthly: 119,
      items: ['Everything in Studio', 'Hours sync: Harvest, Toggl, Clockify', 'Handoffs to Asana, Linear, ClickUp', 'Xero and QuickBooks sync', 'Permissions by client'],
      featured: true,
    },
  ]
  const price = (m: number) => (yearly ? Math.round(m * 0.8) : m)

  return (
    <section id="pricing" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-ink-3">Pricing</p>
          <h2 className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">One price for the whole studio.</h2>
          <p className="mt-4 text-ink-2">No per-seat maths. No “contact sales” for features you need on day one.</p>
        </div>
        <div className="inline-flex rounded-full border border-ink/20 p-1 text-sm" role="group" aria-label="Billing period">
          {[
            ['Monthly', false],
            ['Yearly · save 20%', true],
          ].map(([label, val]) => (
            <button
              key={label as string}
              onClick={() => setYearly(val as boolean)}
              aria-pressed={yearly === val}
              className={`rounded-full px-4 py-1.5 transition-colors ${yearly === val ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'}`}
            >
              {label as string}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`flex flex-col rounded-lg border p-8 ${p.featured ? 'border-ink bg-[#fbf9f4]' : 'border-rule'}`}
          >
            <div className="flex items-baseline justify-between">
              <h3 className="font-serif text-2xl">{p.name}</h3>
              <span className="text-sm text-ink-3">{p.who}</span>
            </div>
            <div className="mt-6 flex items-baseline gap-2">
              <span className="font-serif text-6xl tracking-tight">${price(p.monthly)}</span>
              <span className="text-ink-3">/ month{yearly && ', billed yearly'}</span>
            </div>
            <ul className="mt-8 flex-1 space-y-3 border-t border-rule pt-6 text-[15px] text-ink-2">
              {p.items.map((it) => (
                <li key={it} className="flex gap-3">
                  <span aria-hidden className="text-moss">✓</span>
                  {it}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Button href="#" variant={p.featured ? 'solid' : 'line'}>Start 14-day trial</Button>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-ink-3">
        Bigger than 40? You’ve probably outgrown us, and that’s a good problem.{' '}
        <a href="#" className="underline decoration-rule underline-offset-4 hover:decoration-ink">Talk to us anyway.</a>
      </p>
    </section>
  )
}

function Faq() {
  return (
    <section id="faq" className="border-t border-rule">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 sm:px-8 md:grid-cols-[minmax(0,320px)_1fr]">
        <h2 className="font-serif text-4xl leading-tight tracking-tight">Questions agencies ask us</h2>
        <div className="divide-y divide-rule border-y border-rule">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden className="mt-1 font-mono text-ink-3 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-2xl leading-relaxed text-ink-2">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Closing() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
      <div className="rounded-lg bg-signal px-8 py-16 text-paper sm:px-14">
        <h2 className="max-w-3xl font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
          Import your spreadsheet this afternoon. Know your renewals by tonight.
        </h2>
        <div className="mt-10 flex flex-wrap items-center gap-5">
          <a href="#" className="inline-flex rounded-full bg-paper px-6 py-3 font-medium text-ink transition-colors hover:bg-ink hover:text-paper">
            Try Docket free
          </a>
          <span className="text-paper/80">14 days · no card · cancel from settings</span>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 text-sm text-ink-3 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Wordmark className="text-xl text-ink" />
          <span>Made by a small team, for small teams.</span>
        </div>
        <nav className="flex flex-wrap gap-6">
          <a href="#" className="hover:text-ink">Changelog</a>
          <a href="#" className="hover:text-ink">Security</a>
          <a href="#" className="hover:text-ink">Privacy</a>
          <a href="#" className="hover:text-ink">Status</a>
          <a href="#" className="hover:text-ink">hello@docket.example</a>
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
        <Replaces />
        <HowItWorks />
        <Quote />
        <Pricing />
        <Faq />
        <Closing />
      </main>
      <Footer />
    </>
  )
}
