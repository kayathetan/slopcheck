import { useState } from "react";

type Person = { name: string; city: string; offset: number };

const team: Person[] = [
  { name: "Priya", city: "San Francisco", offset: -8 },
  { name: "Rafael", city: "São Paulo", offset: -3 },
  { name: "Lena", city: "Berlin", offset: 1 },
  { name: "Arjun", city: "Bangalore", offset: 5.5 },
  { name: "Mei", city: "Singapore", offset: 8 },
];

const WORK_START = 9;
const WORK_END = 18;

function wrap(h: number) {
  return ((h % 24) + 24) % 24;
}

function fmt(h: number) {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function statusFor(local: number) {
  if (local >= WORK_START && local < WORK_END) {
    return { kind: "in" as const, label: "In the meeting" };
  }
  if (local >= 23 || local < 7) {
    return { kind: "asleep" as const, label: "Asleep" };
  }
  return { kind: "off" as const, label: "Off for the day" };
}

export function TimezoneRelay() {
  const [utc, setUtc] = useState(17); // 09:00 in San Francisco

  const rows = team.map((p) => {
    const local = wrap(utc + p.offset);
    return { ...p, local, status: statusFor(local) };
  });
  const missing = rows.filter((r) => r.status.kind !== "in").length;

  return (
    <div className="rounded-sm border border-rule bg-[#fbfaf6]">
      <div className="flex flex-col gap-4 border-b border-rule px-5 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-7">
        <div className="flex-1">
          <label htmlFor="meeting-time" className="font-mono text-[11px] uppercase tracking-wider text-ink-3">
            Move the meeting
          </label>
          <input
            id="meeting-time"
            type="range"
            min={0}
            max={23.5}
            step={0.5}
            value={utc}
            onChange={(e) => setUtc(Number(e.target.value))}
            className="mt-3 block w-full max-w-md accent-signal"
            aria-valuetext={`${fmt(utc)} UTC`}
          />
        </div>
        <p className="font-serif text-xl sm:text-right">
          <span className="font-mono text-base text-ink-3">{fmt(utc)} UTC &rarr; </span>
          {missing === 0 ? (
            "everyone's there. Rare."
          ) : (
            <>
              <span className="text-signal">{missing}</span> of {team.length} can&rsquo;t make it
            </>
          )}
        </p>
      </div>

      <ul>
        {rows.map((r) => (
          <li key={r.name} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 border-b border-rule/70 px-5 py-3.5 last:border-b-0 sm:grid-cols-[11rem_1fr_13rem] sm:px-7">
            <div>
              <p className="font-medium">{r.name}</p>
              <p className="font-mono text-[12px] text-ink-3">
                {r.city} &middot; {fmt(r.local)}
              </p>
            </div>

            {/* 24h day strip, local time */}
            <div className="relative col-span-2 h-6 sm:col-span-1 sm:order-none order-last" aria-hidden>
              <div className="absolute inset-y-2 inset-x-0 rounded-full bg-paper-2" />
              <div
                className="absolute inset-y-2 rounded-full bg-moss/25"
                style={{ left: `${(WORK_START / 24) * 100}%`, width: `${((WORK_END - WORK_START) / 24) * 100}%` }}
              />
              <div
                className={`absolute top-0 h-6 w-[3px] -translate-x-1/2 rounded-full transition-[left] duration-150 ${
                  r.status.kind === "in" ? "bg-moss" : "bg-signal"
                }`}
                style={{ left: `${(r.local / 24) * 100}%` }}
              />
            </div>

            <p className="text-right text-[14px]">
              {r.status.kind === "in" ? (
                <span className="text-moss">{r.status.label}</span>
              ) : (
                <>
                  <span className="text-ink-2">{r.status.label}</span>
                  <span className="block font-mono text-[12px] text-signal">
                    Recap waiting at {fmt(WORK_START)}
                  </span>
                </>
              )}
            </p>
          </li>
        ))}
      </ul>
      <p className="border-t border-rule px-5 py-3 font-mono text-[11px] text-ink-3 sm:px-7">
        Green band = 09:00&ndash;18:00 local. Recaps are held and delivered at the start of each person&rsquo;s day, not at 3am.
      </p>
    </div>
  );
}
