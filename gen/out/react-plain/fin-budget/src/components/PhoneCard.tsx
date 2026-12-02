const txns = [
  { name: "Trader Joe's", tag: "Groceries", amt: -23.18 },
  { name: "Split: utilities w/ Maya", tag: "Bills", amt: -41.5 },
  { name: "Venmo from Jordan", tag: "Paid back", amt: 18.0 },
  { name: "Spotify", tag: "Subscription", amt: -11.99 },
]

export default function PhoneCard() {
  return (
    <div className="relative mx-auto w-[300px] sm:w-[330px]">
      {/* sticky note */}
      <div className="float-slow absolute -left-10 top-24 z-20 hidden w-40 bg-butter p-3 text-[13px] leading-snug shadow-[0_8px_20px_-8px_rgba(0,0,0,0.35)] sm:block">
        <p className="font-display italic">"rent's already set aside. this is the real number."</p>
      </div>

      <div className="relative z-10 rounded-[2.6rem] border-[10px] border-ink bg-paper shadow-[0_30px_60px_-25px_rgba(22,21,19,0.55)]">
        <div className="mx-auto mt-2 h-5 w-24 rounded-full bg-ink" />
        <div className="px-5 pb-6 pt-5">
          <div className="flex items-center justify-between text-xs text-ink-2">
            <span>Tue, Mar 11</span>
            <span className="rounded-full border border-line px-2 py-0.5">Payday in 9 days</span>
          </div>

          <p className="mt-6 text-xs uppercase tracking-[0.14em] text-ink-2">Safe to spend today</p>
          <p className="tnum mt-1 font-display text-6xl font-semibold tracking-tight">
            $27<span className="text-3xl text-ink-2">.40</span>
          </p>
          <p className="mt-1 text-sm text-moss">+$4.10 from yesterday — you cooked.</p>

          {/* month bar */}
          <div className="mt-5">
            <div className="flex h-2.5 overflow-hidden rounded-full bg-paper-2">
              <div className="w-[52%] bg-ink" />
              <div className="w-[10%] bg-moss" />
              <div className="w-[22%] bg-tomato" />
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-ink-2">
              <span>Bills</span>
              <span>Saved</span>
              <span>Spent</span>
              <span>Left</span>
            </div>
          </div>

          <ul className="mt-5 divide-y divide-line border-t border-line">
            {txns.map((t) => (
              <li key={t.name} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="text-sm font-medium">{t.name}</p>
                  <p className="text-[11px] text-ink-2">{t.tag}</p>
                </div>
                <span className={`tnum font-mono text-sm ${t.amt > 0 ? "text-moss" : ""}`}>
                  {t.amt > 0 ? "+" : "−"}${Math.abs(t.amt).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
