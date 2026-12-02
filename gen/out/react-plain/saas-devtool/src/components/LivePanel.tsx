import { useEffect, useState } from 'react'

type Monitor = {
  method: string
  path: string
  base: number
  jitter: number
  state: 'up' | 'slow'
  bars: ('up' | 'slow' | 'down')[]
}

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function history(seed: number, downAt: number[], slowRate: number) {
  const r = seeded(seed)
  return Array.from({ length: 45 }, (_, i) => {
    if (downAt.includes(i)) return 'down' as const
    return r() < slowRate ? ('slow' as const) : ('up' as const)
  })
}

const MONITORS: Monitor[] = [
  { method: 'GET', path: '/v1/health', base: 38, jitter: 14, state: 'up', bars: history(7, [], 0.02) },
  { method: 'POST', path: '/v1/charges', base: 212, jitter: 60, state: 'up', bars: history(19, [31], 0.05) },
  { method: 'GET', path: '/v2/search?q=', base: 790, jitter: 180, state: 'slow', bars: history(3, [12], 0.18) },
  { method: 'WSS', path: '/realtime', base: 61, jitter: 20, state: 'up', bars: history(42, [], 0.03) },
]

const REGIONS = ['fra1', 'iad1', 'sfo1', 'sin1', 'gru1', 'syd1', 'lhr1', 'nrt1']

type LogLine = { id: number; t: string; region: string; method: string; path: string; code: number; ms: number }

function now() {
  return new Date().toISOString().slice(11, 19)
}

function sample(m: Monitor) {
  return Math.round(m.base + (Math.random() - 0.5) * 2 * m.jitter)
}

export default function LivePanel() {
  const [latency, setLatency] = useState(() => MONITORS.map((m) => m.base))
  const [log, setLog] = useState<LogLine[]>(() =>
    Array.from({ length: 5 }, (_, i) => {
      const m = MONITORS[i % MONITORS.length]
      return { id: -i, t: now(), region: REGIONS[i], method: m.method, path: m.path, code: m.method === 'POST' ? 201 : m.method === 'WSS' ? 101 : 200, ms: m.base }
    }),
  )

  useEffect(() => {
    let n = 1
    const id = setInterval(() => {
      setLatency(MONITORS.map(sample))
      const m = MONITORS[Math.floor(Math.random() * MONITORS.length)]
      const line: LogLine = {
        id: n++,
        t: now(),
        region: REGIONS[Math.floor(Math.random() * REGIONS.length)],
        method: m.method,
        path: m.path,
        code: m.method === 'POST' ? 201 : m.method === 'WSS' ? 101 : 200,
        ms: sample(m),
      }
      setLog((l) => [line, ...l].slice(0, 5))
    }, 1600)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="rounded-lg border border-ink bg-[#fbfaf6] shadow-[6px_6px_0_0_var(--color-ink)]">
      <div className="flex items-center justify-between border-b border-ink px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider">
        <span className="flex items-center gap-2">
          <span className="pulse-dot inline-block size-2 rounded-full bg-up" />
          api.northwind.dev
        </span>
        <span className="text-mute">last 45 days</span>
      </div>

      <ul className="divide-y divide-rule">
        {MONITORS.map((m, i) => {
          const ms = latency[i]
          const slow = m.state === 'slow'
          return (
            <li key={m.path} className="px-4 py-3">
              <div className="flex items-baseline justify-between gap-3 font-mono text-xs">
                <span className="truncate">
                  <span className="mr-2 inline-block w-9 text-mute">{m.method}</span>
                  {m.path}
                </span>
                <span className={`tabular-nums ${slow ? 'text-warn' : 'text-ink-2'}`}>
                  {ms}ms
                </span>
              </div>
              <div className="mt-2 flex h-5 gap-[2px]" aria-hidden>
                {m.bars.map((b, j) => (
                  <span
                    key={j}
                    className={`flex-1 rounded-[1px] ${
                      b === 'down' ? 'bg-down' : b === 'slow' ? 'bg-warn' : 'bg-up/80'
                    }`}
                  />
                ))}
              </div>
            </li>
          )
        })}
      </ul>

      <div className="border-t border-ink bg-ink px-4 py-3 font-mono text-[11px] leading-5 text-paper/80 rounded-b-[7px]">
        {log.map((l, i) => (
          <div key={l.id} className={`grid grid-cols-[4.5rem_2.5rem_2.5rem_1fr_auto] gap-2 ${i === 0 ? 'slide-in text-paper' : ''}`}>
            <span className="text-paper/40">{l.t}</span>
            <span>{l.region}</span>
            <span className="text-up">{l.code}</span>
            <span className="truncate">{l.method} {l.path}</span>
            <span className="tabular-nums">{l.ms}ms</span>
          </div>
        ))}
      </div>
    </div>
  )
}
