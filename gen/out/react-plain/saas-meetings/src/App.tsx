import { useState } from "react";
import { NotesDoc } from "./components/NotesDoc";
import { TimezoneRelay } from "./components/TimezoneRelay";

const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";

function Logo() {
  return (
    <a href="#top" className="flex items-baseline gap-1.5 font-serif text-2xl tracking-tight">
      Afterword
      <span aria-hidden className="inline-block size-1.5 rounded-full bg-signal" />
    </a>
  );
}

function Button({
  href,
  children,
  variant = "solid",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "solid" | "ghost";
}) {
  const base =
    "inline-flex items-center justify-center rounded-full px-5 py-2.5 text-[15px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal";
  const styles =
    variant === "solid"
      ? "bg-ink text-paper hover:bg-signal"
      : "border border-ink/25 text-ink hover:border-ink";
  return (
    <a href={href} className={`${base} ${styles}`}>
      {children}
    </a>
  );
}

function SectionLabel({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-wider text-ink-3">
      <span className="text-signal">{n}</span>
      <span className="h-px w-8 bg-rule" />
      {children}
    </p>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-20 border-b border-rule/80 bg-paper/90 backdrop-blur">
      <div className={`${container} flex h-16 items-center justify-between`}>
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-8 text-[14px] text-ink-2 md:flex">
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#ask" className="hover:text-ink">Ask a meeting</a>
          <a href="#privacy" className="hover:text-ink">Privacy</a>
          <a href="#pricing" className="hover:text-ink">Pricing</a>
        </nav>
        <div className="flex items-center gap-4">
          <a href="#signin" className="hidden text-[14px] text-ink-2 hover:text-ink sm:inline">Sign in</a>
          <Button href="#start">Try it free</Button>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className={`${container} grid items-center gap-14 pt-16 pb-20 lg:grid-cols-[1.05fr_1fr] lg:pt-24 lg:pb-28`}>
      <div>
        <p className="font-mono text-[12px] uppercase tracking-wider text-ink-3">
          Meeting notes for teams across time zones
        </p>
        <h1 className="mt-5 font-serif text-[clamp(2.75rem,6vw,4.75rem)] leading-[1.02] tracking-[-0.015em]">
          For everyone who <em className="text-signal">wasn&rsquo;t</em> in the room.
        </h1>
        <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-ink-2">
          Afterword joins your calls, then writes the notes your teammates in other time zones actually need:
          what was decided, what they now own, and where they came up. It's waiting in their inbox when they
          start work.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Button href="#start">Try it on your next call</Button>
          <Button href="#how" variant="ghost">See how recaps travel</Button>
        </div>
        <p className="mt-5 text-[13px] text-ink-3">
          Free for 10 meetings a month. Works with Zoom, Google Meet and Microsoft Teams.
        </p>
      </div>
      <NotesDoc />
    </section>
  );
}

