import { useMemo, useState } from 'react'
import {
  type Appointment,
  type Status,
  CLOSE,
  OPEN,
  fmtTime,
  initialAppointments,
  money,
  serviceById,
  services,
  stock,
  stylistById,
  stylists,
  weekRevenue,
} from './data'
import BookingDialog from './BookingDialog'

// Demo clock: fixed so the board always shows a mid-afternoon state.
const NOW = 14 * 60 + 10
const PX_PER_MIN = 1.1

const statusLabel: Record<Status, string> = {
  booked: 'Booked',
  arrived: 'Arrived',
  'in-chair': 'In chair',
  done: 'Paid',
  'no-show': 'No-show',
}

const end = (a: Appointment) => a.start + serviceById(a.serviceId).minutes

export default function App() {
  const [appts, setAppts] = useState<Appointment[]>(initialAppointments)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [booking, setBooking] = useState<{ stylistId?: string; start?: number } | null>(null)

  const selected = appts.find((a) => a.id === selectedId) ?? null

  const setStatus = (id: string, status: Status) =>
    setAppts((list) => list.map((a) => (a.id === id ? { ...a, status } : a)))

  const stats = useMemo(() => {
    const live = appts.filter((a) => a.status !== 'no-show')
    const taken = appts.filter((a) => a.status === 'done').reduce((s, a) => s + serviceById(a.serviceId).price, 0)
    const expected = live.reduce((s, a) => s + serviceById(a.serviceId).price, 0)
    const bookedMins = live.reduce((s, a) => s + serviceById(a.serviceId).minutes, 0)
    const capacity = stylists.length * (CLOSE - OPEN)
    const remaining = appts.filter((a) => a.status === 'booked' || a.status === 'arrived' || a.status === 'in-chair')
    const noShows = appts.filter((a) => a.status === 'no-show')
    const lost = noShows.reduce((s, a) => s + serviceById(a.serviceId).price, 0)
    return { taken, expected, util: bookedMins / capacity, remaining: remaining.length, total: appts.length, noShows: noShows.length, lost }
  }, [appts])

  const waiting = appts
    .filter((a) => a.status === 'arrived' || (a.status === 'booked' && a.start >= NOW - 30))
    .sort((x, y) => x.start - y.start)
    .slice(0, 6)

  const hours: number[] = []
  for (let m = OPEN; m <= CLOSE; m += 60) hours.push(m)

  return (
    <div className="min-h-screen bg-[#f6f2ec] text-stone-800">
      <header className="border-b border-stone-300/70 bg-[#f6f2ec]">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-baseline gap-4">
            <h1 className="font-serif text-2xl tracking-tight text-stone-900">Ash &amp; Oak</h1>
            <span className="text-sm text-stone-500">Front desk · Saturday 5 December</span>
          </div>
          <button
            onClick={() => setBooking({})}
            className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 hover:bg-stone-700"
          >
            New booking
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] space-y-6 px-6 py-6">
        <section className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-stone-300/70 bg-stone-300/70 lg:grid-cols-4">
          <Stat label="Taken so far" value={money(stats.taken)} sub={`of ${money(stats.expected)} on the book`} />
          <Stat label="Still to come" value={`${stats.remaining}`} sub={`of ${stats.total} appointments`} />
          <Stat label="Chairs booked" value={`${Math.round(stats.util * 100)}%`} sub="of open hours, 4 chairs" />
          <Stat
            label="No-shows"
            value={`${stats.noShows}`}
            sub={stats.lost ? `${money(stats.lost)} lost` : 'none today'}
            warn={stats.noShows > 0}
          />
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
          {/* Schedule */}
          <section className="overflow-hidden rounded-lg border border-stone-300/70 bg-white">
            <div className="grid border-b border-stone-200" style={{ gridTemplateColumns: `56px repeat(${stylists.length}, minmax(140px, 1fr))` }}>
              <div />
              {stylists.map((s) => {
                const mine = appts.filter((a) => a.stylistId === s.id && a.status !== 'no-show')
                const mins = mine.reduce((n, a) => n + serviceById(a.serviceId).minutes, 0)
                return (
                  <div key={s.id} className="border-l border-stone-200 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
                      <span className="text-sm font-medium">{s.name}</span>
                    </div>
                    <div className="mt-0.5 text-xs text-stone-500">
                      {s.role} · {Math.round((mins / (CLOSE - OPEN)) * 100)}% booked
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="max-h-[640px] overflow-y-auto">
              <div
                className="relative grid"
                style={{
                  gridTemplateColumns: `56px repeat(${stylists.length}, minmax(140px, 1fr))`,
                  height: (CLOSE - OPEN) * PX_PER_MIN,
                }}
              >
                {/* hour labels */}
                <div className="relative">
                  {hours.map((h) => (
                    <div
                      key={h}
                      className="absolute right-2 -translate-y-1/2 text-[11px] tabular-nums text-stone-400"
                      style={{ top: (h - OPEN) * PX_PER_MIN }}
                    >
                      {h === OPEN ? '' : fmtTime(h)}
                    </div>
                  ))}
                </div>

                {stylists.map((s) => (
                  <div
                    key={s.id}
                    className="relative border-l border-stone-200"
                    onDoubleClick={(e) => {
                      const y = e.clientY - e.currentTarget.getBoundingClientRect().top
                      const m = OPEN + Math.floor(y / PX_PER_MIN / 15) * 15
                      setBooking({ stylistId: s.id, start: m })
                    }}
                    title="Double-click an empty slot to book"
                  >
                    {hours.slice(1).map((h) => (
                      <div key={h} className="absolute inset-x-0 border-t border-stone-100" style={{ top: (h - OPEN) * PX_PER_MIN }} />
                    ))}
                    {appts
                      .filter((a) => a.stylistId === s.id)
                      .map((a) => (
                        <Block
                          key={a.id}
                          appt={a}
                          color={s.color}
                          active={a.id === selectedId}
                          onClick={() => setSelectedId(a.id)}
                        />
                      ))}
                  </div>
                ))}

                {/* now line */}
                <div
                  className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
                  style={{ top: (NOW - OPEN) * PX_PER_MIN }}
                >
                  <span className="w-[56px] pr-1.5 text-right text-[11px] font-semibold tabular-nums text-red-600">{fmtTime(NOW)}</span>
                  <span className="h-px flex-1 bg-red-500" />
                </div>
              </div>
            </div>
          </section>

          {/* Side panel */}
          <aside className="space-y-6">
            {selected ? (
              <Detail
                appt={selected}
                onClose={() => setSelectedId(null)}
                onStatus={(st) => setStatus(selected.id, st)}
              />
            ) : (
              <section className="rounded-lg border border-stone-300/70 bg-white">
                <h2 className="border-b border-stone-200 px-4 py-3 text-sm font-semibold">Next at the desk</h2>
                <ul className="divide-y divide-stone-100">
                  {waiting.length === 0 && <li className="px-4 py-6 text-sm text-stone-500">Nobody waiting.</li>}
                  {waiting.map((a) => {
                    const late = a.status === 'booked' && a.start < NOW
                    return (
                      <li key={a.id}>
                        <button
                          onClick={() => setSelectedId(a.id)}
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-stone-50"
                        >
                          <span className="w-11 text-sm tabular-nums text-stone-500">{fmtTime(a.start)}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">{a.client}</span>
                            <span className="block truncate text-xs text-stone-500">
                              {serviceById(a.serviceId).name} · {stylistById(a.stylistId).name.split(' ')[0]}
                            </span>
                          </span>
                          {a.status === 'arrived' ? (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[11px] font-medium text-emerald-800">Here</span>
                          ) : late ? (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">Late</span>
                          ) : null}
                        </button>
                      </li>
                    )
                  })}
                </ul>
                <p className="border-t border-stone-100 px-4 py-2.5 text-xs text-stone-500">
                  Click an appointment to check in or take payment. Double-click an empty slot to book.
                </p>
              </section>
            )}

            <section className="rounded-lg border border-stone-300/70 bg-white">
              <h2 className="border-b border-stone-200 px-4 py-3 text-sm font-semibold">Back-bar stock</h2>
              <ul className="divide-y divide-stone-100 text-sm">
                {[...stock]
                  .sort((x, y) => x.onHand / x.par - y.onHand / y.par)
                  .map((it) => {
                    const low = it.onHand < it.par / 2
                    return (
                      <li key={it.name} className="flex items-center justify-between gap-3 px-4 py-2">
                        <span className={low ? 'text-stone-900' : 'text-stone-500'}>{it.name}</span>
                        <span className={`tabular-nums ${low ? 'font-semibold text-red-700' : 'text-stone-500'}`}>
                          {it.onHand}/{it.par}
                        </span>
                      </li>
                    )
                  })}
              </ul>
            </section>
          </aside>
        </div>

        <section className="grid gap-6 lg:grid-cols-2">
          <WeekChart today={stats.taken} />
          <ServiceMix appts={appts} />
        </section>
      </main>

      {booking && (
        <BookingDialog
          initial={booking}
          appointments={appts}
          onClose={() => setBooking(null)}
          onSave={(a) => {
            setAppts((list) => [...list, a])
            setSelectedId(a.id)
            setBooking(null)
          }}
        />
      )}
    </div>
  )
}

function Stat({ label, value, sub, warn }: { label: string; value: string; sub: string; warn?: boolean }) {
  return (
    <div className="bg-white px-5 py-4">
      <div className="text-xs font-medium uppercase tracking-wide text-stone-500">{label}</div>
      <div className={`mt-1 text-2xl font-semibold tabular-nums ${warn ? 'text-red-700' : 'text-stone-900'}`}>{value}</div>
      <div className="text-xs text-stone-500">{sub}</div>
    </div>
  )
}

function Block({ appt, color, active, onClick }: { appt: Appointment; color: string; active: boolean; onClick: () => void }) {
  const svc = serviceById(appt.serviceId)
  const h = svc.minutes * PX_PER_MIN
  const muted = appt.status === 'done' || appt.status === 'no-show'
  const short = svc.minutes <= 15

  return (
    <button
      onClick={onClick}
      onDoubleClick={(e) => e.stopPropagation()}
      className={`absolute inset-x-1 overflow-hidden rounded-[5px] border-l-[3px] px-2 text-left transition ${
        active ? 'ring-2 ring-stone-900 ring-offset-1' : ''
      } ${appt.status === 'no-show' ? 'line-through decoration-stone-400' : ''}`}
      style={{
        top: (appt.start - OPEN) * PX_PER_MIN + 1,
        height: h - 2,
        borderColor: color,
        background: muted ? '#f2efea' : `${color}1f`,
        color: muted ? '#8a8178' : '#292524',
      }}
    >
      <div className={`flex items-center gap-1.5 ${short ? 'pt-0' : 'pt-1'} text-[12px] leading-tight`}>
        <span className="tabular-nums opacity-70">{fmtTime(appt.start)}</span>
        <span className="truncate font-medium">{appt.client}</span>
        {appt.status === 'in-chair' && <span className="ml-auto h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-emerald-600" />}
        {appt.status === 'arrived' && <span className="ml-auto shrink-0 text-[10px] font-semibold text-emerald-700">HERE</span>}
      </div>
      {!short && <div className="truncate text-[11px] opacity-75">{svc.name}</div>}
    </button>
  )
}

function Detail({ appt, onClose, onStatus }: { appt: Appointment; onClose: () => void; onStatus: (s: Status) => void }) {
  const svc = serviceById(appt.serviceId)
  const st = stylistById(appt.stylistId)

  const actions: { label: string; to: Status; primary?: boolean }[] = []
  if (appt.status === 'booked') actions.push({ label: 'Check in', to: 'arrived', primary: true }, { label: 'Mark no-show', to: 'no-show' })
  if (appt.status === 'arrived') actions.push({ label: 'Start service', to: 'in-chair', primary: true }, { label: 'Undo check-in', to: 'booked' })
  if (appt.status === 'in-chair') actions.push({ label: `Take payment · ${money(svc.price)}`, to: 'done', primary: true })
  if (appt.status === 'no-show') actions.push({ label: 'Restore booking', to: 'booked' })
  if (appt.status === 'done') actions.push({ label: 'Reopen', to: 'in-chair' })

  return (
    <section className="rounded-lg border border-stone-300/70 bg-white">
      <div className="flex items-start justify-between border-b border-stone-200 px-4 py-3">
        <div>
          <h2 className="text-base font-semibold">{appt.client}</h2>
          <a href={`tel:${appt.phone.replace(/\s/g, '')}`} className="text-sm text-stone-500 hover:underline">
            {appt.phone}
          </a>
        </div>
        <button onClick={onClose} className="rounded px-2 py-0.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700" aria-label="Close">
          ✕
        </button>
      </div>
      <dl className="grid grid-cols-[88px_1fr] gap-y-2 px-4 py-3 text-sm">
        <dt className="text-stone-500">Service</dt>
        <dd>{svc.name}</dd>
        <dt className="text-stone-500">Time</dt>
        <dd className="tabular-nums">
          {fmtTime(appt.start)}–{fmtTime(end(appt))} <span className="text-stone-400">({svc.minutes} min)</span>
        </dd>
        <dt className="text-stone-500">With</dt>
        <dd className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ background: st.color }} />
          {st.name}
        </dd>
        <dt className="text-stone-500">Price</dt>
        <dd className="tabular-nums">{money(svc.price)}</dd>
        <dt className="text-stone-500">Status</dt>
        <dd>{statusLabel[appt.status]}</dd>
      </dl>
      {appt.note && (
        <p className="mx-4 mb-3 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">{appt.note}</p>
      )}
      <div className="flex flex-wrap gap-2 border-t border-stone-200 px-4 py-3">
        {actions.map((a) => (
          <button
            key={a.label}
            onClick={() => onStatus(a.to)}
            className={
              a.primary
                ? 'rounded-md bg-stone-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-stone-700'
                : 'rounded-md border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-50'
            }
          >
            {a.label}
          </button>
        ))}
      </div>
    </section>
  )
}

function WeekChart({ today }: { today: number }) {
  const data = weekRevenue.map((d) => (d.day === 'Sat' ? { ...d, amount: today } : d))
  const lastSat = 2480
  const max = Math.max(...data.map((d) => d.amount), lastSat)
  const weekTotal = data.reduce((s, d) => s + d.amount, 0)

  return (
    <div className="rounded-lg border border-stone-300/70 bg-white p-4">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-semibold">Takings this week</h2>
        <span className="text-sm tabular-nums text-stone-500">{money(weekTotal)}</span>
      </div>
      <div className="mt-4 flex h-40 items-end gap-3">
        {data.map((d) => {
          const isToday = d.day === 'Sat'
          return (
            <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="text-[11px] tabular-nums text-stone-500">{d.amount ? money(d.amount) : 'Closed'}</span>
              <div className="relative flex h-28 w-full items-end">
                {isToday && (
                  <div
                    className="absolute inset-x-0 border-t border-dashed border-stone-400"
                    style={{ bottom: `${(lastSat / max) * 100}%` }}
                    title={`Last Saturday: ${money(lastSat)}`}
                  />
                )}
                <div
                  className={`w-full rounded-t ${isToday ? 'bg-[#b4532a]' : 'bg-stone-300'}`}
                  style={{ height: `${(d.amount / max) * 100}%` }}
                />
              </div>
              <span className={`text-xs ${isToday ? 'font-semibold text-stone-900' : 'text-stone-500'}`}>{d.day}</span>
            </div>
          )
        })}
      </div>
      <p className="mt-3 text-xs text-stone-500">Today counts paid appointments only. Dashed line: last Saturday ({money(lastSat)}).</p>
    </div>
  )
}

function ServiceMix({ appts }: { appts: Appointment[] }) {
  const rows = services
    .map((s) => {
      const list = appts.filter((a) => a.serviceId === s.id && a.status !== 'no-show')
      return { s, count: list.length, value: list.length * s.price }
    })
    .filter((r) => r.count > 0)
    .sort((x, y) => y.value - x.value)
  const max = Math.max(...rows.map((r) => r.value))

  return (
    <div className="rounded-lg border border-stone-300/70 bg-white p-4">
      <h2 className="text-sm font-semibold">Today’s book by service</h2>
      <table className="mt-3 w-full text-sm">
        <tbody>
          {rows.map((r) => (
            <tr key={r.s.id}>
              <td className="w-36 py-1.5 pr-3">{r.s.name}</td>
              <td className="w-10 py-1.5 text-right tabular-nums text-stone-500">×{r.count}</td>
              <td className="px-3 py-1.5">
                <div className="h-2 rounded-full bg-stone-100">
                  <div className="h-2 rounded-full bg-stone-700" style={{ width: `${(r.value / max) * 100}%` }} />
                </div>
              </td>
              <td className="w-16 py-1.5 text-right tabular-nums">{money(r.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
