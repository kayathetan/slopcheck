import { ASSET_CLASSES, CLASS_COLOR, DRIFT_BAND, TARGETS, type AssetClass } from '../data'
import { money0 } from '../format'

interface Props {
  byClass: Record<AssetClass, number>
  total: number
  selected: AssetClass | null
  onSelect: (c: AssetClass | null) => void
}

export function Allocation({ byClass, total, selected, onSelect }: Props) {
  const rows = ASSET_CLASSES.map((c) => {
    const actual = (byClass[c] / total) * 100
    const target = TARGETS[c]
    const drift = actual - target
    return { c, actual, target, drift, trade: ((target - actual) / 100) * total }
  })
  const flagged = rows.filter((r) => Math.abs(r.drift) >= DRIFT_BAND)
  const scaleMax = Math.max(...rows.map((r) => Math.max(r.actual, r.target))) * 1.1

  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full" aria-hidden>
        {rows.map((r) => (
          <div
            key={r.c}
            style={{ width: `${r.actual}%`, background: CLASS_COLOR[r.c] }}
            className={`transition-opacity ${selected && selected !== r.c ? 'opacity-25' : ''}`}
          />
        ))}
      </div>

      <ul className="mt-4 -mx-2">
        {rows.map((r) => {
          const off = Math.abs(r.drift) >= DRIFT_BAND
          const active = selected === r.c
          return (
            <li key={r.c}>
              <button
                type="button"
                onClick={() => onSelect(active ? null : r.c)}
                aria-pressed={active}
                className={`w-full rounded-md px-2 py-2 text-left transition-colors hover:bg-paper ${active ? 'bg-paper ring-1 ring-rule' : ''}`}
              >
                <div className="flex items-baseline gap-2 text-sm">
                  <span className="size-2 shrink-0 translate-y-[-1px] rounded-full" style={{ background: CLASS_COLOR[r.c] }} />
                  <span className="flex-1 truncate">{r.c}</span>
                  <span className="num font-medium">{r.actual.toFixed(1)}%</span>
                  <span className="num w-16 text-right text-xs text-ink-faint">of {r.target}%</span>
                </div>
                <div className="relative mt-1.5 ml-4 h-1.5 rounded-full bg-rule/60">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{ width: `${(r.actual / scaleMax) * 100}%`, background: CLASS_COLOR[r.c] }}
                  />
                  <div
                    className="absolute -top-1 -bottom-1 w-0.5 bg-ink"
                    style={{ left: `${(r.target / scaleMax) * 100}%` }}
                    title={`Target ${r.target}%`}
                  />
                </div>
                <div className={`num mt-1 ml-4 text-xs ${off ? 'text-warn' : 'text-ink-faint'}`}>
                  {Math.abs(r.drift) < 0.05
                    ? 'On target'
                    : `${r.drift > 0 ? 'Over' : 'Under'} by ${Math.abs(r.drift).toFixed(1)} pts`}
                </div>
              </button>
            </li>
          )
        })}
      </ul>

      <div className="mt-3 border-t border-rule pt-3 text-sm">
        {flagged.length === 0 ? (
          <p className="text-ink-muted">Every class is within ±{DRIFT_BAND} pts of target.</p>
        ) : (
          <>
            <p className="text-ink-muted">
              {flagged.length === 1 ? 'One class has' : `${flagged.length} classes have`} drifted past ±{DRIFT_BAND} pts.
              Trades to bring all classes back to target:
            </p>
            <ul className="mt-2 space-y-1">
              {rows
                .filter((r) => Math.abs(r.trade) >= 500)
                .sort((a, b) => a.trade - b.trade)
                .map((r) => (
                  <li key={r.c} className="flex justify-between">
                    <span>
                      <span className={r.trade < 0 ? 'text-loss' : 'text-gain'}>{r.trade < 0 ? 'Sell' : 'Buy'}</span>{' '}
                      {r.c.toLowerCase()}
                    </span>
                    <span className="num">{money0(Math.abs(r.trade))}</span>
                  </li>
                ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
