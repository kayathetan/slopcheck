type Props = {
  juice: string
  number: string
  name: string
  className?: string
}

export function Bottle({ juice, number, name, className }: Props) {
  const gid = `glass-${number}`
  return (
    <svg
      viewBox="0 0 120 200"
      className={className}
      role="img"
      aria-label={`${name} bottle`}
    >
      <defs>
        <linearGradient id={gid} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.18" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="0.8" stopColor="#000" stopOpacity="0.04" />
          <stop offset="1" stopColor="#000" stopOpacity="0.16" />
        </linearGradient>
      </defs>
      {/* cap */}
      <rect x="40" y="6" width="40" height="38" rx="2" fill="#1f1a17" />
      <rect x="40" y="38" width="40" height="3" fill="#3a322d" />
      {/* neck */}
      <rect x="50" y="44" width="20" height="12" fill="#d9d2c4" />
      {/* glass */}
      <rect x="12" y="56" width="96" height="138" rx="7" fill="#e7e0d3" />
      {/* juice */}
      <rect x="18" y="72" width="84" height="116" rx="3" fill={juice} />
      <rect x="12" y="56" width="96" height="138" rx="7" fill={`url(#${gid})`} />
      {/* label */}
      <rect x="30" y="100" width="60" height="58" fill="#f4efe6" />
      <rect x="33" y="103" width="54" height="52" fill="none" stroke="#1f1a17" strokeWidth="0.5" />
      <text
        x="60"
        y="121"
        textAnchor="middle"
        fontFamily="Fraunces Variable, serif"
        fontSize="12"
        fill="#1f1a17"
      >
        {number}
      </text>
      <line x1="48" x2="72" y1="127" y2="127" stroke="#1f1a17" strokeWidth="0.4" />
      <text
        x="60"
        y="140"
        textAnchor="middle"
        fontFamily="Instrument Sans, sans-serif"
        fontSize="5.4"
        letterSpacing="0.9"
        fill="#1f1a17"
      >
        {name.toUpperCase()}
      </text>
      <text
        x="60"
        y="149"
        textAnchor="middle"
        fontFamily="Instrument Sans, sans-serif"
        fontSize="3.8"
        letterSpacing="0.6"
        fill="#5b524b"
      >
        FERROW · MARGATE
      </text>
    </svg>
  )
}
