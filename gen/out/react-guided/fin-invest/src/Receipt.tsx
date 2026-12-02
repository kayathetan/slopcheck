import { useId, useMemo, useState, type CSSProperties } from "react"

type Purchase = { id: string; place: string; day: string; price: number }

const PURCHASES: Purchase[] = [
  { id: "a", place: "Corner Bakery, oat latte", day: "Mon", price: 4.35 },
  { id: "b", place: "Metro card top-up", day: "Mon", price: 12.5 },
  { id: "c", place: "Green Basket groceries", day: "Tue", price: 38.12 },
  { id: "d", place: "Pharmacy", day: "Wed", price: 9.79 },
  { id: "e", place: "Ramen Hana", day: "Thu", price: 17.4 },
  { id: "f", place: "Bookshop paperback", day: "Sat", price: 13.99 },
  { id: "g", place: "Laundromat", day: "Sun", price: 6.25 },
]

const RATE = 0.05 // illustrative annual return

const money = (n: number, digits = 2) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: digits, maximumFractionDigits: digits })

function roundUp(price: number) {
  const cents = Math.round(price * 100)
  const r = (100 - (cents % 100)) % 100
  return r === 0 ? 1 : r / 100 // whole-dollar purchases round up a full dollar
}

export default function Receipt() {
  const [on, setOn] = useState<Set<string>>(() => new Set(PURCHASES.map((p) => p.id)))
  const [mult, setMult] = useState(1)
  const [years, setYears] = useState(10)
  const sliderId = useId()

  const weekly = useMemo(
    () => PURCHASES.filter((p) => on.has(p.id)).reduce((s, p) => s + roundUp(p.price) * mult, 0),
    [on, mult],
  )

  const { future, contributed } = useMemo(() => {
    const monthly = (weekly * 52) / 12
    const i = RATE / 12
    const n = years * 12
    const fv = i === 0 ? monthly * n : monthly * ((Math.pow(1 + i, n) - 1) / i)
    return { future: fv, contributed: monthly * n }
  }, [weekly, years])

  const toggle = (id: string) =>
    setOn((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <div className="relative mx-auto w-full max-w-[26rem]">
      <div className="receipt-edge bg-white shadow-[0_30px_60px_-30px_rgb(29_33_80/0.45)]">
        <div className="px-6 pt-6 pb-4 sm:px-7">
          <div className="flex items-baseline justify-between">
            <p className="font-display text-lg font-semibold">Your week, rounded up</p>
            <p className="text-sm text-ink-soft">Tap to include</p>
          </div>

          <ul className="mt-4 divide-y divide-dashed divide-mist border-y border-dashed border-mist">
            {PURCHASES.map((p) => {
              const active = on.has(p.id)
              const r = roundUp(p.price) * mult
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => toggle(p.id)}
                    aria-pressed={active}
                    className="tnum grid w-full grid-cols-[2.25rem_1fr_auto_4.25rem] items-center gap-2 py-2.5 text-left text-[0.95rem] transition-colors hover:bg-paper/60"
                  >
                    <span className="text-sm text-ink-soft">{p.day}</span>
                    <span className={active ? "" : "text-ink-soft line-through decoration-mist"}>{p.place}</span>
                    <span className="text-ink-soft">{money(p.price)}</span>
                    <span className="flex justify-end">
                      {active ? (
                        <span
                          key={`${p.id}-${mult}`}
                          className="coin-in inline-flex items-center rounded-full bg-brass-light px-2 py-0.5 text-sm font-bold text-[#7a5410]"
                        >
                          +{Math.round(r * 100)}¢
                        </span>
                      ) : (
                        <span className="px-2 text-sm text-mist">—</span>
                      )}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          <fieldset className="mt-4 flex items-center justify-between gap-3">
            <legend className="sr-only">Round-up multiplier</legend>
            <span className="text-sm text-ink-soft" aria-hidden>
              Multiply round-ups
            </span>
            <div className="flex rounded-full bg-paper p-1">
              {[1, 2, 3].map((m) => (
                <label key={m} className="cursor-pointer">
                  <input
                    type="radio"
                    name="mult"
                    className="peer sr-only"
                    checked={mult === m}
                    onChange={() => setMult(m)}
                  />
                  <span className="block rounded-full px-3.5 py-1 text-sm font-bold text-ink-soft transition-colors peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-brass">
                    {m}×
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="tnum mt-5 flex items-baseline justify-between border-t-2 border-ink pt-3">
            <span className="font-bold">Invested this week</span>
            <span className="font-display text-2xl font-extrabold" aria-live="polite">
              {money(weekly)}
            </span>
          </div>
        </div>

        <div className="bg-ink px-6 pt-5 pb-7 text-white sm:px-7">
          <label htmlFor={sliderId} className="flex items-baseline justify-between text-sm text-mist">
            <span>Keep it up for</span>
            <span className="tnum font-bold text-white">
              {years} {years === 1 ? "year" : "years"}
            </span>
          </label>
          <input
            id={sliderId}
            type="range"
            min={1}
            max={30}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            style={{ "--fill": `${((years - 1) / 29) * 100}%` } as CSSProperties}
            className="mt-3"
          />
          <p className="tnum mt-4 font-display text-5xl font-extrabold tracking-tight text-brass-light">
            {money(future, 0)}
          </p>
          <p className="tnum mt-1 text-sm text-mist">
            {money(contributed, 0)} of spare change, plus {money(Math.max(0, future - contributed), 0)} of growth
          </p>
        </div>
      </div>
      <p className="mt-4 px-1 text-xs leading-relaxed text-ink-soft">
        Illustration only. Assumes the same weekly round-ups and a steady 5% yearly return, which no investment
        guarantees. Your balance can go down as well as up.
      </p>
    </div>
  )
}
