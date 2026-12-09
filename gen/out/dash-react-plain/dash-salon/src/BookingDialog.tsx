import { type FormEvent, useEffect, useState } from 'react'
import { type Appointment, CLOSE, OPEN, fmtTime, money, serviceById, services, stylistById, stylists } from './data'

interface Props {
  initial: { stylistId?: string; start?: number }
  appointments: Appointment[]
  onClose: () => void
  onSave: (a: Appointment) => void
}

const slots: number[] = []
for (let m = OPEN; m < CLOSE; m += 15) slots.push(m)

export default function BookingDialog({ initial, appointments, onClose, onSave }: Props) {
  const [client, setClient] = useState('')
  const [phone, setPhone] = useState('')
  const [serviceId, setServiceId] = useState(services[0].id)
  const [stylistId, setStylistId] = useState(initial.stylistId ?? stylists[0].id)
  const [start, setStart] = useState(initial.start ?? 15 * 60)
  const [note, setNote] = useState('')
  const [tried, setTried] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const svc = serviceById(serviceId)
  const finish = start + svc.minutes
  const clash = appointments.find((a) => {
    if (a.stylistId !== stylistId || a.status === 'no-show') return false
    const aEnd = a.start + serviceById(a.serviceId).minutes
    return a.start < finish && start < aEnd
  })
  const overruns = finish > CLOSE
  const nameMissing = client.trim() === ''
  const blocked = Boolean(clash) || overruns || nameMissing

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (blocked) return
    onSave({
      id: `n${Date.now()}`,
      client: client.trim(),
      phone: phone.trim() || '—',
      stylistId,
      serviceId,
      start,
      status: 'booked',
      note: note.trim() || undefined,
    })
  }

  const field = 'mt-1 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus:border-stone-600 focus:outline-none'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4" onMouseDown={onClose}>
      <form
        onSubmit={submit}
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-lg bg-white shadow-xl"
      >
        <h2 className="border-b border-stone-200 px-5 py-3.5 text-base font-semibold">New booking</h2>
        <div className="space-y-4 px-5 py-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="text-stone-600">Client</span>
              <input autoFocus value={client} onChange={(e) => setClient(e.target.value)} className={field} />
              {tried && nameMissing && <span className="mt-1 block text-xs text-red-700">Add a name</span>}
            </label>
            <label className="block text-sm">
              <span className="text-stone-600">Phone</span>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className={field} inputMode="tel" />
            </label>
          </div>
          <label className="block text-sm">
            <span className="text-stone-600">Service</span>
            <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className={field}>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {s.minutes} min, {money(s.price)}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="text-stone-600">Stylist</span>
              <select value={stylistId} onChange={(e) => setStylistId(e.target.value)} className={field}>
                {stylists.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-stone-600">Start</span>
              <select value={start} onChange={(e) => setStart(Number(e.target.value))} className={field}>
                {slots.map((m) => (
                  <option key={m} value={m}>
                    {fmtTime(m)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="block text-sm">
            <span className="text-stone-600">Note</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional" className={field} />
          </label>

          <p className={`rounded-md px-3 py-2 text-sm ${clash || overruns ? 'bg-red-50 text-red-800' : 'bg-stone-50 text-stone-600'}`}>
            {clash
              ? `${stylistById(stylistId).name.split(' ')[0]} is with ${clash.client} until ${fmtTime(clash.start + serviceById(clash.serviceId).minutes)}.`
              : overruns
                ? `Runs past closing (${fmtTime(CLOSE)}).`
                : `${fmtTime(start)}–${fmtTime(finish)} with ${stylistById(stylistId).name.split(' ')[0]} · ${money(svc.price)}`}
          </p>
        </div>
        <div className="flex justify-end gap-2 border-t border-stone-200 px-5 py-3">
          <button type="button" onClick={onClose} className="rounded-md px-3 py-1.5 text-sm hover:bg-stone-100">
            Cancel
          </button>
          <button
            type="submit"
            disabled={Boolean(clash) || overruns}
            className="rounded-md bg-stone-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-stone-700 disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            Book
          </button>
        </div>
      </form>
    </div>
  )
}
