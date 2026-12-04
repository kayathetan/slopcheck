import { existsSync, readFileSync } from 'node:fs';
import type { Browser } from 'playwright';
import { embedder } from './embed.js';

/**
 * Headline and heading checker.
 *
 * Two independent checks, both learned from ~6,000 real headings
 * (bin/headlines.ts builds the model):
 *   shape   - structural habits (length, full stop, "X that Y", "The X for Y",
 *             Title Case...) scored by naive Bayes, established vs the tool.
 *   meaning - a logistic regression on sentence embeddings, established vs
 *             the tool. Catches lines that are built right but sound generated.
 * Scores are percentiles among established headings: 90 means the line looks
 * more established than 90% of real ones. Neither check knows whether a line
 * converts; that needs people or an A/B test.
 */

export type Group = 'claude' | 'builders';
type ShapeTable = Record<string, { ref: number; claude: number; builders: number }>;
export type HeadlineModel = {
  built: string;
  n: Record<string, number>;
  shape: { headline: ShapeTable; heading: ShapeTable };
  shapeRef: Record<'headline' | 'heading', Record<Group, number[]>>;
  meaning: Record<Group, { w: number[]; b: number }>;
  meaningRef: Record<Group, number[]>;
};

const VERB = /^(get|start|build|create|discover|find|make|grow|join|turn|take|meet|see|try|book|explore|unlock|transform|elevate|experience|simplify|manage|track|stop|launch|ship|save|move|send|run|bring|put|keep|know|read|bill|plan|automate|scale|sell|hire|write|design|code|deploy|test|focus|spend|invest|check|help|give|go|power|connect|organize|organise|understand|undo|fix|remove|strip|catch|spot|clean|swap|lose)\b/i;
const words = (h: string) => h.trim().split(/\s+/).length;
export const SHAPES: { id: string; label: string; f: (h: string) => boolean }[] = [
  { id: 'len-short', label: '1–4 words', f: (h) => words(h) <= 4 },
  { id: 'len-mid', label: '5–6 words', f: (h) => words(h) >= 5 && words(h) <= 6 },
  { id: 'len-7', label: '7–8 words', f: (h) => words(h) >= 7 && words(h) <= 8 },
  { id: 'len-long', label: '9+ words', f: (h) => words(h) >= 9 },
  { id: 'period', label: 'ends in a full stop', f: (h) => /[^.]\.$/.test(h.trim()) },
  { id: 'two-sent', label: 'two sentences', f: (h) => /[.!?]\s*\S/.test(h.trim().replace(/[.!?]$/, '')) },
  { id: 'not-y', label: '"X, not Y" contrast', f: (h) => /,\s*not\b|\.\s*not\b/i.test(h) },
  { id: 'that-y', label: '"X that Y" clause', f: (h) => /^\S+(\s\S+)?\s(that|which|who)\b/i.test(h) },
  { id: 'know', label: 'opens with "Know"', f: (h) => /^know\b/i.test(h) },
  { id: 'number', label: 'has a number', f: (h) => /\d|\b(two|three|four|five|six|seven|eight|nine|ten|twelve|forty)\b/i.test(h) },
  { id: 'the', label: 'opens with "The"', f: (h) => /^the\b/i.test(h) },
  { id: 'for', label: '"X for Y"', f: (h) => /\bfor\b/i.test(h) },
  { id: 'category', label: 'names a category (platform, app, tool…)', f: (h) => /\b(platform|app|tool|tools|software|infrastructure|editor|api|crm|workspace|suite|engine|os|system|solution|solutions|check|pass)\b/i.test(h) },
  { id: 'verb', label: 'opens with a verb', f: (h) => VERB.test(h) },
  { id: 'ai', label: 'mentions AI', f: (h) => /\bAI\b/.test(h) },
  { id: 'title', label: 'Title Case', f: (h) => { const w = h.split(/\s+/).filter((x) => /^[A-Za-z]/.test(x) && x.length > 3); return w.length >= 2 && w.filter((x) => /^[A-Z]/.test(x)).length / w.length >= 0.8; } },
  { id: 'you', label: 'says your/you', f: (h) => /\byour?\b/i.test(h) },
  { id: 'comma', label: 'has a comma', f: (h) => h.includes(',') },
];