function Integrations() {
  const tools = ["Zoom", "Google Meet", "Microsoft Teams", "Slack", "Linear", "Notion", "Jira", "Google Calendar"];
  return (
    <section aria-label="Integrations" className="border-y border-rule">
      <div className={`${container} flex flex-col gap-3 py-6 md:flex-row md:items-center md:gap-10`}>
        <p className="shrink-0 font-mono text-[12px] uppercase tracking-wider text-ink-3">Plugs into</p>
        <ul className="flex flex-wrap gap-x-7 gap-y-2 text-[15px] text-ink-2">
          {tools.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Problem() {
  return (
    <section className={`${container} grid gap-10 py-24 lg:grid-cols-[1fr_1.4fr] lg:gap-20`}>
      <SectionLabel n="01">The problem</SectionLabel>
      <div>
        <p className="font-serif text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.2]">
          On a team spread across five time zones, any meeting leaves someone out. Then they get a
          47-minute recording, a transcript nobody will read, or a Slack thread that says{" "}
          <span className="text-ink-3">&ldquo;we discussed it, ask Priya.&rdquo;</span>
        </p>
        <p className="mt-8 max-w-xl leading-relaxed text-ink-2">
          Priya is asleep. So the decision waits a day, or gets made twice. Afterword is built for that gap.
          It doesn't record the meeting for the people who were in it. It writes for the people who weren't.
        </p>
      </div>
    </section>
  );
}

function How() {
  const steps = [
    {
      title: "It joins from your calendar",
      body: "Connect a calendar once. Afterword joins calls with more than one person and shows up as a named participant, so people can see it and ask it to leave.",
    },
    {
      title: "It writes one recap per absentee",
      body: "Everyone gets the same decisions. Each person also gets the parts that involve them: tasks they now own, questions that were left for them, and timestamps where their name came up.",
    },
    {
      title: "It arrives when their day starts",
      body: "Recaps go out at 9am local time by email or Slack, not at 3am. Tasks can go straight into Linear or Jira, assigned to the right person.",
    },
  ];
  return (
    <section id="how" className="scroll-mt-16 border-t border-rule bg-paper-2/60">
      <div className={`${container} py-24`}>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <SectionLabel n="02">How it works</SectionLabel>
          <h2 className="font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.1]">
            One meeting. Five recaps, each arriving at 9am.
          </h2>
        </div>

        <ol className="mt-14 grid gap-px overflow-hidden rounded-sm border border-rule bg-rule md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="bg-paper p-6 sm:p-7">
              <span className="font-mono text-[12px] text-signal">Step {i + 1}</span>
              <h3 className="mt-3 font-serif text-[1.4rem] leading-snug">{s.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{s.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-16">
          <p className="mb-4 max-w-xl text-ink-2">
            Here's a real team schedule. Drag the slider to move the meeting and see who misses it.
          </p>
          <TimezoneRelay />
        </div>
      </div>
    </section>
  );
}

const qa = [
  {
    q: "Did we agree to grandfather the viewer seats?",
    a: (
      <>
        No, it's still open. Priya wanted to keep existing viewer seats until renewal{" "}
        <Cite t="38:15" />. Arjun said running two seat types would double the migration work{" "}
        <Cite t="39:02" />. The call ended without a decision, and it's on Thursday's agenda.
      </>
    ),
  },
  {
    q: "What does Lena need to do before Friday?",
    a: (
      <>
        Update the pricing page and FAQ by Thursday <Cite t="44:30" />. Priya also asked her to look over the
        customer email draft before it goes out Friday <Cite t="45:12" />. That one was mentioned but never
        assigned, so Afterword marked it as unconfirmed.
      </>
    ),
  },
];

function Cite({ t }: { t: string }) {
  return (
    <a
      href="#ask"
      className="whitespace-nowrap rounded bg-signal-soft px-1.5 py-0.5 font-mono text-[12px] text-signal hover:bg-signal hover:text-paper"
    >
      &#9656; {t}
    </a>
  );
}

function Ask() {
  const [active, setActive] = useState(0);
  return (
    <section id="ask" className={`${container} scroll-mt-16 py-24`}>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <div>
          <SectionLabel n="03">Ask a meeting</SectionLabel>
          <h2 className="mt-6 font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.1]">
            Skip the recording. Ask it a question.
          </h2>
          <p className="mt-5 leading-relaxed text-ink-2">
            Ask about one meeting or a whole quarter of them. Every answer links to the moment it came from, so you
            can hear the tone yourself. If something was never settled, Afterword says so instead of guessing.
          </p>
        </div>

        <div className="rounded-sm border border-rule bg-[#fbfaf6]">
          <div role="tablist" aria-label="Example questions" className="flex flex-col border-b border-rule sm:flex-row">
            {qa.map((item, i) => (
              <button
                key={item.q}
                role="tab"
                aria-selected={active === i}
                onClick={() => setActive(i)}
                className={`flex-1 px-5 py-3.5 text-left text-[14px] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-signal sm:border-r sm:last:border-r-0 border-rule ${
                  active === i ? "bg-paper-2/70 text-ink" : "text-ink-3 hover:text-ink"
                }`}
              >
                &ldquo;{item.q}&rdquo;
              </button>
            ))}
          </div>
          <div role="tabpanel" className="p-6 sm:p-8">
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-3">Pricing review &middot; Tue 2 Dec</p>
            <p className="mt-3 font-serif text-[1.35rem] leading-[1.5]">{qa[active].a}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Quote() {
  return (
    <section className="bg-ink text-paper">
      <figure className={`${container} py-24`}>
        <blockquote className="max-w-4xl font-serif text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.25]">
          &ldquo;Half our product team is in Lagos and half is in Vancouver. We used to lose a day on every decision.
          Now the Lagos side starts the morning already knowing what changed overnight.&rdquo;
        </blockquote>
        <figcaption className="mt-8 flex items-center gap-4 text-[15px]">
          <span aria-hidden className="grid size-11 place-items-center rounded-full bg-signal font-serif text-lg">
            AO
          </span>
          <span>
            <span className="block font-medium">Adaeze Okafor</span>
            <span className="text-paper/60">Head of Product, Fieldline</span>
          </span>
        </figcaption>
      </figure>
    </section>
  );
}

function Privacy() {
  const items = [
    ["Visible, always", "Afterword joins as a named participant and posts a notice in the meeting chat. Anyone can type “/afterword leave” to remove it."],
    ["Audio deleted after 72 hours", "We keep the transcript and notes. The raw audio is deleted three days after the call. You can make that zero."],
    ["Not used for training", "Your meetings are never used to train models, ours or anyone else’s. That's in the contract, not just this page."],
    ["You choose the region", "Store data in the EU or the US. SOC 2 Type II and GDPR DPA are available to every paid plan."],
  ];
  return (
    <section id="privacy" className="scroll-mt-16 border-b border-rule">
      <div className={`${container} grid gap-10 py-24 lg:grid-cols-[1fr_1.4fr] lg:gap-20`}>
        <div>
          <SectionLabel n="04">Privacy</SectionLabel>
          <h2 className="mt-6 font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.1]">
            A bot in your meeting should be easy to see and easy to remove.
          </h2>
        </div>
        <dl className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
          {items.map(([t, d]) => (
            <div key={t} className="border-t border-ink pt-4">
              <dt className="font-medium">{t}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-ink-2">{d}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Pricing() {
  const [annual, setAnnual] = useState(true);
  const plans = [
    {
      name: "Solo",
      price: "$0",
      unit: "forever",
      blurb: "For trying it on your own calls.",
      features: ["10 meetings a month", "Shared recap for all absentees", "Ask questions about the last 30 days"],
      cta: "Start free",
    },
    {
      name: "Team",
      price: annual ? "$12" : "$15",
      unit: annual ? "per seat / month, billed yearly" : "per seat / month",
      blurb: "For distributed teams that meet across time zones.",
      features: [
        "Unlimited meetings",
        "Personal recaps delivered at 9am local",
        "Slack, Linear, Jira and Notion",
        "Ask across your full meeting history",
        "EU or US data residency",
      ],
      cta: "Start a 14-day trial",
      featured: true,
    },
    {
      name: "Company",
      price: "Talk to us",
      unit: "from 50 seats",
      blurb: "For companies with security reviews.",
      features: ["SSO and SCIM", "Custom audio retention, down to zero", "Audit log and admin controls", "Named support contact"],
      cta: "Contact sales",
    },
  ];

  return (
    <section id="pricing" className={`${container} scroll-mt-16 py-24`}>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SectionLabel n="05">Pricing</SectionLabel>
          <h2 className="mt-6 font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.1]">You only pay for people who use it.</h2>
          <p className="mt-3 text-ink-2">Seats are counted only for people who receive recaps. Guests on your calls are free.</p>
        </div>
        <div role="group" aria-label="Billing period" className="inline-flex shrink-0 rounded-full border border-rule p-1 text-[14px]">
          {[
            ["Yearly", true],
            ["Monthly", false],
          ].map(([label, val]) => (
            <button
              key={String(label)}
              aria-pressed={annual === val}
              onClick={() => setAnnual(val as boolean)}
              className={`rounded-full px-4 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-signal ${
                annual === val ? "bg-ink text-paper" : "text-ink-2 hover:text-ink"
              }`}
            >
              {label as string}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`flex flex-col rounded-sm border p-7 ${
              p.featured ? "border-ink bg-[#fbfaf6] shadow-[6px_6px_0_var(--color-ink)]" : "border-rule"
            }`}
          >
            <div className="flex items-baseline justify-between">
              <h3 className="font-serif text-2xl">{p.name}</h3>
              {p.featured && <span className="font-mono text-[11px] uppercase tracking-wider text-signal">Most teams</span>}
            </div>
            <p className="mt-2 text-[15px] text-ink-2">{p.blurb}</p>
            <p className="mt-6 font-serif text-4xl">{p.price}</p>
            <p className="font-mono text-[12px] text-ink-3">{p.unit}</p>
            <ul className="mt-6 flex-1 space-y-2.5 text-[15px]">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <span aria-hidden className="text-signal">&mdash;</span>
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Button href="#start" variant={p.featured ? "solid" : "ghost"}>
                {p.cta}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FAQ() {
  const faqs = [
    ["Do people have to install anything?", "No. Afterword joins as a meeting participant from your calendar. Only the person who connects the calendar needs an account. Recaps can go to anyone with an email address."],
    ["How does it know someone was absent?", "It compares the calendar invite list with who actually joined. You can also add people manually, like a stakeholder who wasn't invited but should hear about a decision."],
    ["What languages does it handle?", "Transcription covers 30+ languages, including meetings that switch between them. Recaps are written in each recipient's preferred language, so a call held in English can reach São Paulo in Portuguese."],
    ["What if the notes get something wrong?", "Every line links to its timestamp, so you can check it. Anyone who was in the meeting can correct a recap, and everyone who received it gets a short note saying what changed."],
    ["Can I turn it off for certain meetings?", "Yes. Leave out calendar events by keyword (like “1:1” or “interview”), by attendee, or one at a time. It never joins calls with external guests unless you allow it."],
  ];
  return (
    <section className="border-t border-rule">
      <div className={`${container} grid gap-10 py-24 lg:grid-cols-[1fr_1.4fr] lg:gap-20`}>
        <div>
          <SectionLabel n="06">Questions</SectionLabel>
          <h2 className="mt-6 font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.1]">What teams usually ask first.</h2>
        </div>
        <div className="divide-y divide-rule border-y border-rule">
          {faqs.map(([q, a]) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-medium [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden className="font-mono text-xl text-ink-3 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-2xl leading-relaxed text-ink-2">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section id="start" className="scroll-mt-16 bg-paper-2/60 border-t border-rule">
      <div className={`${container} py-24 text-center`}>
        <h2 className="mx-auto max-w-3xl font-serif text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05]">
          Tomorrow morning, someone on your team gets the notes <em className="text-signal">they</em> needed.
        </h2>
        <form
          className="mx-auto mt-10 flex max-w-md flex-col gap-3 sm:flex-row"
          onSubmit={(e) => e.preventDefault()}
        >
          <label htmlFor="email" className="sr-only">Work email</label>
          <input
            id="email"
            type="email"
            required
            placeholder="you@company.com"
            className="flex-1 rounded-full border border-ink/25 bg-paper px-5 py-2.5 text-[15px] placeholder:text-ink-3 focus:border-ink focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-ink px-5 py-2.5 text-[15px] font-medium text-paper transition-colors hover:bg-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
          >
            Connect a calendar
          </button>
        </form>
        <p className="mt-4 text-[13px] text-ink-3">Free for 10 meetings a month. No card needed.</p>
      </div>
    </section>
  );
}

function Footer() {
  const cols: [string, string[]][] = [
    ["Product", ["How it works", "Integrations", "Pricing", "Changelog"]],
    ["Company", ["About", "Careers", "Contact"]],
    ["Trust", ["Privacy policy", "Security", "DPA", "Status"]],
  ];
  return (
    <footer className="border-t border-rule">
      <div className={`${container} grid gap-10 py-14 md:grid-cols-[1.5fr_repeat(3,1fr)]`}>
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-[14px] text-ink-3">
            Built by a fully remote team across six time zones. We use it every day.
          </p>
        </div>
        {cols.map(([h, links]) => (
          <div key={h}>
            <h3 className="font-mono text-[12px] uppercase tracking-wider text-ink-3">{h}</h3>
            <ul className="mt-3 space-y-2 text-[14px] text-ink-2">
              {links.map((l) => (
                <li key={l}>
                  <a href="#top" className="hover:text-ink">{l}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className={`${container} flex flex-col justify-between gap-2 border-t border-rule py-6 font-mono text-[12px] text-ink-3 sm:flex-row`}>
        <span>&copy; 2026 Afterword Labs</span>
        <span>Data stored in Frankfurt &amp; Oregon</span>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Integrations />
        <Problem />
        <How />
        <Ask />
        <Quote />
        <Privacy />
        <Pricing />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </>
  );
}
