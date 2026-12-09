import { useMemo, useState, type ReactNode } from 'react'
import { CheckinBars, FillHeatmap } from './charts'
import {
  NOW, TODAY_LABEL, checkins14, followUps, memberships, revenue, teachers, today,
  type ClassSession, type Student,
} from './data'

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))
const fmtEnd = (c: ClassSession) => {
  const m = toMin(c.start) + c.minutes
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
const nowMin = toMin(NOW)
const isPast = (c: ClassSession) => toMin(c.start) + c.minutes <= nowMin
const nextId = today.find((c) => toMin(c.start) >= nowMin)?.id

// Classes that already ran start with everyone checked in except a few no-shows.
function initialCheckins() {
  const map: Record<string, string[]> = {}
  for (const c of today) {
    map[c.id] = isPast(c) ? c.roster.filter((_, i) => i % 9 !== 4).map((s) => s.id) : []
  }
  return map
}

const money = (n: number) => '$' + n.toLocaleString('en-US')

export default function App() {
  const [classes, setClasses] = useState(today)
  const [checked, setChecked] = useState(initialCheckins)
  const [selectedId, setSelectedId] = useState(nextId ?? today[0].id)
  const [done, setDone] = useState<string[]>([])

  const selected = classes.find((c) => c.id === selectedId)!

  const totals = useMemo(() => {
    const seats = classes.reduce((s, c) => s + c.capacity, 0)
    const booked = classes.reduce((s, c) => s + c.roster.length, 0)
    const waiting = classes.reduce((s, c) => s + c.waitlist.length, 0)
    const inToday = Object.values(checked).reduce((s, a) => s + a.length, 0)
    return { seats, booked, waiting, inToday }
  }, [classes, checked])

  const chartData = checkins14.map((d, i) => (i === checkins14.length - 1 ? { ...d, n: totals.inToday } : d))

  function toggleCheckin(classId: string, studentId: string) {
    setChecked((m) => {
      const list = m[classId]
      return { ...m, [classId]: list.includes(studentId) ? list.filter((x) => x !== studentId) : [...list, studentId] }
    })
  }

  function lateCancel(classId: string, studentId: string) {
    setClasses((cs) => cs.map((c) => (c.id === classId ? { ...c, roster: c.roster.filter((s) => s.id !== studentId) } : c)))
    setChecked((m) => ({ ...m, [classId]: m[classId].filter((x) => x !== studentId) }))
  }

  function promote(classId: string, name: string) {
    setClasses((cs) =>
      cs.map((c) => {
        if (c.id !== classId || c.roster.length >= c.capacity) return c
        const s: Student = { id: `w-${classId}-${name}`, name, pass: 'Unlimited', visits: 0, note: 'Moved up from waitlist' }
        return { ...c, roster: [...c.roster, s], waitlist: c.waitlist.filter((n) => n !== name) }
      }),
    )
  }

  const revPct = revenue.mtd / revenue.target
  const revVsLast = Math.round(((revenue.mtd - revenue.lastMonthSamePoint) / revenue.lastMonthSamePoint) * 100)
  const openFollowUps = followUps.filter((f) => !done.includes(f.name))

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-sage">Juniper Room · Front desk</p>
          <h1 className="mt-1 font-serif text-3xl">{TODAY_LABEL}</h1>
        </div>
        <div className="flex items-center gap-3 text-sm text-ink/70">
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-clay" />
            {NOW}
          </span>
          <span className="text-ink/30">|</span>
          <span>{classes.length} classes · 4 teachers on</span>
        </div>
      </header>

      {/* Headline numbers */}
      <section className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-ink/10 bg-ink/10 lg:grid-cols-4">
        <Stat label="Checked in today" value={totals.inToday} foot={`yesterday ${checkins14[12].n} by close`} />
        <Stat
          label="Seats booked"
          value={`${totals.booked}/${totals.seats}`}
          foot={`${Math.round((totals.booked / totals.seats) * 100)}% of today’s capacity`}
        />
        <Stat
          label="On a waitlist"
          value={totals.waiting}
          foot={totals.waiting ? `across ${classes.filter((c) => c.waitlist.length).length} classes` : 'nobody waiting'}
          warn={totals.waiting > 5}
        />
        <div className="bg-card p-5">
          <p className="text-sm text-ink/60">Revenue, December so far</p>
          <p className="mt-1 font-serif text-3xl tabular-nums">{money(revenue.mtd)}</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-sand">
            <div className="h-full rounded-full bg-sage" style={{ width: `${revPct * 100}%` }} />
          </div>
          <p className="mt-2 text-xs text-ink/60">
            {Math.round(revPct * 100)}% of {money(revenue.target)} goal ·{' '}
            <span className="text-sage">+{revVsLast}% vs Nov</span>
          </p>
        </div>
      </section>

      {/* Schedule + roster */}
      <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_400px]">
        <Card title="Today’s schedule" aside="Select a class to see who’s coming">
          <ol className="divide-y divide-ink/8">
            {classes.map((c) => (
              <ClassRow
                key={c.id}
                c={c}
                checkedIn={checked[c.id].length}
                selected={c.id === selectedId}
                onSelect={() => setSelectedId(c.id)}
              />
            ))}
          </ol>
        </Card>

        <Roster
          key={selected.id}
          c={selected}
          checked={checked[selected.id]}
          onToggle={(sid) => toggleCheckin(selected.id, sid)}
          onCancel={(sid) => lateCancel(selected.id, sid)}
          onPromote={(name) => promote(selected.id, name)}
        />
      </section>

      {/* Trends */}
      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Daily check-ins" aside="Last 14 days">
          <CheckinBars data={chartData} />
        </Card>
        <Card title="When classes fill" aside="Avg. % full, last 4 weeks">
          <FillHeatmap />
          <p className="mt-4 border-t border-ink/10 pt-3 text-sm text-ink/70">
            Weekday 17:30 is full almost every week, while 12:15 on weekdays averages under 40%. A second
            17:30 class in the Loft would probably fill sooner than a lunchtime class does.
          </p>
        </Card>
      </section>

      {/* People */}
      <section className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Follow up today" aside={`${openFollowUps.length} open`}>
          {openFollowUps.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink/60">All caught up.</p>
          ) : (
            <ul className="space-y-1">
              {openFollowUps.map((f) => (
                <li key={f.name} className="group flex items-start gap-3 rounded-md px-2 py-2 hover:bg-sand/50">
                  <button
                    onClick={() => setDone((d) => [...d, f.name])}
                    aria-label={`Mark ${f.name} done`}
                    className="mt-0.5 size-4 shrink-0 rounded border border-ink/30 hover:border-sage hover:bg-sage/15"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{f.name}</span>{' '}
                      <span className={f.kind === 'expiring' ? 'text-clay' : 'text-ink/70'}>· {f.reason}</span>
                    </p>
                    <p className="text-xs text-ink/55">{f.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {done.length > 0 && (
            <button onClick={() => setDone([])} className="mt-3 text-xs text-ink/50 underline-offset-2 hover:underline">
              Undo {done.length} done
            </button>
          )}
        </Card>

        <Card title="Memberships" aside="Active, change vs last month">
          <ul className="divide-y divide-ink/8">
            {memberships.map((m) => (
              <li key={m.label} className="flex items-baseline justify-between py-2.5">
                <span className="text-sm">{m.label}</span>
                <span className="tabular-nums">
                  <span className="font-medium">{m.count}</span>
                  <span className={`ml-2 inline-block w-9 text-right text-xs ${m.change >= 0 ? 'text-sage' : 'text-clay'}`}>
                    {m.change >= 0 ? '+' : '−'}
                    {Math.abs(m.change)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-ink/60">
            11 of last month’s 26 intro-week students bought a membership (42%).
          </p>
        </Card>

        <Card title="Teachers this week" aside="Classes · avg. fill · rating">
          <ul className="divide-y divide-ink/8">
            {teachers.map((t) => (
              <li key={t.name} className="py-2.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium">{t.name}</span>
                  <span className="text-sm tabular-nums text-ink/70">
                    {t.classes} · {t.avgFill}% · {t.rating.toFixed(1)}
                  </span>
                </div>
                {t.subNeeded && (
                  <p className="mt-1 text-xs text-clay">Needs a sub for {t.subNeeded}. No one has claimed it yet.</p>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </div>
  )
}

function Stat({ label, value, foot, warn }: { label: string; value: string | number; foot: string; warn?: boolean }) {
  return (
    <div className="bg-card p-5">
      <p className="text-sm text-ink/60">{label}</p>
      <p className={`mt-1 font-serif text-3xl tabular-nums ${warn ? 'text-clay' : ''}`}>{value}</p>
      <p className="mt-3 text-xs text-ink/60">{foot}</p>
    </div>
  )
}

function Card({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-ink/10 bg-card p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-serif text-lg">{title}</h2>
        {aside && <span className="text-xs text-ink/55">{aside}</span>}
      </div>
      {children}
    </div>
  )
}

function ClassRow({
  c, checkedIn, selected, onSelect,
}: { c: ClassSession; checkedIn: number; selected: boolean; onSelect: () => void }) {
  const past = isPast(c)
  const next = c.id === nextId
  const full = c.roster.length >= c.capacity
  const pct = Math.min(100, (c.roster.length / c.capacity) * 100)

  return (
    <li>
      <button
        onClick={onSelect}
        className={`grid w-full grid-cols-[64px_1fr_auto] items-center gap-4 rounded-md px-3 py-3 text-left transition-colors sm:grid-cols-[64px_1fr_180px] ${
          selected ? 'bg-sand' : 'hover:bg-sand/50'
        } ${past ? 'text-ink/50' : ''}`}
      >
        <div className="tabular-nums">
          <p className="font-medium">{c.start}</p>
          <p className="text-xs text-ink/50">{c.minutes} min</p>
        </div>
        <div className="min-w-0">
          <p className="truncate font-medium">
            {c.title}
            {next && <span className="ml-2 rounded bg-clay px-1.5 py-0.5 align-middle text-[10px] font-semibold uppercase tracking-wide text-paper">Next</span>}
          </p>
          <p className="truncate text-xs text-ink/55">
            {c.teacher} · {c.room}
          </p>
        </div>
        <div className="text-right text-sm tabular-nums sm:text-left">
          <div className="hidden h-1.5 overflow-hidden rounded-full bg-ink/10 sm:block">
            <div className={`h-full ${full ? 'bg-clay' : 'bg-sage'}`} style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 text-xs">
            {past ? (
              <>{checkedIn} came of {c.roster.length}</>
            ) : (
              <>
                {c.roster.length}/{c.capacity} booked
                {c.waitlist.length > 0 && <span className="text-clay"> · {c.waitlist.length} waiting</span>}
              </>
            )}
          </p>
        </div>
      </button>
    </li>
  )
}

function Roster({
  c, checked, onToggle, onCancel, onPromote,
}: {
  c: ClassSession
  checked: string[]
  onToggle: (id: string) => void
  onCancel: (id: string) => void
  onPromote: (name: string) => void
}) {
  const [query, setQuery] = useState('')
  const open = c.capacity - c.roster.length
  const list = c.roster.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="flex max-h-[760px] flex-col rounded-lg border border-ink/10 bg-card">
      <div className="border-b border-ink/10 p-5">
        <p className="text-xs text-ink/55 tabular-nums">
          {c.start}–{fmtEnd(c)} · {c.room} · {c.style}
        </p>
        <h2 className="mt-1 font-serif text-xl">{c.title}</h2>
        <p className="text-sm text-ink/70">with {c.teacher}</p>
        <div className="mt-4 flex gap-6 text-sm tabular-nums">
          <span><b className="font-semibold">{checked.length}</b> <span className="text-ink/60">checked in</span></span>
          <span><b className="font-semibold">{c.roster.length - checked.length}</b> <span className="text-ink/60">to arrive</span></span>
          <span className={open > 0 ? '' : 'text-clay'}>
            <b className="font-semibold">{open}</b> <span className={open > 0 ? 'text-ink/60' : ''}>open</span>
          </span>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Find a student…"
          className="mt-4 w-full rounded-md border border-ink/15 bg-paper px-3 py-2 text-sm outline-none placeholder:text-ink/40 focus:border-sage"
        />
      </div>

      <ul className="flex-1 overflow-y-auto px-2 py-2">
        {list.map((s) => {
          const on = checked.includes(s.id)
          return (
            <li key={s.id} className="group flex items-center gap-3 rounded-md px-3 py-2 hover:bg-sand/50">
              <button
                onClick={() => onToggle(s.id)}
                aria-pressed={on}
                aria-label={on ? `Undo check-in for ${s.name}` : `Check in ${s.name}`}
                className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-xs transition-colors ${
                  on ? 'border-sage bg-sage text-paper' : 'border-ink/25 hover:border-sage'
                }`}
              >
                {on && '✓'}
              </button>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm ${on ? '' : 'font-medium'}`}>{s.name}</p>
                <p className="truncate text-xs text-ink/55">
                  {s.pass}
                  {s.visits > 0 && ` · visit ${s.visits}`}
                  {s.note && <span className="text-clay"> · {s.note}</span>}
                </p>
              </div>
              {!on && (
                <button
                  onClick={() => onCancel(s.id)}
                  className="text-xs text-ink/40 opacity-0 hover:text-clay group-hover:opacity-100 focus:opacity-100"
                >
                  Late cancel
                </button>
              )}
            </li>
          )
        })}
        {list.length === 0 && (
          <li className="px-3 py-6 text-center text-sm text-ink/55">
            {c.roster.length === 0 ? 'Nobody booked yet.' : `No one called “${query}” in this class.`}
          </li>
        )}
      </ul>

      {c.waitlist.length > 0 && (
        <div className="border-t border-ink/10 p-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink/55">
            Waitlist · {open > 0 ? `${open} spot${open > 1 ? 's' : ''} open` : 'class is full'}
          </p>
          <ol className="space-y-1">
            {c.waitlist.map((name, i) => (
              <li key={name + i} className="flex items-center justify-between text-sm">
                <span>
                  <span className="mr-2 text-ink/40 tabular-nums">{i + 1}.</span>
                  {name}
                </span>
                <button
                  disabled={open <= 0}
                  onClick={() => onPromote(name)}
                  className="rounded border border-sage px-2 py-0.5 text-xs text-sage hover:bg-sage hover:text-paper disabled:cursor-not-allowed disabled:border-ink/15 disabled:text-ink/30 disabled:hover:bg-transparent"
                >
                  Give spot
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