export const shapeLLR = (h: string, t: ShapeTable, g: Group) =>
  SHAPES.reduce((a, s) => { const p = t[s.id]; const y = s.f(h); return a + Math.log(y ? p.ref / p[g] : (1 - p.ref) / (1 - p[g])); }, 0);
export const meaningP = (v: number[], m: { w: number[]; b: number }) => 1 / (1 + Math.exp(-(m.b + v.reduce((a, x, i) => a + x * m.w[i], 0))));
const pct = (sorted: number[], x: number) => { let lo = 0, hi = sorted.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid] <= x) lo = mid + 1; else hi = mid; } return Math.round(100 * lo / sorted.length); };

let MODEL: HeadlineModel | null = null;
let REFS: { h: string; v: number[] }[] | null = null;
export const loadModel = () => (MODEL ??= JSON.parse(readFileSync('data/headline-model.json', 'utf8')));
// Established headings for "closest real lines". Local only: never committed.
const loadRefs = () => (REFS ??= existsSync('data/headlines/refs.json') ? JSON.parse(readFileSync('data/headlines/refs.json', 'utf8')) : []);

export type Scored = {
  text: string; score: number; shape: number; meaning: number;
  flags: { label: string; ref: number; tool: number }[]; nearest: string[];
};

/** Which shapes on this line are much more the tool's habit than established sites'. */
function flags(h: string, t: ShapeTable, g: Group) {
  return SHAPES.filter((s) => s.f(h) && t[s.id][g] >= 1.6 * t[s.id].ref && t[s.id][g] >= 0.08)
    .map((s) => ({ label: s.label, ref: Math.round(100 * t[s.id].ref), tool: Math.round(100 * t[s.id][g]) }));
}

export async function scoreLines(browser: Browser, lines: string[], g: Group, kind: 'headline' | 'heading' = 'headline'): Promise<Scored[]> {
  const M = loadModel();
  const E = await embedder(browser);
  try {
    const V = await E.embed(lines);
    const refs = loadRefs();
    return lines.map((text, i) => {
      const shape = pct(M.shapeRef[kind][g], shapeLLR(text, M.shape[kind], g));
      const meaning = pct(M.meaningRef[g], meaningP(V[i], M.meaning[g]));
      const nearest = refs.length ? refs.map((r) => [r.v.reduce((a, x, j) => a + x * V[i][j], 0), r.h] as [number, string]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, h]) => h) : [];
      return { text, shape, meaning, score: Math.round((shape + meaning) / 2), flags: flags(text, M.shape[kind], g), nearest };
    });
  } finally { await E.close(); }
}

// ---- Candidate generation ------------------------------------------------
// Fills the shapes established headlines use most ("The X for Y", "X for Y",
// "Built for Y", verb + object) with the owner's own words. If an Anthropic
// key is set, Claude writes extra candidates; either way, the checks above
// pick the top 3, so the data decides, not the writer.
export type Brief = { what: string; who: string; outcome?: string; name?: string };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const art = (s: string) => (/^[aeiou]/i.test(s) ? 'An' : 'A');
// Each candidate carries its family, so the top 3 are three directions.
export type Cand = { text: string; fam: string };
export function templates(b: Brief, kind: 'headline' | 'heading'): Cand[] {
  const what = b.what.trim().replace(/^(the|a|an)\s+/i, '').replace(/[.!?]$/, ''), who = b.who.trim().replace(/[.!?]$/, '');
  const out = b.outcome?.trim().replace(/[.!?]$/, ''), name = b.name?.trim();
  const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
  const c: Cand[] = [];
  const add = (fam: string, ...xs: string[]) => xs.forEach((text) => c.push({ text, fam }));
  add('category', `The ${what} for ${who}`, `${cap(what)} for ${who}`, `${art(what)} ${what} for ${who}`, `The ${what} built for ${who}`, `${cap(what)} built for ${who}`);
  add('audience', `Built for ${who}`, `Made for ${who}`);
  if (out) add('outcome', cap(out), ...(words(out) <= 4 ? [`${cap(out)} for ${who}`, `${cap(out)}, built for ${who}`] : []), `The fastest way to ${low(out)}`, `${cap(what)} that helps you ${low(out)}`, `${cap(out)} with ${art(what).toLowerCase()} ${what}`);
  if (name) add('name', `Meet ${name}`, `Meet ${name}, the ${what} for ${who}`, `${name}: the ${what} for ${who}`, `${name} is the ${what} for ${who}`, ...(out ? [`${name}: ${low(out)}`] : []));
  if (kind === 'heading') add('section', `How ${name ?? 'it'} works for ${who}`, `Why ${who} choose ${name ?? 'us'}`, `What you get`, `Built for how ${who} work`);
  const seen = new Set<string>();
  return c.map((x) => ({ ...x, text: x.text.replace(/\s+/g, ' ').trim() })).filter((x) => x.text.length > 3 && words(x.text) <= 10 && !seen.has(x.text) && seen.add(x.text));
}

