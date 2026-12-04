import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { launch } from '../src/analyse.js';
import { embedder } from '../src/embed.js';
import { SHAPES, shapeLLR, meaningP, type Group, type HeadlineModel } from '../src/headline.js';

/**
 * Builds the headline checker's model.
 *
 *   npm run headlines
 *
 * Collects the h1 and section headings of every collected page, embeds them in
 * Chrome, and learns shape and meaning models for established sites vs Claude
 * Code and vs the builders. Validated with 5-fold cross-validation grouped by
 * site (a page's headings never appear in both train and test), and per
 * industry so the meaning model can't win on topic alone.
 *
 * Writes data/headline-model.json (weights and rates only, no scraped text)
 * and data/headlines/refs.json (established headings + vectors for "closest
 * real lines"; gitignored).
 */
type Row = { h: string; g: 'ref' | Group; ind: string; site: string; h1: boolean; v?: number[] };
const rows: Row[] = [];
for (const f of readdirSync('data/datasets').filter((f) => f.endsWith('.jsonl'))) {
  const g = /^ref-/.test(f) ? 'ref' : /claude|react/.test(f) ? 'claude' : /lovable|v0|bolt/.test(f) ? 'builders' : null;
  if (!g) continue;
  for (const l of readFileSync(`data/datasets/${f}`, 'utf8').split('\n')) {
    if (!l) continue; let r: any; try { r = JSON.parse(l); } catch { continue; }
    if (!/\b(the|and|your|for)\b/i.test(r.facts?.layout?.text || '')) continue;
    let ind = /beauty/.test(f) ? 'beauty' : /fintech/.test(f) ? 'fintech' : 'saas';
    if (g === 'claude') { const m = r.url.match(/\/(saas|beauty|fin)/); ind = m ? (m[1] === 'fin' ? 'fintech' : m[1]) : 'saas'; }
    if (g === 'builders') ind = (r.tags || []).some((x: string) => /finance|crypto/.test(x)) ? 'fintech' : (r.tags || []).some((x: string) => /lifestyle|personal/.test(x)) ? 'beauty' : 'saas';
    const tidy = (h: string) => h.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\s+/g, ' ').trim();
    const ok = (h: string) => h.split(' ').length >= 3 && h.length < 120 && !/cookie|privacy|©/i.test(h) && !/[^\x00-ɏ‘-”–—…$€£¢]/.test(h);
    const h1 = tidy(r.facts.layout.h1Text || '');
    if (ok(h1)) rows.push({ h: h1, g, ind, site: r.url, h1: true });
    const seen = new Set([h1]);
    for (const h of (r.facts.headingText || []).map(tidy)) if (ok(h) && !seen.has(h) && seen.size < 9) { seen.add(h); rows.push({ h, g, ind, site: r.url, h1: false }); }
  }
}
console.log('headings', rows.length, Object.fromEntries(['ref', 'claude', 'builders'].map((g) => [g, rows.filter((r) => r.g === g).length])));

const browser = await launch();
const E = await embedder(browser);
const V = await E.embed(rows.map((r) => r.h));
rows.forEach((r, i) => (r.v = V[i]));
await E.close(); await browser.close();

// ---- Shape tables (Laplace-smoothed rates) --------------------------------
const table = (rs: Row[]) => Object.fromEntries(SHAPES.map((s) => [s.id, Object.fromEntries((['ref', 'claude', 'builders'] as const).map((g) => {
  const x = rs.filter((r) => r.g === g); return [g, (x.filter((r) => s.f(r.h)).length + 1) / (x.length + 2)];
}))])) as any;
const shape = { headline: table(rows.filter((r) => r.h1)), heading: table(rows) };

