import { useState, type ReactNode } from 'react'
import Timetable from './Timetable'
import { faqs, prices, reformerClasses, teachers, yogaClasses } from './data'

const nav = [
  { href: '#timetable', label: 'Timetable' },
  { href: '#classes', label: 'Classes' },
  { href: '#teachers', label: 'Teachers' },
  { href: '#prices', label: 'Prices' },
  { href: '#visit', label: 'Visit' },
]

function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-30 border-b border-plum/10 bg-chalk/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 md:px-10">
        <a href="#top" className="display text-2xl font-[650] tracking-tight" style={{ fontVariationSettings: '"wdth" 130' }}>
          lowtide
        </a>
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className="text-[0.95rem] font-medium hover:underline hover:decoration-saffron hover:decoration-2 hover:underline-offset-4">
              {n.label}
            </a>
          ))}
          <a href="#timetable" className="rounded-full bg-saffron px-5 py-2 text-[0.95rem] font-semibold text-plum hover:bg-plum hover:text-chalk">
            Book a class
          </a>
        </nav>
        <button
          type="button"
          className="rounded-full border border-plum/30 px-4 py-1.5 text-sm font-medium md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-plum/10 px-5 pb-5 md:hidden">
          <ul className="flex flex-col">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} onClick={() => setOpen(false)} className="block py-3 text-lg font-medium">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="mx-auto max-w-7xl px-5 pt-10 pb-16 md:px-10 md:pt-16 md:pb-24">
      <h1>
        <span className="sr-only">Lowtide: yoga and reformer pilates in Leith, Edinburgh</span>
        <span aria-hidden="true" className="display block text-[15vw] text-plum lg:text-[12.5rem]">
          <span className="breathe block">Breathe</span>
          <span className="grid">
            <span className="breathe breathe-in-label col-start-1 row-start-1">in.</span>
            <span className="breathe breathe-out-label col-start-1 row-start-1 text-moss">out.</span>
          </span>
        </span>
      </h1>

      <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12">
        <p className="text-slate md:col-span-3 md:pt-1">
          In for four, out for six. Follow the letters if you like.
        </p>
        <div className="md:col-span-7 md:col-start-6">
          <p className="max-w-[34ch] text-2xl leading-snug md:text-[1.75rem]">
            Lowtide is a yoga and reformer pilates studio on Constitution Street in Leith. Classes are small, the room is warm, and there are no mirrors.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#timetable" className="rounded-full bg-saffron px-6 py-3 font-semibold hover:bg-plum hover:text-chalk">
              See this week’s classes
            </a>
            <a href="#prices" className="rounded-full border-2 border-plum px-6 py-3 font-semibold hover:bg-plum hover:text-chalk">
              Try a first week for £25
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

function SectionHeading({ id, children, intro }: { id: string; children: ReactNode; intro?: string }) {
  return (
    <div className="mb-10 grid gap-4 md:mb-14 md:grid-cols-12">
      <h2 id={id} className="display text-5xl font-[620] md:col-span-6 md:text-7xl" style={{ fontVariationSettings: '"wdth" 118' }}>
        {children}
      </h2>
      {intro && <p className="max-w-[46ch] text-slate md:col-span-5 md:col-start-8 md:self-end">{intro}</p>}
    </div>
  )
}

