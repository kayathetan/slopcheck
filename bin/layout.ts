import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';

/**
 * Layout and dashboard patterns: what AI-built pages do with structure that
 * established pages don't.
 *
 *   npm run layout     -> data/layout.md, data/layout.json
 *
 * Reads data/structure/*.jsonl (from `npm run structure`). Landing pages and
 * dashboards are reported separately. For each measure: the rate (or median)
 * per group and the AUC against established pages, where 0.5 means no
 * difference and 1.0 means the measure alone separates the groups.
 */
type Sec = { kind: string; top: number; h: number; centred: boolean; intro: boolean; cols: number; cards: boolean; icons: boolean; equal: boolean;
  split: string; ratio: number; media: number; words: number; bg: string; breaks: boolean; leftEdges: number; width: number };
type Row = { cohort: string; url: string; vw: number; vh: number; pageH: number; sections: Sec[]; dash: any };

const load = (f: string): Row[] => existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
const all = readdirSync('data/structure').filter((f) => f.endsWith('.jsonl') && !f.startsWith('test')).flatMap((f) => load(`data/structure/${f}`));

const group = (c: string) =>
  /^dash-ref/.test(c) ? 'dash-ref' : /^dash-(claude|react)/.test(c) ? 'dash-claude' : /^dash-/.test(c) ? 'dash-builders'
  : /^ref-/.test(c) ? 'ref' : /^era-/.test(c) ? 'era-2021' : /claude|react/.test(c) ? 'claude' : /lovable|v0|bolt/.test(c) ? 'builders' : 'other';

// ---- Landing measures --------------------------------------------------------
const mean = (xs: number[]) => xs.reduce((a, x) => a + x, 0) / (xs.length || 1);
const cv = (xs: number[]) => { const m = mean(xs); return xs.length > 1 && m ? Math.sqrt(mean(xs.map((x) => (x - m) ** 2))) / m : 0; };
const share = (xs: boolean[]) => (xs.length ? xs.filter(Boolean).length / xs.length : 0);

type Measure = { id: string; label: string; f: (r: Row) => number; bin?: (v: number) => boolean; binLabel?: string };
const body = (r: Row) => r.sections.filter((s) => !['nav', 'footer'].includes(s.kind));
const grids = (r: Row) => r.sections.filter((s) => s.cols >= 2);

const LANDING: Measure[] = [
  { id: 'centred', label: 'Share of sections whose heading is centred', f: (r) => share(body(r).filter((s) => s.kind !== 'hero').map((s) => s.centred)), bin: (v) => v >= 0.75, binLabel: '3 in 4 sections or more centred' },
  { id: 'intro', label: 'Share of sections opening with a centred heading + quieter centred paragraph', f: (r) => share(body(r).filter((s) => s.kind !== 'hero').map((s) => s.intro)), bin: (v) => v >= 0.5, binLabel: 'half or more of sections open this way' },
  { id: 'hero-centred', label: 'Hero heading is centred', f: (r) => +!!r.sections.find((s) => s.kind === 'hero')?.centred, bin: (v) => v === 1, binLabel: 'centred hero' },
  { id: 'card-grids', label: 'Sections that are a row of equal boxed cards', f: (r) => grids(r).filter((s) => s.cards && s.equal && s.cols >= 3).length, bin: (v) => v >= 2, binLabel: '2 or more equal card rows' },
  { id: 'icon-cards', label: 'Card rows where every card starts with a small icon', f: (r) => grids(r).filter((s) => s.cards && s.icons && s.cols >= 3).length, bin: (v) => v >= 1, binLabel: 'at least one icon-card row' },
  { id: 'threes', label: 'Rows of exactly 3 or 4 equal items', f: (r) => grids(r).filter((s) => (s.cols === 3 || s.cols === 4) && s.equal).length, bin: (v) => v >= 3, binLabel: '3 or more such rows' },
  { id: 'equal-grids', label: 'Share of rows whose items are all the same width', f: (r) => share(grids(r).map((s) => s.equal)), bin: (v) => v >= 0.9, binLabel: 'every row symmetric' },
  { id: 'splits-even', label: 'Text + media splits that are 50/50', f: (r) => { const s = r.sections.filter((x) => x.split); return s.length ? share(s.map((x) => x.ratio < 1.15)) : NaN; }, bin: (v) => v >= 0.99, binLabel: 'every split 50/50' },
  { id: 'zigzag', label: 'Alternating media-left / media-right splits', f: (r) => { const s = r.sections.filter((x) => x.split).map((x) => x.split); let z = 0; for (let i = 1; i < s.length; i++) if (s[i] !== s[i - 1]) z++; return z; }, bin: (v) => v >= 2, binLabel: 'zig-zag of 3+ splits' },
  { id: 'cta-band', label: 'A short call-to-action band right before the footer', f: (r) => { const k = r.sections.map((s) => s.kind); const f = k.lastIndexOf('footer'); return +(f > 0 && k[f - 1] === 'cta'); }, bin: (v) => v === 1, binLabel: 'CTA band before footer' },
  { id: 'template', label: 'Canonical skeleton parts present (hero, grid, stats/quotes, pricing/faq, cta)', f: (r) => { const k = new Set(r.sections.map((s) => s.kind)); return +k.has('hero') + +k.has('grid') + +(k.has('stats') || k.has('quotes')) + +(k.has('pricing') || k.has('faq')) + +k.has('cta'); }, bin: (v) => v >= 4, binLabel: '4 or 5 of the 5 parts' },
  { id: 'no-breaks', label: 'Nothing breaks out of its band (no overlap, rotation, offset)', f: (r) => +!r.sections.some((s) => s.breaks), bin: (v) => v === 1, binLabel: 'no grid-breaking element' },
  { id: 'one-edge', label: 'Median distinct left edges per section', f: (r) => { const e = body(r).map((s) => s.leftEdges).sort((a, b) => a - b); return e.length ? e[Math.floor(e.length / 2)] : NaN; }, bin: (v) => v <= 2, binLabel: '2 or fewer alignment edges' },
  { id: 'height-cv', label: 'Variation in section heights (low = uniform bands)', f: (r) => cv(body(r).map((s) => s.h)), bin: (v) => v < 0.4, binLabel: 'uniform section heights' },
  { id: 'width-cv', label: 'Variation in content width across sections (low = one column width)', f: (r) => cv(body(r).map((s) => s.width).filter((w) => w > 200)), bin: (v) => v < 0.12, binLabel: 'one content width everywhere' },
  { id: 'media', label: 'Average share of each section covered by images/video', f: (r) => mean(body(r).map((s) => s.media)), bin: (v) => v < 0.08, binLabel: 'almost no imagery' },
  { id: 'zebra', label: 'Share of section boundaries where the background colour flips', f: (r) => { const b = r.sections.map((s) => s.bg); let n = 0; for (let i = 1; i < b.length; i++) if (b[i] !== b[i - 1]) n++; return b.length > 1 ? n / (b.length - 1) : 0; }, bin: (v) => v >= 0.5, binLabel: 'alternating backgrounds' },
  { id: 'sections', label: 'Number of sections', f: (r) => r.sections.length },
  { id: 'words-per-screen', label: 'Words per 900px of page', f: (r) => r.sections.reduce((a, s) => a + s.words, 0) / Math.max(1, r.pageH / 900), bin: (v) => v < 90, binLabel: 'under 90 words per screen' },
  { id: 'kinds', label: 'Distinct section types used', f: (r) => new Set(r.sections.map((s) => s.kind)).size },
];

