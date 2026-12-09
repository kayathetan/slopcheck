import { appendFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { launch } from '../src/analyse.js';
import { collectStructure } from '../src/structure.js';

/**
 * Measures page structure (sections, alignment, grids, dashboard furniture).
 *
 *   npm run structure -- <cohort> <list.txt> [concurrency] [width]
 *
 * Writes data/structure/<cohort>.jsonl. Resumable like collect.ts. Scrolls the
 * whole page first so lazy sections and scroll-triggered fades render.
 */
const [cohort, list, conc = '4', width = '1440'] = process.argv.slice(2);
if (!cohort || !list || !existsSync(list)) { console.error('usage: npm run structure -- <cohort> <list.txt> [concurrency] [width]'); process.exit(1); }
mkdirSync('data/structure', { recursive: true });
const out = `data/structure/${cohort}.jsonl`;
const seen = new Set<string>();
if (existsSync(out)) for (const l of readFileSync(out, 'utf8').split('\n')) { try { seen.add(JSON.parse(l).url); } catch {} }
const rows = readFileSync(list, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
  .map((l) => { const [raw, tags = ''] = l.split('\t'); return { url: /^(https?|file):/.test(raw) ? raw : 'https://' + raw, tags: tags.split(',').filter(Boolean) }; })
  .filter((r) => !seen.has(r.url));
console.log(`\n  ${cohort}: ${rows.length} to measure, ${seen.size} done\n`);

const browser = await launch();
let i = 0, ok = 0, failed = 0;
async function one(url: string) {
  const page = await browser.newPage({ viewport: { width: +width, height: 900 },
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' });
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {});
    // Scroll through so lazy content and on-scroll reveals are in their final state.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight && y < 30000; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
      scrollTo(0, 0); await new Promise((r) => setTimeout(r, 900));
    });
    return await page.evaluate<any>(`(() => { const __name = (f) => f; return (${collectStructure.toString()})(); })()`);
  } finally { await page.close(); }
}
async function worker() {
  while (i < rows.length) {
    const r = rows[i++];
    try {
      const f = await Promise.race([one(r.url), new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout 75s')), 75_000))]);
      appendFileSync(out, JSON.stringify({ cohort, tags: r.tags, url: r.url, ...f }) + '\n'); ok++;
      console.log(`  ${String(f.sections.length).padStart(3)} sections  ${f.sections.map((s: any) => s.kind).join(' ').slice(0, 90)}  ${r.url}`);
    } catch (e) { failed++; console.log(`   --  ${r.url}  ${(e as Error).message.slice(0, 60)}`); }
  }
}
await Promise.all(Array.from({ length: +conc }, worker));
await browser.close();
console.log(`\n  ${ok} ok, ${failed} failed -> ${out}\n`);
process.exit(0);
