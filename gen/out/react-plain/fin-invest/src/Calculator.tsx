import { useId, useMemo, useState } from 'react'

const usd = (n: number, digits = 0) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })

const AVG_ROUND_UP = 0.5
const WEEKS_PER_MONTH = 52 / 12

type Point = { year: number; deposited: number; balance: number }

function project(monthly: number, years: number, annualRate: number): Point[] {
  const i = annualRate / 12
  const points: Point[] = []
  let balance = 0
  for (let m = 1; m <= years * 12; m++) {
    balance = balance * (1 + i) + monthly
    if (m % 12 === 0) points.push({ year: m / 12, deposited: monthly * m, balance })
  }
  return points
}

function Slider(props: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  display: string
  onChange: (v: number) => void
}) {
  const id = useId()
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm text-ink-soft">
          {props.label}
        </label>
        <span className="font-mono text-sm tabular text-ink">{props.display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
        className="mt-2 w-full"
      />
    </div>
  )
}

function Segmented<T extends string | number>(props: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <fieldset>
      <legend className="text-sm text-ink-soft">{props.label}</legend>
      <div className="mt-2 inline-flex rounded-full border border-ink/15 bg-paper p-1">
        {props.options.map((o) => {
          const active = o.value === props.value
          return (
            <button
              key={String(o.value)}
              type="button"
              aria-pressed={active}
              onClick={() => props.onChange(o.value)}
              className={`rounded-full px-4 py-1.5 font-mono text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss ${
                active ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
              }`}
            >
              {o.label}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

function Chart({ points }: { points: Point[] }) {
  const max = Math.max(...points.map((p) => p.balance), 1)
  const w = 100 / points.length
  return (
    <svg
      viewBox="0 0 100 60"
      preserveAspectRatio="none"
      className="h-44 w-full"
      role="img"
      aria-label="Bar chart of deposits and illustrative growth by year"
    >
      {points.map((p, idx) => {
        const x = idx * w + w * 0.18
        const bw = w * 0.64
        const hBal = (p.balance / max) * 58
        const hDep = (p.deposited / max) * 58
        return (
          <g key={p.year}>
            <rect x={x} y={60 - hBal} width={bw} height={hBal} fill="var(--color-coin)" rx="0.6" />
            <rect x={x} y={60 - hDep} width={bw} height={hDep} fill="var(--color-moss)" rx="0.6" />
          </g>
        )
      })}
    </svg>
  )
}

export default function Calculator() {
  const [purchases, setPurchases] = useState(15)
  const [multiplier, setMultiplier] = useState<1 | 2 | 3>(1)
  const [recurring, setRecurring] = useState(5)
  const [years, setYears] = useState(10)
  const [rate, setRate] = useState<0.03 | 0.05 | 0.07>(0.05)

  const weeklyRoundUps = purchases * AVG_ROUND_UP * multiplier
  const monthly = (weeklyRoundUps + recurring) * WEEKS_PER_MONTH

  const points = useMemo(() => project(monthly, years, rate), [monthly, years, rate])
  const last = points[points.length - 1]
  const growth = last.balance - last.deposited

  return (
    <section id="calculator" className="border-y border-ink/10 bg-paper-deep/60">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-moss">The math</p>
          <h2 className="mt-3 font-display text-4xl leading-tight text-ink sm:text-5xl">
            How much does loose change add up to?
          </h2>
          <p className="mt-4 text-lg text-ink-soft">
            Move the sliders to match how you spend. We assume an average round-up of 50¢ per
            purchase — yours will vary.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.15fr]">
          <div className="space-y-7 rounded-2xl border border-ink/10 bg-paper p-7">
            <Slider
              label="Card purchases per week"
              value={purchases}
              min={0}
              max={40}
              onChange={setPurchases}
              display={`${purchases}`}
            />
            <Segmented
              label="Round-up multiplier"
              value={multiplier}
              onChange={setMultiplier}
              options={[
                { value: 1, label: '1×' },
                { value: 2, label: '2×' },
                { value: 3, label: '3×' },
              ]}
            />
            <Slider
              label="Recurring weekly deposit"
              value={recurring}
              min={0}
              max={50}
              onChange={setRecurring}
              display={usd(recurring)}
            />
            <Slider
              label="Years invested"
              value={years}
              min={1}
              max={30}
              onChange={setYears}
              display={`${years} yr${years === 1 ? '' : 's'}`}
            />
            <Segmented
              label="Assumed annual return"
              value={rate}
              onChange={setRate}
              options={[
                { value: 0.03, label: '3%' },
                { value: 0.05, label: '5%' },
                { value: 0.07, label: '7%' },
              ]}
            />
          </div>

          <div className="flex flex-col rounded-2xl bg-ink p-7 text-paper">
            <div className="grid grid-cols-2 gap-6 border-b border-paper/15 pb-6">
              <div>
                <p className="text-sm text-paper/60">You’d put in</p>
                <p className="mt-1 font-mono text-sm tabular text-paper/80">
                  {usd(monthly, 2)}/mo
                </p>
                <p className="mt-2 font-display text-3xl tabular">{usd(last.deposited)}</p>
              </div>
              <div>
                <p className="text-sm text-paper/60">Illustrative balance</p>
                <p className="mt-1 font-mono text-sm tabular text-coin">
                  +{usd(growth)} growth
                </p>
                <p className="mt-2 font-display text-3xl tabular text-coin-soft">
                  {usd(last.balance)}
                </p>
              </div>
            </div>

            <div className="mt-6 flex-1">
              <Chart points={points} />
              <div className="mt-2 flex justify-between font-mono text-xs text-paper/50">
                <span>Year 1</span>
                <span>Year {years}</span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-paper/70">
              <span className="flex items-center gap-2">
                <span className="size-2.5 rounded-sm bg-moss" aria-hidden /> Your deposits
              </span>
              <span className="flex items-center gap-2">
                <span className="size-2.5 rounded-sm bg-coin" aria-hidden /> Hypothetical growth
              </span>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-paper/50">
              Hypothetical, compounded monthly, before fees and taxes. Real returns are not steady —
              some years are negative. This is arithmetic, not a forecast.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
