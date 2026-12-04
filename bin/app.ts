import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { launch } from '../src/analyse.js';
import { runUndo, toolTells, TOOLS, INDUSTRIES } from '../src/undo.js';
import { suggest } from '../src/headline.js';

/**
 *   npm run app            -> http://localhost:4321
 *
 * Serves the UI from app/, screenshots from data/app/, and two endpoints:
 *   GET  /api/options      tools, industries, and each tool's tells
 *   POST /api/run          { url, tool, industry, seed?, copyMode? } -> before/after
 *   POST /api/headline     { current, what, who, outcome?, name?, tool, kind } -> top 3
 */
const PORT = Number(process.env.PORT ?? 4321);
// A fresh Chrome per check: a long-lived one dies under the server (laptop
// sleep, a killed parent shell) while still reporting itself connected.
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };

const send = (res: any, code: number, body: string | Buffer, type = 'application/json') => {
  res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(body);
};
const file = (res: any, root: string, rel: string) => {
  const p = normalize(join(root, rel));
  if (!p.startsWith(normalize(root)) || !existsSync(p)) return send(res, 404, 'not found', 'text/plain');
  send(res, 200, readFileSync(p), TYPES[extname(p)] ?? 'application/octet-stream');
};

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  try {
    if (url.pathname === '/api/options') {
      return send(res, 200, JSON.stringify({
        tools: Object.entries(TOOLS).map(([id, t]) => ({ id, label: t.label, note: t.note, tells: toolTells(id).slice(0, 6) })),
        industries: Object.entries(INDUSTRIES).map(([id, label]) => ({ id, label })),
      }));
    }
    if (url.pathname === '/api/run' && req.method === 'POST') {
      let body = '';
      for await (const c of req) body += c;
      const { url: target, tool, industry, seed, copyMode } = JSON.parse(body || '{}');
      if (!/^https?:\/\//.test(target ?? '') || !TOOLS[tool] || !INDUSTRIES[industry])
        return send(res, 400, JSON.stringify({ error: 'Need an http(s) URL, a tool and an industry.' }));
      const browser = await launch();
      try {
        return send(res, 200, JSON.stringify(await runUndo(browser, target, tool, industry, seed, ['all', 'subtext', 'none', 'only'].includes(copyMode) ? copyMode : 'all')));
      } finally { await browser.close().catch(() => {}); }
    }
    if (url.pathname === '/api/headline' && req.method === 'POST') {
      let body = '';
      for await (const c of req) body += c;
      const { current, what, who, outcome, name, tool, kind } = JSON.parse(body || '{}');
      if (!current?.trim() || !what?.trim() || !who?.trim()) return send(res, 400, JSON.stringify({ error: 'Need the current line, what it is and who it\'s for.' }));
      const browser = await launch();
      try {
        return send(res, 200, JSON.stringify(await suggest(browser, String(current).slice(0, 200), { what: String(what).slice(0, 80), who: String(who).slice(0, 80), outcome: outcome ? String(outcome).slice(0, 80) : '', name: name ? String(name).slice(0, 40) : '' },
          tool === 'claude-code' ? 'claude' : 'builders', kind === 'heading' ? 'heading' : 'headline')));
      } finally { await browser.close().catch(() => {}); }
    }
    if (url.pathname.startsWith('/shots/')) return file(res, 'data/app', url.pathname.slice(7));
    return file(res, 'app', url.pathname === '/' ? 'index.html' : url.pathname.slice(1));
  } catch (e) {
    send(res, 500, JSON.stringify({ error: (e as Error).message.split('\n')[0] }));
  }
}).listen(PORT, () => console.log(`\n  slopcheck: http://localhost:${PORT}\n`));
