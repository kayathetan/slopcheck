const txns = [
  { name: "Wire in — Halyard Ventures", note: "Seed, 2nd close", amt: 1_250_000, date: "Nov 28" },
  { name: "Amazon Web Services", note: "Card ··4417 · Priya", amt: -18_412.06, date: "Nov 27" },
  { name: "Gusto Payroll", note: "ACH · 9 employees", amt: -96_380.0, date: "Nov 26" },
  { name: "Treasury yield", note: "Auto-sweep, Nov", amt: 11_904.33, date: "Nov 25" },
  { name: "Figma", note: "Card ··0932 · Design", amt: -675.0, date: "Nov 24" },
];

function money(n: number) {
  const s = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${n < 0 ? "−" : "+"}$${s}`;
}

export default function AccountMock() {
  return (
    <div className="relative">
      <div className="rounded-xl border border-ink/15 bg-[#fbfaf6] shadow-[0_1px_0_rgba(0,0,0,0.04),0_30px_60px_-30px_rgba(18,26,22,0.35)]">
        <div className="flex items-center justify-between border-b border-rule/70 px-5 py-3">
          <div className="flex items-center gap-2 text-[13px] font-medium">
            <span className="grid size-5 place-items-center rounded bg-ink text-[10px] font-semibold text-paper">N</span>
            Northwind Robotics, Inc.
          </div>
          <span className="font-mono text-[11px] text-ink-3">Operating ··8820</span>
        </div>

        <div className="grid grid-cols-2 border-b border-rule/70">
          <div className="border-r border-rule/70 px-5 py-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-ink-3">Total cash</p>
            <p className="tabular mt-1 font-mono text-2xl font-medium tracking-tight">$4,812,309.18</p>
            <p className="mt-1 text-[12px] text-ink-3">
              $3.9M in treasury · <span className="text-moss-2">4.12% yield</span>
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-ink-3">Runway</p>
            <p className="tabular mt-1 font-mono text-2xl font-medium tracking-tight">
              23.6 <span className="text-base text-ink-3">mo</span>
            </p>
            <p className="mt-1 text-[12px] text-ink-3">
              Net burn $203k/mo · <span className="text-signal">↑ 8% vs Oct</span>
            </p>
          </div>
        </div>

        <ul className="divide-y divide-rule/60">
          {txns.map((t) => (
            <li key={t.name} className="flex items-center justify-between gap-4 px-5 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium">{t.name}</p>
                <p className="truncate text-[11.5px] text-ink-3">{t.note}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className={`tabular font-mono text-[13px] ${t.amt > 0 ? "text-moss-2" : "text-ink"}`}>{money(t.amt)}</p>
                <p className="text-[11px] text-ink-3">{t.date}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* card floating */}
      <div className="absolute -bottom-10 -left-6 hidden w-56 rotate-[-6deg] rounded-xl bg-moss p-4 text-paper shadow-[0_20px_40px_-15px_rgba(18,26,22,0.6)] sm:block">
        <div className="flex items-start justify-between">
          <span className="font-display text-xl italic leading-none">Keel</span>
          <span className="font-mono text-[10px] opacity-70">DEBIT</span>
        </div>
        <div className="mt-7 h-6 w-8 rounded-sm bg-gradient-to-br from-[#e8d9a8] to-[#b39a5a]" />
        <p className="tabular mt-3 font-mono text-[12px] tracking-[0.18em]">•••• 4417</p>
        <div className="mt-1 flex justify-between text-[10px] opacity-80">
          <span>PRIYA RAMAN</span>
          <span>Limit $25k</span>
        </div>
      </div>
    </div>
  );
}
