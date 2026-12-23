import type { Browser, Page } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { collectFacts } from './extract.js';
import { scoreFacts } from './signals.js';
import { FEATURES, firstFace, type Row } from './features.js';
import type { PageFacts, Report } from './types.js';

/**
 * The undo step. Given a page, the tool that generated it and its industry:
 *
 *   1. find the features that are TELLS FOR THAT TOOL (from data/patterns.json:
 *      common in that tool's output, rare in good sites);
 *   2. replace each with a choice SAMPLED from what good sites in the same
 *      industry do - never one fixed "tasteful" answer, and never one of the
 *      tool's own favourite faces, or the fix becomes the next default;
 *   3. re-render with the patch injected, re-measure, report before/after.
 *
 * Fixes are CSS only, applied over the live page. Anything CSS cannot honestly
 * fix (a missing product photo, stock copy) is returned as advice instead.
 */

export const TOOLS: Record<string, { label: string; cohorts: string[]; note?: string }> = {
  lovable: { label: 'Lovable', cohorts: ['vibe-lovable'] },
  v0: { label: 'v0', cohorts: ['vibe-v0'] },
  bolt: { label: 'Bolt', cohorts: ['vibe-bolt'], note: 'Bolt is judged on 15 showcase sites, so its tells are indicative.' },
  'claude-code': { label: 'Claude Code', cohorts: ['vibe-react-plain', 'vibe-claude-plain'] },
  cursor: { label: 'Cursor', cohorts: [], note: 'No Cursor data yet, so this uses the tells shared by every tool we have measured.' },
  other: { label: 'Something else', cohorts: [], note: 'Using the tells shared by every tool we have measured.' },
};
export const INDUSTRIES: Record<string, string> = { saas: 'SaaS', 'beauty-wellness': 'Beauty & wellness', fintech: 'Fintech' };

type Rate = { k: number; n: number; p: number };
type PatternFeature = { id: string; label: string; ref: Rate; vibe: Rate; byGenerator: Record<string, Rate> };
type Patterns = {
  features: PatternFeature[];
  alternatives: Record<string, { h1Centered: string; heroImage: string; h1SizePx: { p10: number; p50: number; p90: number } }>;
  toolFaces: Record<string, [string, number][]>;
  aiOnlyFaces?: [string, number][];
  refRaw: Record<string, any[]>;
};
const loadPatterns = (): Patterns => JSON.parse(readFileSync('data/patterns.json', 'utf8'));

// ---- Free analogues of the faces the reference sites actually use ----------
// Grouped by industry from data/datasets/ref-*.jsonl. All are variable fonts
// on Google Fonts, so off-step weights (the human tell) are available.
type Face = { name: string; axis: string; role: 'text' | 'display' | 'both'; like: string };
const POOL: Record<string, Face[]> = {
  saas: [
    { name: 'Hanken Grotesk', axis: '300..800', role: 'both', like: 'Söhne / Untitled Sans' },
    { name: 'Public Sans', axis: '300..800', role: 'text', like: 'Favorit / Diatype' },
    { name: 'Onest', axis: '300..800', role: 'both', like: 'Super Sans / Saans' },
    { name: 'Albert Sans', axis: '300..800', role: 'both', like: 'Albert Sans (used by a reference)' },
    { name: 'Urbanist', axis: '300..800', role: 'display', like: 'Eina / Mark Pro' },
    { name: 'Figtree', axis: '300..800', role: 'text', like: 'Charlie Text' },
  ],
  'beauty-wellness': [
    { name: 'Jost', axis: '300..700', role: 'both', like: 'Futura PT' },
    { name: 'Red Hat Display', axis: '300..800', role: 'display', like: 'Brown / Circular' },
    { name: 'Figtree', axis: '300..800', role: 'text', like: 'Apercu' },
    { name: 'Golos Text', axis: '400..800', role: 'text', like: 'Suisse Int’l / Akkurat' },
    { name: 'Cormorant Garamond', axis: '300..700', role: 'display', like: 'Ogg / Cambon' },
    { name: 'Newsreader', axis: '300..700', role: 'display', like: 'Rhymes / Times' },
    { name: 'Bodoni Moda', axis: '400..800', role: 'display', like: 'Diptyque / editorial serif' },
  ],
  fintech: [
    { name: 'Manrope', axis: '300..800', role: 'both', like: 'Gellix / Matter' },
    { name: 'Sora', axis: '300..800', role: 'display', like: 'Aeonik / Phonic' },
    { name: 'Onest', axis: '300..800', role: 'both', like: 'Wise Sans / Lausanne' },
    { name: 'Figtree', axis: '300..800', role: 'text', like: 'Circular' },
    { name: 'Hanken Grotesk', axis: '300..800', role: 'text', like: 'Cern / Capsule Sans' },
  ],
};

const TW_RADII = [0, 2, 4, 6, 8, 12, 16, 24, 9999];

// Seeded so "try another" gives a different, but reproducible, sample.
const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export type Tell = { id: string; label: string; toolRate: number; refRate: number; n: number };

/** Features that are tells for this tool: >=25% of its pages, >=1.5x the reference rate. */
export function toolTells(tool: string, P = loadPatterns()): Tell[] {
  const cohorts = TOOLS[tool]?.cohorts.length ? TOOLS[tool].cohorts : null;
  return P.features.map((f) => {
    const rates = cohorts ? cohorts.map((c) => f.byGenerator[c]).filter(Boolean) : [f.vibe];
    const k = rates.reduce((a, r) => a + r.k, 0), n = rates.reduce((a, r) => a + r.n, 0);
    return { id: f.id, label: f.label, toolRate: n ? k / n : 0, refRate: f.ref.p, n };
  }).filter((t) => t.toolRate >= 0.25 && (t.toolRate + 0.01) / (t.refRate + 0.01) >= 1.5)
    .sort((a, b) => b.toolRate / (b.refRate + 0.01) - a.toolRate / (a.refRate + 0.01));
}

