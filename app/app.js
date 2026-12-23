const $ = (id) => document.getElementById(id);
const state = { tool: null, industry: null, last: null, options: null };
const shot = (p) => '/shots/' + p.split('/').pop() + '?t=' + Date.now();

function choices(el, items, key, onPick) {
  el.innerHTML = '';
  for (const it of items) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'choice'; b.textContent = it.label;
    b.setAttribute('aria-pressed', 'false');
    b.onclick = () => {
      el.querySelectorAll('.choice').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true');
      state[key] = it.id; onPick && onPick(it);
    };
    el.appendChild(b);
  }
}

fetch('/api/options').then((r) => r.json()).then((o) => {
  state.options = o;
  choices($('tools'), o.tools, 'tool', (t) => {
    const top = t.tells.slice(0, 3).map((x) => x.label.toLowerCase()).join('; ');
    $('tool-hint').textContent = (t.note ? t.note + ' ' : '') + (top ? `Its strongest tells: ${top}.` : '');
  });
  choices($('industries'), o.industries, 'industry');
  const MODES = [
    { id: 'all', label: 'Style and copy', hint: 'Fixes the look, and previews copy changes everywhere, headings included.' },
    { id: 'subtext', label: 'Keep my headings', hint: 'Fixes the look and body copy, but never touches your headline or section headings.' },
    { id: 'none', label: 'Style only', hint: 'Fixes the look. Your words stay exactly as they are.' },
    { id: 'only', label: 'Copy only', hint: 'Leaves the design alone and only previews copy changes.' },
  ];
  choices($('copymode'), MODES, 'copyMode', (m) => ($('copymode-hint').textContent = m.hint));
  $('copymode').children[0].click();
  // Deep link: /?url=...&tool=...&industry=... runs straight away.
  const q = new URLSearchParams(location.search);
  if (q.get('url')) {
    $('url').value = q.get('url');
    for (const [el, key] of [['tools', 'tool'], ['industries', 'industry']]) {
      const i = (key === 'tool' ? o.tools : o.industries).findIndex((x) => x.id === q.get(key));
      if (i >= 0) $(el).children[i].click();
    }
    run(q.get('seed') ? Number(q.get('seed')) : undefined);
  }
});

async function run(seed) {
  let url = $('url').value.trim();
  // Accept a bare domain like kestiny.com: add https:// for them.
  if (url && !/^https?:\/\//i.test(url)) { url = 'https://' + url; $('url').value = url; }
  if (!state.tool || !state.industry) { $('status').textContent = 'Pick a tool and an industry first.'; return; }
  $('status').textContent = 'Loading your page, measuring it, rewriting it… about 15 seconds.';
  document.querySelector('.go').disabled = true;
  try {
    const r = await fetch('/api/run', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url, tool: state.tool, industry: state.industry, seed, copyMode: state.copyMode }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || 'Something went wrong.');
    state.last = d; render(d); $('status').textContent = '';
  } catch (e) {
    $('status').textContent = e.message;
  } finally {
    document.querySelector('.go').disabled = false;
  }
}

function render(d) {
  $('result').hidden = false;
  $('s-before').textContent = d.before.score;
  $('s-after').textContent = d.after.score;
  const b = d.before.present.length, a = d.after.present.length;
  $('score-what').textContent = `How much of ${toolLabel(d.tool)}'s fingerprint is on the page, 0 to 100, weighted by how strongly each tell sets it apart from good sites.`;
  $('tells-count').textContent = `${b} tells before, ${a} after.` + (d.before.scope === 'plain-css' ? ' No general slop score: the page is plain CSS, where the scale tests do not apply.' : ` General slop score ${d.before.slop} → ${d.after.slop}.`);
  $('img-before').src = shot(d.before.shot);
  $('img-after').src = shot(d.after.shot);

  const tells = $('tells'); tells.innerHTML = '';
  for (const t of d.tells.filter((t) => d.before.present.includes(t.id))) {
    const li = document.createElement('li');
    if (!d.after.present.includes(t.id)) li.className = 'gone';
    li.textContent = t.label;
    if (t.n) {
      const s = document.createElement('span'); s.className = 'rate';
      s.textContent = `${Math.round(t.toolRate * 100)}% of ${toolLabel(d.tool)} sites, ${Math.round(t.refRate * 100)}% of good ones`;
      li.appendChild(s);
    }
    tells.appendChild(li);
  }
  if (!tells.children.length) tells.innerHTML = '<li>None of this tool\'s known tells showed up.</li>';

  list($('fixes'), d.fixes, 'Nothing to change automatically.');
  $('copy-wrap').hidden = !(d.copy || []).length;
  list($('copyfix'), d.copy || []);
  $('advice-wrap').hidden = !d.advice.length;
  list($('advice'), d.advice);
  $('css').textContent = d.css || '/* no patch */';
  const sel = $('rw-line'); sel.innerHTML = '';
  [d.headings?.h1 ? ['headline', d.headings.h1] : null, ...(d.headings?.h2 || []).map((h) => ['heading', h])].filter(Boolean).forEach(([kind, h]) => {
    const o = document.createElement('option'); o.value = h; o.dataset.kind = kind; o.textContent = (kind === 'headline' ? 'Headline: ' : 'Section: ') + h; sel.appendChild(o);
  });
  $('rw-out-wrap').hidden = true; $('rw-status').textContent = '';
  $('result').scrollIntoView({ behavior: 'smooth' });
}
const toolLabel = (id) => state.options.tools.find((t) => t.id === id)?.label ?? id;
function list(el, items, empty) {
  el.innerHTML = '';
  for (const f of items) {
    const li = document.createElement('li');
    const b = document.createElement('b'); b.textContent = f.label;
    li.append(b, document.createTextNode(f.what));
    el.appendChild(li);
  }
  if (!items.length && empty) el.innerHTML = `<li>${empty}</li>`;
}

