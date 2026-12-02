import { Scorecard } from './components/Scorecard'

const nav = [
  { href: '#how', label: 'How it works' },
  { href: '#fairness', label: 'Fairness' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#faq', label: 'FAQ' },
]

function Logo() {
  return (
    <a href="#" className="flex items-center gap-2" aria-label="Plumb home">
      <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true">
        <line x1="9" y1="0" x2="9" y2="11" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 11 L15 16 L9 22 L3 16 Z" fill="currentColor" />
      </svg>
      <span className="font-serif text-2xl leading-none tracking-tight">Plumb</span>
    </a>
  )
}

function Header() {
  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Logo />
        <nav aria-label="Main" className="hidden gap-8 text-sm text-ink-2 md:flex">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className="hover:text-ink">
              {n.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-4 text-sm">
          <a href="#" className="hidden text-ink-2 hover:text-ink sm:inline">
            Sign in
          </a>
          <a href="#start" className="rounded-sm bg-ink px-4 py-2 text-paper hover:bg-ink-2">
            Start a role
          </a>
        </div>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl gap-14 px-6 pt-16 pb-20 md:pt-24 lg:grid-cols-[1.05fr_1fr] lg:items-center">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-clay">Structured screening</p>
        <h1 className="mt-5 font-serif text-5xl leading-[1.02] tracking-tight md:text-[4.25rem]">
          Read every application.
          <br />
          <em className="text-ink-2">Interview the right ten.</em>
        </h1>
        <p className="mt-7 max-w-lg text-lg leading-relaxed text-ink-2">
          Plumb scores each applicant against the rubric your team wrote, and quotes the evidence
          behind every score. Your reviewers stop skimming résumés and start reading what candidates
          can actually do.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a
            href="#start"
            className="rounded-sm bg-moss px-5 py-3 text-paper transition-colors hover:bg-ink"
          >
            Screen your first role free
          </a>
          <a href="#how" className="text-ink underline decoration-rule underline-offset-4 hover:decoration-ink">
            See how a score is made
          </a>
        </div>
        <p className="mt-6 text-sm text-ink-3">No card required. One open role free, forever.</p>
      </div>
      <div className="lg:pl-6">
        <Scorecard />
        <p className="mt-3 text-center font-mono text-[11px] text-ink-3">
          Click a criterion to see the quoted evidence.
        </p>
      </div>
    </section>
  )
}

function Ledger() {
  const rows = [
    ['Applicants per role', '180–600', 'typical for a remote engineering opening'],
    ['Seconds spent per résumé', '~7', 'when reviewers skim by hand'],
    ['Minutes per Plumb record', '2–3', 'to read evidence and decide'],
  ]
  return (
    <section aria-label="The problem in numbers" className="border-y border-rule bg-paper-2/60">
      <dl className="mx-auto grid max-w-6xl divide-y divide-rule px-6 md:grid-cols-3 md:divide-x md:divide-y-0">
        {rows.map(([label, value, note]) => (
          <div key={label} className="py-8 md:px-8 md:first:pl-0">
            <dt className="text-sm text-ink-2">{label}</dt>
            <dd className="mt-2 font-serif text-5xl tracking-tight">{value}</dd>
            <dd className="mt-2 text-sm text-ink-3">{note}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    {
      n: '01',
      title: 'Write what good looks like',
      body: 'Paste your job description. Plumb drafts four to six criteria with anchored levels — what a 1, 2, 3 and 4 actually sound like. Your hiring team edits until it reads like them.',
      detail: 'Rubric locks once the first applicant is scored, so everyone is judged by the same bar.',
    },
    {
      n: '02',
      title: 'Ask candidates to show, not tell',
      body: 'Applicants answer a short work sample tied to the rubric: a design question, a customer email, a bug to explain. Async, mobile-friendly, 30 to 45 minutes.',
      detail: 'Candidates see the rubric before they start. No hidden criteria.',
    },
    {
      n: '03',
      title: 'Review evidence, then decide',
      body: 'Each response is scored per criterion with the exact sentences that justify it. Identity stays hidden until a person chooses to advance. Every decision is made by a human.',
      detail: 'Disagree with a score? Override it — the change and your reason go in the log.',
    },
  ]
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-8 px-6 py-24">
      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-clay">How it works</p>
        <h2 className="mt-4 font-serif text-4xl leading-tight tracking-tight md:text-5xl">
          A rubric first. A score second. A person last.
        </h2>
      </div>
      <ol className="mt-16 grid gap-px overflow-hidden rounded-sm border border-rule bg-rule md:grid-cols-3">
        {steps.map((s) => (
          <li key={s.n} className="flex flex-col bg-paper p-8">
            <span className="font-mono text-sm text-ink-3">{s.n}</span>
            <h3 className="mt-6 font-serif text-2xl leading-snug">{s.title}</h3>
            <p className="mt-4 mb-6 leading-relaxed text-ink-2">{s.body}</p>
            <p className="mt-auto border-t border-rule pt-4 text-sm text-ink-3">
              {s.detail}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Fairness() {
  const wont = [
    ['Analyse faces, voices or video', 'We don’t collect them at the screening stage.'],
    ['Reject anyone automatically', 'Plumb suggests. Only a reviewer can advance or decline.'],
    ['Rank by school or past employer', 'Those fields are hidden from scoring entirely.'],
    ['Run personality tests', 'We score work against criteria you can defend.'],
  ]
  const audit = [
    { group: 'Group A', applied: 214, advanced: 41, ratio: 1.0 },
    { group: 'Group B', applied: 167, advanced: 30, ratio: 0.94 },
    { group: 'Group C', applied: 58, advanced: 8, ratio: 0.72 },
  ]
  return (
    <section id="fairness" className="scroll-mt-8 bg-ink text-paper">
      <div className="mx-auto grid max-w-6xl gap-16 px-6 py-24 lg:grid-cols-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-clay-soft">Fairness</p>
          <h2 className="mt-4 font-serif text-4xl leading-tight tracking-tight md:text-5xl">
            What Plumb won’t do is the point.
          </h2>
          <p className="mt-6 max-w-md leading-relaxed text-paper/70">
            Screening tools have earned their reputation. We built Plumb around the methods that
            hold up in research — structured criteria, work samples, blind review — and left out
            everything else.
          </p>
          <ul className="mt-10 divide-y divide-paper/15 border-y border-paper/15">
            {wont.map(([title, body]) => (
              <li key={title} className="flex gap-4 py-4">
                <span aria-hidden="true" className="mt-0.5 font-mono text-clay-soft">
                  ✕
                </span>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="mt-1 text-sm text-paper/60">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:pt-24">
          <div className="rounded-sm border border-paper/20 bg-paper/[0.03]">
            <div className="flex items-center justify-between border-b border-paper/15 px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-paper/50">
              <span>Stage audit · Screen → Interview</span>
              <span>Last 90 days</span>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="font-mono text-[11px] uppercase tracking-wider text-paper/50">
                <tr>
                  <th className="px-5 py-3 font-normal">Self-reported group</th>
                  <th className="px-3 py-3 text-right font-normal">Applied</th>
                  <th className="px-3 py-3 text-right font-normal">Advanced</th>
                  <th className="px-5 py-3 text-right font-normal">Impact ratio</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {audit.map((r) => {
                  const flagged = r.ratio < 0.8
                  return (
                    <tr key={r.group} className="border-t border-paper/10">
                      <td className="px-5 py-3 font-sans">{r.group}</td>
                      <td className="px-3 py-3 text-right text-paper/70">{r.applied}</td>
                      <td className="px-3 py-3 text-right text-paper/70">{r.advanced}</td>
                      <td className={`px-5 py-3 text-right ${flagged ? 'text-clay-soft' : ''}`}>
                        {r.ratio.toFixed(2)}
                        {flagged && <span className="ml-2 rounded-sm bg-clay px-1.5 py-0.5 text-[10px] text-paper">REVIEW</span>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="border-t border-paper/15 px-5 py-4 text-sm leading-relaxed text-paper/60">
              Group C falls below the four-fifths threshold. Plumb flags it and shows which rubric
              criterion is driving the gap, so you can fix the question — not just the number.
            </p>
          </div>
          <p className="mt-4 text-sm text-paper/50">
            Demographic data is optional for candidates, stored separately, and never visible to
            reviewers. Exportable for NYC Local Law 144 and EU AI Act documentation.
          </p>
        </div>
      </div>
    </section>
  )
}

function Candidates() {
  return (
    <section className="mx-auto grid max-w-6xl gap-14 px-6 py-24 lg:grid-cols-[1fr_1.1fr] lg:items-center">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-clay">For candidates</p>
        <h2 className="mt-4 font-serif text-4xl leading-tight tracking-tight md:text-5xl">
          Everyone who applies hears back.
        </h2>
        <p className="mt-6 max-w-md leading-relaxed text-ink-2">
          When a reviewer decides, the candidate gets a short note on where they were strongest,
          drawn from the same rubric. It takes your team zero extra time, and it’s the reason
          applicants finish the work sample.
        </p>
      </div>
      <figure className="rounded-sm border border-rule bg-[#fbf9f4] p-7 md:p-9">
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-3">
          To: applicant · Re: Backend Engineer, Payments
        </p>
        <blockquote className="mt-5 space-y-4 font-serif text-lg leading-relaxed text-ink-2">
          <p>Thanks for the time you put into the work sample.</p>
          <p>
            The team won’t be moving forward this round. Your strongest answer was on failure
            handling — the idempotency-key explanation was exactly what we look for. The gap was in
            explaining the design to a non-technical audience.
          </p>
          <p>We’d welcome another application for future roles.</p>
        </blockquote>
        <figcaption className="mt-6 border-t border-rule pt-4 text-sm text-ink-3">
          Drafted from the rubric, sent only after a reviewer approves it.
        </figcaption>
      </figure>
    </section>
  )
}

function Quote() {
  return (
    <section className="border-y border-rule">
      <figure className="mx-auto max-w-4xl px-6 py-20 text-center">
        <blockquote className="font-serif text-3xl leading-snug tracking-tight md:text-4xl">
          “We used to argue about whether someone ‘felt senior.’ Now we argue about whether their
          answer hit level three on reasoning — and that argument actually ends.”
        </blockquote>
        <figcaption className="mt-8 text-sm text-ink-3">
          Head of Engineering, a 140-person fintech · 3 roles filled with Plumb
        </figcaption>
      </figure>
    </section>
  )
}

function Pricing() {
  const plans = [
    {
      name: 'Single role',
      price: '$0',
      per: 'forever',
      blurb: 'For a founder making a first hire.',
      items: ['1 open role at a time', 'Unlimited applicants', 'Rubric builder and work samples', 'Candidate feedback notes'],
      cta: 'Start free',
      featured: false,
    },
    {
      name: 'Team',
      price: '$149',
      per: 'per open role / month',
      blurb: 'Pay for roles you’re hiring for, not seats.',
      items: [
        'Unlimited reviewers',
        'Stage-by-stage adverse impact audit',
        'Calibration: compare reviewer scoring',
        'Greenhouse, Lever and Ashby sync',
      ],
      cta: 'Start a 30-day trial',
      featured: true,
    },
  ]
  return (
    <section id="pricing" className="mx-auto max-w-6xl scroll-mt-8 px-6 py-24">
      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-clay">Pricing</p>
        <h2 className="mt-4 font-serif text-4xl leading-tight tracking-tight md:text-5xl">
          Priced per open role. Pause it when you’re not hiring.
        </h2>
      </div>
      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`flex flex-col rounded-sm border p-8 ${p.featured ? 'border-ink bg-[#fbf9f4]' : 'border-rule'}`}
          >
            <div className="flex items-baseline justify-between">
              <h3 className="font-serif text-2xl">{p.name}</h3>
              {p.featured && (
                <span className="font-mono text-[11px] uppercase tracking-wider text-moss">Most teams</span>
              )}
            </div>
            <p className="mt-2 text-sm text-ink-3">{p.blurb}</p>
            <p className="mt-8">
              <span className="font-serif text-5xl tracking-tight">{p.price}</span>
              <span className="ml-2 text-sm text-ink-3">{p.per}</span>
            </p>
            <ul className="mt-8 space-y-3 text-sm text-ink-2">
              {p.items.map((it) => (
                <li key={it} className="flex gap-3">
                  <span aria-hidden="true" className="text-moss">
                    —
                  </span>
                  {it}
                </li>
              ))}
            </ul>
            <a
              href="#start"
              className={`mt-10 rounded-sm px-5 py-3 text-center text-sm transition-colors ${
                p.featured ? 'bg-ink text-paper hover:bg-moss' : 'border border-ink/30 hover:border-ink'
              }`}
            >
              {p.cta}
            </a>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-ink-3">
        Hiring at volume or need SSO, a DPA and a third-party bias audit?{' '}
        <a href="#" className="text-ink underline decoration-rule underline-offset-4 hover:decoration-ink">
          Talk to us about Enterprise
        </a>
        .
      </p>
    </section>
  )
}

function FAQ() {
  const qs = [
    [
      'Is the scoring done by AI?',
      'A language model reads each response and proposes a score per criterion, with the quoted sentences that support it. It cannot see names, photos, schools or employers. A reviewer reads that evidence and makes every advance or decline decision.',
    ],
    [
      'What if the model scores someone wrong?',
      'Override it. Overrides are logged with a reason, and Plumb shows you which criteria get overridden most often — usually a sign the rubric anchor needs rewording.',
    ],
    [
      'Won’t candidates drop out if we add a work sample?',
      'Some will. In our customers’ data, completion sits around 70% when the sample is under 45 minutes and the rubric is shown upfront. The ones who finish are the ones you wanted to talk to.',
    ],
    [
      'Does it replace our applicant tracking system?',
      'No. Plumb sits between “applied” and “phone screen.” Candidates and decisions sync back to Greenhouse, Lever or Ashby.',
    ],
    [
      'Where is candidate data stored?',
      'In the EU or US, your choice. Responses are deleted 12 months after a role closes unless the candidate opts in to be considered for future roles. We never train models on your candidates’ answers.',
    ],
  ]
  return (
    <section id="faq" className="scroll-mt-8 border-t border-rule">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-24 lg:grid-cols-[1fr_2fr]">
        <h2 className="font-serif text-4xl leading-tight tracking-tight">Questions hiring teams ask</h2>
        <div className="border-t border-rule">
          {qs.map(([q, a]) => (
            <details key={q} className="group border-b border-rule">
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-lg">
                {q}
                <span
                  aria-hidden="true"
                  className="faq-mark font-mono text-xl text-ink-3 transition-transform"
                >
                  +
                </span>
              </summary>
              <p className="max-w-2xl pb-6 leading-relaxed text-ink-2">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Start() {
  return (
    <section id="start" className="scroll-mt-8 bg-moss text-paper">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <h2 className="max-w-3xl font-serif text-4xl leading-tight tracking-tight md:text-6xl">
          Your next opening will get hundreds of applicants. Read them all.
        </h2>
        <form
          className="mt-10 flex max-w-lg flex-col gap-3 sm:flex-row"
          onSubmit={(e) => e.preventDefault()}
        >
          <label htmlFor="email" className="sr-only">
            Work email
          </label>
          <input
            id="email"
            type="email"
            required
            placeholder="you@company.com"
            className="min-w-0 flex-1 rounded-sm border border-paper/30 bg-transparent px-4 py-3 text-paper placeholder:text-paper/50 focus:border-paper focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-sm bg-paper px-5 py-3 text-ink transition-colors hover:bg-paper-2"
          >
            Screen a role free
          </button>
        </form>
        <p className="mt-4 text-sm text-paper/60">Set up takes about 20 minutes, most of it editing your rubric.</p>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 text-sm text-ink-3 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-4 text-ink">
        <Logo />
      </div>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
        <a href="#" className="hover:text-ink">Bias audit methodology</a>
        <a href="#" className="hover:text-ink">Security</a>
        <a href="#" className="hover:text-ink">Privacy</a>
        <a href="#" className="hover:text-ink">Candidate rights</a>
      </nav>
      <p>© 2026 Plumb Labs</p>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Ledger />
        <HowItWorks />
        <Fairness />
        <Candidates />
        <Quote />
        <Pricing />
        <FAQ />
        <Start />
      </main>
      <Footer />
    </>
  )
}
