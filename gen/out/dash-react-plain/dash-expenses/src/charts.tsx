import { useState } from 'react'
import { CATEGORIES, CATEGORY_COLORS, type Category } from './data'
import { money, moneyCompact, monthLabel, niceTicks, useElementWidth, type MonthKey } from './lib'

/* ------------------------------------------------------------------ */
/* Cumulative spending pace for one month                              */
/* ------------------------------------------------------------------ */

interface PaceProps {
  days: number
  /** cumulative spend per day for the selected month; may be shorter than `days` */
  current: number[]
  previous: number[]
  budget: number
  monthName: string
  prevMonthName: string
}

export function PaceChart({ days, current, previous, budget, monthName, prevMonthName }: PaceProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const height = 240
  const pad = { top: 12, right: 12, bottom: 26, left: 52 }
  const w = Math.max(0, width - pad.left - pad.right)
  const h = height - pad.top - pad.bottom

  const max = Math.max(budget, ...current, ...previous, 1)
  const ticks = niceTicks(max)
  const yMax = ticks[ticks.length - 1]
  const x = (day: number) => ((day - 1) / Math.max(1, days - 1)) * w
  const y = (v: number) => h - (v / yMax) * h

  const line = (vals: number[]) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(i + 1)},${y(v)}`).join('')
  const area = (vals: number[]) =>
    vals.length ? `${line(vals)}L${x(vals.length)},${h}L${x(1)},${h}Z` : ''

  const xLabels = [1, 8, 15, 22, days]

  const onMove = (e: React.MouseEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const rel = (e.clientX - rect.left) / rect.width
    setHover(Math.min(days, Math.max(1, Math.round(rel * (days - 1)) + 1)))
  }

  const hoverCur = hover && hover <= current.length ? current[hover - 1] : undefined
  const hoverPrev = hover && hover <= previous.length ? previous[hover - 1] : undefined

  return (
    <div ref={ref} className="relative">
      {width > 0 && (
        <svg width={width} height={height} className="block">
          <g transform={`translate(${pad.left},${pad.top})`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={0} x2={w} y1={y(t)} y2={y(t)} className="stroke-slate-100" />
                <text x={-8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-slate-400 text-[11px] tabular-nums">
                  {moneyCompact(t)}
                </text>
              </g>
            ))}
            {xLabels.map((d) => (
              <text key={d} x={x(d)} y={h + 18} textAnchor="middle" className="fill-slate-400 text-[11px]">
                {d}
              </text>
            ))}

            {/* budget pace: straight line from 0 to the monthly budget */}
            <line
              x1={x(1)}
              y1={y(budget / days)}
              x2={x(days)}
              y2={y(budget)}
              className="stroke-slate-400"
              strokeDasharray="2 4"
              strokeWidth={1.5}
            />
            <path d={line(previous)} fill="none" className="stroke-slate-300" strokeWidth={1.75} />
            <path d={area(current)} className="fill-indigo-500/10" />
            <path d={line(current)} fill="none" className="stroke-indigo-600" strokeWidth={2.25} strokeLinejoin="round" />
            {current.length > 0 && (
              <circle cx={x(current.length)} cy={y(current[current.length - 1])} r={3.5} className="fill-indigo-600" />
            )}

            {hover && (
              <>
                <line x1={x(hover)} x2={x(hover)} y1={0} y2={h} className="stroke-slate-300" />
                {hoverCur !== undefined && <circle cx={x(hover)} cy={y(hoverCur)} r={4} className="fill-white stroke-indigo-600" strokeWidth={2} />}
                {hoverPrev !== undefined && <circle cx={x(hover)} cy={y(hoverPrev)} r={3} className="fill-white stroke-slate-400" strokeWidth={1.5} />}
              </>
            )}
            <rect width={w} height={h} fill="transparent" onMouseMove={onMove} onMouseLeave={() => setHover(null)} />
          </g>
        </svg>
      )}
      {hover && width > 0 && (
        <div
          className="pointer-events-none absolute top-2 z-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-md"
          style={{
            left: Math.min(pad.left + x(hover) + 12, width - 180),
          }}
        >
          <div className="mb-1 font-medium text-slate-900">Day {hover}</div>
          <Row color="bg-indigo-600" label={monthName} value={hoverCur} />
          <Row color="bg-slate-300" label={prevMonthName} value={hoverPrev} />
          <Row color="bg-slate-400" label="Budget pace" value={(budget / days) * hover} />
        </div>
      )}
    </div>
  )
}

function Row({ color, label, value }: { color: string; label: string; value?: number }) {
  return (
    <div className="flex items-center gap-2 py-0.5">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      <span className="text-slate-500">{label}</span>
      <span className="ml-auto pl-4 font-medium tabular-nums text-slate-900">
        {value === undefined ? '—' : money(value)}
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 12-month stacked bars                                               */
/* ------------------------------------------------------------------ */

export interface MonthTotals {
  key: MonthKey
  byCategory: Record<Category, number>
  total: number
}

interface TrendProps {
  months: MonthTotals[]
  selected: MonthKey
  onSelect: (k: MonthKey) => void
  budget: number
}

export function TrendChart({ months, selected, onSelect, budget }: TrendProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const height = 240
  const pad = { top: 12, right: 8, bottom: 26, left: 52 }
  const w = Math.max(0, width - pad.left - pad.right)
  const h = height - pad.top - pad.bottom
  const ticks = niceTicks(Math.max(budget, ...months.map((m) => m.total)))
  const yMax = ticks[ticks.length - 1]
  const y = (v: number) => h - (v / yMax) * h
  const slot = w / Math.max(1, months.length)
  const barW = Math.min(36, slot * 0.62)

  const hovered = hover !== null ? months[hover] : null

  return (
    <div ref={ref} className="relative">
      {width > 0 && (
        <svg width={width} height={height} className="block">
          <g transform={`translate(${pad.left},${pad.top})`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={0} x2={w} y1={y(t)} y2={y(t)} className="stroke-slate-100" />
                <text x={-8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-slate-400 text-[11px] tabular-nums">
                  {moneyCompact(t)}
                </text>
              </g>
            ))}
            {months.map((m, i) => {
              const cx = slot * i + slot / 2
              let acc = 0
              const dim = m.key !== selected && hover !== i
              return (
                <g
                  key={m.key}
                  className="cursor-pointer"
                  onClick={() => onSelect(m.key)}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                >
                  <rect x={slot * i} y={0} width={slot} height={h} fill="transparent" />
                  {CATEGORIES.map((c) => {
                    const v = m.byCategory[c]
                    if (!v) return null
                    const y0 = y(acc)
                    acc += v
                    const y1 = y(acc)
                    return (
                      <rect
                        key={c}
                        x={cx - barW / 2}
                        y={y1}
                        width={barW}
                        height={Math.max(0, y0 - y1 - 1)}
                        fill={CATEGORY_COLORS[c]}
                        opacity={dim ? 0.35 : 1}
                      />
                    )
                  })}
                  <text
                    x={cx}
                    y={h + 18}
                    textAnchor="middle"
                    className={`text-[11px] ${m.key === selected ? 'fill-slate-900 font-semibold' : 'fill-slate-400'}`}
                  >
                    {monthLabel(m.key, 'short')}
                  </text>
                </g>
              )
            })}
            <line x1={0} x2={w} y1={y(budget)} y2={y(budget)} className="stroke-slate-500" strokeDasharray="4 4" />
            <text x={w} y={y(budget) - 5} textAnchor="end" className="fill-slate-500 text-[10px]">
              Budget {moneyCompact(budget)}
            </text>
          </g>
        </svg>
      )}
      {hovered && hover !== null && (
        <div
          className="pointer-events-none absolute top-2 z-10 w-52 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-md"
          style={{
            left: Math.max(0, Math.min(pad.left + slot * hover + slot / 2 + barW / 2 + 8, width - 216)),
          }}
        >
          <div className="mb-1 flex justify-between font-medium text-slate-900">
            <span>{monthLabel(hovered.key)}</span>
            <span className="tabular-nums">{moneyCompact(hovered.total)}</span>
          </div>
          {CATEGORIES.filter((c) => hovered.byCategory[c] > 0)
            .sort((a, b) => hovered.byCategory[b] - hovered.byCategory[a])
            .map((c) => (
              <div key={c} className="flex items-center gap-2 py-px">
                <span className="h-2 w-2 rounded-sm" style={{ background: CATEGORY_COLORS[c] }} />
                <span className="text-slate-500">{c}</span>
                <span className="ml-auto tabular-nums text-slate-800">{money(hovered.byCategory[c])}</span>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}
