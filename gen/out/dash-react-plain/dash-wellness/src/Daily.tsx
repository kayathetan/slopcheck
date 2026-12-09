import { useState } from 'react'
import { HABITS, MOODS, dateKey, daysAgo, habitHistory, moodHistory, today, weekday } from './data'
import { Card } from './ui'
import { useStored } from './useStored'

const todayKey = dateKey(today)
const week = Array.from({ length: 7 }, (_, i) => daysAgo(6 - i))

export function Water() {
  const GOAL = 8
  const [glasses, setGlasses] = useStored(`water:${todayKey}`, 3)

  return (
    <Card title="Water" aside={`${glasses * 250} ml`}>
      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: Math.max(GOAL, glasses) }, (_, i) => {
          const full = i < glasses
          return (
            <button
              key={i}
              onClick={() => setGlasses(full && i === glasses - 1 ? i : i + 1)}
              aria-label={`${i + 1} glass${i ? 'es' : ''}`}
              className={`h-10 w-7 rounded-b-md rounded-t-sm border transition-colors ${
                full ? 'border-water bg-water' : 'border-line bg-water-soft/40 hover:border-water'
              }`}
            />
          )
        })}
      </div>
      <div className="mt-4 flex items-center justify-between text-xs">
        <span className="text-muted">
          <span className="tabular text-ink">{glasses}</span> of {GOAL} glasses
        </span>
        <div className="flex gap-1">
          <button
            onClick={() => setGlasses((g) => Math.max(0, g - 1))}
            className="rounded border border-line px-2 py-0.5 text-muted hover:text-ink"
            aria-label="Remove a glass"
          >
            −
          </button>
          <button
            onClick={() => setGlasses((g) => g + 1)}
            className="rounded border border-line px-2 py-0.5 text-muted hover:text-ink"
            aria-label="Add a glass"
          >
            +
          </button>
        </div>
      </div>
    </Card>
  )
}

export function Mood() {
  const [entry, setEntry] = useStored<{ mood: number; note: string } | null>(`mood:${todayKey}`, null)
  const [draft, setDraft] = useState(entry?.note ?? '')
  const history = { ...moodHistory, ...(entry ? { [todayKey]: entry } : {}) }

  return (
    <Card title="Mood">
      <div className="mb-5 flex items-end justify-between gap-1">
        {week.map((d) => {
          const e = history[dateKey(d)]
          const isToday = dateKey(d) === todayKey
          return (
            <div key={d.getTime()} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="flex h-16 w-full items-end justify-center">
                {e ? (
                  <div
                    className="w-full max-w-6 rounded-sm bg-sage"
                    style={{ height: `${e.mood * 20}%`, opacity: 0.35 + e.mood * 0.13 }}
                    title={`${MOODS[e.mood - 1].label}${e.note ? `: ${e.note}` : ''}`}
                  />
                ) : (
                  <div className="h-1 w-full max-w-6 rounded-sm bg-line" />
                )}
              </div>
              <span className={`text-[10px] ${isToday ? 'font-semibold text-ink' : 'text-muted'}`}>
                {isToday ? 'Today' : weekday(d)}
              </span>
            </div>
          )
        })}
      </div>

      <p className="mb-2 text-xs text-muted">How are you feeling today?</p>
      <div className="grid grid-cols-5 gap-1">
        {MOODS.map((m) => (
          <button
            key={m.value}
            onClick={() => setEntry({ mood: m.value, note: draft })}
            aria-pressed={entry?.mood === m.value}
            className={`rounded-md border py-1.5 text-xs transition-colors ${
              entry?.mood === m.value
                ? 'border-sage bg-sage text-white'
                : 'border-line text-muted hover:border-sage hover:text-ink'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => entry && setEntry({ ...entry, note: draft })}
        placeholder="Add a note (optional)"
        className="mt-2 w-full rounded-md border border-line bg-transparent px-2.5 py-1.5 text-sm placeholder:text-faint focus:border-sage focus:outline-none"
      />
    </Card>
  )
}

export function Habits() {
  const [todayDone, setTodayDone] = useStored<boolean[]>(
    `habits:${todayKey}`,
    HABITS.map(() => false),
  )
  const grid = { ...habitHistory, [todayKey]: todayDone }
  const doneToday = todayDone.filter(Boolean).length

  return (
    <Card title="Habits" aside={`${doneToday} of ${HABITS.length} today`}>
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="sr-only">Habit</th>
            {week.map((d) => (
              <th key={d.getTime()} className="pb-2 text-center text-[10px] font-normal text-muted">
                {dateKey(d) === todayKey ? 'Today' : weekday(d).slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {HABITS.map((h, row) => {
            const streak = (() => {
              let n = 0
              for (let i = week.length - 1; i >= 0; i--) {
                const done = grid[dateKey(week[i])]?.[row]
                if (done) n++
                else if (i !== week.length - 1) break
              }
              return n
            })()
            return (
              <tr key={h}>
                <td className="py-1.5 pr-3">
                  <div>{h}</div>
                  {streak > 1 && <div className="text-[10px] text-muted">{streak}-day streak</div>}
                </td>
                {week.map((d) => {
                  const key = dateKey(d)
                  const done = grid[key]?.[row] ?? false
                  const isToday = key === todayKey
                  return (
                    <td key={key} className="text-center">
                      {isToday ? (
                        <button
                          onClick={() => setTodayDone(todayDone.map((v, i) => (i === row ? !v : v)))}
                          aria-pressed={done}
                          aria-label={`${h}, today`}
                          className={`inline-flex size-6 items-center justify-center rounded-md border transition-colors ${
                            done ? 'border-sage bg-sage text-white' : 'border-line hover:border-sage'
                          }`}
                        >
                          {done && (
                            <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path d="M2.5 6.5l2.5 2.5 4.5-6" />
                            </svg>
                          )}
                        </button>
                      ) : (
                        <span
                          className={`inline-block size-2.5 rounded-full ${done ? 'bg-sage' : 'bg-line'}`}
                          aria-label={done ? 'done' : 'missed'}
                        />
                      )}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </Card>
  )
}
