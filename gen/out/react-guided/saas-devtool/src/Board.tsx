import { useEffect, useState } from "react";

type Status = "up" | "degraded" | "down";
type Check = { id: number; ms: number; status: Status };
type Endpoint = {
  method: "GET" | "POST";
  host: string;
  path: string;
  base: number; // typical latency in ms
  jitter: number;
  slowChance: number;
  failChance: number;
  checks: Check[];
};

const HISTORY = 48;
let nextId = 0;

function sample(e: Omit<Endpoint, "checks">): Check {
  const r = Math.random();
  if (r < e.failChance) return { id: nextId++, ms: 0, status: "down" };
  if (r < e.failChance + e.slowChance)
    return { id: nextId++, ms: Math.round(e.base * (3 + Math.random() * 2)), status: "degraded" };
  return {
    id: nextId++,
    ms: Math.round(e.base + (Math.random() - 0.5) * 2 * e.jitter),
    status: "up",
  };
}

const SEED: Omit<Endpoint, "checks">[] = [
  { method: "GET", host: "api.shopkit.dev", path: "/v1/orders", base: 142, jitter: 30, slowChance: 0.02, failChance: 0 },
  { method: "POST", host: "api.shopkit.dev", path: "/v1/payments/intents", base: 268, jitter: 55, slowChance: 0.03, failChance: 0 },
  { method: "GET", host: "api.shopkit.dev", path: "/v1/search", base: 310, jitter: 90, slowChance: 0.12, failChance: 0 },
  { method: "GET", host: "auth.shopkit.dev", path: "/healthz", base: 38, jitter: 9, slowChance: 0, failChance: 0 },
  { method: "POST", host: "hooks.shopkit.dev", path: "/stripe", base: 96, jitter: 20, slowChance: 0.02, failChance: 0.01 },
];

function initial(): Endpoint[] {
  return SEED.map((e, i) => {
    const checks = Array.from({ length: HISTORY }, () => sample(e));
    // The webhook receiver had a short outage earlier in the window.
    if (i === 4) {
      for (let k = 14; k < 19; k++) checks[k] = { id: nextId++, ms: 0, status: "down" };
      checks[19] = { id: nextId++, ms: 412, status: "degraded" };
    }
    return { ...e, checks };
  });
}

const barColor: Record<Status, string> = {
  up: "bg-up",
  degraded: "bg-degraded",
  down: "bg-down",
};

const statusWord: Record<Status, string> = {
  up: "Up",
  degraded: "Slow",
  down: "Down",
};

function uptime(checks: Check[]) {
  const ok = checks.filter((c) => c.status !== "down").length;
  return ((ok / checks.length) * 100).toFixed(2);
}

export default function Board() {
  const [endpoints, setEndpoints] = useState(initial);
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let c = 0;
    const t = setInterval(() => {
      const row = c % SEED.length;
      const next = sample(SEED[row]);
      c += 1;
      setCursor(c);
      setEndpoints((eps) =>
        eps.map((e, i) => (i === row ? { ...e, checks: [...e.checks.slice(1), next] } : e)),
      );
    }, 900);
    return () => clearInterval(t);
  }, []);

  const latest = endpoints.map((e) => e.checks[e.checks.length - 1].status);
  const worst: Status = latest.includes("down")
    ? "down"
    : latest.includes("degraded")
      ? "degraded"
      : "up";
  const summary =
    worst === "up"
      ? "All endpoints responding"
      : worst === "degraded"
        ? `${latest.filter((s) => s === "degraded").length} endpoint responding slowly`
        : "An endpoint is failing";

  return (
    <div className="rounded-xl border border-rule bg-card shadow-[0_1px_0_#d5dce4,0_24px_48px_-24px_rgba(23,32,51,0.25)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="text-[15px] font-semibold">shopkit / production</span>
          <span className="text-[13px] text-muted">every 30s from 14 regions</span>
        </div>
        <div className="flex items-center gap-2 text-[14px] font-medium" aria-live="polite">
          <span className={`size-2.5 rounded-full ${barColor[worst]}`} aria-hidden />
          {summary}
        </div>
      </div>

      <ul className="divide-y divide-rule">
        {endpoints.map((e, i) => {
          const max = Math.max(...e.checks.map((c) => c.ms), e.base * 2);
          const last = e.checks[e.checks.length - 1];
          return (
            <li
              key={e.path}
              className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 px-5 py-4 sm:px-6 lg:grid-cols-[minmax(0,17rem)_1fr_auto]"
            >
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="w-10 shrink-0 text-[12px] font-bold text-muted">{e.method}</span>
                  <span className="truncate text-[15px] font-semibold">{e.path}</span>
                </div>
                <div className="pl-12 text-[13px] text-muted">{e.host}</div>
              </div>

              <div
                className="col-span-2 flex h-10 items-end gap-[3px] lg:col-span-1 lg:order-none order-last"
                role="img"
                aria-label={`Last ${HISTORY} checks for ${e.path}, ${uptime(e.checks)}% successful`}
              >
                {e.checks.map((c, k) => (
                  <span
                    key={c.id}
                    className={`flex-1 rounded-[2px] ${barColor[c.status]} ${
                      k === HISTORY - 1 && i === (cursor - 1 + SEED.length) % SEED.length ? "tick-in" : ""
                    }`}
                    style={{
                      height: c.status === "down" ? "100%" : `${Math.max(14, (c.ms / max) * 100)}%`,
                      opacity: c.status === "up" ? 0.55 + 0.45 * (k / HISTORY) : 1,
                    }}
                  />
                ))}
              </div>

              <div className="text-right">
                <div className="text-[15px] font-semibold">
                  {last.status === "down" ? (
                    <span className="text-down">502</span>
                  ) : (
                    <>
                      {last.ms}
                      <span className="ml-0.5 text-[12px] font-medium text-muted">ms</span>
                    </>
                  )}
                </div>
                <div className="text-[13px] text-muted">
                  {statusWord[last.status]}, {uptime(e.checks)}%
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
