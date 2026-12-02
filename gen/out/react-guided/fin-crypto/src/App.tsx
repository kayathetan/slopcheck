import { SigningSheet } from './SigningSheet'

function Mark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden>
      <path d="M2 15 9 6l5 6 3-3 9 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      <ellipse cx="14" cy="20" rx="11" ry="4.2" fill="currentColor" />
    </svg>
  )
}

const catches = [
  {
    title: 'Approvals that never expire',
    body: 'Most wallet drains start with one “approve” you didn’t read. Tarn names the collection or token, counts what’s at stake, and tells you when the permission ends, or that it never does.',
  },
  {
    title: 'Signatures that look free',
    body: 'Permit and typed-data signatures cost no gas, so they feel harmless. Tarn reads them the same way it reads transactions, and flags any request for an unlimited amount.',
  },
  {
    title: 'Sites you’ve never been to',
    body: 'Tarn checks the domain’s age, whether it imitates one you use, and whether the receiving address has been reported. You see that before you see a Sign button.',
  },
  {
    title: 'Balance changes, simulated first',
    body: 'Every transaction runs on a copy of the chain before you confirm it. If what leaves your wallet doesn’t match what the site promised, Tarn tells you which line is different.',
  },
]

const shares = [
  { name: 'This phone', detail: 'Kept in the Secure Enclave, unlocked with Face ID.' },
  { name: 'Your computer or a hardware key', detail: 'A second device you already own. Any passkey works.' },
  { name: 'A recovery sheet', detail: 'One printed page for a drawer or a safe. Useless on its own.' },
]

function Shares() {
  // Triangle of three shares; every pair is connected, because any pair is enough.
  const pts = [
    { x: 60, y: 22 },
    { x: 250, y: 22 },
    { x: 155, y: 178 },
  ]
  return (
    <svg viewBox="0 0 310 210" className="w-full max-w-[340px]" role="img" aria-label="Three key shares, any two of which rebuild your wallet">
      {[[0, 1], [1, 2], [2, 0]].map(([a, b]) => (
        <line key={`${a}${b}`} x1={pts[a].x} y1={pts[a].y} x2={pts[b].x} y2={pts[b].y} stroke="#3443d9" strokeWidth="1.5" strokeDasharray="4 5" />
      ))}
      <circle cx="155" cy="80" r="26" fill="#17262b" />
      <svg x="141" y="66" width="28" height="28" viewBox="0 0 28 28" className="text-paper" aria-hidden>
        <path d="M2 15 9 6l5 6 3-3 9 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        <ellipse cx="14" cy="20" rx="11" ry="4.2" fill="currentColor" />
      </svg>
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="16" fill="#f7f8f4" stroke="#17262b" strokeWidth="1.5" />
          <circle cx={p.x} cy={p.y} r="5" fill="#3443d9" />
        </g>
      ))}
    </svg>
  )
}

