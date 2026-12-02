import { useMemo, useState, type FormEvent } from 'react'
import { allServices, dateKey, fmtDuration, fmtTime, hours, serviceGroups, slotsFor, stylists } from './data'

const dayShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const monthShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

type Props = {
  serviceId: string
  onServiceChange: (id: string) => void
}

export default function Booking({ serviceId, onServiceChange }: Props) {
  const [stylistId, setStylistId] = useState('any')
  const [dayIdx, setDayIdx] = useState<number | null>(null)
  const [time, setTime] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [notes, setNotes] = useState('')
  const [newClient, setNewClient] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)

  const service = allServices.find((s) => s.id === serviceId) ?? allServices[1]
  const stylist = stylists.find((s) => s.id === stylistId)

  const days = useMemo(() => {
    const out: Date[] = []
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    for (let i = 0; out.length < 12; i++) {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      out.push(d)
    }
    return out
  }, [])

  const selectedDay = dayIdx === null ? null : days[dayIdx]
  const slots = selectedDay ? slotsFor(selectedDay, service.minutes, stylistId) : []

  function reset<T>(setter: (v: T) => void) {
    return (v: T) => {
      setter(v)
      setTime(null)
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!selectedDay || time === null) errs.time = 'Pick a day and a time.'
    if (!name.trim()) errs.name = 'We need a name for the booking.'
    if (!/^[\d\s()+-]{8,}$/.test(phone.trim())) errs.phone = 'Enter a phone number we can text.'
    if (email && !/^\S+@\S+\.\S+$/.test(email)) errs.email = 'That email doesn’t look right.'
    setErrors(errs)
    if (Object.keys(errs).length === 0) setDone(true)
  }

  if (done && selectedDay && time !== null) {
    return (
      <div className="rounded-sm bg-paper p-8 text-ink sm:p-12" role="status">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-oxblood">Request received</p>
        <h3 className="display mt-4 text-4xl leading-tight sm:text-5xl">
          See you {dayShort[selectedDay.getDay()]} {selectedDay.getDate()} {monthShort[selectedDay.getMonth()]}, {name.split(' ')[0]}.
        </h3>
        <dl className="mt-8 grid gap-x-8 gap-y-4 border-t border-ink/15 pt-6 text-base sm:grid-cols-3">
          <div>
            <dt className="text-sm text-ink-soft">Service</dt>
            <dd className="mt-1 font-medium">{service.name}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-soft">Time</dt>
            <dd className="mt-1 font-medium">
              {fmtTime(time)} to {fmtTime(time + service.minutes)}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-ink-soft">With</dt>
            <dd className="mt-1 font-medium">{stylist ? stylist.name : 'First available stylist'}</dd>
          </div>
        </dl>
        <p className="mt-8 max-w-xl text-ink-soft">
          We'll text {phone} within a couple of hours to confirm. Need to change something? Call us on{' '}
          <a className="underline decoration-oxblood/40 underline-offset-4" href="tel:+61355502148">
            (03) 5550 2148
          </a>
          .
          {newClient && service.id.startsWith('col') && ' As a new colour client, please pop in for a patch test at least 48 hours before.'}
        </p>
        <button
          type="button"
          onClick={() => {
            setDone(false)
            setTime(null)
            setDayIdx(null)
          }}
          className="mt-8 text-sm font-medium text-oxblood underline underline-offset-4"
        >
          Make another booking
        </button>
      </div>
    )
  }

  const label = 'block text-sm font-medium text-paper/70'
  const field =
    'mt-2 w-full rounded-sm border border-paper/20 bg-paper/5 px-3.5 py-3 text-paper placeholder:text-paper/35 focus:border-clay focus:outline-none'

  return (
    <form onSubmit={submit} noValidate className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
      <div className="space-y-8">
        <div>
          <label htmlFor="svc" className={label}>
            1. What are you after?
          </label>
          <select
            id="svc"
            value={service.id}
            onChange={(e) => {
              onServiceChange(e.target.value)
              setTime(null)
            }}
            className={field}
          >
            {serviceGroups.map((g) => (
              <optgroup key={g.id} label={g.label} className="text-ink">
                {g.items.map((s) => (
                  <option key={s.id} value={s.id} className="text-ink">
                    {s.name}, {s.from ? 'from ' : ''}${s.price}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <p className="mt-2 text-sm text-paper/55">
            Allow about {fmtDuration(service.minutes)}. {service.detail}.
          </p>
        </div>

        <fieldset>
          <legend className={label}>2. Who with?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[{ id: 'any', name: 'Whoever’s free' }, ...stylists].map((s) => (
              <button
                type="button"
                key={s.id}
                onClick={() => reset(setStylistId)(s.id)}
                aria-pressed={stylistId === s.id}
                className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                  stylistId === s.id
                    ? 'border-clay bg-clay text-ink'
                    : 'border-paper/25 text-paper/85 hover:border-paper/60'
                }`}
              >
                {s.id === 'any' ? s.name : s.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="name" className={label}>
              3. Your details
            </label>
            <input
              id="name"
              autoComplete="name"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={field}
              aria-invalid={!!errors.name}
            />
            {errors.name && <p className="mt-1.5 text-sm text-clay">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="phone" className="sr-only">
              Mobile
            </label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="Mobile, e.g. 0412 345 678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={field}
              aria-invalid={!!errors.phone}
            />
            {errors.phone && <p className="mt-1.5 text-sm text-clay">{errors.phone}</p>}
          </div>
          <div>
            <label htmlFor="email" className="sr-only">
              Email (optional)
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Email (optional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={field}
              aria-invalid={!!errors.email}
            />
            {errors.email && <p className="mt-1.5 text-sm text-clay">{errors.email}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="notes" className="sr-only">
              Notes
            </label>
            <textarea
              id="notes"
              rows={3}
              placeholder="Anything we should know? Reference photos, sensitivities, last colour..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={field}
            />
          </div>
          <label className="flex items-center gap-3 text-sm text-paper/80 sm:col-span-2">
            <input
              type="checkbox"
              checked={newClient}
              onChange={(e) => setNewClient(e.target.checked)}
              className="size-4 accent-clay"
            />
            I haven't been to Ferne before
          </label>
        </div>
      </div>

      <div>
        <fieldset>
          <legend className={label}>4. Pick a day</legend>
          <div className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
            {days.map((d, i) => {
              const closed = !hours[d.getDay()]
              const active = dayIdx === i
              return (
                <button
                  type="button"
                  key={dateKey(d)}
                  disabled={closed}
                  onClick={() => reset(setDayIdx)(i)}
                  aria-pressed={active}
                  aria-label={`${d.toDateString()}${closed ? ', closed' : ''}`}
                  className={`flex flex-col items-center rounded-sm border py-2.5 text-center transition-colors ${
                    closed
                      ? 'cursor-not-allowed border-transparent text-paper/25'
                      : active
                        ? 'border-clay bg-clay text-ink'
                        : 'border-paper/20 text-paper hover:border-paper/60'
                  }`}
                >
                  <span className="text-xs uppercase tracking-wider opacity-70">{i === 0 ? 'Today' : dayShort[d.getDay()]}</span>
                  <span className="display text-2xl leading-tight">{d.getDate()}</span>
                  <span className="text-[11px] opacity-60">{closed ? 'Closed' : monthShort[d.getMonth()]}</span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <fieldset className="mt-8">
          <legend className={label}>5. Pick a time</legend>
          {!selectedDay ? (
            <p className="mt-3 rounded-sm border border-dashed border-paper/20 px-4 py-6 text-sm text-paper/50">
              Choose a day to see open times.
            </p>
          ) : slots.length === 0 ? (
            <p className="mt-3 rounded-sm border border-dashed border-paper/20 px-4 py-6 text-sm text-paper/60">
              Nothing free that day for a {fmtDuration(service.minutes)} appointment
              {stylist ? ` with ${stylist.name.split(' ')[0]}` : ''}. Try another day
              {stylist ? ' or another stylist' : ''}.
            </p>
          ) : (
            <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-4">
              {slots.map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => setTime(t)}
                  aria-pressed={time === t}
                  className={`rounded-sm border py-2.5 text-sm tabular-nums transition-colors ${
                    time === t ? 'border-clay bg-clay text-ink' : 'border-paper/20 text-paper hover:border-paper/60'
                  }`}
                >
                  {fmtTime(t)}
                </button>
              ))}
            </div>
          )}
          {errors.time && <p className="mt-2 text-sm text-clay">{errors.time}</p>}
        </fieldset>

        <div className="mt-10 flex flex-col gap-4 border-t border-paper/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-paper/60">
            {selectedDay && time !== null ? (
              <>
                <span className="text-paper">
                  {service.name}, {dayShort[selectedDay.getDay()]} {selectedDay.getDate()} {monthShort[selectedDay.getMonth()]} at{' '}
                  {fmtTime(time)}
                </span>
                <br />
              </>
            ) : null}
            No deposit. Pay on the day.
          </p>
          <button
            type="submit"
            className="rounded-full bg-paper px-7 py-3.5 font-medium text-ink transition-colors hover:bg-clay"
          >
            Request booking
          </button>
        </div>
      </div>
    </form>
  )
}
