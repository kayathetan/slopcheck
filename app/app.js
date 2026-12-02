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
  const url = $('url').value.trim();
  if (!state.tool || !state.industry) { $('status').textContent = 'Pick a tool and an industry first.'; return; }
  $('status').textContent = 'Loading your page, measuring it, rewriting it… about 15 seconds.';
  document.querySelector('.go').disabled = true;
  try {
    const r = await fetch('/api/run', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url, tool: state.tool, industry: state.industry, seed }) });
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
  $('tells-count').textContent = `${b} tells before, ${a} after. General slop score ${d.before.slop} → ${d.after.slop}.`;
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
