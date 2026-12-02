import Board from "./Board";

const assertions = [
  { label: "Responds with status 200", detail: "Anything else counts as a failure." },
  { label: "Answers in under 400 ms at p95", detail: "Measured across all 14 regions, not just the closest one." },
  { label: "Returns at least one order in data", detail: "A 200 with an empty body still means something is wrong." },
  { label: "Has a TLS certificate valid for 14 more days", detail: "You get a warning two weeks before it expires." },
];

const timeline = [
  { t: "03:12:04", status: "down", text: "Frankfurt gets a 502 from POST /stripe." },
  { t: "03:12:09", status: "down", text: "Virginia and Singapore retry and fail too. Linesman marks it as an outage." },
  { t: "03:12:10", status: "down", text: "Priya, who is on call, gets paged on PagerDuty. #payments gets a Slack message with the response body." },
  { t: "03:12:11", status: "down", text: "status.shopkit.dev switches to “Webhooks delayed”." },
  { t: "03:16:40", status: "degraded", text: "Checks start passing again, but slowly: 412 ms." },
  { t: "03:17:40", status: "up", text: "Two minutes of healthy checks. The incident closes and the status page clears itself." },
] as const;

const dot = { up: "bg-up", degraded: "bg-degraded", down: "bg-down" };

const plans = [
  { name: "Hobby", price: "$0", checks: "10", interval: "3 min", regions: "3", retention: "7 days", seats: "1", cta: "Start free" },
  { name: "Team", price: "$29", checks: "100", interval: "30 s", regions: "14", retention: "90 days", seats: "10", cta: "Start 14-day trial" },
  { name: "Scale", price: "$149", checks: "1,000", interval: "10 s", regions: "14 + private", retention: "1 year", seats: "Unlimited", cta: "Start 14-day trial" },
];

const rows: { key: keyof (typeof plans)[number]; label: string }[] = [
  { key: "checks", label: "Endpoints" },
  { key: "interval", label: "Check interval" },
  { key: "regions", label: "Regions" },
  { key: "retention", label: "History kept" },
  { key: "seats", label: "Team members" },
];

