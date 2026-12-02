import { useId } from 'react'

type BottleProps = {
  className?: string
  label?: string
  size?: string
}

/** Amber-glass dropper bottle, drawn in SVG so the page ships with no image assets. */
export function Bottle({ className, label = 'Daybreak', size = '30 ml' }: BottleProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const glass = `glass-${uid}`
  const bulb = `bulb-${uid}`
  const collar = `collar-${uid}`
  return (
    <svg
      viewBox="0 0 220 460"
      className={className}
      role="img"
      aria-label={`${label} vitamin C serum, ${size} amber dropper bottle`}
    >
      <defs>
        <linearGradient id={glass} x1="0" x2="1">
          <stop offset="0" stopColor="#8a4a14" />
          <stop offset="0.22" stopColor="#c47a2c" />
          <stop offset="0.45" stopColor="#dc9a4a" />
          <stop offset="0.7" stopColor="#b56a22" />
          <stop offset="1" stopColor="#6e3a0f" />
        </linearGradient>
        <linearGradient id={bulb} x1="0" x2="1">
          <stop offset="0" stopColor="#1f1813" />
          <stop offset="0.4" stopColor="#4a3d33" />
          <stop offset="1" stopColor="#15100c" />
        </linearGradient>
        <linearGradient id={collar} x1="0" x2="1">
          <stop offset="0" stopColor="#a58a5c" />
          <stop offset="0.4" stopColor="#efe0bd" />
          <stop offset="0.7" stopColor="#c7ad7c" />
          <stop offset="1" stopColor="#8a7148" />
        </linearGradient>
      </defs>

      {/* ground shadow */}
      <ellipse cx="110" cy="448" rx="84" ry="9" fill="#2a211b" opacity="0.14" />

      {/* rubber bulb */}
      <path d="M86 92 C84 40 92 10 110 10 C128 10 136 40 134 92 Z" fill={`url(#${bulb})`} />
      <rect x="80" y="88" width="60" height="10" rx="3" fill="#1b1510" />

      {/* metal collar */}
      <rect x="70" y="96" width="80" height="62" rx="6" fill={`url(#${collar})`} />
      <rect x="70" y="150" width="80" height="8" rx="2" fill="#7c6440" opacity="0.5" />

      {/* neck + body */}
      <path
        d="M80 158 H140 V176 C140 186 196 192 196 222 V420 C196 434 186 442 172 442 H48 C34 442 24 434 24 420 V222 C24 192 80 186 80 176 Z"
        fill={`url(#${glass})`}
      />
      {/* highlight */}
      <path d="M44 226 C44 210 56 204 64 202 V420 C52 420 44 414 44 404 Z" fill="#fff" opacity="0.18" />
      <rect x="170" y="230" width="6" height="170" rx="3" fill="#fff" opacity="0.1" />

      {/* label */}
      <rect x="40" y="250" width="140" height="150" rx="3" fill="#f7f1e8" />
      <text
        x="110"
        y="282"
        textAnchor="middle"
        fontFamily="Instrument Sans, sans-serif"
        fontSize="9"
        letterSpacing="3"
        fill="#6f6157"
      >
        HALDEN
      </text>
      <text x="110" y="320" textAnchor="middle" fontFamily="Fraunces, serif" fontSize="25" fontStyle="italic" fill="#2a211b">
        {label}
      </text>
      <line x1="80" x2="140" y1="336" y2="336" stroke="#e8772e" strokeWidth="1.5" />
      <text x="110" y="356" textAnchor="middle" fontFamily="Instrument Sans, sans-serif" fontSize="8.5" letterSpacing="1.4" fill="#2a211b">
        15% VITAMIN C
      </text>
      <text x="110" y="370" textAnchor="middle" fontFamily="Instrument Sans, sans-serif" fontSize="7.5" letterSpacing="1" fill="#6f6157">
        + E + FERULIC
      </text>
      <text x="110" y="390" textAnchor="middle" fontFamily="Instrument Sans, sans-serif" fontSize="7.5" fill="#6f6157">
        {size}
      </text>
    </svg>
  )
}
