import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import type { Report } from '../src/types.js';

/**
 * Pattern mining: which design choices are OVERREPRESENTED in vibecoded
 * output relative to credible references, and what do the references do
 * instead?
 *
 *   npm run patterns
 *
 * Reads every data/datasets/*.jsonl. Cohorts whose name starts with "vibe-"
 * are generated; "ref-<industry>" are curated references. Writes
 * data/patterns.md (for reading) and data/patterns.json (for the
 * transformer, later).
 *
 * The important discipline: a pattern is a tell only if it is common in
 * generated work AND uncommon in good work. "Inter everywhere" is not slop
 * if Linear uses it too - so every feature is reported as a ratio against
 * the reference rate, with the counts, never as a bare prevalence.
 */

type Row = Report & { cohort: string; tags: string[] };

const rows: Row[] = [];
for (const f of readdirSync('data/datasets').filter((f) => f.endsWith('.jsonl'))) {
  for (const l of readFileSync(`data/datasets/${f}`, 'utf8').split('\n')) {
    if (!l) continue;
    try { rows.push(JSON.parse(l)); } catch {}
  }
}
// A page that rendered almost nothing (bot wall, blank SPA shell, parked
// domain) tells us nothing about design and would pollute both cohorts.
const usable = rows.filter((r) => r.facts?.layout && r.facts.elementCount > 40 &&
  (r.facts.layout.text || '').length > 200);

// ---- Industry mapping ------------------------------------------------------
// Showcase categories -> the three reference industries. Unmapped vibecoded
// sites still count in the overall comparison, just not the per-industry one.
const INDUSTRY: Record<string, string> = {
  'artificial-intelligence': 'saas', development: 'saas', business: 'saas',
  'tools-utilities': 'saas', marketing: 'saas', design: 'saas', communication: 'saas',
  education: 'saas', websites: 'saas',
  lifestyle: 'beauty-wellness', 'personal-life': 'beauty-wellness',
  finance: 'fintech', 'crypto-web3': 'fintech',
};
const industryOf = (r: Row): string | null => {
  if (r.cohort.startsWith('ref-')) return r.cohort.slice(4);
  for (const t of r.tags) if (INDUSTRY[t]) return INDUSTRY[t];
  return null;
};

