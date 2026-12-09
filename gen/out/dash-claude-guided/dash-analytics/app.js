(function () {
  "use strict";

  /* ---------------- sample data ---------------- */
  // Deterministic so the dashboard reads the same every time it opens.
  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const TODAY = new Date(2026, 11, 6); // the dashboard shows complete days up to yesterday
  const SPAN = 180;
  const rand = rng(1931);
  const weekday = [1.12, 0.92, 0.9, 0.94, 0.97, 0.95, 1.2]; // Sun..Sat
  const days = [];

  for (let i = SPAN; i >= 1; i--) {
    const d = new Date(TODAY);
    d.setDate(d.getDate() - i);
    const t = (SPAN - i) / SPAN;
    // slow summer dip, then a climb into gift season
    let base = 1180 + 260 * Math.cos(t * Math.PI * 1.1) * -1 + (t > 0.72 ? (t - 0.72) * 2600 : 0);
    base *= weekday[d.getDay()];
    // newsletter goes out on alternate Thursdays
    const dayNo = Math.round(d.getTime() / 864e5);
    let newsletter = d.getDay() === 4 && Math.floor(dayNo / 7) % 2 === 0;
    if (newsletter) base *= 1.38;
    // a mention in a newspaper gardening column on 18 November
    if (d.getMonth() === 10 && d.getDate() === 18) base *= 2.1;
    if (d.getMonth() === 10 && d.getDate() === 19) base *= 1.45;
    const visitors = Math.round(base * (0.92 + rand() * 0.16));
    const product = Math.round(visitors * (0.42 + rand() * 0.05));
    const cart = Math.round(product * (0.17 + rand() * 0.05 + (t > 0.8 ? 0.02 : 0)));
    const checkout = Math.round(cart * (0.52 + rand() * 0.08));
    const orders = Math.round(checkout * (0.64 + rand() * 0.1));
    days.push({
      date: d,
      visitors: visitors,
      pageviews: Math.round(visitors * (2.6 + rand() * 0.5)),
      product: product,
      cart: cart,
      checkout: checkout,
      orders: orders
    });
  }

  const PAGES = [
    { title: "Home", path: "/", w: 0.31 },
    { title: "Tomato seeds", path: "/seeds/tomatoes", w: 0.12 },
    { title: "Gift cards", path: "/gift-cards", w: 0.09, festive: true },
    { title: "What to sow each month", path: "/guides/sowing-calendar", w: 0.085 },
    { title: "Black Krim tomato", path: "/seeds/tomatoes/black-krim", w: 0.06 },
    { title: "Beginner veg kits", path: "/collections/beginner-kits", w: 0.055, festive: true },
    { title: "Chilli seeds", path: "/seeds/chillies", w: 0.05 },
    { title: "How to save your own seed", path: "/guides/saving-seed", w: 0.04 },
    { title: "Sweet pea seeds", path: "/seeds/flowers/sweet-peas", w: 0.035 },
    { title: "Delivery and returns", path: "/help/delivery", w: 0.025 }
  ];

  const SOURCES = [
    { name: "Google search", w: 0.41, conv: 2.9 },
    { name: "Typed or bookmarked", w: 0.19, conv: 4.1 },
    { name: "Fernhill newsletter", w: 0.11, conv: 7.8 },
    { name: "Instagram", w: 0.09, conv: 1.4 },
    { name: "Pinterest", w: 0.075, conv: 0.9 },
    { name: "The Guardian", w: 0.045, conv: 3.4, press: true },
    { name: "Reddit", w: 0.03, conv: 1.2 },
    { name: "Bing search", w: 0.02, conv: 2.6 },
    { name: "Other sites", w: 0.04, conv: 1.8 }
  ];

  /* ---------------- helpers ---------------- */
  const nf = new Intl.NumberFormat("en-GB");
  const pf1 = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  const fmtShort = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
  const fmtLong = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const SVGNS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, parent) {
    const n = document.createElementNS(SVGNS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function h(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function sum(arr, key) { return arr.reduce((a, d) => a + d[key], 0); }
  function niceMax(v) {
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    for (const s of steps) if (s * p >= v) return s * p;
    return 10 * p;
  }
  function compact(v) {
    return v >= 1000 ? (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + "k" : String(v);
  }

  /* ---------------- state ---------------- */
  let range = 30;
  let slice, prev;

  function computeSlice() {
    slice = days.slice(days.length - range);
    prev = days.slice(days.length - range * 2, days.length - range);
  }

  /* ---------------- totals ---------------- */
  function renderTotals() {
    const box = document.getElementById("totals");
    box.textContent = "";
    const label = "previous " + range + " days";
    const v = sum(slice, "visitors"), pv = sum(prev, "visitors");
    const pg = sum(slice, "pageviews"), ppg = sum(prev, "pageviews");
    const o = sum(slice, "orders"), po = sum(prev, "orders");
    const cr = (o / v) * 100, pcr = (po / pv) * 100;

    const rows = [
      { name: "Visitors", value: nf.format(v), delta: pct(v, pv) },
      { name: "Pages viewed", value: nf.format(pg), delta: pct(pg, ppg) },
      { name: "Orders", value: nf.format(o), delta: pct(o, po) },
      { name: "Visitors who ordered", value: pf1.format(cr) + "%", delta: pts(cr, pcr) }
    ];
    rows.forEach(function (r) {
      const wrap = h("div", "total");
      wrap.appendChild(h("dt", null, r.name));
      wrap.appendChild(h("dd", "value", r.value));
      const ch = h("dd", "change");
      const arrow = h("span", "arrow", r.delta.dir > 0 ? "▲" : r.delta.dir < 0 ? "▼" : "–");
      arrow.setAttribute("aria-hidden", "true");
      ch.appendChild(arrow);
      ch.appendChild(document.createTextNode(r.delta.text + " on " + label));
      wrap.appendChild(ch);
      box.appendChild(wrap);
    });

    function pct(a, b) {
      const d = ((a - b) / b) * 100;
      const r = Math.round(d);
      return { dir: Math.sign(r), text: (r > 0 ? "Up " : r < 0 ? "Down " : "Level ") + (r ? Math.abs(r) + "%" : "") };
    }
    function pts(a, b) {
      const d = Math.round((a - b) * 10) / 10;
      return { dir: Math.sign(d), text: (d > 0 ? "Up " : d < 0 ? "Down " : "Level ") + (d ? pf1.format(Math.abs(d)) + " points" : "") };
    }
  }

  /* ---------------- visitors trend ---------------- */
  const chart = document.getElementById("trend-chart");
  const tip = document.getElementById("trend-tip");

  function renderTrend() {
    const old = chart.querySelector("svg");
    if (old) old.remove();
    const W = chart.clientWidth, H = chart.clientHeight;
    const m = { t: 8, r: 8, b: 26, l: 40 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const n = slice.length;
    const maxV = niceMax(Math.max.apply(null, slice.concat(prev).map(d => d.visitors)) * 1.04);
    const x = i => m.l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
    const y = v => m.t + ih - (v / maxV) * ih;

    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Visitors per day for the last " + range + " days compared with the " + range + " days before" });
    chart.insertBefore(svg, tip);

    const grid = el("g", { class: "grid" }, svg);
    const axis = el("g", { class: "axis" }, svg);
    const ticks = 4;
    for (let k = 1; k <= ticks; k++) {
      const v = (maxV / ticks) * k;
      el("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, grid);
      el("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end" }, axis).textContent = compact(v);
    }
    el("text", { x: m.l - 8, y: y(0) + 4, "text-anchor": "end" }, axis).textContent = "0";
    el("line", { class: "baseline", x1: m.l, x2: W - m.r, y1: y(0), y2: y(0) }, svg);

    // x labels: a handful, evenly spaced, never colliding
    const want = Math.max(2, Math.min(n, Math.floor(iw / 78)));
    const stepX = Math.max(1, Math.ceil((n - 1) / (want - 1)));
    for (let i = n - 1; i >= 0; i -= stepX) {
      const anchor = i === n - 1 ? "end" : i === 0 ? "start" : "middle";
      el("text", { x: x(i), y: H - 6, "text-anchor": anchor }, axis).textContent = fmtShort.format(slice[i].date);
    }

    const path = arr => arr.map((d, i) => (i ? "L" : "M") + x(i).toFixed(1) + "," + y(d.visitors).toFixed(1)).join("");
    el("path", { class: "area-now", d: path(slice) + "L" + x(n - 1) + "," + y(0) + "L" + x(0) + "," + y(0) + "Z" }, svg);
    el("path", { class: "line-prev", d: path(prev) }, svg);
    el("path", { class: "line-now", d: path(slice) }, svg);

    // hover layer
    const cross = el("line", { class: "crosshair", y1: m.t, y2: y(0), visibility: "hidden" }, svg);
    const dotPrev = el("circle", { class: "dot-prev", r: 4, visibility: "hidden" }, svg);
    const dot = el("circle", { class: "dot", r: 5, visibility: "hidden" }, svg);
    const hit = el("rect", { class: "hit", x: m.l, y: 0, width: iw, height: H - m.b + 6, tabindex: 0, "aria-label": "Daily visitors. Use left and right arrow keys to move between days." }, svg);

    let cur = n - 1;
    function show(i) {
      cur = Math.max(0, Math.min(n - 1, i));
      const d = slice[cur], p = prev[cur];
      cross.setAttribute("x1", x(cur)); cross.setAttribute("x2", x(cur));
      dot.setAttribute("cx", x(cur)); dot.setAttribute("cy", y(d.visitors));
      dotPrev.setAttribute("cx", x(cur)); dotPrev.setAttribute("cy", y(p.visitors));
      [cross, dot, dotPrev].forEach(e => e.setAttribute("visibility", "visible"));

      tip.textContent = "";
      tip.appendChild(h("div", "t-head", fmtLong.format(d.date)));
      tip.appendChild(tipRow(nf.format(d.visitors), "visitors", false));
      tip.appendChild(tipRow(nf.format(p.visitors), fmtShort.format(p.date), true));
      tip.hidden = false;
      const tw = tip.offsetWidth;
      let left = x(cur) + 14;
      if (left + tw > W) left = x(cur) - tw - 14;
      tip.style.left = left + "px";
      tip.style.top = Math.max(0, Math.min(y(d.visitors), y(p.visitors)) - 20) + "px";
    }
    function hide() {
      [cross, dot, dotPrev].forEach(e => e.setAttribute("visibility", "hidden"));
      tip.hidden = true;
    }
    hit.addEventListener("pointermove", function (e) {
      const r = svg.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      show(Math.round(((px - m.l) / iw) * (n - 1)));
    });
    hit.addEventListener("pointerleave", hide);
    hit.addEventListener("focus", () => show(cur));
    hit.addEventListener("blur", hide);
    hit.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { show(cur - 1); e.preventDefault(); }
      if (e.key === "ArrowRight") { show(cur + 1); e.preventDefault(); }
      if (e.key === "Home") { show(0); e.preventDefault(); }
      if (e.key === "End") { show(n - 1); e.preventDefault(); }
    });

    document.getElementById("legend-now").textContent = "Last " + range + " days";
    document.getElementById("legend-prev").textContent = "The " + range + " days before";
  }

  function tipRow(value, label, isPrev) {
    const row = h("div", "t-row");
    const k = h("span", "t-key" + (isPrev ? " prev" : ""));
    k.setAttribute("aria-hidden", "true");
    row.appendChild(k);
    row.appendChild(h("strong", null, value));
    row.appendChild(h("span", null, label));
    return row;
  }

  function renderTrendTable() {
    const t = document.getElementById("trend-table");
    t.textContent = "";
    const head = t.createTHead().insertRow();
    ["Day", "Visitors", "Pages viewed", "Orders", "Same day last period"].forEach(function (c) {
      const th = h("th", null, c); th.scope = "col"; head.appendChild(th);
    });
    const body = t.createTBody();
    for (let i = slice.length - 1; i >= 0; i--) {
      const d = slice[i], r = body.insertRow();
      [fmtLong.format(d.date), nf.format(d.visitors), nf.format(d.pageviews), nf.format(d.orders), nf.format(prev[i].visitors)]
        .forEach(v => { r.insertCell().textContent = v; });
    }
  }

  /* ---------------- conversion path ---------------- */
  const river = document.getElementById("river");
  const rtip = document.getElementById("river-tip");

  function renderRiver() {
    const old = river.querySelector("svg");
    if (old) old.remove();
    const stages = [
      { name: "Visited the site", v: sum(slice, "visitors") },
      { name: "Looked at a packet", v: sum(slice, "product") },
      { name: "Added to basket", v: sum(slice, "cart") },
      { name: "Started checkout", v: sum(slice, "checkout") },
      { name: "Ordered", v: sum(slice, "orders") }
    ];
    stages.forEach(function (s, i) {
      s.ofPrev = i ? (s.v / stages[i - 1].v) * 100 : 100;
      s.ofAll = (s.v / stages[0].v) * 100;
    });
    const last = stages[stages.length - 1];
    document.getElementById("path-summary").textContent =
      "Of " + nf.format(stages[0].v) + " visitors, " + nf.format(last.v) + " placed an order. The biggest drop is between looking at a packet and adding it to the basket.";

    const W = river.clientWidth, H = river.clientHeight;
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": stages.map(s => s.name + ": " + nf.format(s.v)).join(". ") });
    river.insertBefore(svg, rtip);
    const colors = ["--s1", "--s2", "--s3", "--s4", "--s5"].map(v => "var(" + v + ")");

    if (W < 560) return riverStacked(svg, stages, colors, W, H);

    const n = stages.length, cw = W / n;
    const top = 92, bandH = H - top - 4, cy = top + bandH / 2;
    const hh = s => Math.max(3, (s.v / stages[0].v) * bandH) / 2;

    stages.forEach(function (s, i) {
      const x0 = i * cw + (i ? 1 : 0);
      const flat = i === n - 1 ? W : i * cw + cw * 0.58;
      const x1 = i === n - 1 ? W : (i + 1) * cw - 1;
      const a = hh(s), b = i === n - 1 ? a : hh(stages[i + 1]);
      const mid = (flat + x1) / 2;
      const d =
        "M" + x0 + "," + (cy - a) +
        "L" + flat + "," + (cy - a) +
        (i === n - 1 ? "" : "C" + mid + "," + (cy - a) + " " + mid + "," + (cy - b) + " " + x1 + "," + (cy - b)) +
        "L" + x1 + "," + (cy + b) +
        (i === n - 1 ? "" : "C" + mid + "," + (cy + b) + " " + mid + "," + (cy + a) + " " + flat + "," + (cy + a)) +
        "L" + x0 + "," + (cy + a) + "Z";
      const seg = el("path", { class: "seg", d: d, fill: colors[i], tabindex: 0, "aria-label": s.name + ", " + nf.format(s.v) }, svg);
      bindSeg(seg, s, i, x0 + 8, cy + a);

      el("line", { class: "stage-tick", x1: i * cw + 0.5, x2: i * cw + 0.5, y1: 0, y2: top - 12 }, svg);
      const tx = i * cw + 10;
      el("text", { class: "stage-name", x: tx, y: 16 }, svg).textContent = s.name;
      el("text", { class: "stage-count", x: tx, y: 44 }, svg).textContent = nf.format(s.v);
      el("text", { class: "stage-rate", x: tx, y: 64 }, svg).textContent =
        i ? pf1.format(s.ofPrev) + "% of the step before" : "Everyone who arrived";
    });
  }

  function riverStacked(svg, stages, colors, W, H) {
    const rowH = H / stages.length;
    stages.forEach(function (s, i) {
      const y0 = i * rowH;
      el("text", { class: "stage-name", x: 0, y: y0 + 15 }, svg).textContent = s.name;
      el("text", { class: "stage-count", x: W, y: y0 + 20, "text-anchor": "end" }, svg).textContent = nf.format(s.v);
      el("text", { class: "stage-rate", x: 0, y: y0 + 33 }, svg).textContent =
        i ? pf1.format(s.ofPrev) + "% of the step before" : "Everyone who arrived";
      const bw = Math.max(3, (s.v / stages[0].v) * W);
      const seg = el("rect", { class: "seg", x: 0, y: y0 + 41, width: bw, height: 14, rx: 3, fill: colors[i], tabindex: 0, "aria-label": s.name + ", " + nf.format(s.v) }, svg);
      bindSeg(seg, s, i, 0, y0 + 60);
    });
  }

  function bindSeg(seg, s, i, tx, ty) {
    function on() {
      rtip.textContent = "";
      rtip.appendChild(h("div", "t-head", s.name));
      const r1 = h("div", "t-row");
      r1.appendChild(h("strong", null, nf.format(s.v)));
      r1.appendChild(h("span", null, "people"));
      rtip.appendChild(r1);
      const r2 = h("div", "t-row");
      r2.appendChild(h("strong", null, pf1.format(s.ofAll) + "%"));
      r2.appendChild(h("span", null, "of all visitors"));
      rtip.appendChild(r2);
      rtip.hidden = false;
      const maxLeft = river.clientWidth - rtip.offsetWidth;
      rtip.style.left = Math.max(0, Math.min(tx, maxLeft)) + "px";
      rtip.style.top = Math.min(ty + 8, river.clientHeight - rtip.offsetHeight) + "px";
    }
    function off() { rtip.hidden = true; }
    seg.addEventListener("pointerenter", on);
    seg.addEventListener("pointerleave", off);
    seg.addEventListener("focus", on);
    seg.addEventListener("blur", off);
  }

  /* ---------------- lists ---------------- */
  function renderPages() {
    const r = rng(range * 7 + 3);
    const visitors = sum(slice, "visitors");
    const festive = range === 7 ? 1.9 : range === 30 ? 1.45 : 1.1;
    const rows = PAGES.map(function (p) {
      const w = p.w * (p.festive ? festive : 1) * (0.9 + r() * 0.2);
      return { title: p.title, path: p.path, v: Math.round(visitors * w) };
    }).sort((a, b) => b.v - a.v);
    const max = rows[0].v;
    const body = document.querySelector("#pages-table tbody");
    body.textContent = "";
    rows.forEach(function (p) {
      const tr = body.insertRow();
      const c1 = tr.insertCell();
      c1.appendChild(h("span", "page-title", p.title));
      c1.appendChild(h("span", "page-path", p.path));
      const c2 = tr.insertCell(); c2.className = "num"; c2.textContent = nf.format(p.v);
      tr.appendChild(barCell(p.v / max));
    });
  }

  function renderSources() {
    const r = rng(range * 13 + 5);
    const visitors = sum(slice, "visitors"), orders = sum(slice, "orders");
    const pressBoost = range === 30 || range === 90 ? 1 : 0.35;
    let rows = SOURCES.map(function (s) {
      const w = s.w * (s.press ? pressBoost : 1) * (0.9 + r() * 0.2);
      return { name: s.name, w: w, conv: s.conv };
    });
    const tw = rows.reduce((a, s) => a + s.w, 0);
    rows.forEach(s => { s.v = Math.round((s.w / tw) * visitors); });
    rows[0].v += visitors - rows.reduce((a, s) => a + s.v, 0);
    // scale conversion so orders by source add up to total orders
    const raw = rows.reduce((a, s) => a + s.v * s.conv / 100, 0);
    rows.forEach(s => { s.o = Math.round((s.v * s.conv / 100) * (orders / raw)); });
    rows[0].o += orders - rows.reduce((a, s) => a + s.o, 0);

    const other = rows.find(s => s.name === "Other sites");
    rows = rows.filter(s => s !== other).sort((a, b) => b.v - a.v).concat(other);
    const max = Math.max.apply(null, rows.map(s => s.v));
    const body = document.querySelector("#refs-table tbody");
    body.textContent = "";
    rows.forEach(function (s) {
      const tr = body.insertRow();
      tr.insertCell().textContent = s.name;
      const c2 = tr.insertCell(); c2.className = "num"; c2.textContent = nf.format(s.v);
      const c3 = tr.insertCell(); c3.className = "num soft";
      c3.textContent = pf1.format((s.o / s.v) * 100) + "%";
      c3.title = nf.format(s.o) + " orders";
      tr.appendChild(barCell(s.v / max));
    });
  }

  function barCell(f) {
    const td = h("td", "bar-col");
    td.setAttribute("aria-hidden", "true");
    const b = h("div", "bar");
    b.style.width = (f * 100).toFixed(1) + "%";
    td.appendChild(b);
    return td;
  }

  /* ---------------- wiring ---------------- */
  function renderAll() {
    computeSlice();
    renderTotals();
    renderTrend();
    renderTrendTable();
    renderRiver();
    renderPages();
    renderSources();
  }

  const buttons = document.querySelectorAll(".range button");
  buttons.forEach(function (b, idx) {
    b.addEventListener("click", function () { select(b); });
    b.addEventListener("keydown", function (e) {
      let next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = buttons[(idx + 1) % buttons.length];
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = buttons[(idx - 1 + buttons.length) % buttons.length];
      if (next) { e.preventDefault(); next.focus(); select(next); }
    });
  });
  function select(b) {
    buttons.forEach(x => {
      const on = x === b;
      x.setAttribute("aria-checked", String(on));
      x.tabIndex = on ? 0 : -1;
    });
    range = Number(b.dataset.days);
    renderAll();
  }
  buttons.forEach(x => { x.tabIndex = x.getAttribute("aria-checked") === "true" ? 0 : -1; });

  let rt;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () { renderTrend(); renderRiver(); }, 120);
  });

  renderAll();
})();
