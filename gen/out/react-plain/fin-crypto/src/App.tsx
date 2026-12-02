import { useState } from 'react'

const NAV = [
  { href: '#signing', label: 'Signing' },
  { href: '#recovery', label: 'Recovery' },
  { href: '#fees', label: 'Fees' },
  { href: '#faq', label: 'FAQ' },
]

function Wordmark({ className = '' }: { className?: string }) {
  return (
    <a href="#top" className={`flex items-center gap-2 ${className}`} aria-label="Keel home">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <rect x="1" y="1" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M11 4v14M6 18h10" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <span className="font-serif text-[26px] leading-none tracking-tight">Keel</span>
    </a>
  )
}

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-paper/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
        <Wordmark />
        <nav className="hidden items-center gap-8 text-sm text-ink-2 md:flex" aria-label="Primary">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="transition-colors hover:text-ink">
              {n.label}
            </a>
          ))}
          <a href="https://github.com" className="transition-colors hover:text-ink">
            Source
          </a>
        </nav>
        <a
          href="#download"
          className="bg-ink px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-ink-2"
        >
          Download
        </a>
      </div>
    </header>
  )
}

/* ---------- Phone mock: the signing screen ---------- */

function SigningScreen() {
  return (
    <div className="relative mx-auto w-full max-w-[340px]">
      <div className="rounded-[44px] border border-ink bg-ink p-2.5 shadow-[12px_12px_0_0_var(--color-paper-2)]">
        <div className="overflow-hidden rounded-[36px] bg-paper">
          <div className="flex items-center justify-between px-6 pt-4 pb-2 font-mono text-[11px] text-ink-2">
            <span>9:41</span>
            <span className="h-5 w-20 rounded-full bg-ink" aria-hidden="true" />
            <span>5G</span>
          </div>

          <div className="px-5 pt-3 pb-5">
            <div className="flex items-center justify-between text-xs text-ink-3">
              <span>app.uniswap.org</span>
              <span className="font-mono">Base</span>
            </div>

            <p className="mt-4 font-mono text-[11px] tracking-wider text-ink-3 uppercase">
              You are about to
            </p>
            <h3 className="mt-1 font-serif text-[28px] leading-[1.05]">
              Swap 250 USDC for about 0.0731 ETH
            </h3>

            <dl className="mt-5 divide-y divide-rule border-y border-rule text-[13px]">
              <div className="flex justify-between py-2.5">
                <dt className="text-ink-2">You send</dt>
                <dd className="font-mono">−250.00 USDC</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-ink-2">You receive (min.)</dt>
                <dd className="font-mono">+0.0727 ETH</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-ink-2">Network fee</dt>
                <dd className="font-mono">$0.02</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-ink-2">Keel fee</dt>
                <dd className="font-mono">$0.88</dd>
              </div>
            </dl>

            <ul className="mt-4 space-y-2 text-[12.5px] leading-snug">
              <li className="flex gap-2">
                <span className="mt-1.5 h-2 w-2 shrink-0 bg-safe" aria-hidden="true" />
                <span>Contract verified. You've used it 14 times.</span>
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-2 w-2 shrink-0 bg-caution" aria-hidden="true" />
                <span>
                  Site asked for an <b>unlimited</b> USDC allowance. Keel capped it at 250.
                </span>
              </li>
            </ul>

            <div className="mt-5 grid grid-cols-2 gap-2 text-sm font-medium">
              <button className="border border-ink py-3" type="button" tabIndex={-1}>
                Reject
              </button>
              <button className="bg-ink py-3 text-paper" type="button" tabIndex={-1}>
                Hold to sign
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section id="top" className="border-b border-rule">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 pt-16 pb-20 md:px-8 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:pt-24 lg:pb-28">
        <div>
          <p className="font-mono text-xs tracking-wider text-ink-2 uppercase">
            Self-custody wallet · iOS, Android, Chrome
          </p>
          <h1 className="mt-6 font-serif text-[56px] leading-[0.95] tracking-tight sm:text-7xl lg:text-[88px]">
            Read it before <br className="hidden sm:block" />
            you <em className="text-signal">sign</em> it.
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-relaxed text-ink-2">
            Keel turns every transaction into a plain sentence: what leaves your wallet, what
            arrives, who gets permission to touch what. If something looks off, it says so before
            your thumb does anything.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#download"
              className="bg-ink px-6 py-3.5 font-medium text-paper transition-colors hover:bg-ink-2"
            >
              Get Keel — free
            </a>
            <a
              href="#signing"
              className="border border-ink px-6 py-3.5 font-medium transition-colors hover:bg-ink hover:text-paper"
            >
              See how signing works
            </a>
          </div>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-rule pt-6">
            <div>
              <dt className="text-xs text-ink-3">Keys stored</dt>
              <dd className="mt-1 text-sm font-medium">On your device</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-3">Sign-up</dt>
              <dd className="mt-1 text-sm font-medium">None. No email.</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-3">Code</dt>
              <dd className="mt-1 text-sm font-medium">Open source</dd>
            </div>
          </dl>
        </div>
        <SigningScreen />
      </div>
    </section>
  )
}

