import { type ReactNode, useEffect, useMemo, useState } from 'react'
import {
  type Appt,
  type Status,
  DAY_START,
  ROOMS,
  START_NOW,
  fmt,
  initialAppts,
  providers,
} from './data'
import { Schedule } from './Schedule'
import { Detail } from './Detail'

const loadedAt = Date.now()

function useClinicNow() {
  const [now, setNow] = useState(START_NOW)
  useEffect(() => {
    const id = setInterval(() => {
      setNow(START_NOW + Math.floor((Date.now() - loadedAt) / 60000))
    }, 5000)
    return () => clearInterval(id)
  }, [])
  return now
}

export type Actions = {
  checkIn: (id: string) => void
  room: (id: string, room: number) => void
  providerIn: (id: string) => void
  checkOut: (id: string) => void
  noShow: (id: string) => void
  revert: (id: string) => void
}

function App() {
  const now = useClinicNow()
  const [appts, setAppts] = useState<Appt[]>(initialAppts)
  const [selected, setSelected] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const update = (id: string, patch: Partial<Appt>) =>
    setAppts((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)))

  const actions: Actions = {
    checkIn: (id) => update(id, { status: 'arrived', arrivedAt: now }),
    room: (id, room) => update(id, { status: 'roomed', roomedAt: now, room }),
    providerIn: (id) => update(id, { status: 'with' }),
    checkOut: (id) => update(id, { status: 'done', room: undefined }),
    noShow: (id) => update(id, { status: 'noshow' }),
    revert: (id) =>
      update(id, { status: 'booked', arrivedAt: undefined, roomedAt: undefined, room: undefined }),
  }

  const occupied = useMemo(() => {
    const m = new Map<number, Appt>()
    for (const x of appts) if ((x.status === 'roomed' || x.status === 'with') && x.room) m.set(x.room, x)
    return m
  }, [appts])
  const freeRooms = ROOMS.filter((r) => !occupied.has(r))

  const count = (s: Status) => appts.filter((x) => x.status === s).length
  const waiting = appts
    .filter((x) => x.status === 'arrived')
    .sort((p, q) => (p.arrivedAt ?? 0) - (q.arrivedAt ?? 0))
  const expected = appts
    .filter((x) => x.status === 'booked' && x.start <= now + 30)
    .sort((p, q) => p.start - q.start)
  const longestWait = waiting.length ? now - (waiting[0].arrivedAt ?? now) : 0
  const scheduled = appts.length
  const done = count('done')
  const noshows = count('noshow')
  const inClinic = count('arrived') + count('roomed') + count('with')

  const delay = useMemo(() => {
    const d: Record<string, number> = {}
    for (const p of providers) {
      let late = 0
      for (const x of appts) {
        if (x.provider !== p.id) continue
        if (x.status === 'with') late = Math.max(late, now - (x.start + x.length))
        if ((x.status === 'arrived' || x.status === 'roomed') && now > x.start)
          late = Math.max(late, now - x.start)
      }
      d[p.id] = late
    }
    return d
  }, [appts, now])

  const sel = appts.find((x) => x.id === selected) ?? null

  return (
    <div className="flex h-screen flex-col bg-stone-100 text-stone-900 antialiased">
      <header className="flex items-center gap-6 border-b border-stone-200 bg-white px-6 py-3">
        <div>
          <h1 className="text-[15px] font-semibold tracking-tight">Eastside Family Clinic</h1>
          <p className="text-xs text-stone-500">Front desk · Monday, December 7</p>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a patient"
            className="w-56 rounded-md border border-stone-300 bg-stone-50 px-3 py-1.5 text-sm outline-none placeholder:text-stone-400 focus:border-teal-600 focus:bg-white"
          />
          <div className="text-right">
            <div className="font-mono text-lg leading-none font-semibold tabular-nums">{fmt(now)}</div>
            <div className="mt-0.5 text-[11px] text-stone-500">clinic time</div>
          </div>
        </div>
      </header>

      <section className="grid grid-cols-4 divide-x divide-stone-200 border-b border-stone-200 bg-white">
        <Stat label="Checked out" value={`${done}`} sub={`of ${scheduled - noshows} expected today`} />
        <Stat label="In the building" value={`${inClinic}`} sub={`${occupied.size} of ${ROOMS.length} rooms in use`} />
        <Stat
          label="Longest wait"
          value={waiting.length ? `${longestWait} min` : '—'}
          sub={waiting.length ? waiting[0].patient : 'Waiting room is empty'}
          tone={longestWait >= 30 ? 'bad' : longestWait >= 15 ? 'warn' : undefined}
        />
        <Stat label="No-shows" value={`${noshows}`} sub={`${Math.round((noshows / scheduled) * 100)}% of today's bookings`} />
      </section>

      <div className="flex min-h-0 flex-1">
        <main className="min-w-0 flex-1 overflow-hidden">
          <Schedule
            appts={appts}
            now={now}
            delay={delay}
            query={query}
            selected={selected}
            onSelect={setSelected}
            dayStart={DAY_START}
          />
        </main>

        <aside className="flex w-[340px] shrink-0 flex-col overflow-y-auto border-l border-stone-200 bg-white">
          <Panel title="Waiting room" count={waiting.length}>
            {waiting.length === 0 && <Empty>Nobody waiting.</Empty>}
            {waiting.map((x) => {
              const w = now - (x.arrivedAt ?? now)
              return (
                <Row key={x.id} onClick={() => setSelected(x.id)}>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{x.patient}</div>
                    <div className="truncate text-xs text-stone-500">
                      {fmt(x.start)} · {providers.find((p) => p.id === x.provider)?.name}
                    </div>
                  </div>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      w >= 30 ? 'font-semibold text-rose-700' : w >= 15 ? 'text-amber-700' : 'text-stone-500'
                    }`}
                  >
                    {w}m
                  </span>
                  <button
                    disabled={!freeRooms.length}
                    onClick={(e) => {
                      e.stopPropagation()
                      actions.room(x.id, freeRooms[0])
                    }}
                    className="rounded border border-stone-300 px-2 py-1 text-xs font-medium hover:border-teal-600 hover:text-teal-700 disabled:opacity-40"
                    title={freeRooms.length ? `Send to room ${freeRooms[0]}` : 'No free rooms'}
                  >
                    {freeRooms.length ? `Room ${freeRooms[0]}` : 'Full'}
                  </button>
                </Row>
              )
            })}
          </Panel>

          <Panel title="Due in the next 30 min" count={expected.length}>
            {expected.length === 0 && <Empty>No one else due yet.</Empty>}
            {expected.map((x) => {
              const late = now - x.start
              return (
                <Row key={x.id} onClick={() => setSelected(x.id)}>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{x.patient}</div>
                    <div className="truncate text-xs text-stone-500">
                      {fmt(x.start)}
                      {late > 0 && <span className="text-rose-700"> · {late} min late</span>}
                      {x.kind === 'telehealth' && ' · video'}
                    </div>
                  </div>
                  {x.kind !== 'telehealth' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        actions.checkIn(x.id)
                      }}
                      className="rounded bg-teal-700 px-2 py-1 text-xs font-medium text-white hover:bg-teal-800"
                    >
                      Check in
                    </button>
                  )}
                </Row>
              )
            })}
          </Panel>

          <Panel title="Exam rooms" count={`${freeRooms.length} free`}>
            <div className="grid grid-cols-2 gap-2 px-4 pb-4">
              {ROOMS.map((r) => {
                const x = occupied.get(r)
                if (!x)
                  return (
                    <div key={r} className="rounded-md border border-dashed border-stone-300 px-3 py-2">
                      <div className="text-xs font-semibold text-stone-400">Room {r}</div>
                      <div className="text-xs text-stone-400">Open</div>
                    </div>
                  )
                const mins = now - (x.roomedAt ?? now)
                return (
                  <button
                    key={r}
                    onClick={() => setSelected(x.id)}
                    className={`rounded-md border px-3 py-2 text-left ${
                      x.status === 'with' ? 'border-teal-200 bg-teal-50' : 'border-sky-200 bg-sky-50'
                    }`}
                  >
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Room {r}</span>
                      <span className="font-mono font-normal text-stone-500 tabular-nums">{mins}m</span>
                    </div>
                    <div className="truncate text-xs">{x.patient}</div>
                    <div className="truncate text-[11px] text-stone-500">
                      {x.status === 'with'
                        ? providers.find((p) => p.id === x.provider)?.name
                        : 'Waiting for provider'}
                    </div>
                  </button>
                )
              })}
            </div>
          </Panel>
        </aside>
      </div>

      {sel && (
        <Detail
          appt={sel}
          now={now}
          freeRooms={freeRooms}
          actions={actions}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}

function Stat({
  label,
  value,
  sub,
  tone,
}: {
  label: string
  value: string
  sub: string
  tone?: 'warn' | 'bad'
}) {
  const color = tone === 'bad' ? 'text-rose-700' : tone === 'warn' ? 'text-amber-700' : 'text-stone-900'
  return (
    <div className="px-6 py-3">
      <div className="text-xs text-stone-500">{label}</div>
      <div className={`text-2xl font-semibold tabular-nums ${color}`}>{value}</div>
      <div className="truncate text-xs text-stone-500">{sub}</div>
    </div>
  )
}

function Panel({ title, count, children }: { title: string; count: number | string; children: ReactNode }) {
  return (
    <section className="border-b border-stone-200">
      <h2 className="flex items-baseline justify-between px-4 pt-4 pb-2 text-xs font-semibold tracking-wide text-stone-500 uppercase">
        {title}
        <span className="font-normal normal-case">{count}</span>
      </h2>
      <div className="pb-2">{children}</div>
    </section>
  )
}

function Row({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="flex cursor-pointer items-center gap-3 px-4 py-2 hover:bg-stone-50"
    >
      {children}
    </div>
  )
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="px-4 pb-2 text-sm text-stone-400">{children}</p>
}

export default App
