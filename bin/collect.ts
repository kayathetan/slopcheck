import { analyse, launch } from '../src/analyse.js';
import { appendFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';

/**
 * Builds a labelled cohort dataset for pattern mining.
 *
 *   npm run collect -- <cohort-name> <url-list.txt> [concurrency]
 *
 * Writes data/datasets/<cohort>.jsonl, one Report per line plus the cohort
 * name and any per-site tags from the list (a line can be
 * "url<TAB>tag1,tag2"). Resumable: URLs already in the file are skipped, so a
 * crashed or interrupted run picks up where it stopped.
 *
 * Unlike batch.ts this never truncates its output. Datasets accumulate; the
 * date on each row is what lets you see patterns move over time.
 */
const [cohort, list, conc = '4'] = process.argv.slice(2);
if (!cohort || !list || !existsSync(list)) {
  console.error('usage: npm run collect -- <cohort> <list.txt> [concurrency]');
  process.exit(1);
}

mkdirSync('data/datasets', { recursive: true });
const out = `data/datasets/${cohort}.jsonl`;
const seen = new Set<string>();
if (existsSync(out)) {
  for (const l of readFileSync(out, 'utf8').split('\n')) {
    if (!l) continue;
    try { seen.add(JSON.parse(l).url); } catch {}
  }
}

const rows = readFileSync(list, 'utf8').split('\n').map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))
  .map((l) => {
    const [raw, tags = ''] = l.split('\t');
    const url = /^(https?|file):/.test(raw) ? raw : 'https://' + raw;
    return { url, tags: tags.split(',').filter(Boolean) };
  })
  .filter((r) => !seen.has(r.url));

console.log(`\n  ${cohort}: ${rows.length} to collect, ${seen.size} already done\n`);
const browser = await launch();
let i = 0, ok = 0, failed = 0;

async function worker() {
  while (i < rows.length) {
    const r = rows[i++];
    try {
      // One slow or hostile site must not stall the whole run.
      const rep = await Promise.race([
        analyse(r.url, browser, { shot: true }),
        new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout 60s')), 60_000)),
      ]);
      appendFileSync(out, JSON.stringify({ cohort, tags: r.tags, ...rep, url: r.url }) + '\n');
      ok++;
      console.log(`  ${String(rep.slopScore).padStart(3)}  ${r.url}`);
    } catch (e) {
      failed++;
      console.log(`   --  ${r.url}  ${(e as Error).message.slice(0, 60)}`);
    }
  }
}
await Promise.all(Array.from({ length: Number(conc) }, worker));
await browser.close();
console.log(`\n  ${ok} ok, ${failed} failed -> ${out}\n`);
process.exit(0);
