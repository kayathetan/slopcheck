import { useId, useMemo, useState } from "react"

type Freq = "weekly" | "biweekly" | "monthly"
const DAYS: Record<Freq, number> = { weekly: 7, biweekly: 14, monthly: 30 }
const LABEL: Record<Freq, string> = { weekly: "Weekly", biweekly: "Every 2 weeks", monthly: "Monthly" }

const usd = (n: number, digits = 0) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: digits, minimumFractionDigits: digits })

function Slider(props: {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (n: number) => void
  format: (n: number) => string
  hint?: string
}) {
  const id = useId()
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-medium">
          {props.label}
        </label>
        <span className="tnum font-mono text-sm">{props.format(props.value)}</span>
      </div>
      <input
        id={id}
        type="range"
        className="mt-3"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
      {props.hint && <p className="mt-1.5 text-xs text-ink-2">{props.hint}</p>}
    </div>
  )
}

export default function Calculator() {
  const [freq, setFreq] = useState<Freq>("biweekly")
  const [pay, setPay] = useState(1650)
  const [bills, setBills] = useState(980)
  const [save, setSave] = useState(10)

  const r = useMemo(() => {
    const saved = Math.round((pay * save) / 100)
    const left = pay - bills - saved
    const days = DAYS[freq]
    const perDay = left / days
    return { saved, left, days, perDay }
  }, [freq, pay, bills, save])

  const pct = (n: number) => `${Math.max(0, Math.min(100, (n / pay) * 100))}%`
  const over = r.left < 0

  return (
    <div className="grid overflow-hidden rounded-3xl border border-ink bg-paper lg:grid-cols-[1.15fr_1fr]">
      {/* Inputs */}
      <div className="space-y-7 p-6 sm:p-10">
        <fieldset>
          <legend className="text-sm font-medium">How often do you get paid?</legend>
          <div className="mt-3 inline-flex rounded-full border border-ink p-1">
            {(Object.keys(DAYS) as Freq[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFreq(f)}
                aria-pressed={freq === f}
                className={`rounded-full px-3.5 py-1.5 text-sm transition-colors sm:px-4 ${
                  freq === f ? "bg-ink text-paper" : "text-ink hover:bg-paper-2"
                }`}
              >
                {LABEL[f]}
              </button>
            ))}
          </div>
        </fieldset>

        <Slider
          label="Take-home pay per check"
          value={pay}
          min={400}
          max={5000}
          step={25}
          onChange={setPay}
          format={(n) => usd(n)}
          hint="After taxes — the number that actually lands in your account."
        />
        <Slider
          label="Fixed bills this period"
          value={bills}
          min={0}
          max={4000}
          step={10}
          onChange={setBills}
          format={(n) => usd(n)}
          hint="Your share of rent, phone, loans, subscriptions, transit pass."
        />
        <Slider
          label="Pay yourself first"
          value={save}
          min={0}
          max={40}
          step={1}
          onChange={setSave}
          format={(n) => `${n}% · ${usd(r.saved)}`}
          hint="Moved to savings the day your check lands, before you can miss it."
        />
      </div>

      {/* Result — styled as a receipt */}
      <div className="relative bg-ink p-6 text-paper sm:p-10" aria-live="polite">
        <div className="receipt-edge mx-auto max-w-sm bg-paper px-6 pb-10 pt-7 font-mono text-[13px] text-ink">
          <p className="text-center text-xs tracking-[0.25em]">LEFTOVER · ESTIMATE</p>
          <p className="mt-1 text-center text-[11px] text-ink-2">{LABEL[freq].toUpperCase()} · {r.days} DAYS</p>
          <div className="my-4 border-t border-dashed border-ink/40" />
          <Row label="Paycheck" value={usd(pay)} />
          <Row label="Bills" value={`−${usd(bills)}`} />
          <Row label={`Savings ${save}%`} value={`−${usd(r.saved)}`} />
          <div className="my-4 border-t border-dashed border-ink/40" />
          <Row label="Left to live on" value={usd(r.left)} strong />

          <div className="mt-5 flex h-2 overflow-hidden rounded-full bg-paper-2">
            <div className="bg-ink transition-[width] duration-300" style={{ width: pct(bills) }} />
            <div className="bg-moss transition-[width] duration-300" style={{ width: pct(r.saved) }} />
            <div className="bg-tomato transition-[width] duration-300" style={{ width: pct(Math.max(0, r.left)) }} />
          </div>

          <div className="mt-7 text-center">
            <p className="text-[11px] tracking-[0.2em] text-ink-2">SAFE TO SPEND / DAY</p>
            <p className={`tnum mt-1 font-display text-5xl font-semibold ${over ? "text-tomato-dark" : ""}`}>
              {over ? usd(r.perDay) : usd(r.perDay, 2)}
            </p>
            <p className="mt-3 font-sans text-xs leading-relaxed text-ink-2">
              {over
                ? "Your bills outrun this paycheck. Leftover would flag this before payday and show which bills to move."
                : r.perDay < 15
                  ? "Tight, but workable. Leftover would surface the subscriptions worth cutting first."
                  : "That's your daily number. Spend less one day and it rolls into tomorrow."}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between py-0.5 ${strong ? "font-semibold" : ""}`}>
      <span>{label}</span>
      <span className="tnum">{value}</span>
    </div>
  )
}
