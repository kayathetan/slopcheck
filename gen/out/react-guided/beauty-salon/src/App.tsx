import { useState, type CSSProperties, type ReactNode } from 'react'

type Shade = { name: string; note: string; root: string; mid: string; tip: string }

const SHADES: Shade[] = [
  { name: 'Brunswick espresso', note: 'Rich level 3 brown with a cool finish', root: '#2a1a14', mid: '#3a241b', tip: '#4b2f22' },
  { name: 'Smith Street chestnut', note: 'Warm brunette, glossed for shine', root: '#3b2418', mid: '#6a3d25', tip: '#8a5233' },
  { name: 'Yarra copper', note: 'Bright copper that softens over six weeks', root: '#5a2a16', mid: '#a64f23', tip: '#d27a3e' },
  { name: 'Autumn rose', note: 'Rose gold over a soft blonde base', root: '#5b3a33', mid: '#b67a6c', tip: '#e4b5a6' },
  { name: 'Lived-in honey', note: 'Hand-painted balayage, root left natural', root: '#3e2a1d', mid: '#9b7347', tip: '#dcbf86' },
  { name: 'Gertrude ash', note: 'Cool beige blonde, toned twice', root: '#4a3d33', mid: '#a8987a', tip: '#ddd2b6' },
  { name: 'Pearl', note: 'Full-head lightening to a level 10 pearl', root: '#b7ab97', mid: '#ddd5c6', tip: '#f2eee6' },
  { name: 'Silver mist', note: 'Grey blending that grows out without a line', root: '#6d6a6e', mid: '#a9a6ad', tip: '#d9d7de' },
  { name: 'Lilac toner', note: 'Pastel violet gloss over pre-lightened hair', root: '#8d7fa6', mid: '#b9a8d8', tip: '#e1d8f0' },
]

const SERVICES: { group: string; items: { name: string; detail: string; price: string }[] }[] = [
  {
    group: 'Colour',
    items: [
      { name: 'Balayage', detail: 'Hand-painted, includes toner and blow-dry. 3–4 hours.', price: 'from $340' },
      { name: 'Foils, half head', detail: 'Includes toner and blow-dry. 2½ hours.', price: 'from $230' },
      { name: 'Foils, full head', detail: 'Includes toner and blow-dry. 3 hours.', price: 'from $290' },
      { name: 'Root colour', detail: 'Regrowth up to 2cm, with blow-dry.', price: 'from $125' },
      { name: 'Gloss and tone', detail: 'Refreshes faded colour between visits.', price: 'from $85' },
      { name: 'Colour correction', detail: 'Quoted after a consultation and strand test.', price: 'by quote' },
    ],
  },
  {
    group: 'Cutting and styling',
    items: [
      { name: 'Cut and blow-dry', detail: 'Any length, any texture.', price: 'from $105' },
      { name: 'Restyle', detail: 'A big change, with extra time to plan it.', price: 'from $135' },
      { name: 'Fringe trim', detail: 'Free for existing clients, any time.', price: '$0' },
      { name: 'Blow-dry', detail: 'Smooth, bouncy or set with rollers.', price: 'from $65' },
      { name: 'Event styling', detail: 'Weddings and occasions, at the salon.', price: 'from $120' },
    ],
  },
]

const STEPS = [
  { title: 'Talk it through', body: 'Fifteen minutes, free, in person or over video. Bring photos of what you love and what you don’t.' },
  { title: 'Strand test', body: 'For lightening and correction we test a hidden section first, so we know how your hair will lift.' },
  { title: 'Colour day', body: 'We set aside the whole appointment for you. No double booking, no rushing between chairs.' },
  { title: 'Two-week check', body: 'Come back within a fortnight and we’ll adjust the tone for free if it isn’t quite right.' },
]

const TEAM = [
  { name: 'Ottilie Marsh', role: 'Owner and colourist', bio: 'Eighteen years in colour, the last six spent fixing other people’s box dye with great patience.', shade: 4 },
  { name: 'Dev Pillai', role: 'Senior stylist', bio: 'Precision cuts, curly and coily hair, and shags that still work on day four.', shade: 1 },
  { name: 'Harriet Nguyen', role: 'Colourist', bio: 'Blondes, pastels and grey blending. Runs our Sunday colour-correction clinic.', shade: 8 },
  { name: 'Sam Okafor', role: 'Stylist', bio: 'Short hair, clipper work and gender-neutral cuts priced by time, not by length.', shade: 0 },
]

const HOURS = [
  ['Monday', 'Closed'],
  ['Tuesday', '9am – 6pm'],
  ['Wednesday', '9am – 6pm'],
  ['Thursday', '10am – 8:30pm'],
  ['Friday', '9am – 6pm'],
  ['Saturday', '8am – 4pm'],
  ['Sunday', '10am – 3pm, corrections only'],
]

