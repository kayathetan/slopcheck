import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { FEATURES, COPY, INDUSTRY, industryOf, total, topFamily, firstFace, sig, lum, medianHue, type Row } from '../src/features.js';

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
  // Per generator cohort, so the app can judge a page against the tool that made it.
  const byGenerator: Record<string, { k: number; n: number; p: number }> = {};
  for (const c of [...new Set(vibe.map((r) => r.cohort))]) byGenerator[c] = rate(vibe.filter((r) => r.cohort === c), f.test);
  return { ...f, vibe: v, strict, ref: g, lift, tell, byIndustry, byGenerator };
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
  features: results.map(({ test, ...r }) => r), alternatives,
  // Each tool's favourite faces: the undo step must never "fix" a page by
  // swapping in the tool's own next default.
  toolFaces: Object.fromEntries([...new Set(vibe.map((r) => r.cohort))].map((c) => [c,
    countBy(vibe.filter((r) => r.cohort === c).flatMap((r) => Object.keys(r.facts.fontFamilies).map(firstFace)), (x) => x.replace(/ variable$/, '')).slice(0, 10)])),
  // Faces found on 2+ generated pages and on no reference page at all: a
  // face only AI builds reach for is a tell whichever tool picked it.
  aiOnlyFaces: (() => {
    const faces = (rs: Row[]) => rs.map((r) => new Set(Object.keys(r.facts.fontFamilies).map(firstFace).map((x) => x.replace(/ variable$/, ''))));
    const refSeen = new Set(faces(ref).flatMap((s) => [...s]));
    const n: Record<string, number> = {};
    for (const s of faces(vibe)) for (const f of s) if (!refSeen.has(f) && !/^(-apple-system|system-ui|ui-|sans-serif|serif|monospace|__)/.test(f)) n[f] = (n[f] || 0) + 1;
    return Object.entries(n).filter(([, k]) => k >= 2).sort((a, b) => b[1] - a[1]);
  })(),
  refRaw: Object.fromEntries(['saas', 'beauty-wellness', 'fintech'].map((ind) => [ind, ref.filter((r) => industryOf(r) === ind).map((r) => ({
    h1: r.facts.layout.h1SizePx, centred: r.facts.layout.h1Centered,
    radii: Object.keys(r.facts.radii).slice(0, 6),
    containers: Object.keys(r.facts.rhythm?.containers ?? {}).map(Number),
    sectionPad: (r.facts.rhythm?.sectionPad ?? []).filter((x: number) => x > 0),
    ledeLH: r.facts.rhythm?.lede?.lineHeight ?? null,
    ledeLum: r.facts.rhythm?.lede?.lumDiff ?? null,
    btnRadius: (r.facts.rhythm?.buttons ?? []).map((b: any) => b.r).filter((x: number) => x < 40),
  }))])),
}, null, 2));
console.log(md);
