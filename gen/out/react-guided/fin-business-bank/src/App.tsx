import { Runway } from './Runway'

const nav = [
  { href: '#account', label: 'Account' },
  { href: '#cards', label: 'Cards' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#questions', label: 'Questions' },
]

const features = [
  {
    name: 'Checking',
    body: 'Unlimited ACH, domestic wires and mailed checks at no charge. Each payment shows who sent it, who approved it and which invoice it settled.',
  },
  {
    name: 'Treasury',
    body: 'Set a cash floor for checking. Anything above it moves into a money market fund holding US Treasury bills, currently yielding 3.62%. It sweeps back the same day if checking dips below the floor.',
  },
  {
    name: 'Coverage',
    body: 'Deposits are spread across our partner bank network, so up to $5M is FDIC insured instead of the usual $250k.',
  },
  {
    name: 'Bill pay',
    body: 'Forward an invoice to your bills address. We read the amount and due date, route it to whoever approves spend in that category, and pay it on time.',
  },
  {
    name: 'Accounting sync',
    body: 'Transactions, receipts and categories sync nightly to QuickBooks, Xero and NetSuite. Month-end close stops waiting on the bank feed.',
  },
]

type Txn = {
  date: string
  merchant: string
  who: string
  category: string
  amount: string
  receipt: 'matched' | 'missing' | 'n/a'
}

const txns: Txn[] = [
  { date: 'Nov 30', merchant: 'Amazon Web Services', who: 'Engineering card', category: 'Infrastructure', amount: '−$8,412.66', receipt: 'matched' },
  { date: 'Nov 29', merchant: 'Gusto payroll', who: 'ACH', category: 'Payroll', amount: '−$46,180.00', receipt: 'n/a' },
  { date: 'Nov 29', merchant: 'Figma', who: 'Priya Raman', category: 'Software', amount: '−$540.00', receipt: 'matched' },
  { date: 'Nov 28', merchant: 'United Airlines', who: 'Tomás Ibarra', category: 'Travel', amount: '−$612.40', receipt: 'missing' },
  { date: 'Nov 27', merchant: 'Northwind Logistics', who: 'Wire in', category: 'Revenue', amount: '+$24,000.00', receipt: 'n/a' },
]

const steps = [
  {
    title: 'Tell us about the company',
    body: 'Legal name, EIN and formation documents. Delaware C-corps and LLCs from any US state are welcome, including companies with founders abroad.',
  },
  {
    title: 'Verify each owner',
    body: 'Anyone with 25% or more uploads an ID and takes a selfie. Founders do this on their own phones, in parallel.',
  },
  {
    title: 'Fund the account',
    body: 'Most companies are approved the same business day. Send a wire, or link the old bank and move the balance across.',
  },
]

const plans = [
  { row: 'Monthly fee', base: '$0', scale: '$250' },
  { row: 'Domestic ACH and wires', base: 'Free', scale: 'Free' },
  { row: 'International wires', base: '$20 each', scale: 'Free' },
  { row: 'Treasury yield on idle cash', base: '3.62%', scale: '3.62%' },
  { row: 'FDIC coverage', base: 'Up to $5M', scale: 'Up to $5M' },
  { row: 'Cards and users', base: 'Unlimited', scale: 'Unlimited' },
  { row: 'Approval rules', base: 'One approver per payment', scale: 'Multi-step, by amount and category' },
  { row: 'Entities', base: 'One company', scale: 'Parent and subsidiaries' },
  { row: 'Support', base: 'Email, same day', scale: 'A named banker' },
]

const faqs = [
  {
    q: 'Is Keel a bank?',
    a: 'No. Keel is a financial technology company. Accounts are held at Lakeline Bank, N.A., Member FDIC, and deposits above $250k are placed with other FDIC-insured banks in its sweep network.',
  },
  {
    q: 'Can I open an account before we incorporate?',
    a: 'Not yet. We need an EIN and formation documents. If you are mid-incorporation, start the application and we will hold it until the paperwork arrives.',
  },
  {
    q: 'Is the Treasury balance FDIC insured?',
    a: 'No. Money in the Treasury fund is a securities holding, not a deposit. It is held in your company’s name at our custodian, and you can move it back to checking any business day.',
  },
  {
    q: 'What happens to my money if Keel shuts down?',
    a: 'Deposits sit at the partner bank in your company’s name, not ours. You would keep full access through the bank directly.',
  },
  {
    q: 'Do you lend?',
    a: 'Keel offers venture debt to companies that have raised a priced round of $3M or more. It is separate from the account, and nothing about your account depends on taking it.',
  },
]

function Seal({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="14.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 18 Q16 9 26 18 L23 23 H9 Z" fill="currentColor" />
      <path d="M16 6 V18" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function ReceiptTag({ status }: { status: Txn['receipt'] }) {
  if (status === 'n/a') return <span className="text-ink/45">Not needed</span>
  if (status === 'matched') return <span className="text-intaglio">Receipt matched</span>
  return <span className="font-semibold text-serial">Missing, reminder sent</span>
}

export default function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>

      <header className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-5 sm:px-8">
        <a href="#" className="flex items-center gap-2.5" aria-label="Keel home">
          <Seal className="h-8 w-8 text-ink" />
          <span className="font-display text-2xl leading-none">Keel</span>
        </a>
        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex gap-8 text-[0.9375rem]">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="underline-offset-4 hover:underline">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-5 text-[0.9375rem]">
          <a href="#" className="hidden underline-offset-4 hover:underline sm:inline">
            Sign in
          </a>
          <a
            href="#open"
            className="bg-ink px-4 py-2.5 font-semibold text-paper transition-colors hover:bg-violet"
          >
            Open an account
          </a>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl gap-12 px-5 pt-10 pb-20 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16 lg:pt-16 lg:pb-28">
          <div>
            <h1 className="font-display text-[clamp(2.75rem,6.4vw,5.25rem)] leading-[0.98] tracking-[-0.01em]">
              The bank account that knows how long your money lasts.
            </h1>
            <p className="mt-7 max-w-[34rem] text-lg leading-relaxed text-ink/85">
              Keel is a business account for venture-backed startups. Checking, cards and bill pay
              in one place, idle cash earning Treasury yield, and a runway figure that updates every
              time money moves.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a
                href="#open"
                className="bg-ink px-6 py-3.5 text-base font-semibold text-paper transition-colors hover:bg-violet"
              >
                Open an account
              </a>
              <a href="#pricing" className="font-medium underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
                See pricing
              </a>
            </div>
            <p className="mt-10 max-w-[30rem] text-sm leading-relaxed text-ink/70">
              Free to open. No minimum balance. Up to $5M FDIC insured through Lakeline Bank, N.A.
              and its partner banks.
            </p>
          </div>

          <Runway />
        </section>

        {/* Account */}
        <section id="account" className="border-t-2 border-ink bg-paper-deep">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[20rem_1fr] lg:gap-16 lg:py-28">
            <div>
              <h2 className="font-display text-4xl leading-[1.05] sm:text-5xl">One account, done properly.</h2>
              <p className="mt-5 leading-relaxed text-ink/80">
                Everything a first finance hire would set up, on the day you incorporate.
              </p>
            </div>
            <dl className="border-t border-ink">
              {features.map((f) => (
                <div key={f.name} className="grid gap-2 border-b border-ink/30 py-6 sm:grid-cols-[11rem_1fr] sm:gap-8">
                  <dt className="font-display text-2xl leading-tight">{f.name}</dt>
                  <dd className="max-w-[38rem] leading-relaxed text-ink/85">{f.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Cards */}
        <section id="cards" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
          <div className="max-w-[40rem]">
            <h2 className="font-display text-4xl leading-[1.05] sm:text-5xl">Cards for the whole team, receipts for every charge.</h2>
            <p className="mt-5 text-lg leading-relaxed text-ink/80">
              Issue a virtual card in seconds with a monthly limit and a list of merchants it works
              at. When a receipt is missing, Keel texts the cardholder, not you.
            </p>
          </div>

          <figure className="mt-12 border-2 border-ink">
            <figcaption className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink bg-ink px-5 py-3 text-paper">
              <span className="font-semibold">Fieldnote Labs, Inc. checking ••4417</span>
              <span className="tabular text-sm text-paper/75">Balance $1,742,318.09</span>
            </figcaption>
            <div className="overflow-x-auto">
              <table className="tabular w-full min-w-[44rem] text-left text-[0.9375rem]">
                <thead>
                  <tr className="border-b border-ink/40 text-sm text-ink/70">
                    <th scope="col" className="px-5 py-3 font-medium">Date</th>
                    <th scope="col" className="px-5 py-3 font-medium">Merchant</th>
                    <th scope="col" className="px-5 py-3 font-medium">Paid by</th>
                    <th scope="col" className="px-5 py-3 font-medium">Category</th>
                    <th scope="col" className="px-5 py-3 font-medium">Receipt</th>
                    <th scope="col" className="px-5 py-3 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {txns.map((t) => (
                    <tr key={t.merchant} className={`border-b border-ink/15 last:border-0 ${t.receipt === 'missing' ? 'bg-serial/[0.06]' : ''}`}>
                      <td className="px-5 py-3.5 text-ink/70">{t.date}</td>
                      <td className="px-5 py-3.5 font-medium">{t.merchant}</td>
                      <td className="px-5 py-3.5">{t.who}</td>
                      <td className="px-5 py-3.5">{t.category}</td>
                      <td className="px-5 py-3.5 text-sm"><ReceiptTag status={t.receipt} /></td>
                      <td className={`px-5 py-3.5 text-right font-semibold ${t.amount.startsWith('+') ? 'text-intaglio' : ''}`}>{t.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </figure>

          <ul className="mt-10 grid gap-x-12 gap-y-4 text-[0.9375rem] leading-relaxed sm:grid-cols-3">
            <li><strong className="font-semibold">1.5% cashback</strong> on card spend, paid monthly into checking.</li>
            <li><strong className="font-semibold">Merchant locks</strong> keep a card for AWS from being used anywhere else.</li>
            <li><strong className="font-semibold">Freeze a card</strong> from your phone. Unfreeze it just as fast.</li>
          </ul>
        </section>

        {/* Opening */}
        <section id="open" className="bg-ink text-paper">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
            <h2 className="max-w-[36rem] font-display text-4xl leading-[1.05] sm:text-5xl">
              Open an account in about ten minutes.
            </h2>
            <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
              {steps.map((s, i) => (
                <li key={s.title} className="border-t border-paper/40 pt-5">
                  <span className="tabular font-display text-5xl leading-none text-paper/50" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-2 max-w-[22rem] leading-relaxed text-paper/80">{s.body}</p>
                </li>
              ))}
            </ol>
            <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a
                href="#"
                className="bg-paper px-6 py-3.5 font-semibold text-ink transition-colors hover:bg-paper-deep"
              >
                Start your application
              </a>
              <span className="text-sm text-paper/70">Have your EIN letter and formation documents ready.</span>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-[20rem_1fr] lg:gap-16">
            <div>
              <h2 className="font-display text-4xl leading-[1.05] sm:text-5xl">Pricing</h2>
              <p className="mt-5 leading-relaxed text-ink/80">
                Most companies stay on the free account. Move to Scale when you have subsidiaries
                or pay people abroad.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left text-[0.9375rem]">
                <thead>
                  <tr className="border-b-2 border-ink align-bottom">
                    <th scope="col" className="py-3 pr-4"><span className="sr-only">Feature</span></th>
                    <th scope="col" className="w-[30%] px-4 py-3">
                      <span className="block font-display text-3xl font-normal">Keel</span>
                      <span className="tabular mt-1 block text-sm font-normal text-ink/70">$0 a month</span>
                    </th>
                    <th scope="col" className="w-[30%] px-4 py-3">
                      <span className="block font-display text-3xl font-normal">Keel Scale</span>
                      <span className="tabular mt-1 block text-sm font-normal text-ink/70">$250 a month</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="tabular">
                  {plans.map((p) => (
                    <tr key={p.row} className="border-b border-ink/20">
                      <th scope="row" className="py-3.5 pr-4 font-medium">{p.row}</th>
                      <td className="px-4 py-3.5">{p.base}</td>
                      <td className="px-4 py-3.5">{p.scale}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Quote */}
        <section className="border-y-2 border-ink bg-paper-deep">
          <figure className="mx-auto max-w-4xl px-5 py-20 sm:px-8 lg:py-24">
            <blockquote className="font-display text-3xl leading-[1.2] sm:text-[2.6rem]">
              “Our board deck used to take a day of spreadsheet work to get a runway number. Now I
              screenshot the Keel dashboard and move on.”
            </blockquote>
            <figcaption className="mt-8 text-[0.9375rem]">
              <span className="font-semibold">Amara Osei</span>, co-founder and CEO of Fieldnote Labs,
              Series A
            </figcaption>
          </figure>
        </section>

        {/* FAQ */}
        <section id="questions" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-[20rem_1fr] lg:gap-16">
            <h2 className="font-display text-4xl leading-[1.05] sm:text-5xl">Questions founders ask</h2>
            <div className="border-t border-ink">
              {faqs.map((f) => (
                <details key={f.q} className="group border-b border-ink/30">
                  <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-lg font-semibold">
                    {f.q}
                    <span className="faq-mark shrink-0 font-display text-3xl leading-none font-normal transition-transform duration-200" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <p className="max-w-[40rem] pb-6 leading-relaxed text-ink/85">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-ink text-paper">
        <div className="mx-auto max-w-6xl px-5 pt-16 pb-10 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div className="flex items-center gap-3">
              <Seal className="h-10 w-10" />
              <span className="font-display text-4xl leading-none">Keel</span>
            </div>
            <ul className="flex flex-wrap gap-x-8 gap-y-2 text-[0.9375rem]">
              <li><a href="#" className="underline-offset-4 hover:underline">Security</a></li>
              <li><a href="#" className="underline-offset-4 hover:underline">Careers</a></li>
              <li><a href="#" className="underline-offset-4 hover:underline">Legal</a></li>
              <li><a href="mailto:help@keel.example" className="underline-offset-4 hover:underline">help@keel.example</a></li>
            </ul>
          </div>
          <div className="mt-12 max-w-[52rem] space-y-3 border-t border-paper/25 pt-8 text-xs leading-relaxed text-paper/65">
            <p>
              Keel is a financial technology company, not a bank. Banking services are provided by
              Lakeline Bank, N.A., Member FDIC. FDIC insurance covers up to $250,000 per depositor
              per bank; coverage up to $5M is achieved by placing deposits with banks in Lakeline’s
              sweep network. Keel cards are issued by Lakeline Bank pursuant to a license from Visa
              U.S.A. Inc.
            </p>
            <p>
              Treasury funds are invested in a money market fund and are not deposits, not FDIC
              insured, and may lose value. The 3.62% figure is the fund’s 7-day yield as of December
              1, 2026, before Keel’s 0.15% annual fee. The runway estimate on this page applies that
              yield to the full balance and is illustrative only.
            </p>
            <p>© 2026 Keel Financial, Inc.</p>
          </div>
        </div>
      </footer>
    </>
  )
}