// Before/after slider
$('slider').addEventListener('input', (e) => {
  const v = e.target.value;
  $('before-wrap').style.width = v + '%';
  $('before-wrap').style.setProperty('--w', v);
  $('handle').style.left = v + '%';
});
$('before-wrap').style.setProperty('--w', 50);

$('run').addEventListener('submit', (e) => { e.preventDefault(); run(); });
$('again').onclick = () => run(Math.floor(Math.random() * 1e6));
$('copy').onclick = () => navigator.clipboard.writeText(state.last?.css || '').then(() => { $('copy').textContent = 'Copied'; setTimeout(() => ($('copy').textContent = 'Copy the CSS'), 1500); });

// ---- Undo demo: slopcheck takes its own maker's fingerprint out ------------
// Rates are Claude Code's, from data/patterns.json. The fixes and the 50 -> 32
// score are exactly what runUndo() produced on this page (claude-code, saas, seed 7).
const STEPS = [
  { tell: 'period', cls: ['f-period'],
    hit: 'Headline ends in a full stop. 100% of Claude Code pages, 22% of established sites.',
    done: 'Full stop dropped' },
  { tell: 'lede', cls: ['f-lede'],
    hit: 'Subheading: line-height 1.55, greyed out. 100% / 83% of Claude Code pages; established sites sit nearer 1.4 and near-black.',
    done: 'Line-height 1.4, 87% ink' },
  { tell: 'pills', cls: ['f-pills'],
    hit: 'Pill-shaped buttons. 57% of Claude Code pages, 33% of established sites.',
    done: '12px corners, a value established sites use' },
  { tell: 'font', cls: ['f-font'], swap: true,
    hit: 'Fraunces + Instrument Sans + IBM Plex Mono: the trio Claude Code reaches for.',
    done: 'Hanken Grotesk at 655 / 415, sampled from SaaS references' },
  { tell: 'glass', cls: ['f-glass'],
    hit: 'Frosted-glass header (backdrop blur). 87% of Claude Code pages.',
    done: 'Solid header' },
];
// What slopcheck's engine leaves, verbatim from its run on this page. It won't
// invent content, so these are the owner's job.
const NEW_H1 = 'The finishing pass for AI-built sites';
const OLD_H1 = document.querySelector('h1 > span').textContent;
const OWNER_SCORE = 29;
// /?copy=owner renders the page with the owner's headline, for measuring.
if (new URLSearchParams(location.search).get('copy') === 'owner') document.querySelector('h1 > span').textContent = NEW_H1;
const LEFT = [
  ['Headline runs 10 words', 'established sites median 5. Say the one thing.', 'h1'],
  ['Subheading runs 35 words', 'established sites run about 14.'],
  ['No image above the fold', '97% of Claude Code pages; 86% of SaaS sites show the product.'],
  ['Under 8 images on the page', 'established sites median 39.'],
  ['Thin footer', 'established sites median 28 links: product, company, resources, legal.'],
  ['No customer logos', 'most established sites show who uses them.'],
  ['Sparse first screen', 'established first screens hold about twice as much.'],
];
const sleep = (ms) => new Promise((r) => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms));
const markers = {};
let leftover;