function favouriteFaces(tool: string, P: Patterns): string[] {
  const cohorts = TOOLS[tool]?.cohorts.length ? TOOLS[tool].cohorts : Object.keys(P.toolFaces);
  const counts: Record<string, number> = {};
  for (const c of cohorts) for (const [f, n] of P.toolFaces[c] ?? []) counts[f] = (counts[f] || 0) + n;
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([f]) => f);
}

// ---- In-page: tag the elements each fix targets ---------------------------
// Plain JS string, evaluated in the page (avoids the tsx __name problem
// described in analyse.ts).
const TAG = `(() => {
  const vh = innerHeight, out = {};
  const cs = (e) => getComputedStyle(e);
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const all = [...document.querySelectorAll('body *')].filter(vis);
  const h1 = document.querySelector('h1');
  if (h1) {
    h1.setAttribute('data-sc', (h1.getAttribute('data-sc') || '') + ' h1');
    let hero = h1.parentElement;
    while (hero && hero.parentElement && hero.parentElement !== document.body &&
      hero.parentElement.getBoundingClientRect().height < vh * 1.3) hero = hero.parentElement;
    if (hero) hero.setAttribute('data-sc', (hero.getAttribute('data-sc') || '') + ' hero');
    // a pill directly above the h1
    let p = h1.previousElementSibling, hops = 0;
    while (!p && hops < 3 && h1.parentElement) { p = h1.parentElement.previousElementSibling; hops++; }
    if (p) { const r = p.getBoundingClientRect(), s = cs(p);
      if (r.height < 56 && r.width < 520 && parseFloat(s.borderRadius) >= r.height / 2 - 1)
        p.setAttribute('data-sc', (p.getAttribute('data-sc') || '') + ' pill'); }
  }
  let n = { glass: 0, card: 0, grid3: 0, grad: 0, round: 0, tracked: 0 };
  for (const e of all) {
    const s = cs(e), r = e.getBoundingClientRect(), tags = [];
    if (s.backdropFilter && s.backdropFilter !== 'none') { tags.push('glass'); n.glass++; }
    if ((s.webkitBackgroundClip === 'text' || s.backgroundClip === 'text') && s.backgroundImage !== 'none') { tags.push('grad'); n.grad++; }
    if (s.display === 'grid' && s.gridTemplateColumns.trim().split(/\\s+/).length === 3 && e.children.length >= 3) { tags.push('grid3'); n.grid3++; }
    const rad = parseFloat(s.borderRadius) || 0;
    const framed = (s.boxShadow !== 'none') || (parseFloat(s.borderTopWidth) > 0 && parseFloat(s.borderLeftWidth) > 0);
    if (framed && rad > 0 && r.width > 120 && r.width < 720 && r.height > 80 && e.textContent.trim().length > 5) { tags.push('card'); n.card++; }
    if (rad > 0 && rad < 40 && !(r.height <= 2 * rad + 1)) { tags.push('round'); n.round++; }
    if (tags.length) e.setAttribute('data-sc', ((e.getAttribute('data-sc') || '') + ' ' + tags.join(' ')).trim());
  }
  // lede: first block of own text under the h1 (same rule as the extractor)
  if (h1) {
    const hb = h1.getBoundingClientRect();
    const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    const l = all.filter((e) => e !== h1 && !h1.contains(e) && !e.contains(h1) && own(e).length >= 40 &&
      e.getBoundingClientRect().top >= hb.bottom - 2 && e.getBoundingClientRect().top - hb.bottom < 260)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
    if (l) l.setAttribute('data-sc', ((l.getAttribute('data-sc') || '') + ' lede').trim());
  }
  for (const h2 of document.querySelectorAll('h2')) {
    let p = h2.previousElementSibling, hops = 0;
    while (p && hops < 2 && !(p.textContent || '').trim()) { p = p.previousElementSibling; hops++; }
    if (p && vis(p) && (p.textContent || '').trim().length < 40 && parseFloat(cs(p).fontSize) <= 15)
      p.setAttribute('data-sc', ((p.getAttribute('data-sc') || '') + ' eyebrow').trim());
  }
  const TWW = [320, 384, 448, 512, 576, 640, 672, 768, 896, 1024, 1152, 1280, 1400, 1536];
  const widths = {};
  for (const e of all) {
    const s = cs(e), mw = Math.round(parseFloat(s.maxWidth));
    if (TWW.includes(mw)) { e.setAttribute('data-sc', ((e.getAttribute('data-sc') || '') + ' tw' + mw).trim()); widths[mw] = 1; }
    if (e.tagName === 'SECTION' || (e.parentElement && e.parentElement.tagName === 'MAIN')) e.setAttribute('data-sc', ((e.getAttribute('data-sc') || '') + ' section').trim());
    const r = e.getBoundingClientRect();
    if ((e.tagName === 'BUTTON' || e.tagName === 'A') && r.height >= 24 && r.height <= 64 && parseFloat(s.borderRadius) >= r.height / 2 - 1 && (e.textContent || '').trim().length < 40)
      e.setAttribute('data-sc', ((e.getAttribute('data-sc') || '') + ' pillbtn').trim());
  }
  // Small text letter-spaced 0.12em or wider (spaced-out labels, buttons, nav).
  let tracked = 0;
  for (const e of all) {
    const s = cs(e), fs = parseFloat(s.fontSize), ls = parseFloat(s.letterSpacing);
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (own && fs <= 15 && ls / fs >= 0.12) { e.setAttribute('data-sc', ((e.getAttribute('data-sc') || '') + ' tracked' + (fs < 13 ? ' trackedsm' : '')).trim()); tracked++; }
  }
  n.tracked = tracked;
  const bg = cs(document.body).backgroundColor;
  return { ...n, widths: Object.keys(widths).map(Number), ink: h1 ? cs(h1).color : 'rgb(0,0,0)', bodyBg: bg === 'rgba(0, 0, 0, 0)' ? 'rgb(255, 255, 255)' : bg, h1Size: h1 ? parseFloat(cs(h1).fontSize) : 0 };
})()`;

