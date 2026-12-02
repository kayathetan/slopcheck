import { Scorecard } from './Scorecard'

const steps = [
  {
    title: 'Describe the job as work',
    body: 'Pick the two or three things the person will actually do in their first month. Tryout turns them into a short task and a four-point rubric you can edit.',
  },
  {
    title: 'Every applicant gets the same task',
    body: 'Instead of a CV upload, people apply by doing 20 to 40 minutes of the real work. No account, no personality quiz, no timer games.',
  },
  {
    title: 'Three reviewers score it blind',
    body: 'Reviewers see the answer and the rubric. Names, photos, schools and employers stay hidden, and no one sees another reviewer’s score until all three are in.',
  },
  {
    title: 'You get a shortlist with reasons',
    body: 'Candidates are ranked by combined score, with the reviewers’ notes attached. When reviewers disagree by more than a point, Tryout flags it for a conversation.',
  },
]

const hidden = ['Name and photo', 'School and degree', 'Current and past employers', 'Age, gaps and dates', 'Location and visa status']
const shown = ['Their answer to the task', 'Your rubric, with anchors for each score', 'Time they spent', 'Questions they asked you']

const faqs = [
  {
    q: 'Won’t a task put good people off applying?',
    a: 'Fewer people apply, and more of the right ones finish. Across roles on Tryout last year, 61% of people who opened a task submitted it. Keep it under 40 minutes and say exactly what it’s for, and completion holds up.',
  },
  {
    q: 'Can candidates use AI to answer?',
    a: 'Yes, if you allow it, and the task tells them either way. Most teams write tasks that need context only the candidate has seen, such as a sample ticket or a messy spreadsheet, so a generic answer scores low on the rubric anyway.',
  },
  {
    q: 'Does it work with our applicant tracking system?',
    a: 'Tryout syncs shortlisted candidates and their scores to Greenhouse, Lever, Ashby and Workable. Declined candidates get a short note with their score on each criterion, if you turn that on.',
  },
  {
    q: 'What roles does this suit?',
    a: 'Anything where the work can be sampled in under an hour: support, sales development, operations, analytics, writing, design and most engineering roles. It’s a poor fit for very senior roles, where the real test is a conversation.',
  },
]

function Logo() {
  return (
    <a href="#top" className="wide flex items-center gap-2 text-lg font-extrabold tracking-tight">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <rect x="1" y="1" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" />
        <rect x="5" y="6" width="12" height="3.5" fill="currentColor" />
        <path d="M5 15 l3 3 l9 -9" fill="none" stroke="#2f7a4d" strokeWidth="2.4" />
      </svg>
      Tryout
    </a>
  )
}

