import { useState } from 'react'

export function Logo() {
  return (
    <a href="#" className="flex items-center gap-2 font-semibold tracking-tight">
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
        <rect width="24" height="24" rx="5" className="fill-ink" />
        <path d="M4 13h4l2-5 3 9 2-6h5" fill="none" stroke="#f4f1ea" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      lastping
    </a>
  )
}

export function Nav() {
  return (
    <header className="sticky top-0 z-20 border-b border-rule bg-paper/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm text-ink-2 md:flex">
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#incident" className="hover:text-ink">Alerting</a>
          <a href="#pricing" className="hover:text-ink">Pricing</a>
          <a href="#faq" className="hover:text-ink">FAQ</a>
          <a href="#" className="hover:text-ink">Docs</a>
        </nav>
        <div className="flex items-center gap-4 text-sm">
          <a href="#" className="hidden text-ink-2 hover:text-ink sm:block">Sign in</a>
          <a href="#pricing" className="rounded-md bg-ink px-3.5 py-1.5 font-medium text-paper hover:bg-ink-2">
            Start free
          </a>
        </div>
      </div>
    </header>
  )
}

export function CopyCommand({ cmd }: { cmd: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(cmd)
        setCopied(true)
        setTimeout(() => setCopied(false), 1400)
      }}
      className="group flex items-center gap-3 rounded-md border border-rule bg-paper-2/60 px-4 py-2.5 font-mono text-sm hover:border-ink"
    >
      <span className="text-mute">$</span>
      <span>{cmd}</span>
      <span className="ml-2 text-xs text-mute group-hover:text-ink">{copied ? 'copied' : 'copy'}</span>
    </button>
  )
}

const STATS = [
  ['30s', 'default check interval, 10s on Team'],
  ['18', 'probe regions on 6 continents'],
  ['3 of N', 'regions must agree before anyone is paged'],
  ['41s', 'median time from first failure to alert'],
]