// Share of boundaries between top-level sections where the background
// changes. Claude Code pages flip at most boundaries (87% at 0.5+ against
// 21% of references, data/structure). Run before and after the patch.
const BGFLIPS = `(() => {
  const secs = [...document.querySelectorAll('[data-sc~="section"]')].filter((e) => !e.parentElement.closest('[data-sc~="section"]'))
    .filter((e) => e.getBoundingClientRect().height > 120);
  const paint = (e) => { const s = getComputedStyle(e); return s.backgroundImage !== 'none' ? s.backgroundImage.slice(0, 80) : s.backgroundColor === 'rgba(0, 0, 0, 0)' ? 'page' : s.backgroundColor; };
  const p = secs.map(paint);
  if (p.length < 3) return 0;
  let f = 0; for (let i = 1; i < p.length; i++) if (p[i] !== p[i - 1]) f++;
  return f / (p.length - 1);
})()`;
const BGFLIP_RATE = { tool: 0.87, ref: 0.21 };

export type Fix = { id: string; label: string; what: string };
export type RunResult = {
  id: string; url: string; tool: string; industry: string; seed: number; note?: string;
  tells: Tell[];
  before: { score: number; slop: number; verdict: string; scope?: string; shot: string; present: string[] };
  after: { score: number; slop: number; verdict: string; shot: string; present: string[] };
  fixes: Fix[]; copy: Fix[]; advice: Fix[]; css: string; fonts: string[];
  copyMode: CopyMode; headings: { h1: string; h2: string[] };
};

async function open(browser: Browser, url: string): Promise<Page> {
  // bypassCSP: many generated sites ship a CSP that blocks Google Fonts, which
  // would make the patched page fall back to Times and look broken.
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, bypassCSP: true });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {});
  await page.evaluate('document.fonts && document.fonts.ready').catch(() => {});
  await page.waitForTimeout(500);
  return page;
}
async function measure(page: Page, url: string): Promise<Report> {
  const facts = await page.evaluate<Omit<PageFacts, 'url'>>(
    `(() => { const __name = (f) => f; return (${collectFacts.toString()})(); })()`);
  return scoreFacts({ ...facts, url });
}
const present = (rep: Report) => FEATURES.filter((f) => f.test({ ...rep, cohort: '', tags: [] } as Row)).map((f) => f.id);

