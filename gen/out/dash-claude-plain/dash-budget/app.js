(() => {
  'use strict';

  const STORE = 'dash-budget-v1';
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const money0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
  const shortMonth = new Intl.DateTimeFormat('en-US', { month: 'short' });
  const dayFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const SVGNS = 'http://www.w3.org/2000/svg';

  const $ = (s) => document.querySelector(s);
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
  const monthKey = (y, m) => `${y}-${pad(m + 1)}`;
  const daysIn = (y, m) => new Date(y, m + 1, 0).getDate();
  const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const uid = () => Math.random().toString(36).slice(2, 10);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- Sample data ----------

  const DEFAULT_CATEGORIES = [
    { id: 'housing', name: 'Housing', color: '#2f6f5e', budget: 1700 },
    { id: 'groceries', name: 'Groceries', color: '#5b8fb9', budget: 600 },
    { id: 'dining', name: 'Dining out', color: '#c4a35a', budget: 300 },
    { id: 'transport', name: 'Transport', color: '#8a6fb0', budget: 250 },
    { id: 'utilities', name: 'Utilities', color: '#6aa384', budget: 200 },
    { id: 'shopping', name: 'Shopping', color: '#c9735b', budget: 250 },
    { id: 'fun', name: 'Entertainment', color: '#d39bb0', budget: 150 },
    { id: 'health', name: 'Health', color: '#7f8c99', budget: 100 },
  ];

  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sampleData() {
    const r = rng(7);
    const between = (a, b) => Math.round((a + r() * (b - a)) * 100) / 100;
    const pick = (arr) => arr[Math.floor(r() * arr.length)];
    const now = new Date();
    const tx = [];

    const names = {
      groceries: ['Trader Joe\'s', 'Safeway', 'Farmers market', 'Costco', 'Whole Foods'],
      dining: ['Pho Saigon', 'Blue Bottle', 'Taqueria El Sol', 'Pizza night', 'Sushi lunch', 'Brunch'],
      transport: ['Gas', 'Transit card', 'Rideshare', 'Parking'],
      shopping: ['Amazon', 'Hardware store', 'Target', 'Bookshop', 'Running shoes'],
      fun: ['Movie tickets', 'Concert', 'Streaming', 'Bowling'],
      health: ['Pharmacy', 'Copay', 'Gym drop-in'],
    };
    const counts = { groceries: [6, 9, 35, 130], dining: [5, 10, 12, 65], transport: [6, 10, 8, 55], shopping: [2, 5, 18, 120], fun: [2, 4, 12, 70], health: [0, 2, 15, 60] };

    for (let off = -6; off <= 0; off++) {
      const d = new Date(now.getFullYear(), now.getMonth() + off, 1);
      const y = d.getFullYear(), m = d.getMonth();
      const last = off === 0 ? now.getDate() : daysIn(y, m);
      const add = (day, desc, cat, amount, type = 'expense') => {
        if (day <= last) tx.push({ id: uid(), date: ymd(y, m, day), desc, cat, amount, type });
      };

      add(1, 'Paycheck', 'income', 2600, 'income');
      add(15, 'Paycheck', 'income', 2600, 'income');
      if (r() < 0.35) add(Math.ceil(r() * 25), 'Freelance invoice', 'income', between(300, 900), 'income');

      add(1, 'Rent', 'housing', 1650);
      add(5, 'Renter\'s insurance', 'housing', 18);
      add(8, 'Electric', 'utilities', between(55, 120));
      add(12, 'Internet', 'utilities', 65);
      add(20, 'Phone', 'utilities', 45);
      add(3, 'Streaming', 'fun', 15.99);

      for (const [cat, [lo, hi, amin, amax]] of Object.entries(counts)) {
        const n = lo + Math.floor(r() * (hi - lo + 1));
        for (let i = 0; i < n; i++) {
          add(1 + Math.floor(r() * daysIn(y, m)), pick(names[cat]), cat, between(amin, amax));
        }
      }
    }
    return { categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })), tx };
  }

  // ---------- State ----------

  function load() {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const s = JSON.parse(raw);
        if (Array.isArray(s.categories) && Array.isArray(s.tx)) return s;
      }
    } catch (_) { /* fall through to sample data */ }
    return sampleData();
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (_) { /* storage unavailable */ }
  }

  let state = load();
  save();
  const now = new Date();
  let view = { y: now.getFullYear(), m: now.getMonth() };

  const catById = () => Object.fromEntries(state.categories.map((c) => [c.id, c]));
  const totalBudget = () => state.categories.reduce((a, c) => a + Number(c.budget || 0), 0);
  const txInMonth = (y, m) => { const k = monthKey(y, m); return state.tx.filter((t) => t.date.startsWith(k)); };

  // ---------- SVG helpers ----------

  function el(name, attrs = {}, parent) {
    const n = document.createElementNS(SVGNS, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  }
  function niceMax(v) {
    if (v <= 0) return 100;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    for (const s of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (s * p >= v) return s * p;
    return 10 * p;
  }
  const tip = $('#tip');
  function bindTip(node, html) {
    node.addEventListener('mousemove', (e) => {
      tip.innerHTML = html; tip.hidden = false;
      tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px';
    });
    node.addEventListener('mouseleave', () => { tip.hidden = true; });
  }

  // ---------- Render ----------

  function render() {
    const { y, m } = view;
    $('#month-label').textContent = monthFmt.format(new Date(y, m, 1));
    const isCurrent = y === now.getFullYear() && m === now.getMonth();
    const isFuture = new Date(y, m, 1) > now;
    $('#next').disabled = isCurrent || isFuture;
    $('#today').hidden = isCurrent;

    const txs = txInMonth(y, m);
    const income = txs.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0);
    const spent = txs.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
    const byCat = {};
    for (const t of txs) if (t.type === 'expense') byCat[t.cat] = (byCat[t.cat] || 0) + t.amount;

    const N = daysIn(y, m);
    const dayNow = isCurrent ? now.getDate() : (isFuture ? 0 : N);

    renderCards({ income, spent, N, dayNow, isCurrent });
    renderCumulative(txs, N, dayNow, isCurrent);
    renderDonut(byCat, spent);
    renderBudgets(byCat, N, dayNow, isCurrent);
    renderTrend();
    renderTable(txs);
  }

  function renderCards({ income, spent, N, dayNow, isCurrent }) {
    const budget = totalBudget();
    const left = budget - spent;
    const saved = income - spent;
    const rate = income > 0 ? saved / income : 0;
    const pace = budget * (dayNow / N);
    const paceDiff = spent - pace;
    const daysLeft = N - dayNow;

    let spentSub = `${budget > 0 ? Math.round((spent / budget) * 100) : 0}% of ${money0.format(budget)} budget`;
    let leftSub, leftCls = '';
    if (left < 0) { leftSub = `Over budget by ${money0.format(-left)}`; leftCls = 'bad'; }
    else if (isCurrent && daysLeft > 0) leftSub = `${money0.format(left / daysLeft)} per day for ${daysLeft} days`;
    else leftSub = 'Unspent at month end';

    let paceSub = '', paceCls = '';
    if (isCurrent) {
      paceCls = paceDiff > 0 ? 'bad' : 'good';
      paceSub = paceDiff > 0 ? `${money0.format(paceDiff)} ahead of pace` : `${money0.format(-paceDiff)} under pace`;
      spentSub += ` · ${paceSub}`;
    }

    const cards = [
      { label: 'Income', value: money0.format(income), sub: `${txInMonth(view.y, view.m).filter((t) => t.type === 'income').length} deposits` },
      { label: 'Spent', value: money0.format(spent), sub: spentSub, cls: isCurrent ? paceCls : (spent > budget ? 'bad' : '') },
      { label: 'Left to spend', value: money0.format(Math.max(left, 0)), sub: leftSub, cls: leftCls },
      { label: 'Saved', value: money0.format(saved), sub: income > 0 ? `${Math.round(rate * 100)}% of income` : 'No income recorded', cls: saved < 0 ? 'bad' : '' },
    ];
    $('#cards').innerHTML = cards.map((c) => `
      <div class="card">
        <div class="label">${c.label}</div>
        <div class="value">${c.value}</div>
        <div class="sub ${c.cls || ''}">${esc(c.sub)}</div>
      </div>`).join('');
  }

  function renderCumulative(txs, N, dayNow, isCurrent) {
    const W = 720, H = 240, L = 52, R = 12, T = 12, B = 26;
    const daily = new Array(N + 1).fill(0);
    for (const t of txs) if (t.type === 'expense') daily[parseDate(t.date).getDate()] += t.amount;
    const cum = [0];
    for (let d = 1; d <= N; d++) cum[d] = cum[d - 1] + daily[d];

    const budget = totalBudget();
    const maxY = niceMax(Math.max(budget, cum[dayNow] || 0) * 1.05);
    const x = (d) => L + (d / N) * (W - L - R);
    const yy = (v) => T + (1 - v / maxY) * (H - T - B);

    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Cumulative spending chart' });
    for (let i = 0; i <= 4; i++) {
      const v = (maxY / 4) * i;
      el('line', { x1: L, x2: W - R, y1: yy(v), y2: yy(v), class: 'grid-line' }, svg);
      el('text', { x: L - 8, y: yy(v) + 4, 'text-anchor': 'end' }, svg).textContent = money0.format(v);
    }
    const ticks = [1, 5, 10, 15, 20, 25, N];
    for (const d of ticks) el('text', { x: x(d), y: H - 8, 'text-anchor': 'middle' }, svg).textContent = d;

    el('line', { x1: x(0), y1: yy(0), x2: x(N), y2: yy(budget), class: 'pace-line' }, svg);
    el('text', { x: W - R, y: yy(budget) - 6, 'text-anchor': 'end' }, svg).textContent = `Budget ${money0.format(budget)}`;

    if (dayNow > 0) {
      let d = `M${x(0)},${yy(0)}`;
      for (let i = 1; i <= dayNow; i++) d += ` L${x(i)},${yy(cum[i])}`;
      el('path', { d: `${d} L${x(dayNow)},${yy(0)} Z`, class: 'actual-area' }, svg);
      el('path', { d, class: 'actual-line' }, svg);
      if (isCurrent) el('line', { x1: x(dayNow), x2: x(dayNow), y1: T, y2: H - B, class: 'today-line' }, svg);

      // Hover targets: one invisible column per day.
      const colW = (W - L - R) / N;
      for (let i = 1; i <= dayNow; i++) {
        const hit = el('rect', { x: x(i) - colW / 2, y: T, width: colW, height: H - T - B, fill: 'transparent' }, svg);
        const dot = el('circle', { cx: x(i), cy: yy(cum[i]), r: 3.5, style: 'fill:var(--accent)', opacity: 0 }, svg);
        hit.addEventListener('mouseenter', () => dot.setAttribute('opacity', 1));
        hit.addEventListener('mouseleave', () => dot.setAttribute('opacity', 0));
        const paceV = budget * (i / N);
        bindTip(hit, `${dayFmt.format(new Date(view.y, view.m, i))}: ${money.format(daily[i])}<br>Total ${money0.format(cum[i])} · pace ${money0.format(paceV)}`);
      }
    }
    $('#cumulative').replaceChildren(svg);
  }

  function renderDonut(byCat, spent) {
    const cats = state.categories
      .map((c) => ({ ...c, v: byCat[c.id] || 0 }))
      .filter((c) => c.v > 0)
      .sort((a, b) => b.v - a.v);
    const size = 180, r = 70, sw = 24, C = 2 * Math.PI * r;
    const svg = el('svg', { viewBox: `0 0 ${size} ${size}`, role: 'img', 'aria-label': 'Spending by category' });
    const g = el('g', { transform: `rotate(-90 ${size / 2} ${size / 2})` }, svg);
    el('circle', { cx: size / 2, cy: size / 2, r, fill: 'none', style: 'stroke:var(--line)', 'stroke-width': sw }, g);
    let off = 0;
    for (const c of cats) {
      const len = (c.v / spent) * C;
      const arc = el('circle', {
        cx: size / 2, cy: size / 2, r, fill: 'none', stroke: c.color, 'stroke-width': sw,
        'stroke-dasharray': `${Math.max(len - 1.5, 0)} ${C}`, 'stroke-dashoffset': -off,
      }, g);
      bindTip(arc, `${esc(c.name)}: ${money.format(c.v)} (${Math.round((c.v / spent) * 100)}%)`);
      off += len;
    }
    el('text', { x: size / 2, y: size / 2 - 2, 'text-anchor': 'middle', class: 'center-big' }, svg).textContent = money0.format(spent);
    el('text', { x: size / 2, y: size / 2 + 16, 'text-anchor': 'middle' }, svg).textContent = 'spent';

    const legend = document.createElement('ul');
    legend.className = 'legend';
    legend.innerHTML = cats.length
      ? cats.map((c) => `<li><span class="dot" style="background:${c.color}"></span>${esc(c.name)}<span class="amt">${money0.format(c.v)}</span><span class="pct">${Math.round((c.v / spent) * 100)}%</span></li>`).join('')
      : '<li class="empty">No spending yet</li>';
    $('#donut').replaceChildren(svg, legend);
  }

  function renderBudgets(byCat, N, dayNow, isCurrent) {
    const ul = $('#budgets');
    ul.innerHTML = '';
    for (const c of state.categories) {
      const s = byCat[c.id] || 0;
      const pct = c.budget > 0 ? s / c.budget : (s > 0 ? 2 : 0);
      const over = s > c.budget;
      const expected = isCurrent ? c.budget * (dayNow / N) : c.budget;
      const color = over ? 'var(--bad)' : (isCurrent && s > expected * 1.1 ? 'var(--warn)' : c.color);
      const li = document.createElement('li');
      li.innerHTML = `
        <div class="row">
          <span>${esc(c.name)}</span>
          <span class="nums"><b class="${over ? 'over' : ''}">${money0.format(s)}</b> / <button class="edit" title="Edit budget">${money0.format(c.budget)}</button></span>
        </div>
        <div class="bar"><span style="width:${Math.min(pct, 1) * 100}%;background:${color}"></span></div>`;
      li.querySelector('.edit').addEventListener('click', (e) => editBudget(c, e.currentTarget));
      ul.appendChild(li);
    }
  }

  function editBudget(cat, btn) {
    const input = document.createElement('input');
    input.type = 'number'; input.min = '0'; input.step = '10'; input.value = cat.budget;
    btn.replaceWith(input);
    input.focus(); input.select();
    let done = false;
    const commit = (keep) => {
      if (done) return; done = true;
      const v = Number(input.value);
      if (keep && Number.isFinite(v) && v >= 0) { cat.budget = Math.round(v); save(); }
      render();
    };
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') commit(true);
      if (e.key === 'Escape') commit(false);
    });
    input.addEventListener('blur', () => commit(true));
  }

  function renderTrend() {
    const W = 720, H = 220, L = 52, R = 12, T = 12, B = 26;
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(view.y, view.m - i, 1);
      const t = txInMonth(d.getFullYear(), d.getMonth());
      months.push({
        d,
        income: t.filter((x) => x.type === 'income').reduce((a, x) => a + x.amount, 0),
        spent: t.filter((x) => x.type === 'expense').reduce((a, x) => a + x.amount, 0),
      });
    }
    const maxY = niceMax(Math.max(...months.map((mo) => Math.max(mo.income, mo.spent)), 1) * 1.05);
    const yy = (v) => T + (1 - v / maxY) * (H - T - B);
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Income and spending, last six months' });
    for (let i = 0; i <= 4; i++) {
      const v = (maxY / 4) * i;
      el('line', { x1: L, x2: W - R, y1: yy(v), y2: yy(v), class: 'grid-line' }, svg);
      el('text', { x: L - 8, y: yy(v) + 4, 'text-anchor': 'end' }, svg).textContent = money0.format(v);
    }
    const slot = (W - L - R) / months.length;
    const bw = Math.min(28, slot * 0.3);
    months.forEach((mo, i) => {
      const cx = L + slot * i + slot / 2;
      const bars = [['income', mo.income, cx - bw - 2], ['spent', mo.spent, cx + 2]];
      for (const [k, v, bx] of bars) {
        const rect = el('rect', { x: bx, y: yy(v), width: bw, height: Math.max(yy(0) - yy(v), 0), rx: 3, style: `fill:var(--${k})` }, svg);
        bindTip(rect, `${monthFmt.format(mo.d)}<br>${k === 'income' ? 'Income' : 'Spent'}: ${money.format(v)}`);
      }
      const net = mo.income - mo.spent;
      el('text', { x: cx, y: H - 8, 'text-anchor': 'middle' }, svg).textContent = `${shortMonth.format(mo.d)} ${net >= 0 ? '+' : '−'}${money0.format(Math.abs(net))}`;
    });
    $('#trend').replaceChildren(svg);
  }

  function renderTable(txs) {
    const cats = catById();
    const q = $('#search').value.trim().toLowerCase();
    const f = $('#filter-cat').value;
    const rows = txs
      .filter((t) => (f === 'all' || t.cat === f) && (!q || t.desc.toLowerCase().includes(q)))
      .sort((a, b) => b.date.localeCompare(a.date) || b.amount - a.amount);
    const body = $('#tx-body');
    body.innerHTML = rows.map((t) => {
      const c = cats[t.cat];
      const name = t.type === 'income' ? 'Income' : (c ? c.name : t.cat);
      const color = t.type === 'income' ? 'var(--income)' : (c ? c.color : '#999');
      const amt = t.type === 'income' ? `+${money.format(t.amount)}` : money.format(t.amount);
      return `<tr>
        <td>${dayFmt.format(parseDate(t.date))}</td>
        <td>${esc(t.desc)}</td>
        <td><span class="tag"><i style="background:${color}"></i>${esc(name)}</span></td>
        <td class="num ${t.type === 'income' ? 'income' : ''}">${amt}</td>
        <td class="num"><button class="del" data-id="${t.id}" title="Delete" aria-label="Delete">×</button></td>
      </tr>`;
    }).join('');
    $('#tx-empty').hidden = rows.length > 0;
  }

  // ---------- Controls ----------

  function fillSelects() {
    const opts = state.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
    $('#filter-cat').innerHTML = `<option value="all">All categories</option><option value="income">Income</option>${opts}`;
    $('#add-form [name=cat]').innerHTML = `${opts}<option value="income">Income</option>`;
  }

  function defaultFormDate() {
    const isCurrent = view.y === now.getFullYear() && view.m === now.getMonth();
    $('#add-form [name=date]').value = isCurrent ? ymd(now.getFullYear(), now.getMonth(), now.getDate()) : ymd(view.y, view.m, 1);
  }

  function shiftMonth(delta) {
    const d = new Date(view.y, view.m + delta, 1);
    view = { y: d.getFullYear(), m: d.getMonth() };
    defaultFormDate();
    render();
  }

  $('#prev').addEventListener('click', () => shiftMonth(-1));
  $('#next').addEventListener('click', () => shiftMonth(1));
  $('#today').addEventListener('click', () => { view = { y: now.getFullYear(), m: now.getMonth() }; defaultFormDate(); render(); });
  $('#search').addEventListener('input', render);
  $('#filter-cat').addEventListener('change', render);

  $('#add-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const cat = fd.get('cat');
    const amount = Math.round(Number(fd.get('amount')) * 100) / 100;
    const date = fd.get('date');
    if (!(amount > 0) || !date) return;
    state.tx.push({ id: uid(), date, desc: String(fd.get('desc')).trim(), cat, amount, type: cat === 'income' ? 'income' : 'expense' });
    save();
    const d = parseDate(date);
    view = { y: d.getFullYear(), m: d.getMonth() };
    e.target.desc.value = ''; e.target.amount.value = '';
    e.target.desc.focus();
    render();
  });

  $('#tx-body').addEventListener('click', (e) => {
    const btn = e.target.closest('.del');
    if (!btn) return;
    state.tx = state.tx.filter((t) => t.id !== btn.dataset.id);
    save();
    render();
  });

  $('#reset').addEventListener('click', () => {
    if (!confirm('Replace all transactions and budgets with sample data?')) return;
    state = sampleData();
    save();
    fillSelects();
    render();
  });

  $('#export').addEventListener('click', () => {
    const cats = catById();
    const lines = [['date', 'description', 'category', 'type', 'amount']];
    for (const t of [...state.tx].sort((a, b) => a.date.localeCompare(b.date))) {
      lines.push([t.date, t.desc, t.type === 'income' ? 'Income' : (cats[t.cat]?.name || t.cat), t.type, t.amount.toFixed(2)]);
    }
    const csv = lines.map((r) => r.map((v) => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'budget-transactions.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  fillSelects();
  defaultFormDate();
  render();
})();
