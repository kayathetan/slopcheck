import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { type Row, firstFace, topFamily, total, lum } from '../src/features.js';

/**
 * Open-ended pattern discovery.
 *
 *   npm run discover
 *
 * Instead of testing a fixed list of suspected tells, turn every page into a
 * vector of ~45 measurements (spacing, rhythm, surfaces, components, copy
 * shape, type) and rank each measurement by how well it separates generated
 * pages from the references, per tool group. Separation is AUC: the chance a
 * random generated page scores higher than a random reference page. 0.5 is
 * no signal; 0.8+ or 0.2- is strong. Writes data/discover.md and .json.
 */

const rows: Row[] = [];
for (const f of readdirSync('data/datasets').filter((f) => f.endsWith('.jsonl')))
  for (const l of readFileSync(`data/datasets/${f}`, 'utf8').split('\n'))
    if (l) try { rows.push(JSON.parse(l)); } catch {}
const usable = rows.filter((r) => r.facts?.rhythm && r.facts.elementCount > 40 && (r.facts.layout.text || '').length > 200);

const med = (xs: number[]) => { const s = xs.filter((x) => Number.isFinite(x)).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
const share = (m: Record<string, number>, pred: (k: number) => boolean) => {
  const n = total(m); if (!n) return NaN;
  return Object.entries(m).filter(([k]) => pred(parseFloat(k))).reduce((a, [, v]) => a + v, 0) / n;
};
const TW_MAXW = [320, 384, 448, 512, 576, 640, 672, 768, 896, 1024, 1152, 1280, 1400, 1536];
const TW_RADII = [2, 4, 6, 8, 12, 16, 24];
const sat = (c: string) => { const m = c.match(/([\d.]+), ([\d.]+), ([\d.]+)/); if (!m) return 0; const v = [m[1], m[2], m[3]].map(Number); return (Math.max(...v) - Math.min(...v)) / 255; };

type Metric = { id: string; label: string; f: (r: Row) => number };
const M: Metric[] = [
  // Spacing system
  { id: 'sp-off4', label: 'Share of spacing values NOT a multiple of 4px', f: (r) => share(r.facts.rhythm.spacing, (k) => k % 4 !== 0) },
  { id: 'sp-off8', label: 'Share of spacing values NOT a multiple of 8px', f: (r) => share(r.facts.rhythm.spacing, (k) => k % 8 !== 0) },
  { id: 'sp-distinct', label: 'Distinct spacing values used', f: (r) => Object.keys(r.facts.rhythm.spacing).length },
  { id: 'sp-odd', label: 'Share of spacing values that are odd px (e.g. 13, 27)', f: (r) => share(r.facts.rhythm.spacing, (k) => Math.round(k) % 2 === 1) },
  { id: 'gap-even', label: 'Share of stacks spaced perfectly evenly (gap CV < 0.03)', f: (r) => { const g = r.facts.rhythm.gapCVs; return g.length ? g.filter((x: number) => x < 0.03).length / g.length : NaN; } },
  { id: 'gap-cv', label: 'Median unevenness of stacked gaps (CV)', f: (r) => med(r.facts.rhythm.gapCVs) },
  { id: 'sec-pad', label: 'Median section top padding (px)', f: (r) => med(r.facts.rhythm.sectionPad.filter((x: number) => x > 0)) },
  { id: 'container-tw', label: 'Share of container max-widths on the Tailwind scale', f: (r) => share(r.facts.rhythm.containers, (k) => TW_MAXW.includes(k)) },
  // Hero rhythm
  { id: 'lede-gap', label: 'Gap from headline to subheading (px)', f: (r) => r.facts.rhythm.lede?.gapPx ?? NaN },
  { id: 'lede-gaprel', label: 'Gap from headline to subheading (x headline size)', f: (r) => r.facts.rhythm.lede?.gapRel ?? NaN },
  { id: 'lede-ratio', label: 'Headline size ÷ subheading size', f: (r) => r.facts.rhythm.lede?.sizeRatio ?? NaN },
  { id: 'lede-words', label: 'Subheading length (words)', f: (r) => r.facts.rhythm.lede?.words ?? NaN },
  { id: 'lede-width', label: 'Subheading line length (ch)', f: (r) => r.facts.rhythm.lede?.widthCh ?? NaN },
  { id: 'lede-lh', label: 'Subheading line-height', f: (r) => r.facts.rhythm.lede?.lineHeight ?? NaN },
  { id: 'lede-grey', label: 'Subheading greyed vs headline (luminance gap)', f: (r) => r.facts.rhythm.lede?.lumDiff ?? NaN },
  { id: 'lede-centred', label: 'Subheading centred', f: (r) => (r.facts.rhythm.lede ? +r.facts.rhythm.lede.centred : NaN) },
  { id: 'h1-lh', label: 'Headline line-height', f: (r) => r.facts.rhythm.h1LineHeight || NaN },
  // Headline copy shape
  { id: 'hl-words', label: 'Headline length (words)', f: (r) => r.facts.rhythm.headline.words || NaN },
  { id: 'hl-period', label: 'Headline ends with a full stop', f: (r) => +r.facts.rhythm.headline.endsPeriod },
  { id: 'hl-sentences', label: 'Headline sentences (2 = "Do X. Do Y.")', f: (r) => r.facts.rhythm.headline.sentences },
  { id: 'hl-comma', label: 'Headline has a comma ("X, then Y")', f: (r) => +r.facts.rhythm.headline.comma },
  { id: 'hl-dash', label: 'Headline has a dash', f: (r) => +r.facts.rhythm.headline.dash },
  { id: 'hl-your', label: 'Headline says "your"', f: (r) => +r.facts.rhythm.headline.your },
  { id: 'hl-imperative', label: 'Headline opens with a command verb', f: (r) => +r.facts.rhythm.headline.imperative },
  { id: 'h2-period', label: 'Share of section headings ending in a full stop', f: (r) => r.facts.rhythm.h2Period },
  { id: 'h2-centred', label: 'Share of section headings centred', f: (r) => r.facts.rhythm.h2Centred },
  { id: 'h2-words', label: 'Median section heading length (words)', f: (r) => med(r.facts.rhythm.h2Words) },
  { id: 'emdash', label: 'Em-dashes per 1,000 characters of copy', f: (r) => r.facts.rhythm.emDashes / Math.max(1, r.facts.layout.text.length) * 1000 },
  { id: 'eyebrow', label: 'Small label lines above section headings', f: (r) => r.facts.rhythm.eyebrows },
  // Surfaces and components
  { id: 'hair-panels', label: 'Hairline-bordered rounded panels (wide)', f: (r) => r.facts.rhythm.hairlinePanels },
  { id: 'hair-cards', label: 'Hairline-bordered rounded cards', f: (r) => r.facts.rhythm.hairlineCards },
  { id: 'pills', label: 'Pill-shaped chips/buttons/badges', f: (r) => r.facts.rhythm.pills },
  { id: 'btn-radius', label: 'Median button corner radius (px)', f: (r) => med(r.facts.rhythm.buttons.map((b: any) => b.r)) },
  { id: 'btn-radius-tw', label: 'Share of buttons with a Tailwind-step radius', f: (r) => { const b = r.facts.rhythm.buttons; return b.length ? b.filter((x: any) => TW_RADII.includes(Math.round(x.r))).length / b.length : NaN; } },
  { id: 'btn-h', label: 'Median button height (px)', f: (r) => med(r.facts.rhythm.buttons.map((b: any) => b.h)) },
  { id: 'btn-px', label: 'Median button side padding (px)', f: (r) => med(r.facts.rhythm.buttons.map((b: any) => b.px)) },
  { id: 'radii-distinct', label: 'Distinct corner radii', f: (r) => Object.keys(r.facts.radii).length },
  { id: 'shadows-distinct', label: 'Distinct shadows', f: (r) => Object.keys(r.facts.shadows).length },
  { id: 'shadow-soft', label: 'Share of shadows that are faint (alpha ≤ .1)', f: (r) => share(Object.fromEntries(Object.entries(r.facts.shadows).map(([k, v]) => [String(+(/rgba\([^)]*, ([\d.]+)\)/.exec(k)?.[1] ?? 1)), v])), (a) => a <= 0.1) },
  // Type and colour
  { id: 'sizes-distinct', label: 'Distinct font sizes', f: (r) => Object.keys(r.facts.fontSizes).length },
  { id: 'colors-distinct', label: 'Distinct text colours', f: (r) => Object.keys(r.facts.colors).length },
  { id: 'grey-text', label: 'Share of text in neutral grey (not ink, not colour)', f: (r) => { const c = r.facts.colors; const n = total(c); return n ? Object.entries(c).filter(([k]) => sat(k) < 0.06 && lum(k) > 0.25 && lum(k) < 0.75).reduce((a, [, v]) => a + v, 0) / n : NaN; } },
  { id: 'faces', label: 'Distinct typefaces', f: (r) => new Set(Object.keys(r.facts.fontFamilies).map(firstFace)).size },
  { id: 'serif-head', label: 'Headline in a serif', f: (r) => +/serif|fraunces|garamond|caslon|newsreader|playfair|times|georgia|ogg|bodoni/i.test(firstFace(r.facts.fontFamilies ? topFamily(r) : '')) },
  // Structure
  { id: 'nav-links', label: 'Links in the header/nav', f: (r) => r.facts.rhythm.structure?.navLinks ?? NaN },
  { id: 'footer-links', label: 'Links in the footer', f: (r) => r.facts.rhythm.structure?.footerLinks ?? NaN },
  { id: 'images', label: 'Images / video on the page', f: (r) => r.facts.rhythm.structure?.images ?? NaN },
  { id: 'big-images', label: 'Large images (>200x200)', f: (r) => r.facts.rhythm.structure?.bigImgs ?? NaN },
  { id: 'logo-strip', label: 'Has a customer-logo strip', f: (r) => (r.facts.rhythm.structure ? +r.facts.rhythm.structure.logoStrip : NaN) },
  { id: 'hero-split', label: 'Hero is split (text beside an image)', f: (r) => (r.facts.rhythm.structure ? +r.facts.rhythm.structure.heroSplit : NaN) },
  { id: 'fold-text', label: 'Characters of text on the first screen', f: (r) => r.facts.rhythm.structure?.foldText ?? NaN },
  { id: 'fold-els', label: 'Elements on the first screen', f: (r) => r.facts.rhythm.structure?.foldEls ?? NaN },
  { id: 'ctas-fold', label: 'Filled buttons on the first screen', f: (r) => r.facts.rhythm.structure?.ctasFold ?? NaN },
  { id: 'section-bgs', label: 'Distinct section background colours', f: (r) => r.facts.rhythm.structure?.sectionBgs ?? NaN },
  { id: 'elements', label: 'Page elements (complexity)', f: (r) => r.facts.elementCount },
  { id: 'sections', label: 'Number of sections', f: (r) => r.facts.layout.sectionCount },
];