function placeMarker(el, text) {
  const m = document.createElement('div');
  m.className = 'marker'; m.textContent = text;
  document.body.appendChild(m);
  const r = el.getBoundingClientRect();
  const left = Math.min(r.right + 20, innerWidth - 320);
  m.style.left = Math.max(16, left) + 'px';
  m.style.top = (r.top + scrollY + (left < r.right ? r.height + 10 : 0)) + 'px';
  return m;
}
function countTo(n) {
  const el = $('fp-n'), from = +el.textContent, t0 = performance.now();
  const tick = (t) => {
    const k = Math.min(1, (t - t0) / 600);
    el.textContent = Math.round(from + (n - from) * (1 - (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
async function collapse(el, fn) {
  const h0 = el.offsetHeight;
  fn();
  const h1 = el.offsetHeight;
  el.style.height = h0 + 'px'; el.style.overflow = 'hidden'; el.style.transition = 'height .5s ease';
  el.offsetHeight; el.style.height = h1 + 'px';
  await sleep(520);
  el.style.height = el.style.overflow = el.style.transition = '';
}

async function glitch(ms, atPeak) {
  const root = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { atPeak(); return; }
  const disp = document.getElementById('unai-disp'), noise = document.getElementById('unai-noise');
  const parts = [...document.querySelectorAll('h1, .lede, .demo, .panel, .top')];
  let flash = document.querySelector('.glitch-flash');
  if (!flash) { flash = document.createElement('div'); flash.className = 'glitch-flash'; document.body.appendChild(flash); }
  root.classList.add('glitching', 'rgb');
  const t0 = performance.now(); let fired = false;
  await new Promise((done) => {
    const frame = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      const env = Math.sin(Math.PI * k) ** 1.5;              // 0 -> 1 -> 0
      const jitter = Math.random() < 0.35 ? 1.8 : 1;          // occasional hard spikes
      disp.setAttribute('scale', (env * 70 * jitter).toFixed(1));
      noise.setAttribute('seed', String((t / 40) | 0));       // flicker
      noise.setAttribute('baseFrequency', `0.002 ${(0.2 + Math.random() * 0.4).toFixed(3)}`);
      root.style.setProperty('--rgb', (env * 7 * jitter).toFixed(1));
      for (const p of parts) p.style.transform = Math.random() < env * 0.6 ? `translateX(${((Math.random() - 0.5) * 40 * env).toFixed(1)}px)` : '';
      document.body.style.opacity = String(1 - env * 0.25 * Math.random());
      if (!fired && k >= 0.5) { fired = true; atPeak(); }
      if (k < 1) requestAnimationFrame(frame); else done();
    };
    requestAnimationFrame(frame);
  });
  disp.setAttribute('scale', '0'); root.style.removeProperty('--rgb');
  parts.forEach((p) => (p.style.transform = '')); document.body.style.opacity = '';
  root.classList.remove('glitching', 'rgb');
}

async function undoDemo() {
  const root = document.documentElement, btn = $('undo');
  btn.disabled = true;
  scrollTo({ top: 0, behavior: 'smooth' });
  $('fingerprint').classList.add('on');
  $('demo-note').textContent = 'Scanning for Claude Code\'s tells…';

  // 1. Scan: the beam sweeps down, each tell lights up as it passes.
  root.classList.add('scan');
  document.querySelector('.beam').classList.add('run');
  for (const s of STEPS) {
    const el = document.querySelector(`[data-tell="${s.tell}"]`);
    setTimeout(() => { el.classList.add('hit'); markers[s.tell] = placeMarker(el, s.hit); requestAnimationFrame(() => markers[s.tell].classList.add('on')); },
      Math.max(150, el.getBoundingClientRect().top / innerHeight * 1300));
  }
  await sleep(2200);
  $('demo-note').textContent = 'Un-AI-ing…';
  for (const m of Object.values(markers)) m.classList.remove('on');

  // 2. Glitch: displacement noise + RGB split + slice jitter ramp up, every
  //    fix lands at the peak, then the noise drains and the page re-forms.
  await glitch(1700, () => {
    for (const s of STEPS) root.classList.add(...s.cls);
    document.querySelectorAll('[data-tell]').forEach((e) => e.classList.remove('hit'));
    countTo(32); $('fp-tells').textContent = '7 tells left on this page';
  });

  // 3. What's left is honest: the engine fixes style, not missing content.
  leftover = document.createElement('div');
  leftover.className = 'leftover';
  leftover.innerHTML = '<p class="leftover-h">Left for the owner: slopcheck won\'t invent content</p><ul>' +
    LEFT.map(([t, w, k]) => `<li${k ? ` data-left="${k}"` : ''}><b>${t}</b> ${w}${k === 'h1' ? ` <button type="button" class="ghost small" id="use-h1">Use the headline checker's pick</button>` : ''}</li>`).join('') + '</ul>';
  document.querySelector('.demo').after(leftover);
  requestAnimationFrame(() => leftover.classList.add('on'));
  $('use-h1').onclick = ownerHeadline;
  root.classList.remove('scan');
  $('demo-note').textContent = '13 tells down to 7. The style habits are gone; what\'s left is content only you can add.';
  await sleep(600);
  document.querySelectorAll('[data-tell]').forEach((e) => e.classList.remove('hit', 'done'));
  btn.textContent = 'Show the original'; btn.disabled = false; btn.onclick = resetDemo;
}
// The owner takes one piece of advice: the headline checker's top pick
// (shape 99, meaning 98 vs Claude Code). Score re-measured by runUndo on
// /?copy=owner: 32 -> 29, 7 -> 6 tells.
async function ownerHeadline() {
  const h1 = document.querySelector('h1 > span');
  await glitch(900, () => { h1.textContent = NEW_H1; countTo(OWNER_SCORE); $('fp-tells').textContent = '6 tells left on this page'; });
  const li = document.querySelector('[data-left="h1"]');
  li.innerHTML = `<b>Headline: fixed by the owner</b> picked from 3 options the headline checker scored (99th percentile vs established headings).`;
  li.classList.add('fixed');
}
function resetDemo() {
  document.querySelector('h1 > span').textContent = OLD_H1;
  const root = document.documentElement;
  root.classList.remove('f-period', 'f-lede', 'f-pills', 'f-font', 'f-glass', 'scan');
  document.querySelectorAll('.leftover').forEach((m) => m.remove());
  document.querySelectorAll('[data-tell]').forEach((e) => e.classList.remove('hit', 'done'));
  document.querySelectorAll('.marker').forEach((m) => m.remove());
  document.querySelector('.beam').classList.remove('run');
  $('fingerprint').classList.remove('on'); $('fp-n').textContent = '50'; $('fp-tells').textContent = '13 tells on this page';
  $('demo-note').textContent = 'This page was built by Claude Code. Watch slopcheck take its own maker\'s habits out.';
  const btn = $('undo'); btn.textContent = 'Undo this page\'s fingerprint'; btn.onclick = undoDemo;
}
$('undo').onclick = undoDemo;

// ---- Rewrite one line ------------------------------------------------------
$('rw-go').onclick = async () => {
  const opt = $('rw-line').selectedOptions[0];
  const what = $('rw-what').value.trim(), who = $('rw-who').value.trim();
  if (!opt || !what || !who) { $('rw-status').textContent = 'Pick a line and fill in what it is and who it\'s for.'; return; }
  $('rw-status').textContent = 'Writing and scoring options… a few seconds.'; $('rw-go').disabled = true;
  try {
    const r = await fetch('/api/headline', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
      current: opt.value, kind: opt.dataset.kind, what, who, outcome: $('rw-out').value.trim(), name: $('rw-name').value.trim(), tool: state.last?.tool || state.tool }) });
    const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Something went wrong.');
    const c = d.current;
    $('rw-current').innerHTML = '';
    $('rw-current').append(Object.assign(document.createElement('b'), { textContent: `Now: ${c.score}` }), ` "${c.text}"` +
      (c.flags.length ? `. Flags: ${c.flags.map((f) => `${f.label} (${f.tool}% of ${toolLabel(state.last?.tool || state.tool)}, ${f.ref}% of established)`).join('; ')}` : ''));
    const ol = $('rw-options'); ol.innerHTML = '';
    for (const o of d.options) {
      const li = document.createElement('li');
      const t = Object.assign(document.createElement('span'), { className: 'rw-text', textContent: o.text });
      const sc = Object.assign(document.createElement('span'), { className: 'rw-score', textContent: o.score });
      const meta = Object.assign(document.createElement('span'), { className: 'rate', textContent: `built like established: ${o.shape} · sounds established: ${o.meaning}` + (o.nearest.length ? ` · closest real: "${o.nearest[0]}"` : '') });
      const cp = Object.assign(document.createElement('button'), { type: 'button', className: 'ghost small', textContent: 'Copy' });
      cp.onclick = () => navigator.clipboard.writeText(o.text).then(() => { cp.textContent = 'Copied'; setTimeout(() => (cp.textContent = 'Copy'), 1200); });
      li.append(sc, t, cp, meta); ol.appendChild(li);
    }
    $('rw-out-wrap').hidden = false; $('rw-status').textContent = `${d.considered} options scored, best 3 from different directions.`;
  } catch (e) { $('rw-status').textContent = e.message; }
  finally { $('rw-go').disabled = false; }
};
