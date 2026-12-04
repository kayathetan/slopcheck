import type { Browser, Page } from 'playwright';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

/**
 * Sentence embeddings (all-MiniLM-L6-v2, 384-d) computed inside Chrome with
 * transformers.js on WASM. The native ONNX runtime needs macOS 13+, and we
 * already have Chrome for measuring pages. Library and model files are cached
 * on disk under data/models/ after the first download, so later runs are
 * offline and fast.
 */
const CACHE = 'data/models/cache';
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';
const MODEL = 'Xenova/all-MiniLM-L6-v2';

export type Embedder = { embed: (xs: string[]) => Promise<number[][]>; close: () => Promise<void> };

export async function embedder(browser: Browser): Promise<Embedder> {
  mkdirSync(CACHE, { recursive: true });
  const ctx = await browser.newContext();
  const page: Page = await ctx.newPage();
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|hf\.co|cdn-lfs/, async (route) => {
    const key = createHash('sha1').update(route.request().url()).digest('hex');
    const body = `${CACHE}/${key}`, meta = `${body}.json`;
    if (existsSync(body) && existsSync(meta)) {
      const m = JSON.parse(readFileSync(meta, 'utf8'));
      return route.fulfill({ status: 200, body: readFileSync(body), headers: { ...m, 'access-control-allow-origin': '*' } });
    }
    const res = await route.fetch();
    const h = res.headers();
    if (res.status() === 200) {
      writeFileSync(body, await res.body());
      writeFileSync(meta, JSON.stringify({ 'content-type': h['content-type'] ?? 'application/octet-stream' }));
    }
    return route.fulfill({ response: res });
  });
  // A real origin so module imports and the Cache API behave.
  await ctx.route('https://slopcheck.local/', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>e</title>' }));
  await page.goto('https://slopcheck.local/');
  await page.evaluate(`(async () => {
    const T = await import('${LIB}');
    T.env.useBrowserCache = false;
    window.__E = await T.pipeline('feature-extraction', '${MODEL}', { dtype: 'q8', device: 'wasm' });
  })()`);
  return {
    async embed(xs) {
      const out: number[][] = [];
      for (let i = 0; i < xs.length; i += 64)
        out.push(...await page.evaluate(async (b) => ((await (window as any).__E(b, { pooling: 'mean', normalize: true })).tolist()), xs.slice(i, i + 64)));
      return out;
    },
    close: () => ctx.close(),
  };
}
