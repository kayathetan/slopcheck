import { useMemo, useState } from "react";

const YIELD = 0.0412;

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
  return `$${Math.round(n / 1000)}k`;
}

export default function RunwayCalculator() {
  const [cash, setCash] = useState(3_000_000);
  const [burn, setBurn] = useState(150_000);
  const [growth, setGrowth] = useState(3);

  const { months, points, interest } = useMemo(() => {
    let bal = cash;
    let b = burn;
    let m = 0;
    let earned = 0;
    const pts: number[] = [bal];
    while (bal > 0 && m < 60) {
      const i = (bal * YIELD) / 12;
      earned += i;
      bal = bal + i - b;
      b = b * (1 + growth / 100);
      m++;
      pts.push(Math.max(bal, 0));
    }
    return { months: m, points: pts, interest: earned };
  }, [cash, burn, growth]);

  const W = 520;
  const H = 180;
  const maxX = Math.max(points.length - 1, 12);
  const path = points
    .map((v, i) => `${i === 0 ? "M" : "L"}${((i / maxX) * W).toFixed(1)},${(H - (v / cash) * H).toFixed(1)}`)
    .join(" ");
  const area = `${path} L${(((points.length - 1) / maxX) * W).toFixed(1)},${H} L0,${H} Z`;

  const runwayLabel = months >= 60 ? "60+" : String(months);

  return (
    <div className="grid gap-10 rounded-2xl border border-ink/15 bg-[#fbfaf6] p-6 md:grid-cols-[1fr_1.3fr] md:p-10">
      <div className="space-y-8">
        <Slider
          label="Cash in the bank"
          value={fmt(cash)}
          min={250_000}
          max={20_000_000}
          step={250_000}
          raw={cash}
          onChange={setCash}
        />
        <Slider
          label="Monthly net burn"
          value={`${fmt(burn)}/mo`}
          min={20_000}
          max={1_000_000}
          step={10_000}
          raw={burn}
          onChange={setBurn}
        />
        <Slider
          label="Burn growth, month over month"
          value={`${growth}%`}
          min={0}
          max={10}
          step={1}
          raw={growth}
          onChange={setGrowth}
        />
        <p className="text-[12.5px] leading-relaxed text-ink-3">
          Assumes idle cash earns {(YIELD * 100).toFixed(2)}% APY in Keel Treasury, compounded monthly. Illustrative only; yields
          vary.
        </p>
      </div>

      <div className="flex flex-col">
        <div className="flex flex-wrap items-end gap-x-10 gap-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.12em] text-ink-3">Runway</p>
            <p className="tabular font-display text-7xl leading-none">
              {runwayLabel}
              <span className="ml-2 font-sans text-lg text-ink-3">months</span>
            </p>
          </div>
          <div className="pb-1">
            <p className="text-[11px] uppercase tracking-[0.12em] text-ink-3">Yield earned along the way</p>
            <p className="tabular font-mono text-2xl text-moss-2">+{fmt(interest)}</p>
          </div>
        </div>

        <svg viewBox={`0 0 ${W} ${H + 24}`} className="mt-8 w-full" role="img" aria-label={`Cash balance falls to zero in ${runwayLabel} months`}>
          {[0, 0.5, 1].map((f) => (
            <line key={f} x1={0} x2={W} y1={H * f} y2={H * f} stroke="var(--color-rule)" strokeDasharray="2 4" />
          ))}
          <path d={area} fill="var(--color-moss)" opacity={0.08} />
          <path d={path} fill="none" stroke="var(--color-moss)" strokeWidth={2} />
          {months < 60 && (
            <circle cx={((points.length - 1) / maxX) * W} cy={H} r={4} fill="var(--color-signal)" />
          )}
          {Array.from({ length: Math.floor(maxX / 6) + 1 }, (_, k) => k * 6).map((m) => (
            <text key={m} x={(m / maxX) * W} y={H + 18} fontSize={10} fill="var(--color-ink-3)" fontFamily="Geist Mono" textAnchor={m === 0 ? "start" : "middle"}>
              {m === 0 ? "today" : `${m}m`}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}

function Slider(props: {
  label: string;
  value: string;
  min: number;
  max: number;
  step: number;
  raw: number;
  onChange: (n: number) => void;
}) {
  const id = props.label.replace(/\W+/g, "-").toLowerCase();
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <label htmlFor={id} className="text-[13.5px] text-ink-2">
          {props.label}
        </label>
        <span className="tabular font-mono text-[15px]">{props.value}</span>
      </div>
      <input
        id={id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.raw}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
    </div>
  );
}