const auc = (a: number[], b: number[]) => {
  a = a.filter(Number.isFinite); b = b.filter(Number.isFinite);
  if (a.length < 5 || b.length < 5) return NaN;
  let s = 0;
  for (const x of a) for (const y of b) s += x > y ? 1 : x === y ? 0.5 : 0;
  return s / (a.length * b.length);
};
const yearOf = (r: Row) => +(r.tags.find((t) => /^y\d{4}$/.test(t)) ?? 'y0').slice(1);
const GROUPS: Record<string, string[]> = {
  'Lovable/v0/Bolt': ['vibe-lovable', 'vibe-v0', 'vibe-bolt'],
  'Claude Code': ['vibe-react-plain', 'vibe-claude-plain'],
  'Claude + design skill': ['vibe-react-guided', 'vibe-claude-guided'],
};
const ref = usable.filter((r) => r.cohort.startsWith('ref-'));
// Era drift: are recent gallery picks drifting toward the generated look?
const galOld = usable.filter((r) => r.cohort === 'ref-saas-gallery' && yearOf(r) > 0 && yearOf(r) <= 2022);
const galNew = usable.filter((r) => r.cohort === 'ref-saas-gallery' && yearOf(r) >= 2025);
const era = usable.filter((r) => r.cohort === 'era-2021');
const out = M.map((m) => {
  const refV = ref.map(m.f);
  const g = Object.fromEntries(Object.entries(GROUPS).map(([name, cs]) => {
    const v = usable.filter((r) => cs.includes(r.cohort)).map(m.f);
    return [name, { auc: auc(v, refV), median: med(v) }];
  }));
  const lov = usable.filter((r) => ['vibe-lovable', 'vibe-v0', 'vibe-bolt'].includes(r.cohort)).map(m.f);
  return { ...m, refMedian: med(refV), groups: g,
    drift: { galNewVsOld: auc(galNew.map(m.f), galOld.map(m.f)), eraMedian: med(era.map(m.f)), galOldMedian: med(galOld.map(m.f)), galNewMedian: med(galNew.map(m.f)),
      builderVsEra: auc(lov, era.map(m.f)) } };
});
const strength = (x: number) => (Number.isFinite(x) ? Math.abs(x - 0.5) : 0);
const fmt = (x: number) => (Number.isFinite(x) ? (Math.abs(x) >= 100 ? x.toFixed(0) : +x.toFixed(2)) : '–');