const BOOK_URL = '#book'

function SwatchFan() {
  const [active, setActive] = useState(4)
  const n = SHADES.length
  const spread = 7.5
  const shade = SHADES[active]

  return (
    <div className="flex flex-col items-center">
      <div
        className="fan-enter relative h-[340px] w-full max-w-[440px] sm:h-[420px]"
        role="radiogroup"
        aria-label="Colour swatches from recent clients"
      >
        {/* the ring the tresses hang from */}
        <div className="absolute left-1/2 top-0 h-5 w-5 -translate-x-1/2 rounded-full border-[3px] border-plum/70 bg-mist" aria-hidden />
        {SHADES.map((s, i) => {
          const angle = (i - (n - 1) / 2) * spread
          const isActive = i === active
          return (
            <button
              key={s.name}
              type="button"
              role="radio"
              aria-checked={isActive}
              aria-label={s.name}
              data-active={isActive}
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="tress absolute left-1/2 top-3 -ml-[26px] h-[300px] w-[52px] cursor-pointer shadow-[0_1px_0_rgb(43_25_52/0.15)] sm:h-[370px]"
              style={
                {
                  '--angle': `${angle}deg`,
                  '--root': s.root,
                  '--mid': s.mid,
                  '--tip': s.tip,
                  '--i': i,
                  zIndex: isActive ? 20 : 10 - Math.abs(i - (n - 1) / 2),
                } as CSSProperties
              }
            />
          )
        })}
      </div>
      <div className="mt-10 min-h-[4.5rem] text-center" aria-live="polite">
        <p className="font-display text-2xl">{shade.name}</p>
        <p className="mt-1 text-smoke">{shade.note}</p>
      </div>
    </div>
  )
}

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20 sm:py-28">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
        <div>
          <h2 className="font-display text-[2.5rem] leading-[1.05] font-medium sm:text-5xl">{title}</h2>
          {intro && <p className="mt-5 max-w-sm text-smoke">{intro}</p>}
        </div>
        <div>{children}</div>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-plum focus:px-4 focus:py-2 focus:text-mist">
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-plum/10 bg-mist/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4" aria-label="Main">
          <a href="#top" className="font-display text-2xl font-semibold tracking-tight">Ottoline</a>
          <ul className="hidden items-center gap-8 text-[0.95rem] md:flex">
            <li><a className="hover:text-toner" href="#services">Services and prices</a></li>
            <li><a className="hover:text-toner" href="#process">How colour works here</a></li>
            <li><a className="hover:text-toner" href="#team">Team</a></li>
            <li><a className="hover:text-toner" href="#visit">Visit</a></li>
          </ul>
          <a href={BOOK_URL} className="rounded-full bg-plum px-5 py-2.5 text-[0.95rem] font-medium text-mist hover:bg-toner">
            Book online
          </a>
        </nav>
      </header>

      <main id="main">
        {/* Hero */}
        <section id="top" className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-14 pb-20 md:grid-cols-[1.1fr_1fr] md:pt-20 lg:gap-20">
          <div>
            <h1 className="font-display text-[clamp(3rem,7vw,5.75rem)] leading-[0.98] font-medium tracking-[-0.01em]">
              Colour that grows out well.
            </h1>
            <p className="mt-7 max-w-md text-lg text-smoke">
              Ottoline is a colour-first hair salon on Gertrude Street in Fitzroy. We plan every shade around how it
              will look in eight weeks, not just on the day you leave.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a href={BOOK_URL} className="rounded-full bg-plum px-7 py-3.5 font-medium text-mist hover:bg-toner">
                Book an appointment
              </a>
              <a href="#process" className="font-medium underline decoration-toner decoration-2 underline-offset-[6px] hover:text-toner">
                Book a free colour consult
              </a>
            </div>
            <p className="mt-10 max-w-md text-[0.95rem] text-smoke">
              The swatches are real formulas from the past month. Pick one to see what it is.
            </p>
          </div>
          <SwatchFan />
        </section>

        {/* Services */}
        <div className="bg-[#E3DEEB]">
          <Section
            id="services"
            title="Services and prices"
            intro="Prices start from the figure shown and depend on length and thickness. We confirm the price at your consult, before any colour is mixed."
          >
            <div className="grid gap-14">
              {SERVICES.map((g) => (
                <div key={g.group}>
                  <h3 className="font-display text-2xl font-medium">{g.group}</h3>
                  <dl className="mt-4 border-t border-plum/20">
                    {g.items.map((it) => (
                      <div key={it.name} className="grid grid-cols-[1fr_auto] gap-x-6 border-b border-plum/20 py-4">
                        <dt className="font-medium">{it.name}</dt>
                        <dd className="text-right tabular-nums">{it.price}</dd>
                        <dd className="col-span-2 mt-0.5 text-[0.95rem] text-smoke">{it.detail}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
              <p className="text-[0.95rem] text-smoke">
                All colour services include an Olaplex bond treatment. Students and concession card holders get 15% off
                cuts from Tuesday to Thursday.
              </p>
            </div>
          </Section>
        </div>

        {/* Process */}
        <Section
          id="process"
          title="How colour works here"
          intro="Big changes take planning. New colour clients start with a consult so there are no surprises on the day."
        >
          <ol className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {STEPS.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[auto_1fr] gap-x-5">
                <span className="font-display text-4xl leading-none text-toner" aria-hidden>{i + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold">{s.title}</h3>
                  <p className="mt-2 text-smoke">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <a href={BOOK_URL} className="mt-12 inline-block rounded-full border-2 border-plum px-6 py-3 font-medium hover:bg-plum hover:text-mist">
            Book a free colour consult
          </a>
        </Section>

        {/* Team */}
        <div className="bg-plum text-mist">
          <section id="team" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20 sm:py-28">
            <h2 className="font-display text-[2.5rem] leading-[1.05] font-medium sm:text-5xl">Who you’ll sit with</h2>
            <p className="mt-5 max-w-lg text-lilac">
              Four of us, one chair each. You’ll see the same person from consult to toner.
            </p>
            <ul className="mt-14 grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {TEAM.map((p) => {
                const s = SHADES[p.shade]
                return (
                  <li key={p.name}>
                    <div
                      className="tress h-24 w-6"
                      style={{ '--angle': '0deg', '--root': s.root, '--mid': s.mid, '--tip': s.tip } as CSSProperties}
                      aria-hidden
                    />
                    <h3 className="mt-6 font-display text-2xl">{p.name}</h3>
                    <p className="text-lilac">{p.role}</p>
                    <p className="mt-3 text-[0.95rem] text-mist/80">{p.bio}</p>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        {/* Visit */}
        <Section id="visit" title="Visit us" intro="Upstairs at 212 Gertrude Street, Fitzroy, above the bookshop. There is a lift at the back entrance on Little Gore Street.">
          <div className="grid gap-12 sm:grid-cols-2">
            <div>
              <h3 className="font-display text-2xl font-medium">Opening hours</h3>
              <table className="mt-4 w-full text-left">
                <tbody>
                  {HOURS.map(([d, h]) => (
                    <tr key={d} className="border-b border-plum/20">
                      <th scope="row" className="py-2.5 pr-4 font-medium">{d}</th>
                      <td className="py-2.5 text-smoke">{h}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="grid content-start gap-8">
              <div>
                <h3 className="font-display text-2xl font-medium">Getting here</h3>
                <p className="mt-3 text-smoke">
                  Tram 86 stops right outside at Gertrude Street and Brunswick Street (stop 13). Two-hour street
                  parking on Gore Street, or the Fitzroy Council car park on Napier Street.
                </p>
              </div>
              <div>
                <h3 className="font-display text-2xl font-medium">Get in touch</h3>
                <p className="mt-3">
                  <a className="underline decoration-toner decoration-2 underline-offset-4 hover:text-toner" href="tel:+61394170212">(03) 9417 0212</a>
                  <br />
                  <a className="underline decoration-toner decoration-2 underline-offset-4 hover:text-toner" href="mailto:hello@ottoline.com.au">hello@ottoline.com.au</a>
                </p>
                <p className="mt-3 text-[0.95rem] text-smoke">
                  Need to cancel? Let us know 24 hours ahead and there’s no charge.
                </p>
              </div>
            </div>
          </div>
        </Section>

        {/* Booking */}
        <section id="book" className="scroll-mt-20 border-t border-plum/15">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-6 py-20 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-[1.02] font-medium">Ready when you are.</h2>
              <p className="mt-4 max-w-md text-smoke">
                Book online any time, or call during opening hours. New colour clients, please start with a consult.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <a href="https://example.com/book" className="rounded-full bg-plum px-7 py-3.5 font-medium text-mist hover:bg-toner">
                Book an appointment
              </a>
              <a href="tel:+61394170212" className="rounded-full border-2 border-plum px-7 py-3 font-medium hover:bg-plum hover:text-mist">
                Call (03) 9417 0212
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-plum text-lilac">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 text-[0.95rem] sm:flex-row sm:justify-between">
          <p><span className="font-display text-xl text-mist">Ottoline</span> &nbsp;212 Gertrude Street, Fitzroy VIC 3065</p>
          <p>
            <a className="hover:text-mist" href="https://instagram.com">Instagram</a>
            <span className="mx-3" aria-hidden>/</span>
            <a className="hover:text-mist" href="mailto:hello@ottoline.com.au">Email</a>
          </p>
        </div>
      </footer>
    </>
  )
}
