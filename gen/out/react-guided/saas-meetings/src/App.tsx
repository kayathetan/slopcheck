import { useEffect, useState, type CSSProperties } from "react";

/* ---------- Hero demo data ---------- */

type Line = {
  t: string;
  who: string;
  text: string;
  note?: { kind: "Decision" | "Action" | "Open question"; text: string; owner?: string };
};

const transcript: Line[] = [
  { t: "17:02", who: "Lena", text: "Okay, the pricing page. Are we shipping it Thursday or not?" },
  { t: "17:03", who: "Tomás", text: "Copy is done. The annual toggle is still broken on Safari." },
  {
    t: "17:04",
    who: "Lena",
    text: "Then we ship Thursday without the toggle and add it next sprint.",
    note: { kind: "Decision", text: "Pricing page ships Thursday; annual toggle moves to next sprint." },
  },
  {
    t: "17:06",
    who: "Tomás",
    text: "I'll hide the toggle behind a flag tonight.",
    note: { kind: "Action", text: "Hide annual toggle behind a feature flag", owner: "Tomás, due today" },
  },
  { t: "17:07", who: "Lena", text: "Priya's not here, but she owns the Stripe side." },
  {
    t: "17:08",
    who: "Lena",
    text: "Does the old coupon flow still work if the toggle's hidden?",
    note: { kind: "Open question", text: "Does the legacy coupon flow survive the hidden toggle?", owner: "For Priya" },
  },
];

const noteSteps = transcript.map((l, i) => (l.note ? i : -1)).filter((i) => i >= 0);

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fn = () => setReduced(mq.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return reduced;
}

