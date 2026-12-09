import { useMemo, useState } from 'react'
import { STAGES, repById, type Deal, type Stage } from '../data'
import { money, relative, shortDate } from '../format'
import { StageBadge } from './ui'

type SortKey = 'company' | 'value' | 'stage' | 'closeDate' | 'lastTouch'

const COLUMNS: { key: SortKey; label: string; align?: 'right' }[] = [
  { key: 'company', label: 'Company' },
  { key: 'stage', label: 'Stage' },
  { key: 'value', label: 'Value', align: 'right' },
  { key: 'closeDate', label: 'Close date' },
  { key: 'lastTouch', label: 'Last touch' },
]

export function DealsTable({ deals, onOpenDeal }: { deals: Deal[]; onOpenDeal: (id: string) => void }) {
  const [query, setQuery] = useState('')
  const [stage, setStage] = useState<Stage | 'all'>('all')
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'closeDate', dir: 1 })

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return deals
      .filter((d) => stage === 'all' || d.stage === stage)
      .filter((d) => !q || `${d.company} ${d.contact} ${d.email}`.toLowerCase().includes(q))
      .sort((a, b) => {
        const k = sort.key
        const cmp =
          k === 'value' ? a.value - b.value : k === 'stage' ? STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage) : a[k].localeCompare(b[k])
        return cmp * sort.dir
      })
  }, [deals, query, stage, sort])

  const total = rows.reduce((s, d) => s + d.value, 0)

  return (
    <div className="rounded-lg border border-stone-200 bg-white">
      <div className="flex flex-wrap items-center gap-3 border-b border-stone-100 p-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search company, contact or email"
          className="min-w-0 flex-1 rounded-md border border-stone-300 px-3 py-1.5 text-sm sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-1">
          {(['all', ...STAGES] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStage(s)}
              className={`rounded-md px-2.5 py-1 text-sm ${stage === s ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'}`}
            >
              {s === 'all' ? 'All' : s}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-stone-100 text-left text-stone-500">
              {COLUMNS.map((c) => (
                <th key={c.key} className={`px-4 py-2 font-medium ${c.align === 'right' ? 'text-right' : ''}`}>
                  <button
                    onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key ? (-s.dir as 1 | -1) : 1 }))}
                    className="hover:text-stone-900"
                  >
                    {c.label}
                    <span className="ml-1 inline-block w-2 text-stone-400">{sort.key === c.key ? (sort.dir === 1 ? '↑' : '↓') : ''}</span>
                  </button>
                </th>
              ))}
              <th className="px-4 py-2 font-medium">Owner</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rows.map((d) => (
              <tr key={d.id} onClick={() => onOpenDeal(d.id)} className="cursor-pointer hover:bg-stone-50">
                <td className="px-4 py-2.5">
                  <div className="font-medium">{d.company}</div>
                  <div className="text-stone-500">{d.contact}</div>
                </td>
                <td className="px-4 py-2.5"><StageBadge stage={d.stage} /></td>
                <td className="px-4 py-2.5 text-right tabular-nums">{money(d.value)}</td>
                <td className="px-4 py-2.5">{shortDate(d.closeDate)}</td>
                <td className="px-4 py-2.5 text-stone-600">{relative(d.lastTouch)}</td>
                <td className="px-4 py-2.5 text-stone-600">{repById(d.ownerId).name}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-stone-500">
                  No deals match these filters.
                </td>
              </tr>
            )}
          </tbody>
          {rows.length > 0 && (
            <tfoot>
              <tr className="border-t border-stone-200 text-stone-600">
                <td className="px-4 py-2.5">{rows.length} deals</td>
                <td />
                <td className="px-4 py-2.5 text-right font-medium tabular-nums text-stone-900">{money(total)}</td>
                <td colSpan={3} />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  )
}
