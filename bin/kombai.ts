import { analyse, launch } from '../src/analyse.js';
import { readdirSync, existsSync, readFileSync, appendFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Measures Kombai's Design Creativity Bench (MIT) offline:
 *   data/kombai/pages/<model>__<prompt>.html   300 pages, 15 models x 20 briefs
 *   data/kombai/ladders/<study>__<variant>.html controlled edit ladders
 * Export them first with gen/kombai-export.py. Resumable; writes
 * data/kombai/results.jsonl (local: it holds page text).
 *
 *   npm run kombai
 */
const out = 'data/kombai/results.jsonl';
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).file) : []);
const files = ['pages', 'ladders'].flatMap((d) => readdirSync(`data/kombai/${d}`).filter((f) => f.endsWith('.html')).map((f) => `${d}/${f}`))
  .filter((f) => !done.has(f));
const b = await launch();
let i = 0, n = 0;
async function worker() {
  while (i < files.length) {
    const f = files[i++];
    try {
      const r = await analyse('file://' + resolve('data/kombai', f), b, { offline: true });
      appendFileSync(out, JSON.stringify({ file: f, slopScore: r.slopScore, verdict: r.verdict,
        signals: r.signals.map((s) => ({ id: s.id, score: s.score, weight: s.weight })), facts: r.facts }) + '\n');
    } catch (e) { console.error(f, String(e).slice(0, 120)); }
    if (++n % 25 === 0) console.log(`${n}/${files.length}`);
  }
}
await Promise.all([1, 2, 3, 4].map(worker));
await b.close();
console.log(`measured ${n}, total in ${out}`);
