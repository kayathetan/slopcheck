import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

/**
 * Copywriting patterns: AI-built pages vs established sites.
 *
 *   npm run copy
 *
 * Three passes over the visible page text and headings:
 *   1. Phrases. Which 1–3 word phrases appear on far more AI pages than
 *      established pages (and the reverse), scored by log-odds with an
 *      informative Dirichlet prior (Monroe et al. 2008). Each page is cut to
 *      its first 400 words so long reference pages don't win on length alone,
 *      and a phrase counts once per page. A phrase only counts as an AI tell if
 *      it shows up in BOTH the scraped builder sites (Lovable/v0/Bolt, real
 *      users' briefs) and the Claude Code pages (our 15 briefs), so it can't be
 *      an artefact of one set of briefs.
 *   2. Constructions. Named rhetorical moves ("not just X", "Whether you're",
 *      "X. Y. Z." fragments, "everything you need") and buzzword families.
 *   3. Shape. Per-page measures (sentence length, you/we balance, numbers,
 *      proper nouns, heading casing...) ranked by AUC like discover.ts.
 *
 * Writes data/copy.md and data/copy.json.
 */

type R = { cohort: string; url: string; facts: any };
const rows: R[] = [];
for (const f of readdirSync('data/datasets').filter((f) => f.endsWith('.jsonl')))
  for (const l of readFileSync(`data/datasets/${f}`, 'utf8').split('\n'))
    if (l) try { rows.push(JSON.parse(l)); } catch {}