const DASH: Measure[] = [
  { id: 'sidebar', label: 'Left sidebar navigation', f: (r) => +r.dash.sidebar, bin: (v) => v === 1, binLabel: 'sidebar' },
  { id: 'sidebar-w', label: 'Sidebar width (px)', f: (r) => (r.dash.sidebar ? r.dash.sidebarW : NaN), bin: (v) => v >= 240 && v <= 288, binLabel: 'sidebar 240-288px (w-64/w-72)' },
  { id: 'kpi-row', label: 'Stat cards in a row', f: (r) => r.dash.kpiRow, bin: (v) => v >= 4, binLabel: 'row of 4+ stat cards' },
  { id: 'kpi-icon', label: 'Stat cards with a small icon top-right', f: (r) => +r.dash.kpiIconCorner, bin: (v) => v === 1, binLabel: 'icon in stat-card corner' },
  { id: 'from-last', label: '"+12% from last month" lines', f: (r) => r.dash.deltaFromLast, bin: (v) => v >= 2, binLabel: '2+ "from last month" lines' },
  { id: 'delta-colour', label: 'Green/red percentage changes', f: (r) => r.dash.deltaColoured, bin: (v) => v >= 3, binLabel: '3+ coloured % changes' },
  { id: 'welcome', label: '"Welcome back" greeting', f: (r) => +r.dash.welcome, bin: (v) => v === 1, binLabel: '"Welcome back"' },
  { id: 'recharts', label: 'Charts drawn with Recharts', f: (r) => r.dash.charts.recharts, bin: (v) => v >= 1, binLabel: 'Recharts' },
  { id: 'charts', label: 'Charts of any kind', f: (r) => r.dash.charts.recharts + r.dash.charts.svg + r.dash.charts.canvas + r.dash.charts.apex + r.dash.charts.echarts },
  { id: 'badges', label: 'Pill-shaped status badges in tables', f: (r) => r.dash.badges, bin: (v) => v >= 3, binLabel: '3+ table badges' },
  { id: 'stock', label: 'Stock demo data (shadcn example values, "John Doe", "Acme")', f: (r) => r.dash.stockData, bin: (v) => v >= 1, binLabel: 'any stock demo data' },
  { id: 'card-share', label: 'Share of the first screen inside boxed cards', f: (r) => r.dash.cardShare, bin: (v) => v >= 0.5, binLabel: 'half the screen in cards' },
  { id: 'radius-kinds', label: 'Distinct corner radii among cards', f: (r) => r.dash.radiusKinds, bin: (v) => v === 1, binLabel: 'one radius on every card' },
  { id: 'tabular', label: 'Numbers set in tabular figures', f: (r) => +r.dash.tabular, bin: (v) => v === 0, binLabel: 'no tabular figures' },
  { id: 'numbers', label: 'Big numbers on the first screen', f: (r) => r.dash.numbersFirstScreen, bin: (v) => v <= 6, binLabel: '6 or fewer numbers on screen' },
  { id: 'search-avatar', label: 'Top bar with a search box and avatar', f: (r) => +(r.dash.topbarSearch && r.dash.avatar), bin: (v) => v === 1, binLabel: 'search + avatar top bar' },
];

