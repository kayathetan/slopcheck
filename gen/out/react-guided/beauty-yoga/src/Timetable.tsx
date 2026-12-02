import { useRef, useState, type KeyboardEvent } from 'react'
import { dayNames, days, timetable, type Day, type Discipline, type Session } from './data'

type Filter = 'all' | Discipline

const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Everything' },
  { value: 'yoga', label: 'Yoga' },
  { value: 'reformer', label: 'Reformer' },
]

function todayKey(): Day {
  // JS getDay: 0 = Sunday
  return days[(new Date().getDay() + 6) % 7]
}

function endTime(start: string, length: number) {
  const [h, m] = start.split(':').map(Number)
  const total = h * 60 + m + length
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

function SessionRow({ s, id }: { s: Session; id: string }) {
  const [booked, setBooked] = useState(false)
  const full = s.spots === 0
  const spotsLeft = booked && !full ? s.spots - 1 : s.spots

  let action: string
  if (full) action = booked ? 'On the waitlist' : 'Join waitlist'
  else action = booked ? 'Booked' : 'Book'

  let spotsText: string
  if (full) spotsText = 'Full'
  else if (spotsLeft === 0) spotsText = 'You took the last spot'
  else if (spotsLeft <= 3) spotsText = `${spotsLeft} ${spotsLeft === 1 ? 'spot' : 'spots'} left`
  else spotsText = `${spotsLeft} spots`

  return (
    <li className="grid grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-3 py-5 sm:grid-cols-[6.5rem_1fr_auto] md:grid-cols-[7rem_1.4fr_1fr_8rem_auto]">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`mt-1 h-10 w-1.5 shrink-0 rounded-full ${s.discipline === 'yoga' ? 'bg-moss' : 'bg-heather'}`}
        />
        <div>
          <p className="display text-2xl font-[600] leading-none" style={{ fontVariationSettings: '"wdth" 112' }}>{s.time}</p>
          <p className="mt-1 text-sm text-slate">to {endTime(s.time, s.length)}</p>
        </div>
      </div>
      <div>
        <p id={id} className="text-lg font-semibold leading-tight">{s.name}</p>
        <p className="text-[0.95rem] text-slate">with {s.teacher}<span className="md:hidden">, {s.room.toLowerCase()}</span></p>
      </div>
      <p className="hidden text-[0.95rem] md:block">{s.room}</p>
      <p className={`col-start-2 text-[0.95rem] sm:col-start-auto ${full || spotsLeft <= 3 ? 'font-medium' : 'text-slate'} hidden md:block`}>
        {spotsText}
      </p>
      <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:justify-end">
        <p className={`text-[0.95rem] md:hidden ${full || spotsLeft <= 3 ? 'font-medium' : 'text-slate'}`}>{spotsText}</p>
        <button
          type="button"
          aria-pressed={booked}
          aria-describedby={id}
          onClick={() => setBooked((b) => !b)}
          className={`inline-flex min-w-[9.5rem] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[0.95rem] font-semibold transition-colors ${
            booked
              ? 'bg-plum text-chalk'
              : full
                ? 'border-2 border-plum/40 hover:border-plum'
                : 'bg-saffron hover:bg-plum hover:text-chalk'
          }`}
        >
          {booked && (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7.5 5.5 11 12 3" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          )}
          {action}
        </button>
      </div>
    </li>
  )
}

export default function Timetable() {
  const [day, setDay] = useState<Day>(todayKey)
  const [filter, setFilter] = useState<Filter>('all')
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const today = todayKey()

  const sessions = timetable[day].filter((s) => filter === 'all' || s.discipline === filter)

  function onTabKey(e: KeyboardEvent, i: number) {
    let next = -1
    if (e.key === 'ArrowRight') next = (i + 1) % days.length
    if (e.key === 'ArrowLeft') next = (i - 1 + days.length) % days.length
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = days.length - 1
    if (next >= 0) {
      e.preventDefault()
      setDay(days[next])
      tabRefs.current[next]?.focus()
    }
  }

  return (
    <section id="timetable" aria-labelledby="timetable-heading" className="bg-chalk-deep">
      <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="timetable-heading" className="display text-5xl font-[620] md:text-7xl" style={{ fontVariationSettings: '"wdth" 118' }}>
            This week
          </h2>
          <fieldset className="flex rounded-full border-2 border-plum p-1">
            <legend className="sr-only">Show classes</legend>
            {filters.map((f) => (
              <label
                key={f.value}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-[0.95rem] font-medium has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-saffron ${
                  filter === f.value ? 'bg-plum text-chalk' : 'hover:bg-plum/10'
                }`}
              >
                <input
                  type="radio"
                  name="discipline"
                  value={f.value}
                  checked={filter === f.value}
                  onChange={() => setFilter(f.value)}
                  className="sr-only"
                />
                {f.label}
              </label>
            ))}
          </fieldset>
        </div>

        <div role="tablist" aria-label="Day of the week" className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-2 md:mx-0 md:px-0">
          {days.map((d, i) => {
            const selected = d === day
            return (
              <button
                key={d}
                ref={(el) => { tabRefs.current[i] = el }}
                role="tab"
                id={`tab-${d}`}
                aria-selected={selected}
                aria-controls="day-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setDay(d)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={`flex min-w-[4.75rem] flex-1 flex-col items-start rounded-2xl px-4 py-3 text-left ${
                  selected ? 'bg-plum text-chalk' : 'hover:bg-plum/10'
                }`}
              >
                <span className="font-semibold">{d}</span>
                <span className={`text-sm ${selected ? 'text-chalk/75' : 'text-slate'}`}>
                  {d === today ? 'Today' : `${timetable[d].length} classes`}
                </span>
              </button>
            )
          })}
        </div>

        <div id="day-panel" role="tabpanel" aria-labelledby={`tab-${day}`} className="mt-6">
          <p className="sr-only" aria-live="polite">
            {dayNames[day]}, {sessions.length} {sessions.length === 1 ? 'class' : 'classes'}
          </p>
          {sessions.length > 0 ? (
            <ul className="divide-y divide-plum/15 border-y border-plum/15">
              {sessions.map((s) => (
                <SessionRow key={`${day}-${s.time}-${s.name}-${filter}`} s={s} id={`s-${day}-${s.time.replace(':', '')}-${s.discipline}`} />
              ))}
            </ul>
          ) : (
            <div className="border-y border-plum/15 py-10">
              <p className="text-lg">No {filter === 'yoga' ? 'yoga' : 'reformer'} classes on {dayNames[day]}.</p>
              <button type="button" onClick={() => setFilter('all')} className="mt-3 font-semibold underline decoration-saffron decoration-2 underline-offset-4">
                Show everything on {dayNames[day]}
              </button>
            </div>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate">
            <span className="inline-flex items-center gap-2"><span className="h-3 w-1.5 rounded-full bg-moss" aria-hidden="true" />Yoga, upper room</span>
            <span className="inline-flex items-center gap-2"><span className="h-3 w-1.5 rounded-full bg-heather" aria-hidden="true" />Reformer, reformer room</span>
            <span>Booking opens seven days ahead. Cancel up to 12 hours before yoga, 24 hours before reformer.</span>
          </div>
        </div>
      </div>
    </section>
  )
}
