import { useId, useState } from 'react'
import { Rosette } from './Rosette'

const YIELD = 0.0362
const START = new Date(2026, 11, 1) // December 2026

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

function niceRound(v: number) {
  const mag = Math.pow(10, Math.floor(Math.log10(v)) - 1)
  return Math.round(v / mag) * mag
}

// Sliders move on a log scale so both a $150k pre-seed and a $9M Series A feel precise.
const cashFrom = (s: number) => niceRound(Math.pow(10, 5 + s * 2))
const burnFrom = (s: number) => niceRound(Math.pow(10, 4 + s * 1.7))

function monthsWithYield(cash: number, burn: number) {
  let c = cash
  let m = 0
  while (c > 0 && m < 600) {
    const interest = (c * YIELD) / 12
    const net = burn - interest
    if (net <= 0) return Infinity
    if (c < net) return m + c / net
    c -= net
    m++
  }
  return m
}

export function Runway() {
  const [cashS, setCashS] = useState(0.62) // ~$1.7M
  const [burnS, setBurnS] = useState(0.5) // ~$70k
  const cashId = useId()
  const burnId = useId()

  const cash = cashFrom(cashS)
  const burn = burnFrom(burnS)
  const plain = cash / burn
  const withYield = monthsWithYield(cash, burn)
  const extraWeeks = Number.isFinite(withYield) ? Math.round((withYield - plain) * 4.345) : null

  const zero = new Date(START)
  zero.setMonth(zero.getMonth() + Math.floor(Number.isFinite(withYield) ? withYield : 600))
  const zeroLabel = zero.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const months = Number.isFinite(withYield) ? Math.floor(withYield) : null

  return (
    <div className="relative border-2 border-ink bg-paper p-1.5">
      <div className="border border-ink px-5 pt-5 pb-6 sm:px-7">
        <div className="flex items-baseline justify-between gap-4 text-sm">
          <span className="font-semibold">Runway check</span>
          <span className="tabular text-intaglio">As of Dec 1, 2026</span>
        </div>

        <div className="relative mx-auto my-2 aspect-square w-full max-w-[19rem]">
          <Rosette lobes={months ?? 64} className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <output
              htmlFor={`${cashId} ${burnId}`}
              aria-live="polite"
              className="block rounded-full bg-paper px-5 py-3"
            >
              <span className="tabular block font-display text-6xl leading-none text-serial">
                {months === null ? '∞' : months}
              </span>
              <span className="mt-1 block text-sm font-medium">
                {months === 1 ? 'month' : 'months'} of runway
              </span>
            </output>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor={cashId} className="text-sm font-medium">
                Cash in the bank
              </label>
              <span className="tabular font-semibold">{usd.format(cash)}</span>
            </div>
            <input
              id={cashId}
              type="range"
              min={0}
              max={1}
              step={0.005}
              value={cashS}
              onChange={(e) => setCashS(Number(e.target.value))}
              aria-valuetext={usd.format(cash)}
              className="range"
            />
          </div>
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor={burnId} className="text-sm font-medium">
                Monthly spend
              </label>
              <span className="tabular font-semibold">{usd.format(burn)}</span>
            </div>
            <input
              id={burnId}
              type="range"
              min={0}
              max={1}
              step={0.005}
              value={burnS}
              onChange={(e) => setBurnS(Number(e.target.value))}
              aria-valuetext={usd.format(burn)}
              className="range"
            />
          </div>
        </div>

        <p className="mt-5 border-t border-ink/30 pt-4 text-[0.9375rem] leading-relaxed">
          {months === null ? (
            <>Treasury yield covers your spend. The balance never runs out at this rate.</>
          ) : (
            <>
              Cash runs out in <strong className="text-serial">{zeroLabel}</strong>.{' '}
              {extraWeeks && extraWeeks > 0
                ? `Treasury yield on idle cash buys ${extraWeeks} more ${extraWeeks === 1 ? 'week' : 'weeks'}.`
                : 'Raise or cut spend before then.'}
            </>
          )}
        </p>
      </div>
    </div>
  )
}