/** What the owner allows slopcheck to touch in their copy. */
export type CopyMode = 'all' | 'subtext' | 'none' | 'only';
export async function runUndo(browser: Browser, url: string, tool: string, industry: string, seed = Date.now() % 1e6, copyMode: CopyMode = 'all'): Promise<RunResult> {
  // all: style + all copy. subtext: style + copy, but headings untouched.
  // none: style only. only: copy only, no style patch.
  const copyOn = copyMode !== 'none', headsOn = copyMode === 'all' || copyMode === 'only';
  const P = loadPatterns();
  const rand = rng(seed);
  const pick = <T,>(xs: T[]): T => xs[Math.floor(rand() * xs.length)];
  const between = (a: number, b: number) => a + rand() * (b - a);
  const id = randomUUID().slice(0, 8);
  mkdirSync('data/app', { recursive: true });

  const page = await open(browser, url);
  try {
    const before = await measure(page, url);
    const beforePresent = present(before);
    const shotB = `data/app/${id}-before.jpg`;
    await page.screenshot({ path: shotB, type: 'jpeg', quality: 78 });

    const tells = toolTells(tool, P);
    const fav = favouriteFaces(tool, P);
    const pageFaces = Object.keys(before.facts.fontFamilies).map(firstFace).map((f) => f.replace(/ variable$/, ''));
    const usesFavourite = pageFaces.filter((f) => fav.includes(f));
    // Faces that appear on AI-built pages and on none of ~630 reference pages.
    const aiOnly = new Map(P.aiOnlyFaces ?? []);
    const usesAiOnly = pageFaces.filter((f) => aiOnly.has(f) && !usesFavourite.includes(f));
    const active = new Set(tells.map((t) => t.id).filter((t) => beforePresent.includes(t)));
    // A tool's favourite faces are a tell even when no generic font feature fires.
    if (usesFavourite.length) active.add('tool-faces');
    if (usesAiOnly.length) active.add('ai-faces');

    const tag = await page.evaluate<any>(TAG);
    const flipsBefore = await page.evaluate<number>(BGFLIPS);
    if (flipsBefore >= 0.5) active.add('bg-flips');
    const alt = P.alternatives[industry];
    const fixes: Fix[] = [], advice: Fix[] = [];
    let css = '';
    const fonts: string[] = [];

    // Typography: one coherent set (faces, weights, tracking, sizes) together.
    const typeTells = ['font-generic-sans', 'font-single', 'weights-round', 'tool-faces', 'ai-faces'];
    if (typeTells.some((t) => active.has(t))) {
      const pool = (POOL[industry] ?? POOL.saas).filter((f) => !fav.includes(f.name.toLowerCase()) && !pageFaces.includes(f.name.toLowerCase()));
      const display = pick(pool.filter((f) => f.role !== 'text'));
      const text = rand() < 0.35 && display.role === 'both' ? display : pick(pool.filter((f) => f.role !== 'display' && f.name !== display.name));
      const hw = Math.round(between(display.name.match(/Cormorant|Newsreader|Bodoni/) ? 380 : 520, display.name.match(/Cormorant|Newsreader|Bodoni/) ? 480 : 660) / 5) * 5;
      const bw = Math.round(between(380, 430) / 5) * 5;
      for (const f of [display, text]) if (!fonts.includes(f.name)) fonts.push(f.name);
      css += `/* Type: ${display.name} (like ${display.like}) over ${text.name} (like ${text.like}); off-step weights */\n`;
      css += `body, body * { font-family: "${text.name}", system-ui, sans-serif !important; font-weight: ${bw}; }\n`;
      css += `:is(h1, h2, h3), :is(h1, h2, h3) * { font-family: "${display.name}", "${text.name}", serif !important; font-weight: ${hw} !important; }\n`;
      css += `b, strong, button, a[class*="btn"], a[class*="button"] { font-weight: ${bw + 140} !important; }\n`;
      const why = usesFavourite.length ? `swapped ${usesFavourite.join(', ')} (a ${TOOLS[tool]?.label ?? 'tool'} favourite)`
        : usesAiOnly.length ? `swapped ${usesAiOnly.join(', ')} (found on ${usesAiOnly.map((f) => aiOnly.get(f)).join('/')} AI-built pages and on none of the ~630 reference sites)` : 'swapped the default face';
      fixes.push({ id: 'type', label: 'Typeface and weights', what: `${why} for ${display.name === text.name ? display.name + ' throughout' : display.name + ' headings over ' + text.name + ' text'}, at weights ${hw}/${bw}. Drawn from what ${INDUSTRIES[industry]} references use (${display.like}).` });
    }
    if (active.has('tracking-default')) {
      const t1 = between(-0.04, -0.018).toFixed(3), t2 = between(-0.022, -0.008).toFixed(3);
      css += `/* Tracking tuned by size */\nh1, [data-sc~="h1"] { letter-spacing: ${t1}em !important; }\nh2, h3 { letter-spacing: ${t2}em !important; }\n`;
      fixes.push({ id: 'tracking-default', label: 'Letter-spacing', what: `tightened headings to ${t1}em / ${t2}em instead of the stock value.` });
    }
    if (active.has('sizes-on-scale') && tag.h1Size) {
      const lo = Math.max(alt.h1SizePx.p10, tag.h1Size * 0.75), hi = Math.min(alt.h1SizePx.p90, tag.h1Size * 1.3);
      const h1 = +between(Math.min(lo, hi), Math.max(lo, hi)).toFixed(1);
      const ratio = between(0.5, 0.62), body = pick([15.5, 16.5, 17]);
      css += `/* Type scale off the framework steps */\nh1, [data-sc~="h1"] { font-size: ${h1}px !important; line-height: ${between(1.0, 1.1).toFixed(2)} !important; }\nh2 { font-size: ${(h1 * ratio).toFixed(1)}px !important; }\np { font-size: ${body}px; }\n`;
      fixes.push({ id: 'sizes-on-scale', label: 'Type scale', what: `headline ${h1}px (references: ${alt.h1SizePx.p10}-${alt.h1SizePx.p90}px), section heads ${(h1 * ratio).toFixed(1)}px, body ${body}px - off the preset steps.` });
    }
    if (active.has('radii-on-scale') && tag.round) {
      const refR = (P.refRaw[industry] ?? []).flatMap((r) => r.radii).map((v) => parseFloat(v)).filter((v) => v > 0 && v <= 20 && !TW_RADII.includes(v));
      const r = refR.length ? pick(refR) : pick([3, 5, 10, 14]);
      css += `/* Corner radius taken from a reference */\n[data-sc~="round"] { border-radius: ${r}px !important; }\n`;
      fixes.push({ id: 'radii-on-scale', label: 'Corner radius', what: `${r}px, a value ${INDUSTRIES[industry]} references actually use, instead of a preset step.` });
    }
    if (active.has('h1-centered')) {
      const refCentred = parseInt(alt.h1Centered) / 100;
      if (rand() > refCentred) {
        css += `/* Hero set left, as most ${industry} references do */\n[data-sc~="hero"], [data-sc~="hero"] * { text-align: left !important; }\n[data-sc~="hero"] { align-items: flex-start !important; }\n[data-sc~="hero"] > *, [data-sc~="hero"] [data-sc~="h1"] { margin-left: 0 !important; justify-content: flex-start !important; align-items: flex-start !important; }\n`;
        fixes.push({ id: 'h1-centered', label: 'Hero alignment', what: `set the hero left-aligned; only ${alt.h1Centered} of ${INDUSTRIES[industry]} references centre it.` });
      }
    }
    if (active.has('h1-gradient') && tag.grad) {
      css += `/* Solid headline ink */\n[data-sc~="grad"] { background: none !important; -webkit-text-fill-color: currentColor !important; color: inherit !important; }\n`;
      fixes.push({ id: 'h1-gradient', label: 'Gradient headline', what: 'solid ink instead of gradient-filled text.' });
    }
    if (active.has('pill-above-h1')) {
      css += `/* Pill badge becomes a plain kicker line */\n[data-sc~="pill"] { background: none !important; border: 0 !important; box-shadow: none !important; padding-left: 0 !important; border-radius: 0 !important; }\n`;
      fixes.push({ id: 'pill-above-h1', label: 'Badge above headline', what: 'turned the pill into a plain line of text.' });
    }
    if (active.has('glass') && tag.glass) {
      css += `/* Solid surfaces instead of backdrop blur */\n[data-sc~="glass"] { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; background-color: ${tag.bodyBg} !important; }\n`;
      fixes.push({ id: 'glass', label: 'Glass blur', what: 'solid surfaces instead of backdrop blur.' });
    }
    if (active.has('many-cards') && tag.card) {
      const style = pick(['rule', 'flat']);
      css += style === 'rule'
        ? `/* Cards become ruled blocks */\n[data-sc~="card"] { box-shadow: none !important; border-width: 1px 0 0 0 !important; border-radius: 0 !important; background: transparent !important; padding-left: 0 !important; padding-right: 0 !important; }\n`
        : `/* Cards lose their frames */\n[data-sc~="card"] { box-shadow: none !important; border-color: transparent !important; }\n`;
      fixes.push({ id: 'many-cards', label: 'Card stacks', what: style === 'rule' ? 'replaced framed cards with ruled blocks.' : 'removed the card frames and shadows.' });
    }
    if (active.has('three-col-grid') && tag.grid3) {
      const tpl = pick(['1.35fr 1fr 1fr', '1fr 1fr', '2fr 1fr 1fr', '1fr 1.2fr']);
      css += `/* Break the even three-up grid */\n@media (min-width: 900px) { [data-sc~="grid3"] { grid-template-columns: ${tpl} !important; } }\n`;
      fixes.push({ id: 'three-col-grid', label: 'Three-up grid', what: `columns ${tpl} instead of three equal ones.` });
    }
    if (active.has('tracked-caps') && tag.tracked) {
      css += `/* Spaced-out small capitals set as plain text */\n[data-sc~="tracked"] { letter-spacing: ${between(0, 0.02).toFixed(3)}em !important; text-transform: none !important; }\n[data-sc~="trackedsm"] { font-size: ${pick([13, 13.5, 14])}px !important; }\n`;
      fixes.push({ id: 'tracked-caps', label: 'Spaced-out capitals', what: `set ${tag.tracked} labels, buttons and nav items as normal text instead of small, widely spaced capitals; 60% of Claude Code pages do this against 8% of reference sites.` });
    }
    if (active.has('bg-flips')) {
      const ink = String(tag.ink).replace(/rgba?\(([^)]+)\)/, (_m: string, v: string) => `rgb(${v.split(',').slice(0, 3).join(',')})`);
      css += `/* One ground for the page; sections separated by a hairline, not a colour change */\n[data-sc~="section"]:not([data-sc~="hero"]) { background: ${tag.bodyBg} !important; }\n[data-sc~="section"]:not([data-sc~="hero"]) + [data-sc~="section"] { border-top: 1px solid color-mix(in srgb, ${ink} 12%, transparent) !important; }\n`;
      fixes.push({ id: 'bg-flips', label: 'Section backgrounds', what: `the background changed at ${Math.round(flipsBefore * 100)}% of section boundaries; now one ground with hairline rules. ${Math.round(BGFLIP_RATE.tool * 100)}% of Claude Code pages flip at half or more of their boundaries, against ${Math.round(BGFLIP_RATE.ref * 100)}% of references.` });
    }
    if (active.has('lucide-icons')) {
      const sw = between(1.2, 1.6).toFixed(2);
      css += `/* Lighter icon stroke than the library default */\nsvg.lucide, svg[class*="lucide"] { stroke-width: ${sw} !important; }\n`;
      fixes.push({ id: 'lucide-icons', label: 'Icons', what: `icon stroke ${sw} instead of the default 2. A different icon set would go further.` });
    }

    const R = (P.refRaw[industry] ?? []) as any[];
    const refVals = (k: string) => R.flatMap((r) => (Array.isArray(r[k]) ? r[k] : [r[k]])).filter((v) => typeof v === 'number' && Number.isFinite(v));
    if (active.has('lede-loose')) {
      const pool = refVals('ledeLH').filter((v) => v >= 1.15 && v < 1.5);
      const lh = pool.length ? pick(pool) : +between(1.3, 1.45).toFixed(2);
      css += `/* Subheading set at a reference line-height */\n[data-sc~="lede"] { line-height: ${lh} !important; }\n`;
      fixes.push({ id: 'lede-loose', label: 'Subheading spacing', what: `line-height ${lh} (a ${INDUSTRIES[industry]} reference value) instead of a loose 1.5+.` });
    }
    if (active.has('lede-grey')) {
      const mix = Math.round(between(82, 94));
      css += `/* Subheading closer to the headline ink */\n[data-sc~="lede"] { color: color-mix(in srgb, ${tag.ink} ${mix}%, ${tag.bodyBg}) !important; }\n`;
      fixes.push({ id: 'lede-grey', label: 'Grey subheading', what: `set in the headline's ink at ${mix}% instead of a separate grey; most references barely grey it.` });
    }
    if (active.has('container-tw') && tag.widths.length) {
      const pool = refVals('containers').filter((v) => v >= 880 && v <= 1440 && ![896, 1024, 1152, 1280, 1400].includes(v));
      const base = pool.length ? pick(pool) : Math.round(between(1080, 1240));
      const map = (w: number) => (w >= 880 ? base : Math.round(w * base / 1200 / 2) * 2 + 6);
      css += `/* Content widths taken off the max-w steps */\n` + tag.widths.map((w: number) => `[data-sc~="tw${w}"] { max-width: ${map(w)}px !important; }`).join('\n') + '\n';
      fixes.push({ id: 'container-tw', label: 'Content width', what: `main column ${base}px (a width a reference uses) instead of ${tag.widths.filter((w: number) => w >= 880).join('/') || tag.widths.join('/')}px preset steps; narrower columns scaled to match.` });
    }
    if (active.has('section-pad-big') || active.has('spacing-grid')) {
      const pool = refVals('sectionPad').filter((v) => v >= 40 && v <= 100);
      const top = pool.length ? pick(pool) : Math.round(between(56, 92));
      const bot = Math.round(top * between(0.8, 1.15));
      css += `/* Section rhythm from a reference, top and bottom not identical */\n[data-sc~="section"] { padding-top: ${top}px !important; padding-bottom: ${bot}px !important; }\n`;
      fixes.push({ id: 'section-pad-big', label: 'Section spacing', what: `sections padded ${top}px / ${bot}px (reference values) instead of an oversized, perfectly symmetric step.` });
    }
    if (active.has('btn-pill')) {
      const pool = refVals('btnRadius').filter((v) => v > 0 && v <= 14);
      const br = pool.length ? pick(pool) : pick([4, 6, 7, 10]);
      css += `/* Buttons with a reference corner instead of full pills */\n[data-sc~="pillbtn"] { border-radius: ${br}px !important; }\n`;
      fixes.push({ id: 'btn-pill', label: 'Button shape', what: `${br}px corners instead of full pills.` });
    }

    if (copyMode === 'only') { css = ''; fonts.length = 0; fixes.length = 0; }
    // Copy: previewed in the page, but these belong in the source.
    const copy: Fix[] = [];
    if (!copyOn) for (const t of ['hl-period', 'h2-period', 'lede-long', 'eyebrows', 'emdash', 'head-title', 'copy-rights', 'copy-counts', 'hl-long', 'copy-hedges', 'copy-how', 'copy-faq', 'copy-no-names', 'copy-no-we', 'copy-gloss', 'copy-ready', 'copy-everything']) active.delete(t);
    if (!headsOn) for (const t of ['hl-period', 'h2-period', 'head-title', 'hl-long']) active.delete(t);
    if (active.has('hl-period')) {
      const was = await page.evaluate(`(() => { const h = document.querySelector('h1'); let t, it = document.createNodeIterator(h, NodeFilter.SHOW_TEXT), last = null; while ((t = it.nextNode())) if (t.textContent.trim()) last = t; if (last && /\\.\\s*$/.test(last.textContent)) { last.textContent = last.textContent.replace(/\\.\\s*$/, ''); } return h.textContent.trim(); })()`);
      copy.push({ id: 'hl-period', label: 'Headline full stop', what: `dropped the full stop: "${String(was).slice(0, 90)}". Good sites almost never end a headline with one.` });
    }
    if (active.has('h2-period')) {
      const n = await page.evaluate<number>(`(() => { let n = 0; for (const h of document.querySelectorAll('h2')) { const it = document.createNodeIterator(h, NodeFilter.SHOW_TEXT); let t, last = null; while ((t = it.nextNode())) if (t.textContent.trim()) last = t; if (last && /\\.\\s*$/.test(last.textContent)) { last.textContent = last.textContent.replace(/\\.\\s*$/, ''); n++; } } return n; })()`);
      if (n) copy.push({ id: 'h2-period', label: 'Section heading full stops', what: `dropped the full stop from ${n} section headings.` });
    }
    if (active.has('lede-long')) {
      const r = await page.evaluate<any>(`(() => { const l = document.querySelector('[data-sc~="lede"]'); if (!l) return null; const t = l.textContent.trim().replace(/\\s+/g, ' '); const first = (t.match(/^.*?[.!?](\\s|$)/) || [t])[0].trim(); if (l.children.length === 0 && first.split(' ').length <= 22 && first.length < t.length) { l.textContent = first; return { was: t.split(' ').length, now: first.split(' ').length, text: first }; } return { was: t.split(' ').length, now: null }; })()`);
      if (r) copy.push({ id: 'lede-long', label: 'Long subheading', what: r.now ? `cut from ${r.was} to ${r.now} words by keeping the first sentence: "${r.text.slice(0, 120)}". References run about 14.` : `${r.was} words; references run about 14. Rewrite it shorter.` });
    }
    if (active.has('eyebrows')) {
      const n = await page.evaluate<number>(`(() => { const e = document.querySelectorAll('[data-sc~="eyebrow"]'); e.forEach((x) => (x.style.display = 'none')); return e.length; })()`);
      if (n) copy.push({ id: 'eyebrows', label: 'Labels above headings', what: `hid ${n} small labels above section headings; 95% of references don't use them.` });
    }
    if (active.has('tracked-caps') && tag.tracked) {
      const n = await page.evaluate<number>(`(() => { let n = 0; for (const e of document.querySelectorAll('[data-sc~="tracked"]')) { for (const t of e.childNodes) { if (t.nodeType !== 3) continue; const v = t.textContent; if (/[A-Z]{3}/.test(v) && v === v.toUpperCase() && !/^\\s*[A-Z0-9&]{2,4}\\s*$/.test(v)) { const l = v.toLowerCase(); t.textContent = l.replace(/^(\\s*)(\\S)/, (m, a, b) => a + b.toUpperCase()); n++; } } } return n; })()`);
      if (n) copy.push({ id: 'tracked-caps', label: 'Text typed in capitals', what: `${n} labels were typed in ALL CAPS in the source, not just styled; rewrote them in sentence case.` });
    }
    // Copywriting tells (bin/copy.ts). Mechanical ones are previewed in the page.
    const WALK = `const walk = (fn) => { const it = document.createNodeIterator(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.parentElement && !/^(SCRIPT|STYLE|NOSCRIPT|CODE|PRE)$/.test(n.parentElement.tagName) ? 1 : 2 }); let t; while ((t = it.nextNode())) fn(t); };`;
    if (active.has('head-title')) {
      const ex = await page.evaluate<string[]>(`(() => { const out = [];
        const sc = (s, first) => { let seen = !first; return s.replace(/(^|\\s)([^\\s]+)/g, (m, sp, w) => { if (!/[A-Za-z]/.test(w)) return m; if (!seen) { seen = true; return m; } return /^[A-Z][a-z'’]+[,:;!?]?$/.test(w) ? sp + w.toLowerCase() : m; }); };
        for (const h of document.querySelectorAll('h1, h2, h3, h4')) {
          const words = h.textContent.trim().split(/\\s+/).filter((x) => /^[A-Za-z]/.test(x) && x.length > 3);
          if (words.length < 2 || words.filter((x) => /^[A-Z]/.test(x)).length / words.length < 0.8 || h.textContent === h.textContent.toUpperCase()) continue;
          const was = h.textContent.trim().replace(/\\s+/g, ' '); let first = true;
          const it = document.createNodeIterator(h, NodeFilter.SHOW_TEXT); let t;
          while ((t = it.nextNode())) { if (!t.textContent.trim()) continue; t.textContent = sc(t.textContent, first); first = false; }
          out.push(was + ' → ' + h.textContent.trim().replace(/\\s+/g, ' '));
        } return out; })()`);
      if (ex.length) copy.push({ id: 'head-title', label: 'Title Case headings', what: `set ${ex.length} headings in sentence case, as 85% of established sites do: ${ex.slice(0, 3).map((x) => `"${x.slice(0, 80)}"`).join('; ')}. Keep capitals only on real names.` });
    }
    if (active.has('copy-rights')) {
      const n = await page.evaluate<number>(`(() => { let n = 0; ${WALK} walk((t) => { if (/all rights reserved\\.?/i.test(t.textContent)) { t.textContent = t.textContent.replace(/\\s*all rights reserved\\.?/i, ''); n++; } }); return n; })()`);
      if (n) copy.push({ id: 'copy-rights', label: '"All rights reserved"', what: 'removed "All rights reserved" from the footer. It has no legal effect and is a template line; a plain "© 2026 Company" is enough.' });
    }
    if (active.has('copy-counts')) {
      const n = await page.evaluate<number>(`(() => { const D = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }; let n = 0; ${WALK}
        walk((t) => { if (${headsOn ? 'false' : 'true'} && t.parentElement.closest('h1,h2,h3,h4')) return; const s = t.textContent.replace(/\\b(two|three|four|five|six|seven|eight|nine|ten)\\b(?= [a-z]+)/gi, (w) => { n++; return String(D[w.toLowerCase()]); }); if (s !== t.textContent) t.textContent = s; }); return n; })()`);
      if (n) copy.push({ id: 'copy-counts', label: 'Counting in words', what: `wrote ${n} counts as numerals ("Three steps" → "3 steps"). Spelling every count out ("two calls", "four principles") is a Claude habit; established sites use digits and rarely number their sections at all.` });
    }
    const pageText: string = before.facts.layout.text;
    const found = (re: RegExp) => [...new Set((pageText.match(re) || []).map((x) => x.toLowerCase()))];
    const copyAdvice: Record<string, () => string> = {
      'hl-long': () => `the headline is ${before.facts.rhythm?.headline.words} words; established sites median 5. Say the one thing, then let the subheading do the rest.`,
      'copy-hedges': () => `filler words throughout (${found(/\b(still|nothing|actually|until|just|never|anyone|someone)\b/gi).slice(0, 6).join(', ')}). It reads like an essay talking you down; cut them and state the claim.`,
      'copy-how': () => '"How it works" appears on 45% of Claude Code pages and 10% of established ones. Name the section after what actually happens (e.g. "From upload to paid invoice") or show it as a product screenshot.',
      'copy-faq': () => 'an FAQ on the landing page is a generator habit. Answer the real objections in the copy where they come up, and move the rest to a help page.',
      'copy-no-names': () => 'almost no named things: established sites name customers, integrations, people and the product itself about twice as often. Replace "teams" and "your tools" with who and what.',
      'copy-no-we': () => 'the page never says who is behind it. Established sites say "we/our" twice as often; a line about who built it and why reads as a real company.',
      'copy-gloss': () => `gloss words: ${found(/\b(crafted|curated|thoughtfully|meticulously|stunning|gorgeous|beautifully|elegant|ai-powered|ai-driven|cutting-edge|next-generation|state-of-the-art|unleash|supercharge|elevate|seamless(ly)?|effortless(ly)?)\b/gi).join(', ')}. Swap each for the concrete thing it stands in for.`,
      'copy-ready': () => 'the "Ready to…?" closing question is template copy. End on the specific next step ("Book a 15-minute demo", "Import your first invoice").',
      'copy-everything': () => '"Everything you need" / "all-in-one" claims nothing. Say the two or three things it actually does.',
    };
    for (const [t, f] of Object.entries(copyAdvice)) if (active.has(t)) copy.push({ id: t, label: tells.find((x) => x.id === t)!.label, what: f() });
    if (active.has('emdash')) copy.push({ id: 'emdash', label: 'Em-dashes', what: 'heavy em-dash use is a strong tell for this tool. Rewrite those sentences with full stops or commas.' });

    // Advice: tells CSS can't honestly fix.
    if (active.has('no-hero-image')) advice.push({ id: 'no-hero-image', label: 'No image above the fold', what: `${alt.heroImage} of ${INDUSTRIES[industry]} references show a real product shot or photo up top. Add one; slopcheck won't invent it.` });
    for (const t of ['copy-buzz', 'copy-stats', 'accent-purple', 'dark-page', 'emoji-headings', 'utility-css', 'spacing-grid', 'few-images', 'thin-footer', 'no-logo-strip', 'sparse-fold']) {
      const why: Record<string, string> = {
        'few-images': 'established sites carry a median of 39 images and video; this is the single strongest separator. Add real product shots and photos.',
        'thin-footer': 'established sites have a median of 28 footer links (product, company, resources, legal). A real footer reads as a real company.',
        'no-logo-strip': 'most established sites show who uses them. Add customer or partner logos once you have them.',
        'sparse-fold': 'established first screens hold about twice as much: nav, proof, a product image, not just a headline and a button.',
      };
      if (active.has(t)) advice.push({ id: t, label: tells.find((x) => x.id === t)!.label, what: why[t] ?? 'a tell for this tool that needs a content or code change, not a style patch.' });
    }

    // Apply and re-measure.
    if (fonts.length) {
      const q = fonts.map((f) => `family=${f.replace(/ /g, '+')}:wght@${(Object.values(POOL).flat().find((x) => x.name === f) as Face).axis}`).join('&');
      await page.addStyleTag({ url: `https://fonts.googleapis.com/css2?${q}&display=swap` }).catch(() => {});
    }
    if (css) await page.addStyleTag({ content: css });
    await page.evaluate('document.fonts && document.fonts.ready').catch(() => {});
    await page.waitForTimeout(900);
    if (fonts.length) {
      // Gradient-clipped headline text is only painted inside its own box, so
      // an italic overhang in the new face would be cut off. Widen the paint
      // box without moving the text.
      const clip = `/* Room for the new face's overhang in gradient-clipped headline text */\nh1[data-sc~="grad"], h1 [data-sc~="grad"], h1[data-sc~="grad"] * { padding-inline: 0.14em !important; margin-inline: -0.14em !important; }\n`;
      if (tag.grad) { css += clip; await page.addStyleTag({ content: clip }); }
      // A new face can set wider than the old one; never let the headline
      // run out of its box (or get clipped by an overflow-hidden parent).
      const fit = await page.evaluate<number>(`(() => { const h = document.querySelector('h1'); if (!h) return 1;
        let box = h.getBoundingClientRect().width, p = h.parentElement;
        while (p && p !== document.body) { const s = getComputedStyle(p); if (s.overflow !== 'visible' || s.overflowX !== 'visible') { box = Math.min(box, p.getBoundingClientRect().width); break; } p = p.parentElement; }
        box = Math.min(box, document.documentElement.clientWidth - 32);
        let w = 0; const it = document.createNodeIterator(h, NodeFilter.SHOW_TEXT); let t;
        while ((t = it.nextNode())) { const r = document.createRange(); r.selectNodeContents(t); for (const q of r.getClientRects()) w = Math.max(w, q.width); }
        const span = document.createRange(); span.selectNodeContents(h); const all = span.getBoundingClientRect().width;
        return Math.max(w, all) > box ? box / Math.max(w, all) : 1; })()`);
      if (fit < 1) {
        const size = await page.evaluate<number>(`parseFloat(getComputedStyle(document.querySelector('h1')).fontSize)`);
        const px = Math.floor(size * fit * 0.95);
        const extra = `/* Headline resized to fit the new face */\nh1, [data-sc~="h1"] { font-size: ${px}px !important; }\n`;
        css += extra; await page.addStyleTag({ content: extra }); await page.waitForTimeout(300);
        const tf = fixes.find((f) => f.id === 'type'); if (tf) tf.what += ` Headline set at ${px}px so it fits.`;
      }
    }
    const after = await measure(page, url);
    const shotA = `data/app/${id}-after.jpg`;
    await page.screenshot({ path: shotA, type: 'jpeg', quality: 78 });

    let afterPresent = present(after);
    // h1-gradient also fires on class names containing "gradient", which a
    // style patch can't remove. After patching, judge it on rendered pixels:
    // gradient-clipped text that is still painted.
    if (fixes.some((f) => f.id === 'h1-gradient') && after.facts.gradientTextCount === 0)
      afterPresent = afterPresent.filter((p) => p !== 'h1-gradient');
    if (usesFavourite.length && !fonts.length) afterPresent.push('tool-faces');
    if (usesFavourite.length) beforePresent.push('tool-faces');
    if (usesAiOnly.length && !fonts.length) afterPresent.push('ai-faces');
    if (usesAiOnly.length) beforePresent.push('ai-faces');
    if (flipsBefore >= 0.5) beforePresent.push('bg-flips');
    if ((await page.evaluate<number>(BGFLIPS)) >= 0.5) afterPresent.push('bg-flips');
    const tellIds = new Set([...tells.map((t) => t.id), 'tool-faces', 'ai-faces', 'bg-flips']);
    // Tell score: share of this tool's tells present, each weighted by how
    // strongly it separates the tool from good sites (log of the rate ratio).
    const w = (id: string) => { if (id === 'bg-flips') return Math.log((BGFLIP_RATE.tool + 0.01) / (BGFLIP_RATE.ref + 0.01)); const t = tells.find((x) => x.id === id); return t ? Math.log((t.toolRate + 0.01) / (t.refRate + 0.01)) : 1; };
    const totalW = tells.reduce((a, t) => a + w(t.id), 0) + (usesFavourite.length ? 1 : 0) + (usesAiOnly.length ? 1 : 0) + w('bg-flips');
    const tellScore = (ids: string[]) => Math.round(100 * ids.filter((i) => tellIds.has(i)).reduce((a, i) => a + w(i), 0) / (totalW || 1));
    return {
      id, url, tool, industry, seed, note: TOOLS[tool]?.note,
      tells: [...tells, ...(usesFavourite.length ? [{ id: 'tool-faces', label: `Uses ${TOOLS[tool]?.label ?? 'the tool'}'s favourite fonts (${usesFavourite.join(', ')})`, toolRate: NaN, refRate: NaN, n: 0 }] : []),
        ...(usesAiOnly.length ? [{ id: 'ai-faces', label: `Fonts only AI-built sites use (${usesAiOnly.join(', ')})`, toolRate: NaN, refRate: NaN, n: 0 }] : []),
        { id: 'bg-flips', label: 'Background colour changes at most section boundaries', toolRate: BGFLIP_RATE.tool, refRate: BGFLIP_RATE.ref, n: 30 }],
      before: { score: tellScore(beforePresent), slop: before.slopScore, verdict: before.verdict, scope: before.scope, shot: shotB, present: beforePresent.filter((p) => tellIds.has(p)) },
      after: { score: tellScore(afterPresent), slop: after.slopScore, verdict: after.verdict, shot: shotA, present: afterPresent.filter((p) => tellIds.has(p)) },
      fixes, copy, advice, css, fonts, copyMode,
      headings: { h1: String(before.facts.layout.h1Text || '').replace(/\s+/g, ' ').trim(), h2: (before.facts.headingText || []).map((h: string) => h.replace(/\s+/g, ' ').trim()).filter((h: string) => h && h !== String(before.facts.layout.h1Text || '').replace(/\s+/g, ' ').trim()).slice(0, 12) },
    };
  } finally {
    await page.context().close();
  }
}