// ---- Meaning: L2 logistic regression, class-balanced -----------------------
const D = rows[0].v!.length;
function train(X: number[][], y: number[], epochs = 150, lam = 1e-3, lr = 0.5) {
  const p = y.filter(Boolean).length, q = y.length - p;
  const w = y.map((v) => (v ? y.length / (2 * p) : y.length / (2 * q))), sw = w.reduce((a, b) => a + b, 0);
  const W = new Float64Array(D); let b = 0;
  for (let e = 0; e < epochs; e++) {
    const gW = new Float64Array(D); let gb = 0;
    for (let i = 0; i < X.length; i++) {
      let z = b; for (let j = 0; j < D; j++) z += W[j] * X[i][j];
      const g = (1 / (1 + Math.exp(-z)) - y[i]) * w[i];
      for (let j = 0; j < D; j++) gW[j] += g * X[i][j]; gb += g;
    }
    for (let j = 0; j < D; j++) W[j] -= lr * (gW[j] / sw + lam * W[j]); b -= lr * gb / sw;
  }
  return { w: Array.from(W, (x) => +x.toFixed(5)), b: +b.toFixed(5) };
}
const auc = (a: number[], b: number[]) => { let s = 0; for (const x of a) for (const y of b) s += x > y ? 1 : x === y ? 0.5 : 0; return s / a.length / b.length; };
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

const meaning = {} as HeadlineModel['meaning'];
const report: string[] = [];
for (const g of ['claude', 'builders'] as Group[]) {
  const data = rows.filter((r) => r.g === 'ref' || r.g === g);
  const pred = new Map<Row, number>();
  for (let k = 0; k < 5; k++) {
    const tr = data.filter((r) => hash(r.site) % 5 !== k);
    const m = train(tr.map((r) => r.v!), tr.map((r) => +(r.g === 'ref')));
    for (const r of data.filter((r) => hash(r.site) % 5 === k)) pred.set(r, meaningP(r.v!, m));
  }
  const A = (f: (r: Row) => boolean) => auc(data.filter((r) => r.g === 'ref' && f(r)).map((r) => pred.get(r)!), data.filter((r) => r.g === g && f(r)).map((r) => pred.get(r)!)).toFixed(2);
  const S = (f: (r: Row) => boolean) => auc(data.filter((r) => r.g === 'ref' && r.h1 && f(r)).map((r) => shapeLLR(r.h, shape.headline, g)), data.filter((r) => r.g === g && r.h1 && f(r)).map((r) => shapeLLR(r.h, shape.headline, g))).toFixed(2);
  report.push(`${g} vs established - meaning AUC ${A(() => true)} (saas ${A((r) => r.ind === 'saas')}, beauty ${A((r) => r.ind === 'beauty')}, fintech ${A((r) => r.ind === 'fintech')}); headline shape AUC ${S(() => true)} (in-sample)`);
  meaning[g] = train(data.map((r) => r.v!), data.map((r) => +(r.g === 'ref')));
}
const refs = rows.filter((r) => r.g === 'ref');
const sorted = (xs: number[]) => xs.sort((a, b) => a - b).map((x) => +x.toFixed(4));
const model: HeadlineModel = {
  built: new Date().toISOString().slice(0, 10),
  n: Object.fromEntries(['ref', 'claude', 'builders'].map((g) => [g, rows.filter((r) => r.g === g).length])),
  shape,
  shapeRef: {
    headline: { claude: sorted(refs.filter((r) => r.h1).map((r) => shapeLLR(r.h, shape.headline, 'claude'))), builders: sorted(refs.filter((r) => r.h1).map((r) => shapeLLR(r.h, shape.headline, 'builders'))) },
    heading: { claude: sorted(refs.map((r) => shapeLLR(r.h, shape.heading, 'claude'))), builders: sorted(refs.map((r) => shapeLLR(r.h, shape.heading, 'builders'))) },
  },
  meaning,
  meaningRef: { claude: sorted(refs.map((r) => meaningP(r.v!, meaning.claude))), builders: sorted(refs.map((r) => meaningP(r.v!, meaning.builders))) },
};
writeFileSync('data/headline-model.json', JSON.stringify(model));
mkdirSync('data/headlines', { recursive: true });
writeFileSync('data/headlines/refs.json', JSON.stringify(refs.map((r) => ({ h: r.h, v: r.v!.map((x) => +x.toFixed(4)) }))));
console.log(report.join('\n'));
