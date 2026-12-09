import { useState } from 'react'
import { breakdown, type Dimension, type Filter, type Range } from './data'
import { flag, fmtCompact, fmtFull, fmtPct } from './format'

type Tab = { dim: Dimension; label: string }

type Props = {
  title: string
  tabs: Tab[]
  range: Range
  filter: Filter
  onSelect: (dim: Dimension, id: string) => void
}

const LIMIT = 7

export function Breakdown({ title, tabs, range, filter, onSelect }: Props) {
  const [dim, setDim] = useState(tabs[0].dim)
  const [expanded, setExpanded] = useState(false)
  const rows = breakdown(dim, range, filter)
  const total = rows.reduce((a, r) => a + r.visitors, 0)
  const max = rows[0]?.visitors ?? 1
  const shown = expanded ? rows : rows.slice(0, LIMIT)

  return (
    <section className="flex flex-col rounded-xl border border-stone-200 bg-white">
      <header className="flex items-center justify-between gap-4 border-b border-stone-100 px-5 py-3.5">
        <h2 className="text-sm font-semibold text-stone-900">{title}</h2>
        {tabs.length > 1 && (
          <div className="flex gap-1 text-xs" role="tablist">
            {tabs.map((t) => (
              <button
                key={t.dim}
                role="tab"
                aria-selected={t.dim === dim}
                onClick={() => {
                  setDim(t.dim)
                  setExpanded(false)
                }}
                className={`rounded-md px-2 py-1 font-medium transition-colors ${
                  t.dim === dim ? 'bg-stone-100 text-stone-900' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </header>

      <div className="flex justify-between px-5 pt-3 pb-1.5 text-[11px] font-medium tracking-wide text-stone-400 uppercase">
        <span>{tabs.find((t) => t.dim === dim)!.label}</span>
        <span>Visitors</span>
      </div>

      <ul className="flex-1 px-3 pb-3">
        {shown.map(({ item, visitors }) => {
          const active = filter?.dim === dim && filter.id === item.id
          return (
            <li key={item.id}>
              <button
                onClick={() => onSelect(dim, item.id)}
                title={`${item.label} — ${fmtFull(visitors)} visitors. Click to ${active ? 'clear' : 'filter'}.`}
                className="group relative flex w-full items-center justify-between gap-4 rounded-md px-2 py-1.5 text-left text-sm"
              >
                <span
                  className={`absolute inset-y-0.5 left-0 rounded transition-[width] duration-300 ${
                    active ? 'bg-blue-100' : 'bg-stone-100 group-hover:bg-blue-50'
                  }`}
                  style={{ width: `${Math.max(1.5, (visitors / max) * 100)}%` }}
                />
                <span className="relative flex min-w-0 items-center gap-2 text-stone-700 group-hover:text-stone-950">
                  {dim === 'country' && <span aria-hidden>{flag(item.id)}</span>}
                  <span className={`truncate ${dim === 'page' ? 'font-mono text-[13px]' : ''}`}>{item.label}</span>
                </span>
                <span className="relative flex shrink-0 items-baseline gap-2 tabular-nums">
                  <span className="w-10 text-right text-xs text-stone-400 opacity-0 transition-opacity group-hover:opacity-100">
                    {fmtPct(visitors / total, visitors / total < 0.1 ? 1 : 0)}
                  </span>
                  <span className="w-12 text-right font-medium text-stone-900">{fmtCompact(visitors)}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      {rows.length > LIMIT && (
        <button
          onClick={() => setExpanded((e) => !e)}
          className="border-t border-stone-100 px-5 py-2.5 text-left text-xs font-medium text-stone-500 hover:text-stone-900"
        >
          {expanded ? 'Show less' : `Show all ${rows.length}`}
        </button>
      )}
    </section>
  )
}
