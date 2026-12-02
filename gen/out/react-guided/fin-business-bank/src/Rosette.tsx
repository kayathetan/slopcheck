import { useMemo } from 'react'

type Props = {
  /** Number of lobes in the inner band; tied to runway months. */
  lobes: number
  className?: string
}

const TAU = Math.PI * 2
const STEPS = 900

function polarPath(r: (t: number) => number) {
  let d = ''
  for (let i = 0; i <= STEPS; i++) {
    const t = (i / STEPS) * TAU
    const rad = r(t)
    const x = 200 + Math.cos(t) * rad
    const y = 200 + Math.sin(t) * rad
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
  }
  return d + 'Z'
}

/**
 * A guilloché rosette — the interlaced line pattern printed on banknotes and
 * cheques. Built from layered polar waves, so it can be redrawn from data.
 */
export function Rosette({ lobes, className }: Props) {
  const n = Math.max(5, Math.min(64, Math.round(lobes)))

  const { inner, outer, core } = useMemo(() => {
    const innerLayers = 9
    const inner = Array.from({ length: innerLayers }, (_, i) => {
      const phase = (i / innerLayers) * Math.PI
      return polarPath(
        (t) => 98 + i * 2.2 + 26 * Math.sin(n * t + phase) * Math.cos(t * 2 - phase / 3) * 0.9,
      )
    })
    const outerLayers = 6
    const outer = Array.from({ length: outerLayers }, (_, i) => {
      const phase = (i / outerLayers) * Math.PI
      return polarPath((t) => 160 + 9 * Math.sin((n * 2 + 4) * t + phase) + 4 * Math.sin(3 * t))
    })
    const coreLayers = 5
    const core = Array.from({ length: coreLayers }, (_, i) => {
      const phase = (i / coreLayers) * TAU
      return polarPath((t) => 34 + 14 * Math.sin(Math.ceil(n / 2) * t + phase))
    })
    return { inner, outer, core }
  }, [n])

  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true">
      <g fill="none" strokeLinejoin="round">
        {outer.map((d, i) => (
          <path
            key={`o${i}`}
            d={d}
            pathLength={1}
            className="rosette-line stroke-intaglio"
            strokeWidth={0.6}
            style={{ animationDelay: `${i * 60}ms` }}
          />
        ))}
        {inner.map((d, i) => (
          <path
            key={`i${i}`}
            d={d}
            pathLength={1}
            className="rosette-line stroke-violet"
            strokeWidth={0.55}
            style={{ animationDelay: `${200 + i * 50}ms` }}
          />
        ))}
        {core.map((d, i) => (
          <path
            key={`c${i}`}
            d={d}
            pathLength={1}
            className="rosette-line stroke-intaglio"
            strokeWidth={0.6}
            style={{ animationDelay: `${500 + i * 60}ms` }}
          />
        ))}
        <circle cx={200} cy={200} r={186} className="stroke-ink" strokeWidth={0.8} />
        <circle cx={200} cy={200} r={190} className="stroke-ink" strokeWidth={0.4} />
      </g>
    </svg>
  )
}
