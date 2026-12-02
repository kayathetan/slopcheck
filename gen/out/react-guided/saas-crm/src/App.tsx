import Pipeline from "./Pipeline";

const quietList = [
  { name: "Dana Okafor", org: "Marlow & Finch", days: 18 },
  { name: "Theo Lindqvist", org: "Ostra Dental", days: 13 },
  { name: "Priya Raman", org: "Halden Coffee", days: 2 },
];

const renewals = [
  { client: "Ostra Dental", what: "SEO retainer", date: "Jan 8", value: "$3,200/mo" },
  { client: "Kestrel Outdoors", what: "Paid social", date: "Jan 21", value: "$5,500/mo" },
  { client: "Brightfold Press", what: "Content retainer", date: "Feb 2", value: "$2,400/mo" },
];

function Wordmark() {
  return (
    <a href="#top" className="flex items-center gap-2 text-lg font-bold tracking-tight">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <rect x="1" y="1" width="9" height="20" rx="2" fill="#261c35" />
        <rect x="12" y="1" width="9" height="12" rx="2" fill="#f3b53f" />
      </svg>
      Retainer
    </a>
  );
}

function CTA({ children = "Start your free trial" }: { children?: string }) {
  return (
    <a
      href="#trial"
      className="inline-block rounded-md bg-ink px-5 py-3 font-medium text-paper transition-colors hover:bg-ink/85"
    >
      {children}
    </a>
  );
}