function auc(a: number[], b: number[]) {
  // P(random a > random b); a = AI group, b = established
  let s = 0; for (const x of a) for (const y of b) s += x > y ? 1 : x === y ? 0.5 : 0;
  return a.length && b.length ? s / a.length / b.length : NaN;
}
const pct = (x: number) => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : '-');
const med = (xs: number[]) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
const fmt = (x: number) => (Number.isFinite(x) ? (Math.abs(x) >= 10 ? x.toFixed(0) : x.toFixed(2)) : '-');

function report(title: string, ms: Measure[], groups: string[], ref: string) {
  const by: Record<string, Row[]> = Object.fromEntries(groups.map((g) => [g, all.filter((r) => group(r.cohort) === g)]));
  const lines = [`## ${title}`, '', `Pages: ${groups.map((g) => `${g} ${by[g].length}`).join(', ')}.`, '',
    `| Measure | ${groups.map((g) => `${g} median`).join(' | ')} | ${groups.filter((g) => g !== ref).map((g) => `AUC ${g}`).join(' | ')} |`,
    `|---|${groups.map(() => '---:').join('|')}|${groups.filter((g) => g !== ref).map(() => '---:').join('|')}|`];
  const json: any[] = [];
  for (const m of ms) {
    const v = Object.fromEntries(groups.map((g) => [g, by[g].map(m.f).filter(Number.isFinite)]));
    const aucs = groups.filter((g) => g !== ref).map((g) => auc(v[g], v[ref]));
    lines.push(`| ${m.label} | ${groups.map((g) => fmt(med(v[g]))).join(' | ')} | ${aucs.map((a) => (a >= 0.7 || a <= 0.3 ? `**${a.toFixed(2)}**` : a.toFixed(2))).join(' | ')} |`);
    json.push({ id: m.id, label: m.label, median: Object.fromEntries(groups.map((g) => [g, med(v[g])])), auc: Object.fromEntries(groups.filter((g) => g !== ref).map((g, i) => [g, +aucs[i].toFixed(3)])) });
  }
  lines.push('', `| Pattern | ${groups.join(' | ')} |`, `|---|${groups.map(() => '---:').join('|')}|`);
  const rates: any[] = [];
  for (const m of ms.filter((m) => m.bin)) {
    const r = Object.fromEntries(groups.map((g) => { const xs = by[g].map(m.f).filter(Number.isFinite); return [g, xs.length ? xs.filter(m.bin!).length / xs.length : NaN]; }));
    lines.push(`| ${m.binLabel} | ${groups.map((g) => pct(r[g])).join(' | ')} |`);
    rates.push({ id: m.id, label: m.binLabel, rate: r });
  }
  return { md: lines.join('\n'), json: { measures: json, rates } };
}

const L = report('Landing pages: layout', LANDING, ['claude', 'builders', 'ref', 'era-2021'], 'ref');
const D = report('Dashboards', DASH, ['dash-claude', 'dash-builders', 'dash-ref'], 'dash-ref');
const D2 = report('Dashboards: page structure', LANDING.filter((m) => ['card-grids', 'icon-cards', 'equal-grids', 'threes', 'no-breaks', 'media'].includes(m.id)), ['dash-claude', 'dash-builders', 'dash-ref'], 'dash-ref');

// Most common section sequences per group (landing)
const seqs = (g: string) => {
  const c: Record<string, number> = {};
  for (const r of all.filter((r) => group(r.cohort) === g)) {
    const k = r.sections.map((s) => s.kind).filter((k, i, a) => k !== a[i - 1]).join(' > ');
    c[k] = (c[k] || 0) + 1;
  }
  return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 6);
};
const seqMd = ['## Most common section sequences', '', ...['claude', 'builders', 'ref'].flatMap((g) => [`**${g}**`, '', ...seqs(g).map(([k, n]) => `- ${n}x ${k}`), ''])];

writeFileSync('data/layout.md', `# Layout and dashboard patterns\n\nBuilt ${new Date().toISOString().slice(0, 10)} from data/structure. AUC: chance the AI page scores higher than an established one (0.5 = no difference; bold = 0.7+ or 0.3-).\n\n${L.md}\n\n${seqMd.join('\n')}\n\n${D.md}\n\n${D2.md}\n`);
writeFileSync('data/layout.json', JSON.stringify({ landing: L.json, dashboards: D.json, dashStructure: D2.json }, null, 1));
console.log(readFileSync('data/layout.md', 'utf8'));