function HeroDemo() {
  const reduced = useReducedMotion();
  const last = transcript.length;
  const [step, setStep] = useState(reduced ? last : 0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (reduced) {
      setStep(last);
      return;
    }
    setStep(0);
    let s = 0;
    const id = window.setInterval(() => {
      s += 1;
      setStep(s);
      if (s >= last) window.clearInterval(id);
    }, 950);
    return () => window.clearInterval(id);
  }, [reduced, run, last]);

  const done = step >= last;

  return (
    <div className="grid overflow-hidden rounded-xl border border-rule bg-sheet shadow-[0_1px_0_#c9d3d9,0_24px_48px_-28px_rgba(24,35,46,0.35)] md:grid-cols-[1.15fr_1fr]">
      {/* Transcript */}
      <div className="border-b border-rule p-5 md:border-b-0 md:border-r sm:p-6">
        <div className="mb-4 flex items-center justify-between text-sm text-muted">
          <span className="flex items-center gap-2">
            <span
              className={`inline-block size-2 rounded-full ${done ? "bg-muted" : "bg-[#d2432f] motion-safe:animate-pulse"}`}
              aria-hidden
            />
            {done ? "Meeting ended, 17:09 Berlin" : "Listening to “Pricing launch sync”"}
          </span>
          <span>Google Meet</span>
        </div>
        <ol className="space-y-3 text-[15px] leading-relaxed" aria-label="Meeting transcript">
          {transcript.map((l, i) => (
            <li
              key={i}
              className={`grid grid-cols-[3rem_1fr] gap-2 transition-opacity duration-300 ${i < step || done ? "opacity-100" : "opacity-25"}`}
            >
              <span className="pt-px text-sm tabular-nums text-muted">{l.t}</span>
              <p>
                <span className="font-semibold">{l.who}</span>{" "}
                <span className="text-ink/80">
                  {l.note ? (
                    <span className="mark" data-on={i < step}>
                      {l.text}
                    </span>
                  ) : (
                    l.text
                  )}
                </span>
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* Notes */}
      <div className="flex flex-col p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between text-sm text-muted">
          <span>Notes for people who weren’t there</span>
          {done && !reduced && (
            <button
              type="button"
              onClick={() => setRun((r) => r + 1)}
              className="rounded px-1 font-medium text-act underline decoration-act/40 underline-offset-4 hover:decoration-act"
            >
              Replay
            </button>
          )}
        </div>
        <ul className="space-y-4" aria-live="polite">
          {noteSteps.map((i) => {
            const n = transcript[i].note!;
            return (
              <li key={i} className="note-in" data-on={i < step}>
                <p className={`text-sm font-semibold ${n.kind === "Action" ? "text-act" : "text-ink"}`}>{n.kind}</p>
                <p className="mt-0.5 text-[15px] leading-snug">
                  {n.kind === "Action" && (
                    <span
                      aria-hidden
                      className="mr-2 inline-block size-3.5 translate-y-0.5 rounded-[3px] border-2 border-act"
                    />
                  )}
                  {n.text}
                </p>
                {n.owner && <p className="mt-1 text-sm text-muted">{n.owner}</p>}
              </li>
            );
          })}
        </ul>
        <p
          className="note-in mt-auto border-t border-rule pt-4 text-sm text-muted"
          data-on={done}
        >
          Posted to <span className="font-medium text-ink">#launch</span> in Slack and sent to Priya, who was asleep in
          Bengaluru.
        </p>
      </div>
    </div>
  );
}

/* ---------- Time zone band ---------- */

// Axis runs 12:00 UTC → 12:00 UTC next day. Values are UTC hours.
const AXIS_START = 12;
const toX = (utc: number) => (((utc - AXIS_START) % 24) + 24) % 24 / 24 * 100;

type Person = {
  name: string;
  city: string;
  night: [number, number]; // UTC hours, may wrap
  read: number; // UTC hour notes were read
  readLabel: string;
  live?: boolean;
};

const people: Person[] = [
  { name: "Lena", city: "Berlin", night: [21, 6], read: 16, readLabel: "In the meeting, 17:00", live: true },
  { name: "Tomás", city: "São Paulo", night: [1, 10], read: 18.33, readLabel: "Reads at 15:20, after the dentist" },
  { name: "Hiro", city: "Auckland", night: [9, 18], read: 19.25, readLabel: "Reads at 08:15 with coffee" },
  { name: "Priya", city: "Bengaluru", night: [16.5, 1.5], read: 3.5, readLabel: "Reads at 09:00, answers the open question" },
];

function nightSegments([a, b]: [number, number]) {
  const x1 = toX(a);
  const x2 = toX(b);
  if (x2 > x1) return [[x1, x2]];
  return [
    [x1, 100],
    [0, x2],
  ];
}

function TimezoneBand() {
  const meetStart = toX(16);
  const meetEnd = toX(16.75);
  const ticks = [12, 16, 20, 0, 4, 8, 12];
  return (
    <figure className="mt-10">
      <div className="relative">
        {/* meeting column */}
        <div
          className="absolute inset-y-0 bg-mark/50"
          style={{ left: `calc(7rem + (100% - 7rem) * ${meetStart / 100})`, width: `calc((100% - 7rem) * ${(meetEnd - meetStart) / 100})` }}
          aria-hidden
        />
        <ul className="relative space-y-5">
          {people.map((p) => (
            <li key={p.name} className="grid grid-cols-[7rem_1fr] items-center">
              <div className="pr-3 leading-tight">
                <p className="font-semibold">{p.name}</p>
                <p className="text-sm text-muted">{p.city}</p>
              </div>
              <div className="relative h-10 rounded-md bg-sheet ring-1 ring-rule">
                {nightSegments(p.night).map(([l, r], i) => (
                  <div
                    key={i}
                    className="absolute inset-y-0 bg-ink/10"
                    style={{ left: `${l}%`, width: `${r - l}%` }}
                    aria-hidden
                  />
                ))}
                <div
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${toX(p.read)}%` }}
                >
                  <span
                    className={`block size-3.5 rounded-full ring-4 ring-sheet ${p.live ? "bg-ink" : "bg-act"}`}
                    aria-hidden
                  />
                </div>
                <span
                  className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap text-sm max-sm:hidden ${toX(p.read) > 60 ? "right-[calc(100%-var(--x)+1rem)]" : "left-[calc(var(--x)+1rem)]"}`}
                  style={{ "--x": `${toX(p.read)}%` } as CSSProperties}
                >
                  {p.readLabel}
                </span>
              </div>
              <p className="col-start-2 mt-1 text-sm text-muted sm:hidden">{p.readLabel}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-3 grid grid-cols-[7rem_1fr]">
        <span />
        <div className="relative h-5 text-xs tabular-nums text-muted">
          {ticks.map((h, i) => (
            <span
              key={i}
              className={`absolute ${i === 0 ? "" : i === ticks.length - 1 ? "-translate-x-full" : "-translate-x-1/2"}`}
              style={{ left: `${(i / (ticks.length - 1)) * 100}%` }}
            >
              {String(h).padStart(2, "0")}:00
            </span>
          ))}
        </div>
      </div>
      <figcaption className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
        <span className="flex items-center gap-2">
          <span className="inline-block h-3 w-5 rounded-sm bg-mark/70" aria-hidden /> The meeting, 16:00 UTC
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-3 w-5 rounded-sm bg-ink/10 ring-1 ring-rule" aria-hidden /> Local night
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block size-3 rounded-full bg-act" aria-hidden /> Reads the notes
        </span>
      </figcaption>
    </figure>
  );
}

/* ---------- Page ---------- */

const steps = [
  {
    title: "Connect your calendar",
    body: "Handover joins the Zoom, Google Meet and Teams calls you choose. You pick which, per calendar or per meeting.",
  },
  {
    title: "Talk the way you normally do",
    body: "It transcribes in 31 languages and tells speakers apart, even when someone joins from a phone in a café.",
  },
  {
    title: "Notes land where your team already reads",
    body: "Within two minutes of the call ending, decisions, action items and open questions post to Slack, Notion or Linear.",
  },
];

const plans = [
  {
    name: "Free",
    price: "$0",
    per: "",
    body: "For trying it on your own meetings.",
    items: ["10 meetings a month", "Notes by email", "7-day transcript history"],
    cta: "Start for free",
  },
  {
    name: "Team",
    price: "$12",
    per: "per person / month",
    body: "For teams spread across time zones.",
    items: ["Unlimited meetings", "Slack, Notion and Linear", "Assign action items to people who weren’t there", "1-year history"],
    cta: "Start 14-day trial",
    featured: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    per: "",
    body: "For companies with security review.",
    items: ["SSO and SCIM", "Choose EU or US data residency", "Custom retention rules", "A named support contact"],
    cta: "Talk to sales",
  },
];

function Logo() {
  return (
    <a href="#" className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
        <rect x="1" y="4" width="12" height="14" rx="2" fill="#18232e" />
        <rect x="9" y="4" width="12" height="14" rx="2" fill="#f3d64b" style={{ mixBlendMode: "multiply" }} />
      </svg>
      Handover
    </a>
  );
}

export default function App() {
  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-sheet focus:p-2">
        Skip to content
      </a>

      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <nav className="hidden items-center gap-7 text-[15px] md:flex" aria-label="Main">
          <a href="#how" className="hover:underline underline-offset-4">How it works</a>
          <a href="#privacy" className="hover:underline underline-offset-4">Privacy</a>
          <a href="#pricing" className="hover:underline underline-offset-4">Pricing</a>
        </nav>
        <div className="flex items-center gap-4 text-[15px]">
          <a href="#" className="hidden sm:inline hover:underline underline-offset-4">Sign in</a>
          <a href="#pricing" className="rounded-lg bg-ink px-4 py-2 font-semibold text-sheet hover:bg-ink/85">
            Start free
          </a>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 md:pt-16">
          <h1 className="max-w-[17ch] text-[clamp(2.5rem,6vw,4.75rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
            The meeting ended in Berlin. Auckland reads the notes at breakfast.
          </h1>
          <div className="mt-7 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="max-w-[52ch] text-lg leading-relaxed text-ink/80">
              Handover sits in your calls, marks what was decided and who owes what, and posts it for the teammates who
              were asleep. Nobody has to stay up for a sync again.
            </p>
            <div className="flex shrink-0 items-center gap-5">
              <a href="#pricing" className="rounded-lg bg-ink px-5 py-3 font-semibold text-sheet hover:bg-ink/85">
                Start free
              </a>
              <a href="#how" className="font-medium underline decoration-rule decoration-2 underline-offset-4 hover:decoration-ink">
                See how it works
              </a>
            </div>
          </div>
          <div className="mt-12">
            <HeroDemo />
          </div>
        </section>

        {/* Time zones */}
        <section className="border-y border-rule bg-[#dde5e9]">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <h2 className="max-w-[24ch] text-3xl font-extrabold leading-tight tracking-[-0.02em] sm:text-4xl">
              One meeting, four time zones, nobody up past midnight.
            </h2>
            <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-ink/80">
              Only Lena was on the call. Everyone else caught up on their own morning or afternoon, from the same notes,
              without asking for the recording.
            </p>
            <TimezoneBand />
          </div>
        </section>

        {/* What the notes contain */}
        <section className="mx-auto grid max-w-6xl gap-12 px-5 py-24 sm:px-8 md:grid-cols-[1fr_1.2fr] md:gap-16">
          <div>
            <h2 className="text-3xl font-extrabold leading-tight tracking-[-0.02em] sm:text-4xl">
              Notes you can act on without watching the recording.
            </h2>
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-ink/80">
              Summaries that retell the meeting are easy to skip. Handover sorts what was said into the three things a
              teammate needs when they wake up.
            </p>
            <dl className="mt-8 space-y-6">
              <div>
                <dt className="font-semibold">Decisions</dt>
                <dd className="mt-1 max-w-[46ch] text-ink/75">What the group agreed, in one sentence, linked to the moment it was said.</dd>
              </div>
              <div>
                <dt className="font-semibold text-act">Action items</dt>
                <dd className="mt-1 max-w-[46ch] text-ink/75">Who does what, by when. Owners get a direct message, even if they missed the call.</dd>
              </div>
              <div>
                <dt className="font-semibold">Open questions</dt>
                <dd className="mt-1 max-w-[46ch] text-ink/75">Things nobody could answer in the room, routed to the person who can.</dd>
              </div>
            </dl>
          </div>

          <article className="self-start rounded-xl border border-rule bg-sheet p-6 sm:p-8" aria-label="Example notes">
            <p className="text-sm text-muted">Tue 2 Dec, 45 min, 3 of 7 people attended</p>
            <h3 className="mt-1 text-2xl font-bold tracking-tight">Mobile onboarding review</h3>
            <div className="mt-6 space-y-6 text-[15px] leading-relaxed">
              <section>
                <h4 className="font-semibold">Decisions</h4>
                <ul className="mt-2 space-y-2">
                  <li><span className="bg-mark/60 px-0.5">Drop the phone-number step</span> from sign-up; email only for launch.</li>
                  <li>Keep the 3-screen tour, but make it skippable from the first screen.</li>
                </ul>
              </section>
              <section>
                <h4 className="font-semibold text-act">Action items</h4>
                <ul className="mt-2 space-y-2">
                  {[
                    ["Remove SMS verification from the iOS build", "Hiro", "Thu"],
                    ["Rewrite tour copy for screen 2", "Amara", "Fri"],
                    ["Check churn on users who skipped the tour last quarter", "Priya", "Mon"],
                  ].map(([t, o, d]) => (
                    <li key={t} className="flex items-start gap-3">
                      <span aria-hidden className="mt-1.5 inline-block size-3.5 shrink-0 rounded-[3px] border-2 border-act" />
                      <span className="flex-1">{t}</span>
                      <span className="shrink-0 text-sm text-muted">{o}, {d}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section>
                <h4 className="font-semibold">Open questions</h4>
                <ul className="mt-2 space-y-2">
                  <li>Does legal need the phone number for age checks in Korea? <span className="text-muted">Asked Jun, who wasn’t on the call.</span></li>
                </ul>
              </section>
            </div>
          </article>
        </section>

        {/* How it works */}
        <section id="how" className="border-t border-rule">
          <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
            <h2 className="max-w-[22ch] text-3xl font-extrabold leading-tight tracking-[-0.02em] sm:text-4xl">
              Set up once, in about four minutes.
            </h2>
            <ol className="mt-12 grid gap-10 md:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title} className="border-t-2 border-ink pt-5">
                  <span className="text-4xl font-extrabold tabular-nums text-ink/25">{i + 1}</span>
                  <h3 className="mt-3 text-xl font-bold tracking-tight">{s.title}</h3>
                  <p className="mt-2 max-w-[40ch] leading-relaxed text-ink/75">{s.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-14 text-ink/75">
              Works with <span className="font-semibold text-ink">Zoom</span>, <span className="font-semibold text-ink">Google Meet</span>,{" "}
              <span className="font-semibold text-ink">Microsoft Teams</span>, <span className="font-semibold text-ink">Slack</span>,{" "}
              <span className="font-semibold text-ink">Notion</span> and <span className="font-semibold text-ink">Linear</span>.
            </p>
          </div>
        </section>

        {/* Quote */}
        <section className="bg-ink text-sheet">
          <figure className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <blockquote className="max-w-[34ch] text-[clamp(1.6rem,3.4vw,2.6rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
              “We cut our 7am Pacific standup. The Lisbon team runs it, and the Seattle team reads it with breakfast.”
            </blockquote>
            <figcaption className="mt-6 text-sheet/70">
              Dana Whitfield, Head of Engineering at Tidepool Freight, 40 people in 9 countries
            </figcaption>
          </figure>
        </section>

        {/* Privacy */}
        <section id="privacy" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
            <h2 className="text-3xl font-extrabold leading-tight tracking-[-0.02em] sm:text-4xl">
              Your meetings stay yours.
            </h2>
            <ul className="divide-y divide-rule border-y border-rule">
              {[
                ["We never train models on your meetings.", "Not ours, not a vendor’s. It’s in the contract."],
                ["Audio is deleted after transcription.", "Transcripts are kept for as long as your plan allows, then removed."],
                ["Anyone can pause it.", "Say “Handover, pause” or press the button in the call. Everyone sees when it’s listening."],
                ["SOC 2 Type II and GDPR.", "EU and US data residency on Enterprise."],
              ].map(([a, b]) => (
                <li key={a} className="py-5">
                  <p className="font-semibold">{a}</p>
                  <p className="mt-1 text-ink/75">{b}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-t border-rule bg-[#dde5e9]">
          <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
            <h2 className="text-3xl font-extrabold leading-tight tracking-[-0.02em] sm:text-4xl">Pricing</h2>
            <p className="mt-3 max-w-[56ch] text-lg text-ink/80">
              You pay for people who host meetings. Anyone who only reads notes is free.
            </p>
            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {plans.map((p) => (
                <div
                  key={p.name}
                  className={`flex flex-col rounded-xl p-7 ${p.featured ? "bg-sheet ring-2 ring-ink" : "ring-1 ring-rule"}`}
                >
                  <h3 className="text-xl font-bold">{p.name}</h3>
                  <p className="mt-1 text-ink/75">{p.body}</p>
                  <p className="mt-6">
                    <span className="text-4xl font-extrabold tracking-tight">{p.price}</span>
                    {p.per && <span className="ml-2 text-muted">{p.per}</span>}
                  </p>
                  <ul className="mt-6 flex-1 space-y-2.5">
                    {p.items.map((it) => (
                      <li key={it} className="flex gap-3">
                        <svg className="mt-1 shrink-0 text-act" width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                          <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {it}
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#"
                    className={`mt-8 rounded-lg px-5 py-3 text-center font-semibold ${p.featured ? "bg-ink text-sheet hover:bg-ink/85" : "bg-sheet ring-1 ring-rule hover:ring-ink"}`}
                  >
                    {p.cta}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <h2 className="max-w-[20ch] text-[clamp(2rem,5vw,3.5rem)] font-extrabold leading-[1.02] tracking-[-0.03em]">
            Let tomorrow’s meeting run without half the team.
          </h2>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <a href="#pricing" className="rounded-lg bg-ink px-5 py-3 font-semibold text-sheet hover:bg-ink/85">
              Start free
            </a>
            <p className="text-muted">No card needed. Works on your next calendar invite.</p>
          </div>
        </section>
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Logo />
          <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Footer">
            <a href="#" className="hover:text-ink">Security</a>
            <a href="#" className="hover:text-ink">Privacy policy</a>
            <a href="#" className="hover:text-ink">Status</a>
            <a href="#" className="hover:text-ink">Help center</a>
            <a href="#" className="hover:text-ink">Careers</a>
          </nav>
          <p>© 2026 Handover Labs</p>
        </div>
      </footer>
    </div>
  );
}