/* ---------- Raw vs decoded ---------- */

const RAW = `0x095ea7b3
000000000000000000000000
68b3465833fb72a70ecdf485
e0e4c7bd8665fc45
ffffffffffffffffffffffff
ffffffffffffffffffffffff
ffffffffffffffff`

function Signing() {
  return (
    <section id="signing" className="border-b border-rule">
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <h2 className="font-serif text-5xl leading-[1] tracking-tight lg:text-6xl">
            Most wallets show you this.
          </h2>
          <p className="max-w-xl text-lg leading-relaxed text-ink-2 lg:pt-2">
            Wallet drainers don't break encryption. They get people to approve things they can't
            read. Keel decodes the call, simulates it against the current chain state, and shows the
            result in words — before you're asked to confirm.
          </p>
        </div>

        <div className="mt-14 grid border border-ink lg:grid-cols-2">
          <div className="border-b border-ink bg-paper-2 p-6 sm:p-8 lg:border-r lg:border-b-0">
            <div className="flex items-center justify-between font-mono text-xs text-ink-3">
              <span>What the dApp sends</span>
              <span>calldata</span>
            </div>
            <pre className="mt-6 overflow-x-auto font-mono text-[13px] leading-relaxed break-all whitespace-pre-wrap text-ink-2">
              {RAW}
            </pre>
            <p className="mt-6 text-sm text-ink-3">
              Typical wallet prompt: <span className="text-ink-2">"Allow access to your USDC?"</span>
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between font-mono text-xs text-ink-3">
              <span>What Keel shows</span>
              <span>decoded + simulated</span>
            </div>
            <p className="mt-6 font-serif text-3xl leading-tight">
              Let <u className="decoration-rule underline-offset-4">Uniswap V3 Router</u> move{' '}
              <span className="text-signal">any amount</span> of your USDC, at any time, until you
              revoke it.
            </p>
            <div className="mt-6 border-l-2 border-caution pl-4 text-[15px] leading-relaxed text-ink-2">
              <p className="font-medium text-ink">Unlimited allowance requested</p>
              <p className="mt-1">
                This swap only needs 250 USDC. Keel will cap the approval at that amount unless you
                choose otherwise.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 font-mono text-xs">
              <span className="border border-rule px-2 py-1">Verified contract</span>
              <span className="border border-rule px-2 py-1">Deployed 2021</span>
              <span className="border border-rule px-2 py-1">Balance change: 0</span>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-10 sm:grid-cols-3">
          {[
            {
              k: '01',
              t: 'Simulated first',
              d: 'Every request runs against a fork of the chain. You see exact balance changes, not estimates from the site.',
            },
            {
              k: '02',
              t: 'Known-bad lists',
              d: 'Addresses and domains flagged by public scam registries are blocked. You can override, but you have to type why.',
            },
            {
              k: '03',
              t: 'Permit & blind-sign aware',
              d: 'Off-chain signatures (Permit2, Seaport orders) are decoded too. Unreadable payloads are refused by default.',
            },
          ].map((f) => (
            <div key={f.k} className="border-t border-ink pt-5">
              <span className="font-mono text-xs text-ink-3">{f.k}</span>
              <h3 className="mt-3 text-lg font-semibold">{f.t}</h3>
              <p className="mt-2 leading-relaxed text-ink-2">{f.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Recovery ---------- */

function Recovery() {
  const shares = [
    { name: 'This phone', where: 'Secure Enclave / StrongBox' },
    { name: 'Your cloud', where: 'Encrypted, in iCloud or Google Drive' },
    { name: 'A person', where: 'Someone you trust, via their own Keel' },
  ]
  return (
    <section id="recovery" className="border-b border-rule bg-ink text-paper">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 py-20 md:px-8 lg:grid-cols-2 lg:py-28">
        <div>
          <p className="font-mono text-xs tracking-wider text-paper/60 uppercase">Recovery</p>
          <h2 className="mt-5 font-serif text-5xl leading-[1] tracking-tight lg:text-6xl">
            Lose your phone, <br />
            not your savings.
          </h2>
          <p className="mt-7 max-w-md text-lg leading-relaxed text-paper/75">
            Your key is split into three shares. Any two rebuild the wallet. No single one — and no
            Keel server — can spend a thing.
          </p>
          <p className="mt-5 max-w-md leading-relaxed text-paper/60">
            Prefer the classic way? Export a 24-word recovery phrase at any time and keep it on
            paper. Both options work with any BIP-39 wallet.
          </p>
        </div>

        <div className="self-center">
          <ol className="divide-y divide-paper/15 border-y border-paper/15">
            {shares.map((s, i) => (
              <li key={s.name} className="flex items-baseline gap-6 py-6">
                <span className="font-mono text-sm text-paper/50">{i + 1}/3</span>
                <div className="flex-1">
                  <p className="text-xl font-medium">{s.name}</p>
                  <p className="mt-1 text-paper/60">{s.where}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 font-mono text-sm text-paper/70">
            <span className="text-signal">2 of 3</span> required to recover or sign from a new
            device.
          </p>
        </div>
      </div>
    </section>
  )
}

/* ---------- Fees ---------- */

const FEES = [
  { action: 'Send & receive', keel: 'Free', note: 'You pay the network fee only. Shown in dollars before you confirm.' },
  { action: 'Swap', keel: '0.35%', note: 'Routed across major DEX aggregators. The fee is a line item, never baked into the rate.' },
  { action: 'Buy with card', keel: '0%', note: "Our payment partner's fee (typically 1–3%) is shown up front. Keel adds nothing." },
  { action: 'Staking', keel: '0%', note: 'Stake directly with validators you choose. No Keel cut of rewards.' },
]

function Fees() {
  return (
    <section id="fees" className="border-b border-rule">
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <h2 className="font-serif text-5xl leading-[1] tracking-tight lg:text-6xl">
            What it costs.
          </h2>
          <p className="max-w-xl text-lg leading-relaxed text-ink-2 lg:pt-2">
            The app is free. We make money on one thing — swaps — and we say how much on the same
            screen where you approve it.
          </p>
        </div>

        <div className="mt-12 border-t border-ink">
          {FEES.map((f) => (
            <div
              key={f.action}
              className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-b border-rule py-6 sm:grid-cols-[14rem_7rem_1fr] sm:items-baseline"
            >
              <p className="text-lg font-medium">{f.action}</p>
              <p className="text-right font-mono text-lg sm:text-left">{f.keel}</p>
              <p className="col-span-2 text-ink-2 sm:col-span-1">{f.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Networks ---------- */

const NETWORKS = [
  'Bitcoin', 'Ethereum', 'Solana', 'Base', 'Arbitrum', 'Optimism',
  'Polygon', 'BNB Chain', 'Avalanche', 'zkSync', 'Linea', 'Scroll',
]

function Networks() {
  return (
    <section className="border-b border-rule">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:px-8 lg:grid-cols-[1fr_2fr]">
        <div>
          <h2 className="text-lg font-semibold">12 networks, one recovery</h2>
          <p className="mt-2 text-ink-2">
            Same key shares cover every chain. Tokens and NFTs are detected automatically.
          </p>
        </div>
        <ul className="grid grid-cols-2 border-t border-l border-rule sm:grid-cols-3 md:grid-cols-4">
          {NETWORKS.map((n) => (
            <li key={n} className="border-r border-b border-rule px-4 py-3 font-mono text-sm">
              {n}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- FAQ ---------- */

const FAQ = [
  {
    q: 'Can Keel see or freeze my funds?',
    a: "No. Keys are generated and stored on your devices. Keel's servers only provide price data and transaction simulation; they never receive key material, and the app works against your own RPC node if you set one.",
  },
  {
    q: 'What happens if Keel shuts down?',
    a: 'Your wallet keeps working with any standard wallet. Export your 24-word phrase, or combine two shares using the open-source recovery tool, which runs offline.',
  },
  {
    q: 'Has the code been audited?',
    a: 'The key-share protocol and the mobile app are audited before each major release, and the reports are published in the repository alongside the source.',
  },
  {
    q: 'Does it work with hardware wallets?',
    a: 'Yes. Ledger and Trezor connect over USB or Bluetooth. Keel still decodes and simulates the transaction before it reaches the device screen.',
  },
  {
    q: 'Is a warning from Keel a guarantee?',
    a: "No. Simulation catches a lot, but not everything — a contract can behave differently later than it does in simulation. Treat the absence of a warning as information, not a promise.",
  },
]

function Faq() {
  return (
    <section id="faq" className="border-b border-rule">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:px-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:py-28">
        <h2 className="font-serif text-5xl leading-[1] tracking-tight lg:text-6xl">
          Fair questions.
        </h2>
        <div className="border-t border-ink">
          {FAQ.map((f) => (
            <details key={f.q} className="group border-b border-rule">
              <summary className="flex cursor-pointer items-start justify-between gap-6 py-5 text-lg font-medium">
                {f.q}
                <span
                  className="faq-mark mt-1 font-mono text-xl leading-none text-ink-3 transition-transform"
                  aria-hidden="true"
                >
                  +
                </span>
              </summary>
              <p className="pb-6 leading-relaxed text-ink-2">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Download ---------- */

const PLATFORMS = [
  { id: 'ios', label: 'iPhone', sub: 'iOS 16 or later', href: '#' },
  { id: 'android', label: 'Android', sub: 'Android 10 or later', href: '#' },
  { id: 'chrome', label: 'Browser', sub: 'Chrome, Brave, Arc, Edge', href: '#' },
]

function Download() {
  const [picked, setPicked] = useState('ios')
  const current = PLATFORMS.find((p) => p.id === picked)!
  return (
    <section id="download">
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 lg:py-28">
        <div className="border border-ink p-8 sm:p-12 lg:p-16">
          <h2 className="max-w-3xl font-serif text-5xl leading-[1] tracking-tight sm:text-6xl lg:text-7xl">
            Know what you're signing. Starting with your next transaction.
          </h2>
          <div className="mt-10 flex flex-wrap gap-2" role="radiogroup" aria-label="Platform">
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={picked === p.id}
                onClick={() => setPicked(p.id)}
                className={`border px-4 py-2 text-sm transition-colors ${
                  picked === p.id
                    ? 'border-ink bg-ink text-paper'
                    : 'border-rule text-ink-2 hover:border-ink hover:text-ink'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <a
              href={current.href}
              className="bg-signal px-7 py-4 font-medium text-paper transition-opacity hover:opacity-90"
            >
              Download for {current.label}
            </a>
            <span className="font-mono text-sm text-ink-3">
              {current.sub} · v3.2 · free
            </span>
          </div>
          <p className="mt-8 max-w-xl text-sm text-ink-3">
            Import an existing wallet in under a minute. Keel reads the same recovery phrase as
            MetaMask, Rabby, Phantom and most others.
          </p>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-rule bg-paper-2">
      <div className="mx-auto max-w-6xl px-5 py-12 md:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div>
            <Wordmark />
            <p className="mt-3 max-w-xs text-sm text-ink-2">
              A self-custody wallet that reads the fine print for you.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-16 gap-y-2 text-sm sm:grid-cols-3">
            <a className="text-ink-2 hover:text-ink" href="#signing">Signing</a>
            <a className="text-ink-2 hover:text-ink" href="#">Source code</a>
            <a className="text-ink-2 hover:text-ink" href="#">Security reports</a>
            <a className="text-ink-2 hover:text-ink" href="#recovery">Recovery</a>
            <a className="text-ink-2 hover:text-ink" href="#">Bug bounty</a>
            <a className="text-ink-2 hover:text-ink" href="#">Privacy</a>
            <a className="text-ink-2 hover:text-ink" href="#fees">Fees</a>
            <a className="text-ink-2 hover:text-ink" href="#">Support</a>
            <a className="text-ink-2 hover:text-ink" href="#">Terms</a>
          </div>
        </div>
        <p className="mt-12 border-t border-rule pt-6 text-xs leading-relaxed text-ink-3">
          Keel is software, not a bank or exchange. We never hold your assets. Crypto assets are
          volatile and transactions on public blockchains are irreversible. Nothing on this page is
          financial advice.
        </p>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Signing />
        <Recovery />
        <Fees />
        <Networks />
        <Faq />
        <Download />
      </main>
      <Footer />
    </>
  )
}