function ClassList({ title, items, swatch }: { title: string; items: typeof yogaClasses; swatch: string }) {
  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <span className={`h-4 w-10 rounded-full ${swatch}`} aria-hidden="true" />
        <h3 className="display text-3xl font-[600]" style={{ fontVariationSettings: '"wdth" 110' }}>{title}</h3>
      </div>
      <dl className="divide-y divide-plum/15 border-y border-plum/15">
        {items.map((c) => (
          <div key={c.name} className="grid gap-1 py-5 sm:grid-cols-[1fr_auto] sm:gap-x-6">
            <dt className="text-lg font-semibold">{c.name}</dt>
            <dd className="text-sm text-slate sm:row-span-2 sm:text-right">{c.pace}</dd>
            <dd className="max-w-[52ch] text-[0.98rem] text-plum/80">{c.note}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Classes() {
  return (
    <section aria-labelledby="classes" className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
      <SectionHeading id="classes" intro="Two rooms. Upstairs is a sprung wooden floor for yoga. Downstairs has fourteen Balanced Body reformers, so classes never go above fourteen people.">
        What we teach
      </SectionHeading>
      <div className="grid gap-14 md:grid-cols-2 md:gap-16">
        <ClassList title="Yoga" items={yogaClasses} swatch="bg-moss" />
        <ClassList title="Reformer pilates" items={reformerClasses} swatch="bg-heather" />
      </div>
    </section>
  )
}

function Teachers() {
  return (
    <section aria-labelledby="teachers" className="bg-chalk-deep">
      <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
        <SectionHeading id="teachers" intro="Four teachers, all of them here most days. You will see the same faces each week.">
          Who teaches
        </SectionHeading>
        <ul className="grid gap-4 md:grid-cols-9">
          {teachers.map((t) => (
            <li key={t.name} className={`flex flex-col justify-between gap-10 rounded-[2rem] p-7 md:p-9 ${t.tone} ${t.width}`}>
              <span aria-hidden="true" className="display text-[5.5rem] font-[750] leading-none md:text-[7rem]" style={{ fontVariationSettings: '"wdth" 150' }}>
                {t.initials}
              </span>
              <div>
                <h3 className="text-2xl font-semibold">{t.name}</h3>
                <p className="mt-1 text-sm opacity-80">{t.teaches}</p>
                <p className="mt-4 max-w-[48ch]">{t.bio}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Mark({ on, label }: { on: boolean; label: string }) {
  return on ? (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7.5 5.5 11 12 3" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      {label}
    </span>
  ) : null
}

function Prices() {
  const [first, ...rest] = prices
  return (
    <section aria-labelledby="prices" className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
      <SectionHeading id="prices" intro="Buy at the desk or when you book online. Students and over-65s get 20% off any pack with valid ID.">
        Prices
      </SectionHeading>

      <div className="grid gap-10 md:grid-cols-12">
        <div className="rounded-[2rem] bg-saffron p-8 md:col-span-5 md:p-10">
          <h3 className="text-xl font-semibold">New to Lowtide?</h3>
          <p className="display mt-4 text-8xl font-[700]" style={{ fontVariationSettings: '"wdth" 140' }}>{first.price}</p>
          <p className="mt-2 text-lg font-medium">{first.name}, every class</p>
          <p className="mt-4 max-w-[36ch]">{first.detail} Includes reformer — most people try both.</p>
          <a href="#timetable" className="mt-8 inline-block rounded-full bg-plum px-6 py-3 font-semibold text-chalk hover:bg-chalk hover:text-plum">
            Book your first class
          </a>
        </div>

        <table className="w-full self-start text-left md:col-span-7">
          <caption className="sr-only">Class packs and membership</caption>
          <thead className="sr-only">
            <tr><th scope="col">Option</th><th scope="col">Includes</th><th scope="col">Price</th></tr>
          </thead>
          <tbody className="divide-y divide-plum/15 border-y border-plum/15">
            {rest.map((p) => (
              <tr key={p.name} className="align-top">
                <th scope="row" className="py-5 pr-4 font-normal">
                  <span className="block text-lg font-semibold">{p.name}</span>
                  <span className="mt-1 block max-w-[40ch] text-[0.95rem] text-slate">{p.detail}</span>
                </th>
                <td className="hidden py-6 pr-4 sm:table-cell">
                  <div className="flex flex-col gap-1">
                    <Mark on={p.yoga} label="Yoga" />
                    <Mark on={p.reformer} label="Reformer" />
                  </div>
                </td>
                <td className="py-5 text-right">
                  <span className="display text-3xl font-[600]" style={{ fontVariationSettings: '"wdth" 120' }}>{p.price}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Visit() {
  return (
    <section aria-labelledby="visit" className="bg-plum text-chalk">
      <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
        <h2 id="visit" className="display text-5xl font-[620] md:text-7xl" style={{ fontVariationSettings: '"wdth" 118' }}>
          Finding us
        </h2>
        <div className="mt-12 grid gap-14 md:grid-cols-12">
          <div className="space-y-8 md:col-span-4">
            <address className="not-italic text-xl leading-relaxed">
              Lowtide Studio<br />
              84 Constitution Street<br />
              Leith, Edinburgh EH6 6RP
            </address>
            <p className="max-w-[36ch] text-chalk/80">
              Two minutes from the Foot of the Walk tram stop. Bike racks out front; street parking is metered until 6:30pm.
            </p>
            <div>
              <h3 className="font-semibold">Front desk</h3>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-chalk/85">
                <dt>Mon – Fri</dt><dd>6:30am – 9pm</dd>
                <dt>Sat – Sun</dt><dd>8am – 6:30pm</dd>
              </dl>
            </div>
            <p>
              <a href="mailto:hello@lowtide.studio" className="underline decoration-saffron decoration-2 underline-offset-4 hover:text-saffron">hello@lowtide.studio</a>
              <br />
              <a href="tel:+441315550144" className="underline decoration-saffron decoration-2 underline-offset-4 hover:text-saffron">0131 555 0144</a>
            </p>
          </div>

          <div className="md:col-span-7 md:col-start-6">
            <h3 className="mb-4 text-xl font-semibold">Before your first class</h3>
            <div className="divide-y divide-chalk/20 border-y border-chalk/20">
              {faqs.map((f) => (
                <details key={f.q} className="group py-1">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden="true" className="mt-1 grid size-6 shrink-0 place-items-center rounded-full border border-chalk/40 text-sm transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-[60ch] pb-5 text-chalk/80">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="bg-plum text-chalk/70">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 border-t border-chalk/15 px-5 py-8 text-sm md:flex-row md:items-center md:justify-between md:px-10">
        <p>© 2026 Lowtide Studio Ltd, Leith</p>
        <ul className="flex gap-6">
          <li><a href="https://instagram.com" className="hover:text-chalk">Instagram</a></li>
          <li><a href="#visit" className="hover:text-chalk">Contact</a></li>
          <li><a href="#prices" className="hover:text-chalk">Terms of booking</a></li>
        </ul>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <a href="#timetable" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-saffron focus:px-4 focus:py-2">
        Skip to timetable
      </a>
      <Header />
      <main>
        <Hero />
        <Timetable />
        <Classes />
        <Teachers />
        <Prices />
        <Visit />
      </main>
      <Footer />
    </>
  )
}