export default function App() {
  return (
    <div id="top" className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-sheet focus:px-3 focus:py-2">
        Skip to content
      </a>

      <header className="mx-auto flex max-w-[1180px] items-center justify-between gap-6 px-5 py-5 sm:px-8">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-6 text-[0.95rem]">
          <a href="#how" className="hidden hover:underline underline-offset-4 md:inline">How it works</a>
          <a href="#blind" className="hidden hover:underline underline-offset-4 md:inline">Blind review</a>
          <a href="#pricing" className="hidden hover:underline underline-offset-4 md:inline">Pricing</a>
          <a href="#signin" className="hover:underline underline-offset-4">Sign in</a>
          <a href="#start" className="bg-ink px-4 py-2 font-semibold text-sheet hover:bg-ink/85">
            Post a role
          </a>
        </nav>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="mx-auto grid max-w-[1180px] gap-12 px-5 pt-10 pb-20 sm:px-8 lg:grid-cols-[1fr_minmax(0,520px)] lg:gap-16 lg:pt-16 lg:pb-28">
          <div className="max-w-[34rem] lg:pt-6">
            <h1 className="wide text-[2.6rem] font-extrabold leading-[1.02] tracking-[-0.02em] sm:text-[3.4rem] lg:text-[3.9rem]">
              Read the work before you read the CV.
            </h1>
            <p className="mt-6 max-w-[30rem] text-lg leading-relaxed text-ink-soft">
              Tryout screens applicants with a short task from the real job. Your team scores each answer blind,
              against a rubric you set, and gets a shortlist of people who can already do the work.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href="#start" className="bg-ink px-5 py-3 font-semibold text-sheet hover:bg-ink/85">
                Post your first role free
              </a>
              <a href="#how" className="font-semibold underline underline-offset-4">
                See how screening works
              </a>
            </div>
            <p className="mt-10 max-w-[28rem] border-t border-rule pt-4 text-sm text-ink-soft">
              Try it: this is a real answer from a support hiring round. Score it the way a reviewer would.
            </p>
          </div>

          <Scorecard />
        </section>

        {/* How it works */}
        <section id="how" className="border-t border-ink/15 bg-sheet">
          <div className="mx-auto max-w-[1180px] px-5 py-20 sm:px-8 lg:py-24">
            <h2 className="wide max-w-[24ch] text-3xl font-extrabold leading-tight tracking-[-0.015em] sm:text-4xl">
              From job post to shortlist in about a week
            </h2>
            <ol className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, i) => (
                <li key={s.title} className="border-t-2 border-ink pt-4">
                  <span className="narrow text-4xl font-bold leading-none text-ink/30" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3 className="mt-3 text-lg font-bold leading-snug">{s.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Blind review */}
        <section id="blind" className="bg-ink text-sheet">
          <div className="mx-auto grid max-w-[1180px] gap-14 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,26rem)_1fr] lg:py-24">
            <div>
              <h2 className="wide text-3xl font-extrabold leading-tight tracking-[-0.015em] sm:text-4xl">
                Reviewers only see what the job needs
              </h2>
              <p className="mt-5 leading-relaxed text-sheet/75">
                A familiar school or a big-name employer pulls scores up, even for reviewers who know better.
                So Tryout takes them off the page until after the decision. Once a candidate advances, you see
                everything as usual.
              </p>
            </div>

            <div className="grid gap-10 sm:grid-cols-2">
              <div>
                <h3 className="text-base font-semibold text-sheet/70">Hidden during review</h3>
                <ul className="mt-4 space-y-3">
                  {hidden.map((h) => (
                    <li key={h} className="flex items-center gap-3">
                      <span className="h-4 w-14 shrink-0 bg-sheet/85" aria-hidden="true" />
                      <span className="text-sheet/60 line-through decoration-sheet/40">{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-base font-semibold text-sheet/70">Shown during review</h3>
                <ul className="mt-4 space-y-3">
                  {shown.map((s) => (
                    <li key={s} className="flex items-center gap-3">
                      <span className="h-4 w-14 shrink-0 bg-mark" aria-hidden="true" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Evidence */}
        <section className="mx-auto max-w-[1180px] px-5 py-20 sm:px-8 lg:py-24">
          <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
            <figure>
              <blockquote className="wide text-2xl font-semibold leading-snug tracking-[-0.01em] sm:text-[1.75rem]">
                “We used to skim 600 CVs for a support role and still hire on gut. Now we read 90 answers, and
                the two people we hired last spring came from retail and a call centre. They’re our best
                agents by customer rating.”
              </blockquote>
              <figcaption className="mt-6 text-[0.95rem]">
                <span className="font-semibold">Marisol Venter</span>
                <span className="text-ink-soft">, head of support at Fieldbook</span>
              </figcaption>
            </figure>

            <div>
              <h2 className="text-lg font-bold">Fieldbook’s support hiring, before and after</h2>
              <table className="mt-4 w-full border-collapse text-left text-[0.95rem]">
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th scope="col" className="py-2 pr-4 font-semibold"><span className="sr-only">Measure</span></th>
                    <th scope="col" className="py-2 pr-4 font-semibold text-ink-soft">CV screen</th>
                    <th scope="col" className="py-2 font-semibold">With Tryout</th>
                  </tr>
                </thead>
                <tbody className="narrow tabular-nums">
                  {[
                    ['Applications per role', '612', '94'],
                    ['Recruiter hours to shortlist', '31', '6'],
                    ['Days from post to shortlist', '19', '8'],
                    ['Hires still in role at one year', '5 of 9', '8 of 9'],
                  ].map(([m, a, b]) => (
                    <tr key={m} className="border-b border-rule">
                      <th scope="row" className="py-3 pr-4 font-normal" style={{ fontStretch: '100%', fontVariationSettings: '"wdth" 100' }}>{m}</th>
                      <td className="py-3 pr-4 text-lg text-ink-soft">{a}</td>
                      <td className="py-3 text-lg font-bold">{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-sm text-ink-soft">Two hiring rounds each, 2024 and 2025. Shared with Fieldbook’s permission.</p>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-t border-ink/15 bg-sheet">
          <div className="mx-auto max-w-[1180px] px-5 py-20 sm:px-8 lg:py-24">
            <h2 className="wide text-3xl font-extrabold leading-tight tracking-[-0.015em] sm:text-4xl">Pricing</h2>
            <p className="mt-3 max-w-[38rem] text-ink-soft">
              Pay for open roles, not seats. Invite as many reviewers as you like on every plan.
            </p>

            <div className="mt-12 grid border-y-2 border-ink md:grid-cols-3">
              {[
                {
                  name: 'First role',
                  price: 'Free',
                  unit: 'one open role, up to 100 applicants',
                  points: ['Task and rubric builder', 'Blind review for three reviewers', 'Shortlist export'],
                  cta: 'Post a role',
                  primary: false,
                },
                {
                  name: 'Per role',
                  price: '$190',
                  unit: 'per open role, per month',
                  points: ['Unlimited applicants', 'Reviewer disagreement flags', 'ATS sync', 'Scored feedback to declined candidates'],
                  cta: 'Start with one role',
                  primary: true,
                },
                {
                  name: 'Hiring team',
                  price: '$1,400',
                  unit: 'per month, unlimited roles',
                  points: ['Everything in Per role', 'Shared task library', 'Adverse impact reports', 'SSO and audit log'],
                  cta: 'Talk to us',
                  primary: false,
                },
              ].map((p, i) => (
                <div
                  key={p.name}
                  className={`flex flex-col px-0 py-8 md:px-8 ${i > 0 ? 'border-t border-rule md:border-t-0 md:border-l' : 'md:pl-0'} ${i === 2 ? 'md:pr-0' : ''}`}
                >
                  <h3 className="text-lg font-bold">{p.name}</h3>
                  <p className="mt-4">
                    <span className="wide text-4xl font-extrabold tracking-[-0.02em]">{p.price}</span>
                  </p>
                  <p className="mt-1 text-sm text-ink-soft">{p.unit}</p>
                  <ul className="mt-6 flex-1 space-y-2 text-[0.95rem]">
                    {p.points.map((pt) => (
                      <li key={pt} className="flex gap-3">
                        <svg className="mt-[0.4em] shrink-0" width="12" height="10" viewBox="0 0 12 10" aria-hidden="true">
                          <path d="M1 5 l3.5 3.5 L11 1.5" fill="none" stroke="#2f7a4d" strokeWidth="2" />
                        </svg>
                        {pt}
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#start"
                    className={`mt-8 self-start px-5 py-2.5 font-semibold ${
                      p.primary ? 'bg-ink text-sheet hover:bg-ink/85' : 'border border-ink hover:bg-ink/5'
                    }`}
                  >
                    {p.cta}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-[1180px] px-5 py-20 sm:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-16">
            <h2 className="wide text-3xl font-extrabold leading-tight tracking-[-0.015em] sm:text-4xl">
              Questions hiring managers ask us
            </h2>
            <div className="border-t border-ink">
              {faqs.map((f) => (
                <details key={f.q} className="group border-b border-rule">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-lg font-semibold leading-snug">
                    {f.q}
                    <span
                      aria-hidden="true"
                      className="relative mt-[0.35em] h-3.5 w-3.5 shrink-0 before:absolute before:top-1/2 before:left-0 before:h-0.5 before:w-full before:-translate-y-1/2 before:bg-ink after:absolute after:top-0 after:left-1/2 after:h-full after:w-0.5 after:-translate-x-1/2 after:bg-ink after:transition-transform group-open:after:scale-y-0"
                    />
                  </summary>
                  <p className="max-w-[62ch] pb-6 leading-relaxed text-ink-soft">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section id="start" className="border-t-2 border-ink bg-mark">
          <div className="mx-auto flex max-w-[1180px] flex-col gap-8 px-5 py-16 sm:px-8 md:flex-row md:items-end md:justify-between lg:py-20">
            <div>
              <h2 className="wide max-w-[20ch] text-3xl font-extrabold leading-tight tracking-[-0.015em] sm:text-[2.6rem]">
                Your next shortlist could be people who’ve done the work.
              </h2>
              <p className="mt-4 max-w-[36rem] text-ink/80">
                Your first role is free, up to 100 applicants. Setting up the task and rubric takes about half an hour.
              </p>
            </div>
            <a href="#start" className="shrink-0 self-start bg-ink px-6 py-3.5 font-semibold text-sheet hover:bg-ink/85 md:self-auto">
              Post your first role free
            </a>
          </div>
        </section>
      </main>

      <footer className="bg-ink text-sheet/70">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-5 py-10 text-sm sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="text-sheet">
            <Logo />
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#how" className="hover:text-sheet">How it works</a>
            <a href="#pricing" className="hover:text-sheet">Pricing</a>
            <a href="#security" className="hover:text-sheet">Security</a>
            <a href="#candidates" className="hover:text-sheet">For candidates</a>
            <a href="#privacy" className="hover:text-sheet">Privacy</a>
          </nav>
          <p>© 2026 Tryout Labs</p>
        </div>
      </footer>
    </div>
  )
}
