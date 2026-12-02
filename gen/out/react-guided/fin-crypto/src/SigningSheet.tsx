import { useId, useState } from 'react'

type Tone = 'risk' | 'safe' | 'note'

type Request = {
  key: string
  tab: string
  site: string
  siteNote: string
  method: string
  raw: string
  headline: string
  lines: { tone: Tone; text: string }[]
  primary: string
  secondary: string
}

const REQUESTS: Request[] = [
  {
    key: 'approval',
    tab: 'NFT approval',
    site: 'claim-season2-drop.app',
    siteNote: 'Registered 3 days ago',
    method: 'setApprovalForAll(address,bool)',
    raw: '0xa22cb4650000000000000000000000009f3be1c07a44e0d2f61c8b0a5e7d14c2a9e0c41000000000000000000000000000000000000000000000000000000000000000001',
    headline: 'Hand over every NFT in Tidepool Editions',
    lines: [
      { tone: 'risk', text: 'Lets 0x9f3b…0c41 move all 14 of your Tidepool NFTs, now and later, without asking you again.' },
      { tone: 'risk', text: 'This address has drained 212 wallets in the past week.' },
      { tone: 'note', text: 'Nothing is being claimed. You receive nothing in return.' },
    ],
    primary: 'Reject request',
    secondary: 'Sign anyway',
  },
  {
    key: 'swap',
    tab: 'Swap',
    site: 'app.uniswap.org',
    siteNote: 'Visited 41 times',
    method: 'execute(bytes,bytes[],uint256)',
    raw: '0x3593564c000000000000000000000000000000000000000000000000000000000000006000000000000000000000000000000000000000000000000000000000000000a00000000000000000000000000000000000000000000000000000000067a1f2c0',
    headline: 'Swap 0.5 ETH for about 1,604 USDC',
    lines: [
      { tone: 'safe', text: 'You send 0.5 ETH. You receive at least 1,596.10 USDC after 0.5% slippage.' },
      { tone: 'safe', text: 'Simulated on Base just now. Your balance changes match the quote.' },
      { tone: 'note', text: 'Network fee: about $0.02.' },
    ],
    primary: 'Confirm swap',
    secondary: 'Cancel',
  },
  {
    key: 'permit',
    tab: 'Off-chain signature',
    site: 'stake-rewards-portal.xyz',
    siteNote: 'First visit',
    method: 'eth_signTypedData_v4 (Permit2)',
    raw: '{"domain":{"name":"Permit2","chainId":1},"message":{"details":{"token":"0xA0b8…eB48","amount":"1461501637330902918203684832716283019655932542975","expiration":"1830297600"},"spender":"0x77c4…19ad"}}',
    headline: 'Allow unlimited USDC spending, with no transaction',
    lines: [
      { tone: 'risk', text: 'This is a signature, not a transaction, so it costs nothing and won’t show up in your history until it’s used.' },
      { tone: 'risk', text: 'Lets 0x77c4…19ad take all your USDC ($4,210.55) until 1 January 2028.' },
      { tone: 'note', text: 'Legitimate staking sites ask for a specific amount, not every token you hold.' },
    ],
    primary: 'Reject signature',
    secondary: 'Sign anyway',
  },
]

const toneStyles: Record<Tone, string> = {
  risk: 'bg-amber-wash text-ink',
  safe: 'bg-moss-wash text-ink',
  note: 'text-ink-soft',
}