// ---- Feature definitions -------------------------------------------------
const total = (m: Record<string, number>) => Object.values(m).reduce((a, b) => a + b, 0);
const topFamily = (r: Row) => Object.entries(r.facts.fontFamilies).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
const firstFace = (stack: string) => stack.split(',')[0].replace(/["']/g, '').trim().toLowerCase();
const sig = (r: Row, id: string) => r.signals.find((s) => s.id === id)?.score ?? 0;
const lum = (rgb: string) => {
  const m = rgb.match(/([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?/);
  if (!m || m[4] === '0') return 1; // transparent body = browser white
  const [r, g, b] = [m[1], m[2], m[3]].map(Number);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};
const medianHue = (h: number[]) => (h.length ? [...h].sort((a, b) => a - b)[Math.floor(h.length / 2)] : -1);

const COPY: [string, RegExp][] = [
  ['transform', /\btransform(s|ing)? (your|how)\b/i],
  ['revolutionise', /\brevolutioni[sz]/i],
  ['unlock', /\bunlock\b/i],
  ['elevate', /\belevate\b/i],
  ['seamless', /\bseamless(ly)?\b/i],
  ['effortless', /\beffortless(ly)?\b/i],
  ['supercharge', /\bsupercharge/i],
  ['empower', /\bempower/i],
  ['in seconds', /\bin (seconds|minutes)\b/i],
  ['ai-powered', /\bAI[- ]powered\b/i],
  ['all-in-one', /\ball[- ]in[- ]one\b/i],
  ['journey', /\bjourney\b/i],
  ['next level', /\bnext[- ]level\b/i],
];

const FEATURES: { id: string; label: string; test: (r: Row) => boolean }[] = [
  // Typography
  { id: 'font-generic-sans', label: 'Body face is Inter, Geist or system-ui',
    test: (r) => /^(inter|geist|system-ui|-apple-system|ui-sans-serif)/i.test(firstFace(topFamily(r))) },
  { id: 'font-single', label: 'One typeface on the whole page',
    test: (r) => Object.keys(r.facts.fontFamilies).map(firstFace).filter((v, i, a) => a.indexOf(v) === i).length === 1 },
  { id: 'weights-round', label: 'Every font weight is a round default (400/500/600/700)',
    test: (r) => sig(r, 'font-weight') >= 0.85 },
  { id: 'tracking-default', label: 'All letter-spacing is normal or a stock utility value',
    test: (r) => sig(r, 'tracking') >= 0.9 },
  { id: 'sizes-on-scale', label: 'Almost every font size is on the Tailwind scale',
    test: (r) => sig(r, 'font-size') >= 0.85 },
  { id: 'radii-on-scale', label: 'Corner radii are on the Tailwind scale',
    test: (r) => sig(r, 'radius') >= 0.6 },
  // Hero composition
  { id: 'h1-centered', label: 'Hero headline is centred', test: (r) => r.facts.layout.h1Centered },
  { id: 'h1-gradient', label: 'Gradient-filled headline text',
    test: (r) => r.facts.layout.h1Gradient || r.facts.gradientTextCount >= 1 },
  { id: 'pill-above-h1', label: 'Pill badge directly above the headline', test: (r) => r.facts.layout.pillAboveH1 },
  { id: 'no-hero-image', label: 'No image above the fold', test: (r) => r.facts.layout.imgInFold === 0 },
  // Surfaces
  { id: 'gradient-bgs', label: 'Three or more gradient backgrounds', test: (r) => r.facts.layout.gradientBgCount >= 3 },
  { id: 'glass', label: 'Glassmorphism (backdrop blur)', test: (r) => r.facts.layout.blurCount >= 1 },
  { id: 'dark-page', label: 'Dark page background', test: (r) => lum(r.facts.layout.bodyBg) < 0.2 },
  { id: 'accent-purple', label: 'Accent colour is violet/purple (hue 245-300)',
    test: (r) => { const h = medianHue(r.facts.layout.accentHues); return h >= 245 && h <= 300; } },
  { id: 'accent-blue', label: 'Accent colour is blue/indigo (hue 200-245)',
    test: (r) => { const h = medianHue(r.facts.layout.accentHues); return h >= 200 && h < 245; } },
  // Structure
  { id: 'three-col-grid', label: 'A three-column grid of items', test: (r) => r.facts.layout.threeColGrids >= 1 },
  { id: 'many-cards', label: 'Six or more bordered/shadowed cards', test: (r) => r.facts.layout.cardLike >= 6 },
  { id: 'lucide-icons', label: 'Lucide icon set (3+ icons)', test: (r) => r.facts.layout.lucideIcons >= 3 },
  { id: 'emoji-headings', label: 'Emoji in headings', test: (r) => r.facts.layout.emojiHeadings >= 1 },
  { id: 'utility-css', label: 'Tailwind utility classes dominate the markup',
    test: (r) => {
      const t = r.facts.classTokens, n = total(t);
      const tw = Object.entries(t).filter(([k]) => /^(?:[a-z]+:)*(?:flex|grid|items-|justify-|gap-|p[xytblr]?-|m[xytblr]?-|text-|bg-|rounded|w-|h-|max-w-|border|shadow|font-|leading-|tracking-)/.test(k))
        .reduce((a, [, v]) => a + v, 0);
      return n > 50 && tw / n > 0.35;
    } },
  // Copy
  { id: 'copy-buzz', label: 'Two or more stock AI-copy phrases',
    test: (r) => COPY.filter(([, re]) => re.test(r.facts.layout.text)).length >= 2 },
  { id: 'copy-stats', label: 'A "10K+ users / 99% satisfaction" stats row',
    test: (r) => (r.facts.layout.text.match(/\b\d[\d,.]*\s?[kKmM]?\+|\b\d{2,3}%/g) || []).length >= 3 },
  { id: 'copy-rights', label: '"© 2025 … All rights reserved" footer',
    test: (r) => /©\s?20\d\d.{0,60}all rights reserved/i.test(r.facts.layout.text) },
];

// ---- Statistics ------------------------------------------------------------
const rate = (xs: Row[], f: (r: Row) => boolean) => {
  const k = xs.filter(f).length;
  return { k, n: xs.length, p: xs.length ? k / xs.length : 0 };
};
/** Wilson 95% interval - honest about small reference cohorts. */
const wilson = ({ k, n }: { k: number; n: number }) => {
  if (!n) return [0, 1];
  const z = 1.96, p = k / n, d = 1 + z * z / n;
  const c = (p + z * z / (2 * n)) / d, h = (z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / d;
  return [Math.max(0, c - h), Math.min(1, c + h)];
};
const pct = (p: number) => `${Math.round(p * 100)}%`;

const vibe = usable.filter((r) => r.cohort.startsWith('vibe-'));
const ref = usable.filter((r) => r.cohort.startsWith('ref-'));

const results = FEATURES.map((f) => {
  const v = rate(vibe, f.test), g = rate(ref, f.test);
  // Robustness: sites still on the generator's own subdomain are the purest
  // generated sample; custom domains may have been hand-edited since.
  const strict = rate(vibe.filter((r) => r.tags.includes('lovable-app')), f.test);
  const [vLo] = wilson(v), [, gHi] = wilson(g);
  const lift = (v.p + 0.01) / (g.p + 0.01);
  // A tell: clearly more common in generated work, with intervals apart.
  const tell = v.p >= 0.25 && lift >= 1.5 && vLo > gHi;
  const byIndustry: Record<string, { vibe: string; ref: string }> = {};
  for (const ind of ['saas', 'beauty-wellness', 'fintech']) {
    const vi = rate(vibe.filter((r) => industryOf(r) === ind), f.test);
    const ri = rate(ref.filter((r) => industryOf(r) === ind), f.test);
    byIndustry[ind] = { vibe: `${vi.k}/${vi.n}`, ref: `${ri.k}/${ri.n}` };
  }
  return { ...f, vibe: v, strict, ref: g, lift, tell, byIndustry };
}).sort((a, b) => b.lift - a.lift);

// ---- What the references do instead ---------------------------------------
// The raw material for "undo": per industry, the distributions a
// replacement should be SAMPLED from - never a single answer, or the fix
// becomes the next default.
const countBy = <T>(xs: T[], key: (x: T) => string) => {
  const m: Record<string, number> = {};
  for (const x of xs) { const k = key(x); if (k) m[k] = (m[k] || 0) + 1; }
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
};
const quantiles = (xs: number[]) => {
  const s = xs.filter((x) => x > 0).sort((a, b) => a - b);
  const q = (p: number) => s.length ? Math.round(s[Math.floor(p * (s.length - 1))] * 10) / 10 : 0;
  return { p10: q(0.1), p50: q(0.5), p90: q(0.9), n: s.length };
};
const alternatives: Record<string, unknown> = {};
for (const ind of ['saas', 'beauty-wellness', 'fintech']) {
  const rs = ref.filter((r) => industryOf(r) === ind);
  alternatives[ind] = {
    n: rs.length,
    faces: countBy(rs, (r) => firstFace(topFamily(r))).slice(0, 12),
    h1Centered: pct(rate(rs, (r) => r.facts.layout.h1Centered).p),
    h1SizePx: quantiles(rs.map((r) => r.facts.layout.h1SizePx)),
    heroImage: pct(rate(rs, (r) => r.facts.layout.imgInFold > 0).p),
    darkPage: pct(rate(rs, (r) => lum(r.facts.layout.bodyBg) < 0.2).p),
    accentHues: countBy(rs, (r) => {
      const h = medianHue(r.facts.layout.accentHues);
      return h < 0 ? 'none/neutral' : `${Math.floor(h / 30) * 30}-${Math.floor(h / 30) * 30 + 29}`;
    }),
    h1Examples: rs.map((r) => r.facts.layout.h1Text.replace(/\s+/g, ' ')).filter(Boolean).slice(0, 12),
  };
}

// ---- Write -------------------------------------------------------------------
const cohortCounts = countBy(usable, (r) => r.cohort);
const dropped = rows.length - usable.length;
let md = `# Vibecoded UI patterns\n\nGenerated ${new Date().toISOString().slice(0, 10)} by \`npm run patterns\`.\n\n`;
md += `Usable pages: ${usable.length} (${dropped} dropped as blank, walled or broken). `;
md += cohortCounts.map(([c, n]) => `${c} ${n}`).join(', ') + '.\n\n';
md += `References are curated quality examples, not verified high-converters. "Tell" means: on at least 25% of vibecoded pages, 1.5x the reference rate or more, and the 95% intervals do not overlap.\n\n`;
md += `| | Feature | Vibecoded | *.lovable.app only | References | Ratio | SaaS v/r | Beauty v/r | Fintech v/r |\n|---|---|---|---|---|---|---|---|---|\n`;
for (const r of results) {
  md += `| ${r.tell ? '**tell**' : ''} | ${r.label} | ${pct(r.vibe.p)} (${r.vibe.k}/${r.vibe.n}) | ${pct(r.strict.p)} | ${pct(r.ref.p)} (${r.ref.k}/${r.ref.n}) | ${r.lift.toFixed(1)}x | ${r.byIndustry.saas.vibe} / ${r.byIndustry.saas.ref} | ${r.byIndustry['beauty-wellness'].vibe} / ${r.byIndustry['beauty-wellness'].ref} | ${r.byIndustry.fintech.vibe} / ${r.byIndustry.fintech.ref} |\n`;
}
// Per generator: the pooled column is dominated by whichever showcase is
// biggest, so each tool's own rate is shown against the same references.
const gens = cohortCounts.map(([c]) => c).filter((c) => c.startsWith('vibe-')).sort();
if (gens.length > 1) {
  md += `\n## By generator\n\nShare of each tool's pages showing the feature, against the references. Small groups (under ~20) are indicative only.\n\n`;
  md += `| Feature | ${gens.map((g) => `${g.slice(5)} (n=${vibe.filter((r) => r.cohort === g).length})`).join(' | ')} | References |\n`;
  md += `|---|${gens.map(() => '---').join('|')}|---|\n`;
  for (const r of results) {
    md += `| ${r.label} | ${gens.map((g) => pct(rate(vibe.filter((x) => x.cohort === g), r.test).p)).join(' | ')} | ${pct(r.ref.p)} |\n`;
  }
}
md += `\n## What the references do instead\n\n`;
for (const [ind, a] of Object.entries(alternatives) as [string, any][]) {
  md += `### ${ind} (${a.n} sites)\n\n`;
  md += `- Faces: ${a.faces.map(([f, n]: [string, number]) => `${f} (${n})`).join(', ')}\n`;
  md += `- Headline centred on ${a.h1Centered}; image above the fold on ${a.heroImage}; dark page on ${a.darkPage}\n`;
  md += `- Headline size p10/p50/p90: ${a.h1SizePx.p10} / ${a.h1SizePx.p50} / ${a.h1SizePx.p90}px\n`;
  md += `- Accent hues: ${a.accentHues.map(([h, n]: [string, number]) => `${h} (${n})`).join(', ')}\n`;
  md += `- Headlines: ${a.h1Examples.map((h: string) => `"${h.slice(0, 70)}"`).join(' · ')}\n\n`;
}
const copyHits = COPY.map(([name, re]) => ({ name, vibe: rate(vibe, (r) => re.test(r.facts.layout.text)), ref: rate(ref, (r) => re.test(r.facts.layout.text)) }))
  .sort((a, b) => b.vibe.p - a.vibe.p);
md += `## Copy phrases\n\n| Phrase | Vibecoded | References |\n|---|---|---|\n`;
for (const c of copyHits) md += `| ${c.name} | ${pct(c.vibe.p)} | ${pct(c.ref.p)} |\n`;

writeFileSync('data/patterns.md', md);
writeFileSync('data/patterns.json', JSON.stringify({ generated: new Date().toISOString(), cohorts: cohortCounts,
  features: results.map(({ test, ...r }) => r), alternatives }, null, 2));
console.log(md);
