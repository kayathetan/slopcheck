import { readFileSync, writeFileSync } from 'node:fs';
import { launch } from '../../src/analyse.js';
import { collectStructure } from '../../src/structure.js';
/** Find public dashboard routes on builder-made sites: npx tsx gen/crawl/dashprobe.ts <out.txt> <tag> <list...> */
const [out, tag, ...lists] = process.argv.slice(2);
const sites = lists.flatMap((l) => readFileSync(l, 'utf8').split('\n')).filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')[0].replace(/\/$/, ''));
const PATHS = ['/dashboard', '/app', '/admin', '/overview', '/demo'];
const browser = await launch();
const found: string[] = []; let i = 0;
async function check(url: string) {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await p.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
    await p.waitForTimeout(1200);
    const path = new URL(p.url()).pathname;
    if (!PATHS.some((x) => path.startsWith(x))) return false;          // redirected (login, home)
    const ok = await p.evaluate<boolean>(`(() => { const __name = (f) => f;
      if (document.querySelector('input[type=password]')) return false;
      if (/404|not found|page doesn.t exist/i.test(document.body.innerText.slice(0, 400))) return false;
      const s = (${collectStructure.toString()})(); const d = s.dash;
      return (d.sidebar && (d.kpiRow >= 2 || d.tables || d.charts.recharts + d.charts.svg + d.charts.canvas > 0)) || (d.kpiRow >= 3 && (d.charts.recharts + d.charts.svg + d.charts.canvas > 0 || d.tables > 0));
    })()`);
    return ok;
  } catch { return false; } finally { await p.close(); }
}
async function worker() {
  while (i < sites.length) {
    const s = sites[i++];
    for (const x of PATHS) if (await check(s + x)) { found.push(s + x); console.log('  +', s + x); break; }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
await browser.close();
writeFileSync(out, `# Builder-made dashboards found at public routes (${tag})\n` + found.map((u) => `${u}\tdashboards,${tag}`).join('\n') + '\n');
console.log(found.length, 'dashboards');
process.exit(0);
