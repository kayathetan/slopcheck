const decisions = [
  { t: "12:41", text: "Keep the $12 seat price; drop the $8 “viewer” tier." },
  { t: "31:08", text: "Annual discount goes from 15% to 20%, starting January." },
];

const actions = [
  { who: "Lena", tz: "Berlin", text: "Update the pricing page copy and FAQ", due: "Thu", mine: true },
  { who: "Priya", tz: "SF", text: "Email the 14 accounts on the viewer tier", due: "Fri" },
  { who: "Arjun", tz: "Bangalore", text: "Migration script for viewer seats", due: "Mon" },
];

export function NotesDoc() {
  return (
    <div className="relative">
      <div
        aria-hidden
        className="absolute -inset-x-3 top-4 bottom-[-12px] rotate-[1.2deg] rounded-sm bg-paper-2 border border-rule"
      />
      <article
        aria-label="Example meeting notes written by Afterword"
        className="relative rounded-sm border border-rule bg-[#fbfaf6] shadow-[0_1px_0_#d6cfc0,0_24px_48px_-24px_rgba(27,26,23,0.25)]"
      >
        <header className="flex items-start justify-between gap-4 border-b border-rule px-6 pt-5 pb-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-3">
              Tue 2 Dec &middot; 47 min &middot; 6 attended, 3 asleep
            </p>
            <h3 className="mt-1 font-serif text-2xl leading-tight">Pricing review</h3>
          </div>
          <span className="mt-1 shrink-0 rounded-full bg-signal-soft px-2.5 py-1 font-mono text-[11px] text-signal">
            For Lena &middot; you were mentioned 2&times;
          </span>
        </header>

        <div className="space-y-5 px-6 py-5 text-[14px] leading-relaxed">
          <section>
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-ink-3">The short version</h4>
            <p className="mt-1.5 text-ink-2">
              We're simplifying to one paid tier. Most viewer-tier accounts already have 3+ editors, so the
              split was confusing more people than it saved money for. Lena owns the public-facing changes.
            </p>
          </section>

          <section>
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-ink-3">Decided</h4>
            <ul className="mt-1.5 space-y-1.5">
              {decisions.map((d) => (
                <li key={d.t} className="flex gap-3">
                  <span className="font-mono text-[12px] text-signal tabular-nums pt-px">{d.t}</span>
                  <span>{d.text}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-ink-3">Who's doing what</h4>
            <ul className="mt-1.5 divide-y divide-rule/70">
              {actions.map((a) => (
                <li key={a.who} className={`flex items-center gap-3 py-1.5 ${a.mine ? "font-medium" : ""}`}>
                  <span
                    aria-hidden
                    className={`size-3.5 shrink-0 rounded-[3px] border ${a.mine ? "border-signal" : "border-ink-3"}`}
                  />
                  <span className="flex-1">{a.text}</span>
                  <span className="hidden sm:inline font-mono text-[12px] text-ink-3">
                    {a.who}, {a.tz}
                  </span>
                  <span className="font-mono text-[12px] text-ink-2 w-8 text-right">{a.due}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="border-l-2 border-signal pl-3">
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-ink-3">Still open</h4>
            <p className="mt-1 text-ink-2">
              Do existing viewer seats get grandfathered? Priya and Arjun disagreed &mdash;{" "}
              <a href="#ask" className="underline decoration-rule underline-offset-2 hover:decoration-ink">
                hear both at 38:15
              </a>
              .
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