const STOP = new Set('the a an and or of to in for on with is are be your you we our it this that at by from as all into more no not can will just its it\'s'.split(' '));
const words = (s: string) => s.toLowerCase().replace(/[’]/g, "'").match(/[a-z][a-z'\-]*|\d[\d,.%]*/g) || [];
// English only: share of the commonest English function words.
const english = (s: string) => { const w = words(s); const hits = w.filter((x) => ['the', 'and', 'to', 'your', 'you', 'of', 'a', 'for', 'with', 'is', 'in'].includes(x)).length; return w.length > 120 && hits / w.length > 0.07; };

type Group = 'Builders (Lovable/v0/Bolt)' | 'Claude Code' | 'Established' | '2021 archive';
const groupOf = (c: string): Group | null =>
  /vibe-(lovable|v0|bolt)/.test(c) ? 'Builders (Lovable/v0/Bolt)'
    : /vibe-(claude|react)/.test(c) ? 'Claude Code'
      : c.startsWith('ref-') ? 'Established'
        : c === 'era-2021' ? '2021 archive' : null;

type Page = { g: Group; cohort: string; url: string; text: string; heads: string[]; h1: string; win: string[] };
const pages: Page[] = [];
for (const r of rows) {
  const g = groupOf(r.cohort); const t: string = r.facts?.layout?.text || '';
  if (!g || !english(t)) continue;
  const heads = (r.facts.headingText || []).map((h: string) => h.replace(/\s+/g, ' ').trim()).filter((h: string) => h && !/cookie/i.test(h));
  pages.push({ g, cohort: r.cohort, url: r.url, text: t, heads, h1: (r.facts.layout.h1Text || '').replace(/\s+/g, ' ').trim(), win: words(t).slice(0, 400) });
}
const GROUPS: Group[] = ['Builders (Lovable/v0/Bolt)', 'Claude Code', 'Established', '2021 archive'];
const byG = Object.fromEntries(GROUPS.map((g) => [g, pages.filter((p) => p.g === g)])) as Record<Group, Page[]>;
const AI = [...byG['Builders (Lovable/v0/Bolt)'], ...byG['Claude Code']];
const REF = byG['Established'];

// ---------- 1. Phrases --------------------------------------------------------
const grams = (w: string[]) => {
  const s = new Set<string>();
  for (let n = 1; n <= 3; n++) for (let i = 0; i + n <= w.length; i++) {
    const g = w.slice(i, i + n);
    if (STOP.has(g[0]) || STOP.has(g[n - 1]) || g.some((x) => /^\d/.test(x))) continue;
    s.add(g.join(' '));
  }
  return s;
};
const df = (ps: Page[]) => { const m = new Map<string, number>(); for (const p of ps) for (const g of grams(p.win)) m.set(g, (m.get(g) || 0) + 1); return m; };
const dfB = df(byG['Builders (Lovable/v0/Bolt)']), dfC = df(byG['Claude Code']), dfR = df(REF), dfE = df(byG['2021 archive']);
const dfAI = new Map<string, number>(); for (const m of [dfB, dfC]) for (const [k, v] of m) dfAI.set(k, (dfAI.get(k) || 0) + v);

// Log-odds with informative Dirichlet prior over document frequencies.
function logodds(a: Map<string, number>, na: number, b: Map<string, number>, nb: number) {
  const keys = new Set([...a.keys(), ...b.keys()]);
  const all = new Map<string, number>(); for (const k of keys) all.set(k, (a.get(k) || 0) + (b.get(k) || 0));
  const A0 = 500, tot = [...all.values()].reduce((x, y) => x + y, 0);
  const out: { k: string; z: number }[] = [];
  for (const k of keys) {
    const ya = a.get(k) || 0, yb = b.get(k) || 0, ak = A0 * all.get(k)! / tot;
    const la = Math.log((ya + ak) / (na - ya + A0 - ak)), lb = Math.log((yb + ak) / (nb - yb + A0 - ak));
    out.push({ k, z: (la - lb) / Math.sqrt(1 / (ya + ak) + 1 / (yb + ak)) });
  }
  return out.sort((x, y) => y.z - x.z);
}
const pct = (m: Map<string, number>, n: number, k: string) => Math.round(100 * (m.get(k) || 0) / Math.max(1, n));
const nB = byG['Builders (Lovable/v0/Bolt)'].length, nC = byG['Claude Code'].length, nR = REF.length, nE = byG['2021 archive'].length;
const lo = logodds(dfAI, AI.length, dfR, nR);
// Drop phrases that are a sub-phrase of a stronger kept phrase with near-identical counts.
const keep = (list: { k: string; z: number }[], ok: (k: string) => boolean, n: number) => {
  const out: { k: string; z: number }[] = [];
  for (const x of list) {
    if (!ok(x.k)) continue;
    if (out.some((y) => (y.k.includes(x.k) || x.k.includes(y.k)) && Math.abs((dfAI.get(y.k) || 0) - (dfAI.get(x.k) || 0)) <= 2 && Math.abs((dfR.get(y.k) || 0) - (dfR.get(x.k) || 0)) <= 3)) continue;
    out.push(x); if (out.length >= n) break;
  }
  return out;
};
const aiPhrases = keep(lo, (k) => pct(dfB, nB, k) >= 4 && pct(dfC, nC, k) >= 8 && (dfC.get(k) || 0) >= 4, 45);
const refPhrases = keep([...lo].reverse(), (k) => pct(dfR, nR, k) >= 8, 35);
const phraseRow = (k: string) => ({ phrase: k, builders: pct(dfB, nB, k), claude: pct(dfC, nC, k), established: pct(dfR, nR, k), y2021: pct(dfE, nE, k) });

// ---------- 2. Constructions & buzzword families -------------------------------
const C: { id: string; label: string; re: RegExp }[] = [
  { id: 'not-just', label: '"Not just X" / "more than just"', re: /\b(not just|more than just|isn't just|aren't just)\b/i },
  { id: 'no-x-no-y', label: '"No X. No Y." / "No X, no Y"', re: /\bno [a-z]+[.,] no [a-z]+/i },
  { id: 'whether', label: '"Whether you\'re…"', re: /\bwhether you('re| are)\b/i },
  { id: 'everything-need', label: '"Everything you need"', re: /\beverything you need\b/i },
  { id: 'all-in-one', label: '"All-in-one" / "in one place"', re: /\b(all[- ]in[- ]one|in one place|one platform)\b/i },
  { id: 'built-for', label: '"Built for / designed for / made for"', re: /\b(built|designed|made|crafted) (for|to|with)\b/i },
  { id: 'without', label: '"…without the X" (benefit minus pain)', re: /\bwithout (the|any) [a-z]+/i },
  { id: 'in-minutes', label: '"in minutes / seconds"', re: /\bin (minutes|seconds|just minutes)\b/i },
  { id: 'fragments', label: 'Three-beat fragments ("Fast. Simple. Secure.")', re: /(^|[.!?] )([A-Z][a-z]+\.) ([A-Z][a-z]+\.) ([A-Z][a-z]+\.)/ },
  { id: 'triad', label: 'Adjective triads ("fast, simple, and secure")', re: /\b[a-z]+(ly)?, [a-z]+, (and|&) [a-z]+\b/i },
  { id: 'ready-to', label: '"Ready to…?" closing CTA', re: /\bready to [a-z]+/i },
  { id: 'join-thousands', label: '"Join thousands / trusted by thousands"', re: /\b(join|trusted by) (thousands|hundreds|millions|\d[\d,]*\+?)\b/i },
  { id: 'loved-by', label: '"Loved by…"', re: /\bloved by\b/i },
  { id: 'start-free', label: '"Get started / start free / try it free"', re: /\b(get started|start (for )?free|try (it )?(for )?free|start your free)\b/i },
  { id: 'no-cc', label: '"No credit card required"', re: /\bno credit card\b/i },
  { id: 'simple-pricing', label: '"Simple, transparent pricing"', re: /\b(simple|transparent),? (transparent )?pricing\b/i },
  { id: 'how-it-works', label: '"How it works"', re: /\bhow it works\b/i },
  { id: 'why-choose', label: '"Why choose us / why X"', re: /\bwhy (choose|us|teams|people)\b/i },
  { id: 'stars', label: 'Star ratings / "4.9/5"', re: /(★|⭐|\b[45]\.\d\s?\/\s?5\b|\b[45]\.\d stars?\b)/ },
  { id: 'stat-plus', label: 'Round stats with "+" ("10K+", "500+")', re: /\b\d+(\.\d)?[kKmM]?\+/ },
  { id: 'percent-stat', label: 'Percentage stats ("99.9%")', re: /\b\d+(\.\d+)?%/ },
  { id: 'copyright', label: '"© 2025 X. All rights reserved."', re: /all rights reserved/i },
  { id: 'emdash', label: 'Em-dash anywhere', re: /—/ },
  { id: 'exclaim', label: 'Exclamation mark', re: /!/ },
];
const BUZZ: Record<string, string[]> = {
  'Effortless/seamless': ['effortless', 'effortlessly', 'seamless', 'seamlessly', 'frictionless', 'hassle-free'],
  'Elevate/transform/unlock': ['elevate', 'transform', 'transformative', 'unlock', 'unleash', 'supercharge', 'empower', 'revolutionize', 'revolutionise', 'reimagine', 'reimagined'],
  'Streamline/optimize': ['streamline', 'streamlined', 'optimize', 'optimise', 'boost', 'maximize', 'maximise'],
  'Powerful/cutting-edge': ['powerful', 'cutting-edge', 'next-generation', 'next-gen', 'state-of-the-art', 'innovative', 'advanced', 'smart', 'intelligent'],
  'Journey/experience': ['journey', 'experience', 'experiences', 'ritual', 'rituals', 'sanctuary'],
  'Crafted/curated': ['crafted', 'curated', 'thoughtfully', 'meticulously', 'carefully'],
  'Beautiful/stunning': ['beautiful', 'beautifully', 'stunning', 'gorgeous', 'elegant'],
  'Trust words': ['trusted', 'secure', 'reliable', 'peace'],
  'AI-powered': ['ai-powered', 'ai-driven', 'powered by ai'],
};

// ---------- 3. Shape metrics ---------------------------------------------------
const sentences = (t: string) => t.split(/(?<=[.!?])\s+(?=[A-Z"“])/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 3);
const isTitleCase = (h: string) => { const w = h.split(/\s+/).filter((x) => /^[A-Za-z]/.test(x) && x.length > 3); return w.length >= 2 && w.filter((x) => /^[A-Z]/.test(x)).length / w.length >= 0.8; };
const med = (xs: number[]) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
const per1k = (n: number, t: string) => 1000 * n / Math.max(1, words(t).length);
const M: { id: string; label: string; f: (p: Page) => number }[] = [
  { id: 'sent-len', label: 'Median sentence length (words)', f: (p) => med(sentences(p.text).map((s) => s.split(/\s+/).length)) },
  { id: 'sent-cv', label: 'Sentence length variety (CV)', f: (p) => { const l = sentences(p.text).map((s) => s.split(/\s+/).length); if (l.length < 4) return NaN; const m = l.reduce((a, b) => a + b, 0) / l.length; return Math.sqrt(l.reduce((a, b) => a + (b - m) ** 2, 0) / l.length) / m; } },
  { id: 'you-rate', label: '"you/your" per 1,000 words', f: (p) => per1k((p.text.match(/\byou(r|rs|'re|'ll)?\b/gi) || []).length, p.text) },
  { id: 'we-rate', label: '"we/our/us" per 1,000 words', f: (p) => per1k((p.text.match(/\b(we|our|us|we're|we've)\b/gi) || []).length, p.text) },
  { id: 'digits', label: 'Numbers per 1,000 words (specificity)', f: (p) => per1k((p.text.match(/\b\d[\d,.]*/g) || []).length, p.text) },
  { id: 'proper', label: 'Mid-sentence capitalised names per 1,000 words', f: (p) => per1k((p.text.match(/(?<=[a-z,] )[A-Z][a-z]+/g) || []).length, p.text) },
  { id: 'buzz', label: 'Buzzwords per 1,000 words', f: (p) => { const w = words(p.text); const all = new Set(Object.values(BUZZ).flat()); return 1000 * w.filter((x) => all.has(x)).length / Math.max(1, w.length); } },
  { id: 'adj-ly', label: '-ly adverbs per 1,000 words', f: (p) => per1k((p.text.match(/\b[a-z]{4,}ly\b/g) || []).filter((w) => !/^(only|early|family|daily|weekly|monthly|apply|supply|reply|fly|july|italy|likely|really)$/.test(w)).length, p.text) },
  { id: 'head-title', label: 'Share of headings in Title Case', f: (p) => p.heads.length ? p.heads.filter(isTitleCase).length / p.heads.length : NaN },
  { id: 'head-period', label: 'Share of headings ending in a full stop', f: (p) => p.heads.length ? p.heads.filter((h) => /[^.]\.$/.test(h)).length / p.heads.length : NaN },
  { id: 'head-q', label: 'Share of headings that are questions', f: (p) => p.heads.length ? p.heads.filter((h) => /\?$/.test(h)).length / p.heads.length : NaN },
  { id: 'head-words', label: 'Median heading length (words)', f: (p) => med(p.heads.map((h) => h.split(/\s+/).length)) },
  { id: 'head-your', label: 'Share of headings with "your/you"', f: (p) => p.heads.length ? p.heads.filter((h) => /\byour?\b/i.test(h)).length / p.heads.length : NaN },
  { id: 'head-verb', label: 'Share of headings opening with a command verb', f: (p) => p.heads.length ? p.heads.filter((h) => /^(get|start|build|create|discover|find|make|grow|join|turn|take|meet|see|try|book|explore|unlock|transform|elevate|experience|simplify|manage|track|stop|launch|ship|save)\b/i.test(h)).length / p.heads.length : NaN },
  { id: 'h1-words', label: 'Headline length (words)', f: (p) => p.h1 ? p.h1.split(/\s+/).length : NaN },
  { id: 'h1-brand', label: 'Headline names a specific thing (capitalised word after the first)', f: (p) => p.h1 ? +/\s[A-Z][a-z]/.test(p.h1.replace(/^\S+/, '')) && !isTitleCase(p.h1) : NaN },
  { id: 'constructs', label: 'Named AI constructions used (of ' + 0 + ')', f: (p) => C.filter((c) => !['copyright', 'percent-stat', 'exclaim'].includes(c.id) && c.re.test(p.text)).length },
];
M.find((m) => m.id === 'constructs')!.label = `Stock constructions used (of ${C.length - 3})`;
const auc = (a: number[], b: number[]) => {
  a = a.filter(Number.isFinite); b = b.filter(Number.isFinite); if (!a.length || !b.length) return NaN;
  let s = 0; for (const x of a) for (const y of b) s += x > y ? 1 : x === y ? 0.5 : 0; return s / (a.length * b.length);
};

// ---------- Report ------------------------------------------------------------
const share = (ps: Page[], f: (p: Page) => boolean) => Math.round(100 * ps.filter(f).length / Math.max(1, ps.length));
const L: string[] = [];
L.push('# Copywriting patterns: AI-built pages vs established sites', '');
L.push(`Pages (English only): builders ${nB}, Claude Code ${nC}, established ${nR}, 2021 archive ${nE}.`, '');
L.push('Phrase rates are the share of pages using the phrase in their first 400 words. Claude Code pages come from 15 briefs, so a phrase must also appear on real users\' Lovable/v0/Bolt pages to count as an AI tell.', '');

L.push('## Phrases far more common on AI pages', '', '| Phrase | Builders | Claude Code | Established | 2021 |', '|---|---:|---:|---:|---:|');
for (const x of aiPhrases) { const r = phraseRow(x.k); L.push(`| ${r.phrase} | ${r.builders}% | ${r.claude}% | ${r.established}% | ${r.y2021}% |`); }
L.push('', '## Phrases far more common on established sites', '', '| Phrase | Builders | Claude Code | Established | 2021 |', '|---|---:|---:|---:|---:|');
for (const x of refPhrases) { const r = phraseRow(x.k); L.push(`| ${r.phrase} | ${r.builders}% | ${r.claude}% | ${r.established}% | ${r.y2021}% |`); }

const cons = C.map((c) => ({ id: c.id, label: c.label, ...Object.fromEntries(GROUPS.map((g) => [g, share(byG[g], (p) => c.re.test(p.text))])) }));
L.push('', '## Stock constructions (share of pages using it anywhere)', '', `| Construction | ${GROUPS.join(' | ')} |`, `|---|${GROUPS.map(() => '---:').join('|')}|`);
for (const c of cons.sort((a: any, b: any) => (b[GROUPS[0]] + b[GROUPS[1]]) / 2 - b[GROUPS[2]] - ((a[GROUPS[0]] + a[GROUPS[1]]) / 2 - a[GROUPS[2]])))
  L.push(`| ${c.label} | ${GROUPS.map((g) => (c as any)[g] + '%').join(' | ')} |`);

const buzz = Object.entries(BUZZ).map(([fam, ws]) => ({ fam, ...Object.fromEntries(GROUPS.map((g) => [g, share(byG[g], (p) => { const w = new Set(words(p.text)); return ws.some((x) => x.includes(' ') ? p.text.toLowerCase().includes(x) : w.has(x)); })])) }));
L.push('', '## Buzzword families (share of pages using any word in the family)', '', `| Family | ${GROUPS.join(' | ')} |`, `|---|${GROUPS.map(() => '---:').join('|')}|`);
for (const b of buzz) L.push(`| ${b.fam} (${BUZZ[b.fam].slice(0, 4).join(', ')}…) | ${GROUPS.map((g) => (b as any)[g] + '%').join(' | ')} |`);

const shape = M.map((m) => {
  const v = Object.fromEntries(GROUPS.map((g) => [g, byG[g].map(m.f)]));
  return { id: m.id, label: m.label, med: Object.fromEntries(GROUPS.map((g) => [g, med(v[g])])), aucB: auc(v[GROUPS[0]], v['Established']), aucC: auc(v[GROUPS[1]], v['Established']) };
}).sort((a, b) => Math.max(Math.abs(b.aucB - 0.5), Math.abs(b.aucC - 0.5)) - Math.max(Math.abs(a.aucB - 0.5), Math.abs(a.aucC - 0.5)));
const f2 = (x: number) => Number.isFinite(x) ? (Math.abs(x) < 1 && x !== 0 ? x.toFixed(2) : String(Math.round(x * 10) / 10)) : '–';
L.push('', '## Copy shape, ranked by separation (AUC vs established; 0.5 = none, >0.7 or <0.3 = strong)', '',
  `| Measure | AUC builders | AUC Claude | ${GROUPS.map((g) => 'median ' + g.split(' ')[0]).join(' | ')} |`, `|---|---:|---:|${GROUPS.map(() => '---:').join('|')}|`);
for (const s of shape) L.push(`| ${s.label} | ${f2(s.aucB)} | ${f2(s.aucC)} | ${GROUPS.map((g) => f2(s.med[g])).join(' | ')} |`);

// (No scraped heading samples in the written report: it only carries rates.)
writeFileSync('data/copy.md', L.join('\n') + '\n');
writeFileSync('data/copy.json', JSON.stringify({ n: { builders: nB, claude: nC, established: nR, y2021: nE }, aiPhrases: aiPhrases.map((x) => phraseRow(x.k)), refPhrases: refPhrases.map((x) => phraseRow(x.k)), constructions: cons, buzz, shape }, null, 1));
console.log(L.join('\n'));
