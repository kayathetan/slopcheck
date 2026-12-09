(function () {
  'use strict';

  const P = window.PORTFOLIO;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const CLASS_COLORS = {
    'US stocks': 'var(--c1)',
    'International': 'var(--c2)',
    'Bonds': 'var(--c3)',
    'Real estate': 'var(--c4)',
    'Cash': 'var(--c5)',
  };

  // ---------- formatting ----------
  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const num = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  const dShort = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const dLong = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const dMonth = new Intl.DateTimeFormat('en-US', { month: 'short' });

  const signed = (v, f) => (v > 0 ? '+' : v < 0 ? '−' : '') + f(Math.abs(v));
  const pct = (v, digits = 2) => signed(v * 100, (x) => x.toFixed(digits) + '%');
  const money = (v) => signed(v, usd.format);
  const tone = (v) => (v > 0 ? 'up' : v < 0 ? 'down' : '');

  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const k in attrs || {}) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    for (const c of kids) if (c != null) n.append(c);
    return n;
  }
  function svg(tag, attrs) {
    const n = document.createElementNS(SVGNS, tag);
    for (const k in attrs || {}) n.setAttribute(k, attrs[k]);
    return n;
  }

  // ---------- simulated price history ----------
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seedOf(str) {
    let h = 2166136261;
    for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return h >>> 0;
  }

  // Last ~14 months of weekdays, ending at the most recent weekday.
  const dates = (() => {
    const out = [];
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    while (out.length < 300) {
      const wd = d.getDay();
      if (wd !== 0 && wd !== 6) out.push(new Date(d));
      d.setDate(d.getDate() - 1);
    }
    return out.reverse();
  })();
  const N = dates.length;

  // Shared market factor so holdings move together a little.
  const market = (() => {
    const r = rng(42), out = [];
    for (let i = 0; i < N; i++) {
      const u = Math.max(r(), 1e-9), v = r();
      out.push(Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v));
    }
    return out;
  })();

  for (const h of P.holdings) {
    const r = rng(seedOf(h.sym));
    const dt = 1 / 252;
    const beta = h.cls === 'Bonds' ? 0.1 : 0.6;
    const series = [1];
    for (let i = 1; i < N; i++) {
      const u = Math.max(r(), 1e-9), v = r();
      const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      const shock = beta * market[i] + Math.sqrt(1 - beta * beta) * z;
      series.push(series[i - 1] * Math.exp((h.mu - 0.5 * h.vol * h.vol) * dt + h.vol * Math.sqrt(dt) * shock));
    }
    const k = h.price / series[N - 1];
    h.history = series.map((x) => x * k);
  }

  // ---------- derived numbers ----------
  const valueSeries = dates.map((_, i) =>
    P.holdings.reduce((s, h) => s + h.shares * h.history[i], P.cash));
  const total = valueSeries[N - 1];
  const prevTotal = valueSeries[N - 2];

  for (const h of P.holdings) {
    h.prev = h.history[N - 2];
    h.dayPct = h.price / h.prev - 1;
    h.dayAbs = (h.price - h.prev) * h.shares;
    h.value = h.price * h.shares;
    h.basis = h.cost * h.shares;
    h.gain = h.value - h.basis;
    h.gainPct = h.gain / h.basis;
    h.weight = h.value / total;
  }

  const invested = P.holdings.reduce((s, h) => s + h.value, 0);
  const basis = P.holdings.reduce((s, h) => s + h.basis, 0);

  // ---------- header + KPIs ----------
  const latest = dates[N - 1];
  document.getElementById('asof').textContent = 'As of close ' + dLong.format(latest);

  function setKpi(id, value, sub, subTone) {
    document.getElementById(id).textContent = value;
    const s = document.getElementById(id + '-sub');
    s.innerHTML = '';
    s.append(...sub);
    if (subTone) s.dataset.tone = subTone;
  }
  const span = (cls, text) => el('span', { class: cls, text });

  setKpi('k-total', usd.format(total), [span('', P.holdings.length + ' holdings + cash')]);
  setKpi('k-day', money(total - prevTotal),
    [span(tone(total - prevTotal), pct(total / prevTotal - 1)), span('muted', ' since yesterday')]);
  setKpi('k-gain', money(invested - basis),
    [span(tone(invested - basis), pct(invested / basis - 1)), span('muted', ' on ' + usd0.format(basis) + ' cost')]);
  setKpi('k-cash', usd.format(P.cash),
    [span('muted', (P.cash / total * 100).toFixed(1) + '% of portfolio')]);

  // ---------- performance chart ----------
  const chartEl = document.getElementById('chart');
  const tip = document.getElementById('tip');
  let range = '1Y';

  function rangeStart(r) {
    if (r === '1M') return N - 22;
    if (r === '3M') return N - 64;
    if (r === '1Y') return N - 253;
    const jan1 = new Date(latest.getFullYear(), 0, 1);
    const i = dates.findIndex((d) => d >= jan1);
    return Math.max(0, i - 1); // include last close of prior year as baseline
  }

  function niceTicks(min, max, count) {
    const step0 = (max - min) / count;
    const mag = Math.pow(10, Math.floor(Math.log10(step0)));
    const norm = step0 / mag;
    const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
    const ticks = [];
    for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) ticks.push(v);
    return ticks;
  }

  function compact(v) {
    if (v >= 1e6) return '$' + (v / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
    if (v >= 1e3) return '$' + (v / 1e3).toFixed(0) + 'k';
    return '$' + v.toFixed(0);
  }

  function drawChart() {
    const start = rangeStart(range);
    const vals = valueSeries.slice(start);
    const ds = dates.slice(start);
    const W = chartEl.clientWidth, H = chartEl.clientHeight;
    const m = { t: 12, r: 12, b: 26, l: 52 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;

    let lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = (hi - lo) * 0.08 || hi * 0.01;
    lo -= pad; hi += pad;
    const x = (i) => m.l + (i / (vals.length - 1)) * iw;
    const y = (v) => m.t + (1 - (v - lo) / (hi - lo)) * ih;

    const change = vals[vals.length - 1] - vals[0];
    const t = tone(change) || 'up';

    const rs = document.getElementById('range-summary');
    rs.innerHTML = '';
    rs.append(
      el('span', { class: 'money ' + tone(change), text: money(change) }),
      el('span', { class: tone(change), text: ' (' + pct(vals[vals.length - 1] / vals[0] - 1) + ')' }),
      el('span', { class: 'muted', text: ' since ' + dLong.format(ds[0]) })
    );

    const s = svg('svg', { width: W, height: H, class: 'chart-svg', role: 'img',
      'aria-label': 'Portfolio value over ' + range });

    // gridlines + y labels
    for (const v of niceTicks(lo, hi, 4)) {
      s.append(svg('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), class: 'grid' }));
      const lbl = svg('text', { x: m.l - 8, y: y(v) + 4, class: 'axis money', 'text-anchor': 'end' });
      lbl.textContent = compact(v);
      s.append(lbl);
    }
    // x labels
    const xCount = Math.max(2, Math.min(6, Math.floor(iw / 90)));
    const fmtX = vals.length > 80 ? dMonth : dShort;
    for (let k = 0; k < xCount; k++) {
      const i = Math.round((k / (xCount - 1)) * (vals.length - 1));
      const lbl = svg('text', { x: x(i), y: H - 6, class: 'axis',
        'text-anchor': k === 0 ? 'start' : k === xCount - 1 ? 'end' : 'middle' });
      lbl.textContent = fmtX.format(ds[i]);
      s.append(lbl);
    }

    // baseline at range start
    s.append(svg('line', { x1: m.l, x2: W - m.r, y1: y(vals[0]), y2: y(vals[0]), class: 'baseline' }));

    let d = '';
    vals.forEach((v, i) => { d += (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1); });
    const area = d + 'L' + x(vals.length - 1) + ',' + (m.t + ih) + 'L' + m.l + ',' + (m.t + ih) + 'Z';
    s.append(svg('path', { d: area, class: 'area ' + t }));
    s.append(svg('path', { d, class: 'line ' + t }));

    const cross = svg('line', { y1: m.t, y2: m.t + ih, class: 'cross', visibility: 'hidden' });
    const dot = svg('circle', { r: 4, class: 'dot ' + t, visibility: 'hidden' });
    s.append(cross, dot);

    const overlay = svg('rect', { x: m.l, y: m.t, width: iw, height: ih, fill: 'transparent' });
    s.append(overlay);

    function show(evt) {
      const rect = s.getBoundingClientRect();
      const px = evt.clientX - rect.left;
      const i = Math.max(0, Math.min(vals.length - 1, Math.round(((px - m.l) / iw) * (vals.length - 1))));
      const cx = x(i), cy = y(vals[i]);
      cross.setAttribute('x1', cx); cross.setAttribute('x2', cx);
      dot.setAttribute('cx', cx); dot.setAttribute('cy', cy);
      cross.setAttribute('visibility', 'visible');
      dot.setAttribute('visibility', 'visible');
      const diff = vals[i] - vals[0];
      tip.innerHTML = '';
      tip.append(
        el('div', { class: 'muted', text: dLong.format(ds[i]) }),
        el('div', { class: 'tip-val money', text: usd.format(vals[i]) }),
        el('div', { class: tone(diff), text: pct(vals[i] / vals[0] - 1) + ' in range' })
      );
      tip.hidden = false;
      const tw = tip.offsetWidth;
      let left = cx + 12;
      if (left + tw > W - 4) left = cx - tw - 12;
      tip.style.left = left + 'px';
      tip.style.top = Math.max(4, Math.min(cy - 30, H - tip.offsetHeight - 30)) + 'px';
    }
    function hide() {
      cross.setAttribute('visibility', 'hidden');
      dot.setAttribute('visibility', 'hidden');
      tip.hidden = true;
    }
    overlay.addEventListener('pointermove', show);
    overlay.addEventListener('pointerdown', show);
    overlay.addEventListener('pointerleave', hide);

    const old = chartEl.querySelector('svg');
    if (old) old.replaceWith(s); else chartEl.prepend(s);
  }

  document.getElementById('ranges').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-range]');
    if (!b) return;
    range = b.dataset.range;
    for (const x of e.currentTarget.querySelectorAll('button')) x.setAttribute('aria-selected', String(x === b));
    drawChart();
  });
  new ResizeObserver(drawChart).observe(chartEl);

  // ---------- allocation ----------
  const classes = Object.keys(P.targets);
  const byClass = Object.fromEntries(classes.map((c) => [c, 0]));
  for (const h of P.holdings) byClass[h.cls] += h.value;
  byClass['Cash'] += P.cash;

  (function drawAlloc() {
    const donut = document.getElementById('donut');
    const tbody = document.querySelector('#alloc tbody');
    const R = 46, C = 2 * Math.PI * R, GAP = 1.2;
    let offset = 0;
    donut.append(svg('circle', { cx: 60, cy: 60, r: R, class: 'donut-track' }));
    const segs = {};
    for (const c of classes) {
      const share = byClass[c] / total;
      const len = Math.max(0, share * C - GAP);
      const seg = svg('circle', {
        cx: 60, cy: 60, r: R, class: 'donut-seg',
        stroke: CLASS_COLORS[c],
        'stroke-dasharray': len + ' ' + (C - len),
        'stroke-dashoffset': -offset,
        transform: 'rotate(-90 60 60)',
      });
      offset += share * C;
      donut.append(seg);
      segs[c] = seg;
    }
    const center = svg('text', { x: 60, y: 57, class: 'donut-label', 'text-anchor': 'middle' });
    center.textContent = 'Invested';
    const center2 = svg('text', { x: 60, y: 72, class: 'donut-value', 'text-anchor': 'middle' });
    center2.textContent = ((1 - P.cash / total) * 100).toFixed(0) + '%';
    donut.append(center, center2);

    for (const c of classes) {
      const actual = byClass[c] / total;
      const target = P.targets[c];
      const delta = target * total - byClass[c];
      const drift = actual - target;
      const off = Math.abs(drift) >= 0.02;
      const action = Math.abs(delta) < 50 ? '—'
        : (delta > 0 ? 'Buy ' : 'Sell ') + usd0.format(Math.abs(delta));
      const tr = el('tr', { class: off ? 'off' : '' },
        el('td', {}, el('span', { class: 'swatch', style: 'background:' + CLASS_COLORS[c] }), c),
        el('td', { class: 'num', text: (actual * 100).toFixed(1) + '%' }),
        el('td', { class: 'num muted', text: (target * 100).toFixed(0) + '%' }),
        el('td', { class: 'num money ' + (off ? 'flag' : 'muted'), text: action })
      );
      tr.addEventListener('mouseenter', () => { donut.classList.add('focus'); segs[c].classList.add('on'); });
      tr.addEventListener('mouseleave', () => { donut.classList.remove('focus'); segs[c].classList.remove('on'); });
      tbody.append(tr);
    }
  })();

  // ---------- holdings table ----------
  const sort = { key: 'value', dir: -1 };
  let filter = 'All';

  const filtersEl = document.getElementById('filters');
  for (const c of ['All', ...classes.filter((c) => c !== 'Cash')]) {
    const b = el('button', { 'data-filter': c, 'aria-pressed': String(c === filter), text: c });
    filtersEl.append(b);
  }
  filtersEl.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-filter]');
    if (!b) return;
    filter = b.dataset.filter;
    for (const x of filtersEl.children) x.setAttribute('aria-pressed', String(x === b));
    drawHoldings();
  });

  document.querySelector('#holdings thead').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-sort]');
    if (!b) return;
    const k = b.dataset.sort;
    if (sort.key === k) sort.dir *= -1;
    else { sort.key = k; sort.dir = k === 'sym' ? 1 : -1; }
    drawHoldings();
  });

  function sparkline(series, up) {
    const w = 80, h = 24;
    const lo = Math.min(...series), hi = Math.max(...series);
    const pts = series.map((v, i) =>
      (i / (series.length - 1) * w).toFixed(1) + ',' + (h - 2 - (v - lo) / (hi - lo || 1) * (h - 4)).toFixed(1)).join(' ');
    const s = svg('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}`, class: 'spark', 'aria-hidden': 'true' });
    s.append(svg('polyline', { points: pts, class: up ? 'up' : 'down' }));
    return s;
  }

  function drawHoldings() {
    const tbody = document.querySelector('#holdings tbody');
    const tfoot = document.querySelector('#holdings tfoot');
    tbody.innerHTML = '';
    tfoot.innerHTML = '';

    for (const th of document.querySelectorAll('#holdings th')) {
      const b = th.querySelector('button');
      th.removeAttribute('aria-sort');
      if (b && b.dataset.sort === sort.key) th.setAttribute('aria-sort', sort.dir > 0 ? 'ascending' : 'descending');
    }

    const rows = P.holdings
      .filter((h) => filter === 'All' || h.cls === filter)
      .sort((a, b) => {
        const av = a[sort.key], bv = b[sort.key];
        return (typeof av === 'string' ? av.localeCompare(bv) : av - bv) * sort.dir;
      });

    for (const h of rows) {
      const last30 = h.history.slice(-22);
      tbody.append(el('tr', {},
        el('td', {},
          el('div', { class: 'sym', text: h.sym }),
          el('div', { class: 'name muted', text: h.name })),
        el('td', { class: 'hide-sm' }, sparkline(last30, last30[last30.length - 1] >= last30[0])),
        el('td', { class: 'num', text: num.format(h.shares) }),
        el('td', { class: 'num', text: usd.format(h.price) }),
        el('td', { class: 'num ' + tone(h.dayPct), text: pct(h.dayPct) }),
        el('td', { class: 'num money', text: usd.format(h.value) }),
        el('td', { class: 'num hide-sm' },
          el('div', { class: 'weight' },
            el('span', { class: 'weight-bar', style: `width:${Math.min(100, h.weight / 0.4 * 100)}%;background:${CLASS_COLORS[h.cls]}` }),
            el('span', { text: (h.weight * 100).toFixed(1) + '%' }))),
        el('td', { class: 'num' },
          el('div', { class: 'money ' + tone(h.gain), text: money(h.gain) }),
          el('div', { class: 'small ' + tone(h.gain), text: pct(h.gainPct, 1) }))
      ));
    }

    const v = rows.reduce((s, h) => s + h.value, 0);
    const b = rows.reduce((s, h) => s + h.basis, 0);
    const day = rows.reduce((s, h) => s + h.dayAbs, 0);
    tfoot.append(el('tr', {},
      el('td', { text: filter === 'All' ? 'Total invested' : filter }),
      el('td', { class: 'hide-sm' }),
      el('td'), el('td'),
      el('td', { class: 'num ' + tone(day), text: pct(day / (v - day)) }),
      el('td', { class: 'num money', text: usd.format(v) }),
      el('td', { class: 'num hide-sm', text: (v / total * 100).toFixed(1) + '%' }),
      el('td', { class: 'num' },
        el('div', { class: 'money ' + tone(v - b), text: money(v - b) }),
        el('div', { class: 'small ' + tone(v - b), text: pct(v / b - 1, 1) }))
    ));
  }
  drawHoldings();

  // ---------- activity ----------
  (function drawActivity() {
    const ul = document.getElementById('activity');
    for (const a of P.activity) {
      const when = dates[Math.max(0, N - 1 - a.daysAgo)];
      let desc, amt, cls = '';
      if (a.type === 'Buy' || a.type === 'Sell') {
        desc = `${a.type} ${a.shares} ${a.sym} @ ${usd.format(a.price)}`;
        const gross = a.shares * a.price;
        amt = a.type === 'Buy' ? -gross : gross;
      } else if (a.type === 'Dividend') {
        desc = `Dividend from ${a.sym}`;
        amt = a.amount; cls = 'up';
      } else {
        desc = 'Deposit';
        amt = a.amount;
      }
      ul.append(el('li', {},
        el('span', { class: 'tag tag-' + a.type.toLowerCase(), text: a.type }),
        el('span', { class: 'desc', text: desc }),
        el('span', { class: 'date muted', text: dShort.format(when) }),
        el('span', { class: 'amt num money ' + cls, text: money(amt) })
      ));
    }
  })();

  // ---------- movers ----------
  (function drawMovers() {
    const ul = document.getElementById('movers');
    const sorted = [...P.holdings].sort((a, b) => Math.abs(b.dayPct) - Math.abs(a.dayPct)).slice(0, 5);
    const maxAbs = Math.abs(sorted[0].dayPct) || 1;
    for (const h of sorted) {
      const w = Math.abs(h.dayPct) / maxAbs * 50;
      ul.append(el('li', {},
        el('span', { class: 'sym', text: h.sym }),
        el('span', { class: 'mover-bar' },
          el('span', { class: 'fill ' + tone(h.dayPct),
            style: h.dayPct >= 0 ? `left:50%;width:${w}%` : `right:50%;width:${w}%` })),
        el('span', { class: 'num ' + tone(h.dayPct), text: pct(h.dayPct) }),
        el('span', { class: 'num money muted small', text: money(h.dayAbs) })
      ));
    }
  })();

  // ---------- hide balances ----------
  const mask = document.getElementById('mask');
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* file:// may block storage */ } },
  };
  mask.checked = store.get('portfolio.mask') === '1';
  document.body.classList.toggle('masked', mask.checked);
  mask.addEventListener('change', () => {
    document.body.classList.toggle('masked', mask.checked);
    store.set('portfolio.mask', mask.checked ? '1' : '0');
  });
})();