async function claudeCandidates(b: Brief, current: string, kind: string): Promise<string[]> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return [];
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-haiku-5-5', max_tokens: 600,
        messages: [{ role: 'user', content: `Write 15 alternative website ${kind}s, one per line, no numbering, no quotes. Product: ${b.what}. For: ${b.who}.${b.outcome ? ' Outcome: ' + b.outcome + '.' : ''}${b.name ? ' Name: ' + b.name + '.' : ''} Current ${kind}: "${current}". Vary the structure. Plain, specific, sentence case.` }],
      }),
    });
    const d: any = await r.json();
    return String(d.content?.[0]?.text ?? '').split('\n').map((s) => s.replace(/^[-*\d.)\s]+/, '').replace(/^["“]|["”]$/g, '').trim()).filter((s) => s && words(s) <= 12);
  } catch { return []; }
}

export async function suggest(browser: Browser, current: string, b: Brief, g: Group, kind: 'headline' | 'heading' = 'headline') {
  // Guards the scores can't see: a line must say what the thing is or does
  // (vague "Built for teams" scores well on shape but tells a stranger
  // nothing), and must not repeat a content word ("Built for AI-built sites").
  const key = (s: string) => (s.toLowerCase().match(/[a-z]{4,}/g) || []);
  const anchors = new Set([...key(b.what), ...key(b.outcome ?? ''), ...key(b.name ?? '')]);
  const says = (x: string) => key(x).some((w) => anchors.has(w));
  const repeats = (x: string) => { const w = (x.toLowerCase().match(/[a-z]{4,}/g) || []).map((t) => t.replace(/s$/, '')); return new Set(w).size < w.length || /\bbuilt\b.*\bbuilt\b/i.test(x.replace(/-/g, ' ')); };
  const cands = [...templates(b, kind), ...(await claudeCandidates(b, current, kind)).map((text) => ({ text, fam: 'claude' }))]
    .filter((x, i, a) => a.findIndex((y) => y.text === x.text) === i && x.text.toLowerCase() !== current.toLowerCase() && says(x.text) && !repeats(x.text));
  const fam = new Map(cands.map((x) => [x.text, x.fam]));
  const pool = cands.map((x) => x.text);
  const scored = await scoreLines(browser, [current, ...pool], g, kind);
  const [cur, ...rest] = scored;
  rest.sort((a, b2) => b2.score - a.score || a.text.length - b2.text.length);
  // Three different directions, not three variants of one template.
  const picked: Scored[] = [];
  // Best line from each family first; fill up with the next best if fewer than 3 families.
  for (const o of rest) if (picked.length < 3 && !picked.some((p) => fam.get(p.text) === fam.get(o.text))) picked.push(o);
  for (const o of rest) if (picked.length < 3 && !picked.includes(o)) picked.push(o);
  picked.sort((a, b2) => b2.score - a.score);
  return { current: cur, options: picked, considered: rest.length, writer: process.env.ANTHROPIC_API_KEY ? 'templates + Claude' : 'templates' };
}
