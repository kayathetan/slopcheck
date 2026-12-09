import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const usdRound = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})
const usdCompact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
})

export const money = (n: number) => usd.format(n)
export const moneyRound = (n: number) => usdRound.format(n)
export const moneyCompact = (n: number) => (Math.abs(n) < 1000 ? usdRound.format(n) : usdCompact.format(n))

/** 'YYYY-MM' */
export type MonthKey = string

export const monthKey = (d: Date): MonthKey =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

export const parseMonth = (k: MonthKey) => {
  const [y, m] = k.split('-').map(Number)
  return { year: y, month: m - 1 }
}

export const shiftMonth = (k: MonthKey, delta: number): MonthKey => {
  const { year, month } = parseMonth(k)
  return monthKey(new Date(year, month + delta, 1))
}

export const daysIn = (k: MonthKey) => {
  const { year, month } = parseMonth(k)
  return new Date(year, month + 1, 0).getDate()
}

export const monthLabel = (k: MonthKey, style: 'long' | 'short' = 'long') => {
  const { year, month } = parseMonth(k)
  return new Date(year, month, 1).toLocaleDateString('en-US', {
    month: style,
    year: style === 'long' ? 'numeric' : undefined,
  })
}

export const formatDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function usePersistentState<T>(key: string, init: () => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw) return JSON.parse(raw) as T
    } catch {
      /* ignore corrupt storage */
    }
    return init()
  })
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, setValue] as const
}

export function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    setWidth(el.clientWidth)
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

/** Round a max value up to a "nice" axis ceiling and return tick values. */
export function niceTicks(max: number, count = 4) {
  if (max <= 0) return [0, 1]
  const raw = max / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((s) => s * mag).find((s) => s >= raw) ?? 10 * mag
  const ticks: number[] = []
  for (let v = 0; v <= max + step * 0.999; v += step) ticks.push(v)
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step)
  return ticks
}