let md = `# Discovered separators\n\nPages: ${usable.length} (refs ${ref.length}; ${Object.entries(GROUPS).map(([n, cs]) => `${n} ${usable.filter((r) => cs.includes(r.cohort)).length}`).join(', ')}).\n\n`;
md += `AUC = chance a generated page scores higher than a reference page on that measure. 0.5 = no signal. ≥0.75 or ≤0.25 = strong.\n\n`;
for (const name of Object.keys(GROUPS)) {
  md += `## ${name} vs references\n\n| Measure | AUC | ${name} median | Reference median |\n|---|---|---|---|\n`;
  for (const m of [...out].sort((a, b) => strength(b.groups[name].auc) - strength(a.groups[name].auc)).slice(0, 18))
    md += `| ${m.label} | ${fmt(m.groups[name].auc)} | ${fmt(m.groups[name].median)} | ${fmt(m.refMedian)} |\n`;
  md += '\n';
}
md += `## Era check\n\nGallery picks from 2025-26 (n=${galNew.length}) vs 2020-22 (n=${galOld.length}), and builders vs the same kind of sites archived in 2021 (n=${era.length}). If a "tell" also rises in recent human picks, it may be a 2025 trend rather than an AI fingerprint.\n\n| Measure | New vs old gallery AUC | 2020-22 median | 2025-26 median | 2021 archive median | Builders vs 2021 AUC |\n|---|---|---|---|---|---|\n`;
for (const m of [...out].sort((a, b) => strength(b.drift.galNewVsOld) - strength(a.drift.galNewVsOld)).slice(0, 14))
  md += `| ${m.label} | ${fmt(m.drift.galNewVsOld)} | ${fmt(m.drift.galOldMedian)} | ${fmt(m.drift.galNewMedian)} | ${fmt(m.drift.eraMedian)} | ${fmt(m.drift.builderVsEra)} |\n`;
writeFileSync('data/discover.md', md);
writeFileSync('data/discover.json', JSON.stringify(out.map(({ f, ...m }) => m), null, 2));
console.log(md);