function ToneMark({ tone }: { tone: Tone }) {
  if (tone === 'risk')
    return (
      <svg aria-label="Risk" viewBox="0 0 16 16" className="mt-[3px] size-4 shrink-0 text-amber">
        <path d="M8 1.5 15 14H1L8 1.5Z" fill="currentColor" />
        <path d="M8 6v4M8 11.6v.4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    )
  if (tone === 'safe')
    return (
      <svg aria-label="Checked" viewBox="0 0 16 16" className="mt-[3px] size-4 shrink-0 text-moss">
        <circle cx="8" cy="8" r="7" fill="currentColor" />
        <path d="m4.8 8.2 2.2 2.2 4.2-4.6" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  return <span aria-hidden className="mt-[9px] h-px w-4 shrink-0 bg-ink-soft/60" />
}

export function SigningSheet() {
  const [active, setActive] = useState(0)
  const [showRaw, setShowRaw] = useState(false)
  const [outcome, setOutcome] = useState<string | null>(null)
  const panelId = useId()
  const req = REQUESTS[active]
  const isRisky = req.lines.some((l) => l.tone === 'risk')

  const choose = (i: number) => {
    setActive(i)
    setShowRaw(false)
    setOutcome(null)
  }

  return (
    <div className="sheet-in relative">
      {/* Request picker */}
      <div role="tablist" aria-label="Example requests" className="mb-4 flex flex-wrap gap-1.5">
        {REQUESTS.map((r, i) => (
          <button
            key={r.key}
            role="tab"
            aria-selected={i === active}
            aria-controls={panelId}
            onClick={() => choose(i)}
            className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
              i === active ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-ink/5 hover:text-ink'
            }`}
          >
            {r.tab}
          </button>
        ))}
      </div>

      <div
        id={panelId}
        role="tabpanel"
        className="overflow-hidden rounded-[22px] bg-paper shadow-[0_1px_0_#fff_inset,0_30px_60px_-30px_rgba(23,38,43,.45),0_0_0_1px_rgba(23,38,43,.08)]"
      >
        {/* Origin */}
        <div className="flex items-center justify-between gap-4 border-b border-rule/70 px-6 py-4">
          <div className="min-w-0">
            <p className="truncate font-medium">{req.site}</p>
            <p className={`text-sm ${isRisky ? 'text-amber' : 'text-ink-soft'}`}>{req.siteNote}</p>
          </div>
          <span className="shrink-0 text-sm text-ink-soft">wants you to sign</span>
        </div>

        {/* Body */}
        <div className="px-6 pt-6 pb-5" key={req.key + String(showRaw)}>
          {showRaw ? (
            <div className="line-in">
              <p className="mb-2 font-mono text-[13px] text-ink">{req.method}</p>
              <p className="max-h-40 overflow-auto font-mono text-[12.5px] leading-relaxed break-all text-ink-soft">
                {req.raw}
              </p>
              <p className="mt-4 text-sm text-ink-soft">This is what other wallets show you.</p>
            </div>
          ) : (
            <>
              <h3 className="line-in text-[1.45rem] leading-tight font-semibold tracking-[-0.015em] text-balance">
                {req.headline}
              </h3>
              <ul className="mt-5 space-y-2">
                {req.lines.map((l, i) => (
                  <li
                    key={i}
                    className={`line-in flex gap-3 rounded-xl px-3 py-2.5 text-[15px] leading-snug ${toneStyles[l.tone]}`}
                    style={{ animationDelay: `${250 + i * 160}ms` }}
                  >
                    <ToneMark tone={l.tone} />
                    <span>{l.text}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          <button
            onClick={() => setShowRaw((v) => !v)}
            aria-pressed={showRaw}
            className="mt-5 text-sm font-medium text-ultra underline decoration-ultra/30 underline-offset-4 hover:decoration-ultra"
          >
            {showRaw ? 'Read it in plain English' : 'Show what the site sent'}
          </button>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-2 border-t border-rule/70 bg-lichen/50 px-6 py-4 sm:flex-row sm:justify-end">
          <button
            onClick={() => setOutcome(isRisky ? 'Signed. Tarn has saved this approval so you can revoke it from Settings.' : 'Swap cancelled. Nothing left your wallet.')}
            className="rounded-full px-5 py-2.5 text-sm font-medium text-ink-soft hover:bg-ink/5 hover:text-ink"
          >
            {req.secondary}
          </button>
          <button
            onClick={() => setOutcome(isRisky ? 'Request rejected. Nothing left your wallet.' : 'Swap confirmed. 1,604.22 USDC arrived in your wallet.')}
            className="rounded-full bg-ultra px-5 py-2.5 text-sm font-medium text-white hover:bg-ultra-deep"
          >
            {req.primary}
          </button>
        </div>
        <p aria-live="polite" className={`px-6 text-sm text-ink transition-all ${outcome ? 'py-3' : 'h-0'}`}>
          {outcome}
        </p>
      </div>
    </div>
  )
}