export default function App() {
  return (
    <div id="top" className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Wordmark />
        <nav className="flex items-center gap-6 text-sm">
          <a href="#how" className="hidden hover:underline sm:inline">How it works</a>
          <a href="#pricing" className="hidden hover:underline sm:inline">Pricing</a>
          <a href="#trial" className="rounded-md border border-ink/25 px-3.5 py-2 font-medium hover:border-ink">
            Start free trial
          </a>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 pt-12 pb-20 sm:px-8 sm:pt-20">
          <h1 className="max-w-4xl text-[2.6rem] leading-[1.02] font-bold tracking-[-0.035em] sm:text-7xl">
            Know which client needs a call before they start looking for a new agency.
          </h1>
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-xl text-lg leading-relaxed text-ink-soft">
              Retainer is a CRM for agencies of 2 to 20 people. Deals, proposals and renewals sit on one
              board, and it flags any client you haven't spoken to in ten days.
            </p>
            <div className="shrink-0">
              <CTA />
              <p className="mt-2 text-sm text-ink-soft">14 days free. No card needed.</p>
            </div>
          </div>

          <div className="mt-14">
            <p className="mb-4 text-sm text-ink-soft">
              Try it: this board works. Move a deal along, or log a call with a client who's gone quiet.
            </p>
            <Pipeline />
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="bg-ink py-20 text-paper sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 className="max-w-2xl text-4xl leading-tight font-bold tracking-[-0.03em] sm:text-5xl">
              Made for the way agencies win and keep work
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-paper/70">
              Most CRMs are built for sales teams with quotas. An agency's pipeline is a handful of
              relationships that matter a lot, so Retainer focuses on what happens between calls.
            </p>

            <div className="mt-20 grid gap-16 md:grid-cols-2 md:gap-x-20 md:gap-y-28">
              <div className="md:pt-6">
                <h3 className="text-2xl font-semibold tracking-tight">Find out who's gone quiet</h3>
                <p className="mt-3 max-w-md leading-relaxed text-paper/70">
                  Retainer reads your inbox and calendar, so it knows when you last spoke to each contact.
                  Every Monday you get a short list of people to get in touch with, ranked by how much work
                  depends on them.
                </p>
              </div>
              <div className="rounded-lg bg-paper p-5 text-ink">
                <p className="text-sm font-medium text-ink-soft">Get in touch this week</p>
                <ul className="mt-3 divide-y divide-mist">
                  {quietList.map((p) => (
                    <li key={p.name} className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-sm text-ink-soft">{p.org}</p>
                      </div>
                      <span className={`text-sm ${p.days >= 10 ? "font-medium text-rose" : "text-ink-soft"}`}>
                        {p.days} days since last email
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="order-last rounded-lg bg-paper p-5 text-ink md:order-none">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold">Brand identity proposal</p>
                    <p className="text-sm text-ink-soft">Marlow & Finch · $31,000</p>
                  </div>
                  <span className="rounded bg-marigold px-2 py-0.5 text-xs font-medium">Opened 4 times</span>
                </div>
                <ol className="mt-5 space-y-3 border-l-2 border-mist pl-4 text-sm">
                  <li><span className="font-medium">Tue 10:14</span> <span className="text-ink-soft">Sent to Dana Okafor</span></li>
                  <li><span className="font-medium">Tue 16:40</span> <span className="text-ink-soft">Dana spent 6 minutes on pricing</span></li>
                  <li><span className="font-medium">Thu 09:02</span> <span className="text-ink-soft">Forwarded to their CFO</span></li>
                </ol>
              </div>
              <div className="md:pt-6">
                <h3 className="text-2xl font-semibold tracking-tight">See what happens to a proposal after you send it</h3>
                <p className="mt-3 max-w-md leading-relaxed text-paper/70">
                  Send proposals from Retainer and they stay attached to the deal. You can see when a
                  client opens one, which pages they read, and when they pass it on. Call while it's still
                  on their desk.
                </p>
              </div>

              <div className="md:pt-6">
                <h3 className="text-2xl font-semibold tracking-tight">Renew retainers before they run out</h3>
                <p className="mt-3 max-w-md leading-relaxed text-paper/70">
                  Add an end date to any retainer and Retainer reminds you 60 days ahead, with a summary
                  of the work you delivered. Use it to start the renewal conversation.
                </p>
              </div>
              <div className="rounded-lg bg-paper p-5 text-ink">
                <p className="text-sm font-medium text-ink-soft">Renewing in the next 60 days</p>
                <table className="mt-3 w-full text-left text-sm">
                  <tbody className="divide-y divide-mist">
                    {renewals.map((r) => (
                      <tr key={r.client}>
                        <td className="py-3 pr-3">
                          <p className="font-semibold">{r.client}</p>
                          <p className="text-ink-soft">{r.what}</p>
                        </td>
                        <td className="py-3 pr-3 text-ink-soft">{r.date}</td>
                        <td className="py-3 text-right font-medium">{r.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Quote */}
        <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
          <figure className="max-w-3xl">
            <blockquote className="text-3xl leading-snug font-semibold tracking-[-0.02em] sm:text-4xl">
              “We used to lose one retainer a year because nobody had checked in. Since we started
              using Retainer, the Monday list has caught every one.”
            </blockquote>
            <figcaption className="mt-6 text-ink-soft">
              Maya Ferreira, founder of Studio Lantern, a design studio of 9 people
            </figcaption>
          </figure>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-t border-ink/15">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
            <div className="grid gap-12 md:grid-cols-[1fr_1.4fr]">
              <div>
                <h2 className="text-4xl leading-tight font-bold tracking-[-0.03em] sm:text-5xl">
                  One price for the whole agency
                </h2>
                <p className="mt-5 max-w-sm text-lg leading-relaxed text-ink-soft">
                  No per-seat pricing. Freelancers and new hires can join without changing your bill.
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="rounded-lg border border-ink/15 p-6">
                  <h3 className="text-lg font-semibold">Studio</h3>
                  <p className="mt-1 text-sm text-ink-soft">Up to 8 people</p>
                  <p className="mt-6 text-4xl font-bold tracking-tight">$49<span className="text-base font-normal text-ink-soft"> a month</span></p>
                  <ul className="mt-6 space-y-2 text-sm">
                    <li>Pipeline and contacts</li>
                    <li>Inbox and calendar sync</li>
                    <li>Monday get-in-touch list</li>
                    <li>Renewal reminders</li>
                  </ul>
                </div>
                <div className="rounded-lg bg-ink p-6 text-paper">
                  <h3 className="text-lg font-semibold">Agency</h3>
                  <p className="mt-1 text-sm text-paper/70">Up to 20 people</p>
                  <p className="mt-6 text-4xl font-bold tracking-tight">$119<span className="text-base font-normal text-paper/70"> a month</span></p>
                  <ul className="mt-6 space-y-2 text-sm">
                    <li>Everything in Studio</li>
                    <li>Proposals with read tracking</li>
                    <li>Client-level profit reports</li>
                    <li>Help moving your data in</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Switching + final CTA */}
        <section id="trial" className="bg-marigold">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 md:grid-cols-2 md:items-end">
            <div>
              <h2 className="text-4xl leading-tight font-bold tracking-[-0.03em] sm:text-5xl">
                Move your clients over in an afternoon
              </h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-ink/80">
                Import from a spreadsheet, HubSpot or Pipedrive. Retainer matches contacts to companies
                and adds your email history, so the board fills in by itself.
              </p>
            </div>
            <form
              className="flex flex-col gap-3 sm:flex-row md:justify-end"
              onSubmit={(e) => e.preventDefault()}
            >
              <label htmlFor="email" className="sr-only">Work email</label>
              <input
                id="email"
                type="email"
                required
                placeholder="you@youragency.com"
                className="w-full rounded-md border border-ink/30 bg-paper px-4 py-3 placeholder:text-ink-soft/70 sm:max-w-xs"
              />
              <button className="rounded-md bg-ink px-5 py-3 font-medium whitespace-nowrap text-paper hover:bg-ink/85">
                Start your free trial
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Wordmark />
        <p>A CRM for small agencies. Made in Lisbon.</p>
      </footer>
    </div>
  );
}
