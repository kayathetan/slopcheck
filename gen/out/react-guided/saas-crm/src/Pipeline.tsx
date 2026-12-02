import { useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";

type Stage = "lead" | "proposal" | "talking" | "signed";

type Deal = {
  id: number;
  client: string;
  work: string;
  value: number;
  quietDays: number;
  stage: Stage;
};

const stages: { id: Stage; name: string }[] = [
  { id: "lead", name: "New lead" },
  { id: "proposal", name: "Proposal sent" },
  { id: "talking", name: "Negotiating" },
  { id: "signed", name: "Signed" },
];

const initial: Deal[] = [
  { id: 1, client: "Halden Coffee", work: "Packaging refresh", value: 14000, quietDays: 2, stage: "lead" },
  { id: 2, client: "Northwall Climbing", work: "Website rebuild", value: 26500, quietDays: 1, stage: "lead" },
  { id: 3, client: "Ostra Dental", work: "Monthly SEO retainer", value: 3200, quietDays: 13, stage: "proposal" },
  { id: 4, client: "Brightfold Press", work: "Book launch campaign", value: 9800, quietDays: 4, stage: "proposal" },
  { id: 5, client: "Marlow & Finch", work: "Brand identity", value: 31000, quietDays: 18, stage: "talking" },
  { id: 6, client: "Pell Street Bakery", work: "Social content, Q1", value: 6000, quietDays: 0, stage: "signed" },
];

const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const QUIET_AFTER = 10;

export default function Pipeline() {
  const [deals, setDeals] = useState(initial);
  const reduce = useReducedMotion();

  const advance = (id: number) =>
    setDeals((ds) =>
      ds.map((d) => {
        if (d.id !== id) return d;
        const i = stages.findIndex((s) => s.id === d.stage);
        return { ...d, stage: stages[Math.min(i + 1, stages.length - 1)].id, quietDays: 0 };
      }),
    );

  const nudge = (id: number) =>
    setDeals((ds) => ds.map((d) => (d.id === id ? { ...d, quietDays: 0 } : d)));

  const inPlay = deals.filter((d) => d.stage !== "signed").reduce((a, d) => a + d.value, 0);
  const signed = deals.filter((d) => d.stage === "signed").reduce((a, d) => a + d.value, 0);
  const quiet = deals.filter((d) => d.stage !== "signed" && d.quietDays >= QUIET_AFTER).length;

  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-10 gap-y-2 border-b border-ink/15 pb-4" aria-live="polite">
        <p className="text-ink-soft">
          In play <span className="ml-2 text-xl font-semibold text-ink">{money(inPlay)}</span>
        </p>
        <p className="text-ink-soft">
          Signed this month <span className="ml-2 text-xl font-semibold text-sage">{money(signed)}</span>
        </p>
        <p className="text-ink-soft">
          {quiet === 0 ? (
            "Everyone has heard from you this week"
          ) : (
            <>
              <span className="font-semibold text-rose">{quiet} {quiet === 1 ? "client has" : "clients have"}</span>{" "}
              gone quiet
            </>
          )}
        </p>
      </div>

      <LayoutGroup>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stages.map((stage) => {
            const list = deals.filter((d) => d.stage === stage.id);
            return (
              <section key={stage.id} aria-label={stage.name} className="min-h-40 rounded-lg bg-mist/60 p-2.5">
                <h3 className="flex justify-between px-1.5 pb-2.5 pt-1 text-sm font-medium text-ink-soft">
                  {stage.name}
                  <span>{list.length}</span>
                </h3>
                <ul className="space-y-2">
                  {list.map((d) => {
                    const isQuiet = d.stage !== "signed" && d.quietDays >= QUIET_AFTER;
                    return (
                      <motion.li
                        key={d.id}
                        layout={!reduce}
                        layoutId={`deal-${d.id}`}
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className={`rounded-md bg-white p-3 shadow-[0_1px_0_rgba(38,28,53,0.12)] ${
                          isQuiet ? "ring-2 ring-rose/70" : ""
                        }`}
                      >
                        <p className="font-semibold leading-tight">{d.client}</p>
                        <p className="mt-0.5 text-sm text-ink-soft">{d.work}</p>
                        <div className="mt-3 flex items-center justify-between text-sm">
                          <span className="font-medium">{money(d.value)}</span>
                          <span className={isQuiet ? "font-medium text-rose" : "text-ink-soft"}>
                            {d.stage === "signed"
                              ? "Kickoff booked"
                              : d.quietDays === 0
                                ? "Spoke today"
                                : `Quiet ${d.quietDays} days`}
                          </span>
                        </div>
                        {d.stage !== "signed" && (
                          <div className="mt-3 flex gap-2">
                            <button
                              onClick={() => advance(d.id)}
                              className="rounded bg-ink px-2.5 py-1 text-xs font-medium text-paper hover:bg-ink/85"
                            >
                              Move to {stages[stages.findIndex((s) => s.id === d.stage) + 1].name.toLowerCase()}
                            </button>
                            {isQuiet && (
                              <button
                                onClick={() => nudge(d.id)}
                                className="rounded bg-marigold px-2.5 py-1 text-xs font-medium text-ink hover:brightness-95"
                              >
                                Log a call
                              </button>
                            )}
                          </div>
                        )}
                      </motion.li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}