function Logo() {
  return (
    <svg viewBox="0 0 28 28" className="size-7" aria-hidden>
      <rect width="28" height="28" rx="7" className="fill-ink" />
      <path d="M5 16h5l2.5-7 4 12 2.5-5H23" fill="none" stroke="#2e9f6b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="#" className="flex items-center gap-2.5 text-[19px] font-bold tracking-tight">
          <Logo />
          Linesman
        </a>
        <nav className="flex items-center gap-1 text-[15px] font-medium sm:gap-2">
          <a href="#checks" className="hidden rounded-md px-3 py-2 text-muted hover:text-ink sm:block">How it works</a>
          <a href="#pricing" className="hidden rounded-md px-3 py-2 text-muted hover:text-ink sm:block">Pricing</a>
          <a href="#" className="rounded-md px-3 py-2 text-muted hover:text-ink">Sign in</a>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 pt-12 pb-20 sm:px-8 sm:pt-20">
          <h1 className="max-w-[16ch] text-[clamp(2.6rem,7vw,5.25rem)] leading-[0.98] font-extrabold tracking-[-0.035em]">
            Your API broke at 3:12. You knew at 3:12.
          </h1>
          <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <p className="max-w-[46ch] text-[19px] leading-relaxed text-muted">
              Linesman calls each of your endpoints every 30 seconds from 14 regions, checks the
              response is actually right, and pages whoever is on call when it isn&rsquo;t.
            </p>
            <div className="flex shrink-0 flex-wrap gap-3">
              <a href="#pricing" className="rounded-lg bg-ink px-5 py-3 text-[16px] font-semibold text-white hover:bg-[#26324a]">
                Monitor 10 endpoints free
              </a>
              <a href="#" className="rounded-lg border border-rule bg-card px-5 py-3 text-[16px] font-semibold hover:border-muted">
                Read the docs
              </a>
            </div>
          </div>

          <div className="mt-14">
            <Board />
            <p className="mt-3 text-[13px] text-muted">
              A demo board for an example shop. Each bar is one check; taller bars took longer.
            </p>
          </div>
        </section>

        {/* Assertions */}
        <section id="checks" className="border-t border-rule bg-card">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 md:grid-cols-[5fr_7fr] md:gap-16">
            <div>
              <h2 className="text-[clamp(1.9rem,3.6vw,2.6rem)] leading-[1.08] font-bold tracking-[-0.025em]">
                A 200 isn&rsquo;t the same as working.
              </h2>
              <p className="mt-5 max-w-[42ch] text-[17px] leading-relaxed text-muted">
                Ping checks miss the outages that hurt: the empty search result, the payment
                endpoint that takes nine seconds, the certificate nobody renewed. Tell Linesman
                what a good response looks like, and it checks for exactly that.
              </p>
            </div>

            <div className="rounded-xl border border-rule">
              <div className="flex items-baseline gap-3 border-b border-rule px-5 py-4">
                <span className="text-[12px] font-bold text-muted">GET</span>
                <span className="text-[16px] font-semibold">api.shopkit.dev/v1/orders</span>
              </div>
              <ul className="divide-y divide-rule">
                {assertions.map((a) => (
                  <li key={a.label} className="flex gap-4 px-5 py-4">
                    <svg viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0" aria-hidden>
                      <circle cx="10" cy="10" r="10" className="fill-up/15" />
                      <path d="M6 10.5l2.5 2.5L14 7.5" fill="none" stroke="#2e9f6b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div>
                      <div className="text-[16px] font-semibold">{a.label}</div>
                      <div className="text-[15px] text-muted">{a.detail}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Incident timeline */}
        <section className="border-t border-rule">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <h2 className="max-w-[22ch] text-[clamp(1.9rem,3.6vw,2.6rem)] leading-[1.08] font-bold tracking-[-0.025em]">
              What happens in the first five seconds of an outage
            </h2>
            <p className="mt-5 max-w-[56ch] text-[17px] leading-relaxed text-muted">
              Before alerting anyone, Linesman confirms a failure from three regions, so a blip in
              one data centre doesn&rsquo;t wake people up.
            </p>

            <ol className="mt-12 max-w-3xl">
              {timeline.map((e, i) => (
                <li key={e.t} className="grid grid-cols-[5.5rem_1.25rem_1fr] gap-x-4 sm:grid-cols-[6.5rem_1.25rem_1fr]">
                  <time className="pt-[3px] text-[15px] font-semibold text-muted">{e.t}</time>
                  <div className="flex flex-col items-center">
                    <span className={`mt-[7px] size-3 rounded-full ring-4 ring-paper ${dot[e.status]}`} />
                    {i < timeline.length - 1 && <span className="w-px flex-1 bg-rule" />}
                  </div>
                  <p className="pb-7 text-[17px] leading-snug">{e.text}</p>
                </li>
              ))}
            </ol>

            <p className="mt-4 text-[15px] text-muted">
              Alerts go to Slack, PagerDuty, Opsgenie, Microsoft Teams, email, SMS, or any webhook.
            </p>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-t border-rule bg-card">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <h2 className="text-[clamp(1.9rem,3.6vw,2.6rem)] leading-[1.08] font-bold tracking-[-0.025em]">
              Pay for endpoints, not seats
            </h2>
            <p className="mt-5 max-w-[52ch] text-[17px] leading-relaxed text-muted">
              Every plan includes a public status page, all alert channels, and assertions on
              status, headers, body and latency.
            </p>

            <div className="mt-12 overflow-x-auto">
              <table className="w-full min-w-[40rem] border-collapse text-left">
                <thead>
                  <tr>
                    <th className="w-[28%]" />
                    {plans.map((p) => (
                      <th key={p.name} scope="col" className={`px-5 pb-6 align-bottom font-normal ${p.name === "Team" ? "rounded-t-xl bg-paper pt-6" : ""}`}>
                        <div className="text-[17px] font-semibold">{p.name}</div>
                        <div className="mt-1 text-[40px] leading-none font-extrabold tracking-[-0.03em]">
                          {p.price}
                          <span className="ml-1 text-[15px] font-medium tracking-normal text-muted">/month</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.key} className="border-t border-rule">
                      <th scope="row" className="py-4 pr-4 text-[15px] font-medium text-muted">{r.label}</th>
                      {plans.map((p) => (
                        <td key={p.name} className={`px-5 py-4 text-[16px] font-semibold ${p.name === "Team" ? "bg-paper" : ""}`}>
                          {p[r.key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="border-t border-rule">
                    <td />
                    {plans.map((p) => (
                      <td key={p.name} className={`px-5 pt-6 pb-6 ${p.name === "Team" ? "rounded-b-xl bg-paper" : ""}`}>
                        <a
                          href="#"
                          className={`inline-block rounded-lg px-4 py-2.5 text-[15px] font-semibold ${
                            p.name === "Team" ? "bg-ink text-white hover:bg-[#26324a]" : "border border-rule bg-card hover:border-muted"
                          }`}
                        >
                          {p.cta}
                        </a>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Closing */}
        <section className="border-t border-rule">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-20 sm:px-8 md:flex-row md:items-center md:justify-between">
            <h2 className="max-w-[20ch] text-[clamp(1.9rem,3.6vw,2.6rem)] leading-[1.08] font-bold tracking-[-0.025em]">
              Paste a URL. Your first check runs in under a minute.
            </h2>
            <a href="#" className="shrink-0 self-start rounded-lg bg-ink px-5 py-3 text-[16px] font-semibold text-white hover:bg-[#26324a] md:self-auto">
              Monitor 10 endpoints free
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-[14px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-up" aria-hidden />
            <a href="#" className="hover:text-ink">Linesman itself is up</a>
          </div>
          <div className="flex gap-5">
            <a href="#" className="hover:text-ink">Docs</a>
            <a href="#" className="hover:text-ink">Changelog</a>
            <a href="#" className="hover:text-ink">Security</a>
            <a href="#" className="hover:text-ink">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