const networks = ['Ethereum', 'Base', 'Arbitrum', 'Optimism', 'Polygon', 'zkSync', 'Linea', 'Scroll']

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-6 md:px-10">
        <a href="#" className="flex items-center gap-2.5 text-ink">
          <Mark className="size-7" />
          <span className="text-xl font-semibold tracking-[-0.02em]">Tarn</span>
        </a>
        <nav className="flex items-center gap-1 text-[15px]">
          <a href="#reads" className="hidden rounded-full px-3.5 py-2 text-ink-soft hover:text-ink sm:inline-block">How it reads</a>
          <a href="#recovery" className="hidden rounded-full px-3.5 py-2 text-ink-soft hover:text-ink sm:inline-block">Recovery</a>
          <a href="#download" className="ml-2 rounded-full bg-ink px-4 py-2 font-medium text-paper hover:bg-ink/85">Get Tarn</a>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-[1200px] items-center gap-14 px-6 pt-10 pb-24 md:px-10 lg:grid-cols-12 lg:gap-10 lg:pt-16 lg:pb-32">
          <div className="lg:col-span-5">
            <h1 className="text-[clamp(2.75rem,6.2vw,5rem)] leading-[0.95] font-bold tracking-[-0.04em] text-balance">
              Read it before you sign it.
            </h1>
            <p className="mt-7 max-w-[34ch] text-xl leading-[1.45] text-ink-soft">
              Tarn is a self-custody wallet that turns every request into a sentence you can understand. It tells you
              what leaves your wallet, who gets it and for how long.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href="#download" className="rounded-full bg-ultra px-6 py-3.5 font-medium text-white hover:bg-ultra-deep">
                Download Tarn
              </a>
              <span className="text-[15px] text-ink-soft">Free for iPhone, Android and Chrome</span>
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <SigningSheet />
            <p className="mt-4 text-sm text-ink-soft">
              Three real kinds of request. Switch between them, or see the raw data other wallets show.
            </p>
          </div>
        </section>

        {/* What it reads */}
        <section id="reads" className="border-t border-rule">
          <div className="mx-auto grid max-w-[1200px] gap-12 px-6 py-24 md:px-10 lg:grid-cols-12 lg:py-28">
            <h2 className="text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.05] font-bold tracking-[-0.03em] text-balance lg:col-span-4">
              What Tarn catches that hex hides
            </h2>
            <dl className="grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
              {catches.map((c) => (
                <div key={c.title}>
                  <dt className="text-lg font-semibold tracking-[-0.01em]">{c.title}</dt>
                  <dd className="mt-2.5 max-w-[42ch] text-[16px] leading-[1.6] text-ink-soft">{c.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Recovery */}
        <section id="recovery" className="bg-ink text-paper">
          <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-6 py-24 md:px-10 lg:grid-cols-12 lg:py-28">
            <div className="lg:col-span-6">
              <h2 className="text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.05] font-bold tracking-[-0.03em] text-balance">
                No seed phrase to write down, or to lose
              </h2>
              <p className="mt-6 max-w-[48ch] text-lg leading-[1.55] text-paper/75">
                Your key is split into three shares when you create your wallet. Any two of them rebuild it. Lose
                your phone and you still have two. If someone steals one share, they have nothing they can use.
              </p>
              <ul className="mt-10 space-y-6">
                {shares.map((s) => (
                  <li key={s.name} className="flex gap-4">
                    <span aria-hidden className="mt-2 size-2.5 shrink-0 rounded-full bg-[#7c87ff]" />
                    <div>
                      <p className="font-semibold">{s.name}</p>
                      <p className="mt-0.5 text-paper/65">{s.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex justify-center rounded-[22px] bg-paper px-6 py-12 lg:col-span-5 lg:col-start-8">
              <div className="text-ink">
                <Shares />
                <p className="mt-6 text-center text-[15px] text-ink-soft">Any two shares rebuild your wallet.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Trust facts */}
        <section className="mx-auto grid max-w-[1200px] gap-12 px-6 py-24 md:px-10 lg:grid-cols-12 lg:py-28">
          <h2 className="text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.05] font-bold tracking-[-0.03em] text-balance lg:col-span-4">
            Your keys stay on your devices
          </h2>
          <div className="space-y-6 text-[17px] leading-[1.6] text-ink-soft lg:col-span-7 lg:col-start-6">
            <p className="max-w-[60ch]">
              Tarn never holds your funds and can’t move them. We don’t ask for an email to start. The app’s code is
              public, and every security audit is published in full, including the findings we had to fix.
            </p>
            <p className="max-w-[60ch]">
              Transaction checks run against public chain data. The site you’re on and the address you’re paying
              are checked without being tied to your wallet address.
            </p>
            <div className="pt-4">
              <p className="font-medium text-ink">Works on</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {networks.map((n) => (
                  <li key={n} className="rounded-full border border-rule px-3.5 py-1.5 text-[15px] text-ink">
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Download */}
        <section id="download" className="px-4 pb-6 md:px-6">
          <div className="mx-auto max-w-[1240px] rounded-[28px] bg-ultra px-6 py-20 text-white md:px-14 lg:py-24">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <h2 className="text-[clamp(2.25rem,5vw,4rem)] leading-[0.98] font-bold tracking-[-0.04em] text-balance">
                  Move your wallet over in two minutes.
                </h2>
                <p className="mt-6 max-w-[46ch] text-lg leading-[1.5] text-white/80">
                  Import your seed phrase from MetaMask, Rabby or any other wallet. Tarn sets up your three shares, and
                  you can delete the old phrase afterwards.
                </p>
              </div>
              <div className="flex flex-col gap-3 lg:col-span-4 lg:col-start-9">
                {[
                  ['Download for iPhone', 'iOS 17 or later'],
                  ['Get it on Google Play', 'Android 11 or later'],
                  ['Add to Chrome', 'Also Brave, Arc and Edge'],
                ].map(([label, note]) => (
                  <a
                    key={label}
                    href="#"
                    className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 text-ink transition-colors hover:bg-paper"
                  >
                    <span className="font-semibold">{label}</span>
                    <span className="text-sm text-ink-soft">{note}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1200px] flex-col gap-6 px-6 py-12 text-[15px] text-ink-soft md:flex-row md:items-center md:justify-between md:px-10">
        <div className="flex items-center gap-2.5 text-ink">
          <Mark className="size-5" />
          <span className="font-semibold">Tarn</span>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          <a href="#" className="hover:text-ink">Source code</a>
          <a href="#" className="hover:text-ink">Audits</a>
          <a href="#" className="hover:text-ink">Help</a>
          <a href="#" className="hover:text-ink">Privacy</a>
        </nav>
        <p>Tarn is software. It doesn’t hold or move your assets.</p>
      </footer>
    </div>
  )
}