export function Stats() {
  return (
    <section className="border-y border-ink">
      <dl className="mx-auto grid max-w-6xl grid-cols-2 md:grid-cols-4">
        {STATS.map(([k, v], i) => (
          <div key={k} className={`px-5 py-7 ${i > 0 ? 'md:border-l' : ''} ${i % 2 ? 'border-l' : ''} ${i > 1 ? 'border-t md:border-t-0' : ''} border-rule`}>
            <dt className="font-mono text-3xl tracking-tight">{k}</dt>
            <dd className="mt-1 text-sm text-mute">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

const YAML = `# lastping.yml — lives next to your code
monitors:
  - name: charges-api
    request:
      method: POST
      url: https://api.northwind.dev/v1/charges
      headers:
        Authorization: Bearer \${{ secrets.TEST_KEY }}
      body: { amount: 100, currency: "usd" }
    every: 30s
    regions: [iad1, fra1, sin1, gru1]
    assert:
      - status == 201
      - json.$.id matches "^ch_"
      - latency.p95 < 400ms
    alert:
      confirm: 3 regions
      notify: [slack:#payments, pagerduty:payments-oncall]`

function Yaml() {
  return (
    <pre className="overflow-x-auto p-5 font-mono text-[12.5px] leading-6 text-paper/90">
      {YAML.split('\n').map((line, i) => {
        const comment = line.trim().startsWith('#')
        const m = line.match(/^(\s*-?\s*)([\w.]+)(:)(.*)$/)
        return (
          <div key={i} className="flex">
            <span className="mr-5 w-5 select-none text-right text-paper/25">{i + 1}</span>
            {comment ? (
              <span className="text-paper/40">{line}</span>
            ) : m ? (
              <span>
                {m[1]}
                <span className="text-[#8fd3a8]">{m[2]}</span>
                {m[3]}
                <span className="text-[#f2c97d]">{m[4]}</span>
              </span>
            ) : (
              <span className="text-[#f2c97d]">{line}</span>
            )}
          </div>
        )
      })}
    </pre>
  )
}

const STEPS = [
  ['Describe the check', 'Method, headers, body, and what a good response looks like. Assert on status codes, JSON paths, headers, TLS expiry and latency percentiles.'],
  ['Commit it', 'The file is versioned with the code it checks. Reviewers see monitoring changes in the same PR as the endpoint changes.'],
  ['Deploy with your app', 'Run `lastping deploy` in CI. Monitors that no longer exist in the file are paused, so nothing stale keeps paging.'],
]

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-6xl px-5 py-24">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-mute">Monitors as code</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-balance">
            Checks belong in the repo, not in a settings page nobody remembers.
          </h2>
          <ol className="mt-10 space-y-8">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2.5rem_1fr]">
                <span className="font-mono text-sm text-mute">0{i + 1}</span>
                <div>
                  <h3 className="font-semibold">{t}</h3>
                  <p className="mt-1 text-ink-2 leading-relaxed">
                    {d.split('`').map((part, j) =>
                      j % 2 ? (
                        <code key={j} className="rounded bg-paper-2 px-1 py-0.5 font-mono text-[0.85em]">{part}</code>
                      ) : (
                        part
                      ),
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="self-start overflow-hidden rounded-lg border border-ink bg-ink">
          <div className="flex items-center gap-1.5 border-b border-paper/10 px-4 py-2.5">
            <span className="font-mono text-[11px] text-paper/50">lastping.yml</span>
          </div>
          <Yaml />
        </div>
      </div>
    </section>
  )
}

const FEATURES = [
  {
    title: 'Real requests, not pings',
    body: 'Authenticated calls with bodies and headers. Chain steps: log in, take the token, create a resource, delete it.',
  },
  {
    title: 'Quorum before alerts',
    body: 'A single region blipping is a network problem, not an outage. You choose how many regions must agree.',
  },
  {
    title: 'Latency budgets',
    body: 'Alert when p95 drifts past a threshold for five minutes, long before the endpoint actually times out.',
  },
  {
    title: 'Certificates and DNS',
    body: 'Warnings 21 and 7 days before TLS expiry. Notified when a record changes and you did not change it.',
  },
  {
    title: 'Public status pages',
    body: 'Hosted on your domain, updated from the same checks. Subscribers get email and RSS when you post an incident.',
  },
  {
    title: 'Private endpoints',
    body: 'Run a 9 MB agent inside your VPC to check internal services. Results report out; nothing listens in.',
  },
]

export function Features() {
  return (
    <section className="border-t border-rule bg-paper-2/50">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <h2 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance">
          What a health check would do if it understood your API.
        </h2>
        <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="border-t border-ink pt-5">
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-2 text-ink-2 leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

const EVENTS: { t: string; kind: 'down' | 'warn' | 'info' | 'up'; text: string; detail?: string }[] = [
  { t: '03:12:04', kind: 'warn', text: 'POST /v1/charges returned 502 from fra1', detail: 'Retrying from 2 other regions immediately.' },
  { t: '03:12:09', kind: 'warn', text: 'iad1 and sin1 also return 502' },
  { t: '03:12:10', kind: 'down', text: 'Incident opened — 3 of 4 regions failing', detail: 'Response body, headers and a traceroute attached.' },
  { t: '03:12:11', kind: 'info', text: 'Paged payments-oncall via PagerDuty, posted to #payments' },
  { t: '03:14:47', kind: 'info', text: 'Acknowledged by priya@ in Slack' },
  { t: '03:21:30', kind: 'up', text: 'All regions returning 201 — incident resolved', detail: 'Downtime 9m 26s. Status page updated automatically.' },
]

const DOT = { down: 'bg-down', warn: 'bg-warn', info: 'bg-ink', up: 'bg-up' }

export function Incident() {
  return (
    <section id="incident" className="mx-auto max-w-6xl px-5 py-24">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-mute">Alerting</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-balance">
            Seven seconds from the first 502 to a page.
          </h2>
          <p className="mt-5 max-w-md text-lg text-ink-2 leading-relaxed">
            When a check fails, Lastping re-runs it from other regions right away instead of waiting for the next
            interval. Your on-call gets one alert with the evidence attached, not twelve.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2 font-mono text-xs">
            {['Slack', 'PagerDuty', 'Opsgenie', 'Microsoft Teams', 'Discord', 'Email', 'SMS', 'Webhooks'].map((x) => (
              <li key={x} className="rounded-full border border-rule px-3 py-1 text-ink-2">{x}</li>
            ))}
          </ul>
        </div>
        <ol className="relative">
          <span className="absolute left-[5.81rem] top-2 bottom-2 w-px bg-rule" aria-hidden />
          {EVENTS.map((e) => (
            <li key={e.t} className="relative grid grid-cols-[5rem_1.2rem_1fr] items-start gap-2 pb-7 last:pb-0">
              <span className="pt-0.5 font-mono text-xs tabular-nums text-mute">{e.t}</span>
              <span className={`relative z-10 mt-1.5 size-2.5 rounded-full ring-4 ring-paper ${DOT[e.kind]}`} />
              <div>
                <p className={`font-medium ${e.kind === 'down' ? 'text-down' : e.kind === 'up' ? 'text-up' : ''}`}>{e.text}</p>
                {e.detail && <p className="mt-0.5 text-sm text-mute">{e.detail}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

const PLANS = [
  {
    name: 'Hobby',
    price: '$0',
    note: 'forever',
    cta: 'Start free',
    items: ['10 monitors', '3-minute interval', '4 regions', 'Email and Slack alerts', '1 status page'],
  },
  {
    name: 'Team',
    price: '$39',
    note: 'per month',
    cta: 'Start 14-day trial',
    featured: true,
    items: ['100 monitors', '10-second interval', 'All 18 regions', 'PagerDuty, Opsgenie, webhooks', 'Multi-step checks', 'Status page on your domain'],
  },
  {
    name: 'Scale',
    price: '$199',
    note: 'per month',
    cta: 'Talk to us',
    items: ['1,000 monitors', 'Private agents in your VPC', 'SSO and audit log', '13-month data retention', '99.99% uptime SLA'],
  },
]

export function Pricing() {
  return (
    <section id="pricing" className="border-t border-ink">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-4xl font-semibold tracking-tight">Pricing</h2>
          <p className="text-ink-2">Every plan includes unlimited team members. Extra monitors are $0.25 each.</p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {PLANS.map((p) => (
            <div
              key={p.name}
              className={`flex flex-col rounded-lg border p-6 ${
                p.featured ? 'border-ink bg-ink text-paper' : 'border-rule bg-[#fbfaf6]'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{p.name}</h3>
                {p.featured && <span className="font-mono text-[11px] uppercase tracking-wider text-up-soft">Most teams</span>}
              </div>
              <p className="mt-4">
                <span className="text-4xl font-semibold tracking-tight">{p.price}</span>
                <span className={`ml-2 text-sm ${p.featured ? 'text-paper/60' : 'text-mute'}`}>{p.note}</span>
              </p>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                {p.items.map((it) => (
                  <li key={it} className="flex gap-2.5">
                    <svg viewBox="0 0 16 16" className={`mt-0.5 size-4 shrink-0 ${p.featured ? 'text-up-soft' : 'text-up'}`} aria-hidden>
                      <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {it}
                  </li>
                ))}
              </ul>
              <a
                href="#"
                className={`mt-8 rounded-md px-4 py-2.5 text-center text-sm font-medium ${
                  p.featured ? 'bg-paper text-ink hover:bg-white' : 'border border-ink hover:bg-ink hover:text-paper'
                }`}
              >
                {p.cta}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

const FAQ = [
  ['Will your checks show up in my analytics or rate limits?', 'Every request carries a `User-Agent: lastping/2` header and comes from a published list of IPs, so you can exclude or allowlist them.'],
  ['What counts as one monitor?', 'One request definition, regardless of how many regions run it. A multi-step check counts as one monitor per step.'],
  ['Can I import from another tool?', 'The CLI imports from most uptime tools that offer an export or API. Run `lastping import --from <tool>` and review the generated YAML.'],
  ['What happens if Lastping itself goes down?', 'Probes run independently in each region and alert directly. Our own status is at status.lastping.dev, monitored by a separate provider.'],
]

export function Faq() {
  return (
    <section id="faq" className="border-t border-rule">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-24 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-4xl font-semibold tracking-tight">Questions</h2>
        <div className="divide-y divide-rule border-y border-rule">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                {q}
                <span className="font-mono text-mute transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-2xl text-ink-2 leading-relaxed">
                {a.split('`').map((part, j) =>
                  j % 2 ? <code key={j} className="rounded bg-paper-2 px-1 py-0.5 font-mono text-[0.85em]">{part}</code> : part,
                )}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-5 pt-20 pb-10">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <h2 className="max-w-xl text-4xl font-semibold tracking-tight text-balance">
            Add your first monitor in the time it takes to read this sentence.
          </h2>
          <div className="flex flex-wrap gap-3">
            <a href="#pricing" className="rounded-md bg-paper px-5 py-2.5 text-sm font-medium text-ink hover:bg-white">Start free</a>
            <a href="#" className="rounded-md border border-paper/30 px-5 py-2.5 text-sm font-medium hover:border-paper">Read the docs</a>
          </div>
        </div>
        <div className="mt-20 flex flex-col justify-between gap-4 border-t border-paper/15 pt-6 text-sm text-paper/50 sm:flex-row">
          <span className="flex items-center gap-2">
            <span className="inline-block size-2 rounded-full bg-up" /> All systems operational
          </span>
          <div className="flex gap-6">
            <a href="#" className="hover:text-paper">Changelog</a>
            <a href="#" className="hover:text-paper">Status</a>
            <a href="#" className="hover:text-paper">Security</a>
            <a href="#" className="hover:text-paper">Privacy</a>
          </div>
          <span>© 2026 Lastping, Inc.</span>
        </div>
      </div>
    </footer>
  )
}
