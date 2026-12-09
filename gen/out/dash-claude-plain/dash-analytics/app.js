(function () {
  "use strict";

  // ---------- Sample data ----------
  // Seeded so the numbers are stable between reloads.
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

  const SITES = {
    fernwood: {
      seed: 11, base: 1450, growth: 0.0022, convRate: 0.024,
      pages: [
        ["/", 0.62], ["/shop", 0.31], ["/shop/house-blend", 0.17],
        ["/subscriptions", 0.12], ["/brew-guides/aeropress", 0.11],
        ["/shop/ethiopia-guji", 0.08], ["/about", 0.05], ["/cart", 0.07],
        ["/brew-guides/v60", 0.06], ["/wholesale", 0.02]
      ],
      referrers: [
        ["Direct / none", 0.34, "#74736d"], ["Google", 0.29, "#4a73c9"],
        ["Instagram", 0.14, "#c2457a"], ["Newsletter", 0.08, "#2f6b4f"],
        ["reddit.com", 0.05, "#d8572a"], ["DuckDuckGo", 0.03, "#de5833"],
        ["sprudge.com", 0.02, "#5b4a8a"], ["Bing", 0.015, "#1b8aa3"]
      ],
      goals: [
        ["Order placed", 1, "£31.40 avg"],
        ["Subscription started", 0.34, "£18 / mo"],
        ["Newsletter signup", 1.9, null],
        ["Wholesale enquiry", 0.06, null]
      ],
      funnel: [
        ["Viewed a product", 0.41], ["Added to cart", 0.12],
        ["Started checkout", 0.068], ["Order placed", 0.024]
      ]
    },
    docs: {
      seed: 29, base: 380, growth: 0.0008, convRate: 0.011,
      pages: [
        ["/", 0.48], ["/grind-size-chart", 0.36], ["/water-recipes", 0.21],
        ["/aeropress/inverted", 0.14], ["/espresso/dialing-in", 0.12],
        ["/cold-brew", 0.09], ["/faq", 0.05], ["/glossary", 0.04]
      ],
      referrers: [
        ["Google", 0.58, "#4a73c9"], ["Direct / none", 0.18, "#74736d"],
        ["fernwood.coffee", 0.11, "#2f6b4f"], ["reddit.com", 0.07, "#d8572a"],
        ["DuckDuckGo", 0.04, "#de5833"], ["youtube.com", 0.02, "#c4302b"]
      ],
      goals: [
        ["Clicked through to shop", 1, null],
        ["Printed a guide", 0.7, null],
        ["Newsletter signup", 0.45, null]
      ],
      funnel: [
        ["Read a guide", 0.82], ["Scrolled to end", 0.39],
        ["Clicked a product link", 0.06], ["Clicked through to shop", 0.011]
      ]
    }
  };

  const HISTORY_DAYS = 180;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  function buildDaily(site) {
    const r = rng(site.seed);
    const days = [];
    for (let i = HISTORY_DAYS - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dow = d.getDay();
      const weekday = dow === 0 ? 0.78 : dow === 6 ? 0.86 : dow === 1 ? 1.08 : 1;
      const trend = 1 + site.growth * (HISTORY_DAYS - i);
      // A couple of one-off spikes (a newsletter send, a reddit thread).
      const spike = (i === 41 || i === 12) ? 1.7 : (i === 40 || i === 11) ? 1.25 : 1;
      const visitors = Math.round(site.base * weekday * trend * spike * (0.88 + r() * 0.24));
      const pagesPer = 2.1 + r() * 0.5;
      days.push({
        date: d,
        visitors: visitors,
        pageviews: Math.round(visitors * pagesPer),
        bounces: Math.round(visitors * (0.38 + r() * 0.1)),
        duration: Math.round(visitors * (120 + r() * 60)), // total seconds
        conversions: Math.round(visitors * site.convRate * (0.75 + r() * 0.5) * (spike > 1 ? 1.2 : 1))
      });
    }
    return days;
  }

  // Hour-by-hour for "Today" (up to the current hour) and the same hours yesterday.
  function buildHourly(site, daily, dayIndexFromEnd) {
    const day = daily[daily.length - 1 - dayIndexFromEnd];
    const r = rng(site.seed * 100 + dayIndexFromEnd);
    const shape = [];
    for (let h = 0; h < 24; h++) {
      const w = 0.15 + Math.exp(-Math.pow((h - 10) / 3.2, 2)) + 0.8 * Math.exp(-Math.pow((h - 20) / 2.5, 2));
      shape.push(w * (0.85 + r() * 0.3));
    }
    const total = shape.reduce((a, b) => a + b, 0);
    return shape.map(function (w, h) {
      const f = w / total;
      const d = new Date(day.date);
      d.setHours(h);
      return {
        date: d,
        visitors: Math.round(day.visitors * f),
        pageviews: Math.round(day.pageviews * f),
        bounces: Math.round(day.bounces * f),
        duration: Math.round(day.duration * f),
        conversions: Math.round(day.conversions * f * (0.6 + r() * 0.8))
      };
    });
  }

  // ---------- Formatting ----------
  const nf = new Intl.NumberFormat("en-GB");
  const compact = new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 });
  const fmtInt = (n) => (n >= 10000 ? compact.format(n) : nf.format(n));
  const fmtPct = (n) => (n * 100).toFixed(1) + "%";
  const fmtDur = (s) => {
    s = Math.round(s);
    const m = Math.floor(s / 60);
    return m + "m " + String(s % 60).padStart(2, "0") + "s";
  };
  const dayFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
  const longDayFmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const hourFmt = (d) => String(d.getHours()).padStart(2, "0") + ":00";

  // ---------- Metrics ----------
  const METRICS = [
    { key: "visitors", label: "Unique visitors", fmt: fmtInt, value: (t) => t.visitors, higherIsBetter: true },
    { key: "pageviews", label: "Pageviews", fmt: fmtInt, value: (t) => t.pageviews, higherIsBetter: true },
    { key: "bounce", label: "Bounce rate", fmt: fmtPct, value: (t) => t.visitors ? t.bounces / t.visitors : 0, higherIsBetter: false, ratio: true },
    { key: "duration", label: "Visit duration", fmt: fmtDur, value: (t) => t.visitors ? t.duration / t.visitors : 0, higherIsBetter: true, ratio: true },
    { key: "conversions", label: "Conversions", fmt: fmtInt, value: (t) => t.conversions, higherIsBetter: true, extra: (t) => t.visitors ? fmtPct(t.conversions / t.visitors) + " of visitors" : "" }
  ];

  function sum(rows) {
    const t = { visitors: 0, pageviews: 0, bounces: 0, duration: 0, conversions: 0 };
    rows.forEach(function (r) {
      t.visitors += r.visitors; t.pageviews += r.pageviews; t.bounces += r.bounces;
      t.duration += r.duration; t.conversions += r.conversions;
    });
    return t;
  }

  // ---------- State ----------
  const state = { site: "fernwood", days: 30, metric: "visitors" };
  const cache = {};

  function getData() {
    const site = SITES[state.site];
    if (!cache[state.site]) cache[state.site] = buildDaily(site);
    const daily = cache[state.site];
    if (state.days === 1) {
      const nowHour = new Date().getHours();
      return {
        hourly: true,
        current: buildHourly(site, daily, 0).slice(0, nowHour + 1),
        previous: buildHourly(site, daily, 1).slice(0, nowHour + 1),
        site: site
      };
    }
    const n = state.days;
    return {
      hourly: false,
      current: daily.slice(-n),
      previous: daily.slice(-2 * n, -n),
      site: site
    };
  }

  // ---------- KPIs ----------
  function renderKpis(data) {
    const cur = sum(data.current);
    const prev = sum(data.previous);
    const el = document.getElementById("kpis");
    el.innerHTML = "";
    METRICS.forEach(function (m) {
      const a = m.value(cur), b = m.value(prev);
      const change = b ? (a - b) / b : 0;
      const flat = Math.abs(change) < 0.005;
      const good = (change > 0) === m.higherIsBetter;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "kpi" + (m.key === state.metric ? " active" : "");
      btn.setAttribute("aria-pressed", m.key === state.metric);
      const arrow = flat ? "→" : change > 0 ? "↑" : "↓";
      const cmp = data.hourly ? "vs. same time yesterday" : "vs. previous " + state.days + " days";
      btn.innerHTML =
        '<div class="label">' + m.label + "</div>" +
        '<div class="value">' + m.fmt(a) + "</div>" +
        '<div class="delta ' + (flat ? "flat" : good ? "good" : "bad") + '" title="' + cmp + '">' +
        arrow + " " + Math.abs(change * 100).toFixed(1) + "%" +
        (m.extra ? ' <span class="muted">· ' + m.extra(cur) + "</span>" : "") +
        "</div>";
      btn.addEventListener("click", function () {
        state.metric = m.key;
        render();
      });
      el.appendChild(btn);
    });
  }

  // ---------- Chart ----------
  function niceMax(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const n = v / p;
    const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return step * p;
  }

  function renderChart(data) {
    const m = METRICS.find((x) => x.key === state.metric);
    document.getElementById("chart-title").textContent = m.label;
    const svg = document.getElementById("chart");
    svg.setAttribute("aria-label", m.label + " over time");
    const W = svg.clientWidth || 800, H = 260;
    const pad = { l: 48, r: 12, t: 12, b: 26 };
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);

    const cur = data.current.map((d) => m.value(sum([d])));
    const prev = data.previous.map((d) => m.value(sum([d])));
    const max = niceMax(Math.max.apply(null, cur.concat(prev)) * 1.05);
    const n = Math.max(cur.length, 2);
    const slots = data.hourly ? 24 : n;
    const x = (i) => pad.l + (slots === 1 ? 0 : (i / (slots - 1)) * (W - pad.l - pad.r));
    const y = (v) => pad.t + (1 - v / max) * (H - pad.t - pad.b);

    let out = "";
    for (let i = 0; i <= 4; i++) {
      const v = (max / 4) * i;
      out += '<line class="grid-line" x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>';
      out += '<text class="axis" x="' + (pad.l - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + m.fmt(v).replace(/m 00s$/, "m") + "</text>";
    }

    // x labels: about 6 evenly spaced
    const labelEvery = data.hourly ? 4 : Math.ceil(n / 6);
    const labelCount = data.hourly ? 24 : n;
    for (let i = 0; i < labelCount; i += labelEvery) {
      const label = data.hourly ? String(i).padStart(2, "0") + ":00" : dayFmt.format(data.current[i].date);
      out += '<text class="axis" x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="middle">' + label + "</text>";
    }

    const path = (vals) => vals.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + "," + y(v).toFixed(1)).join("");
    if (prev.length) out += '<path class="prev" d="' + path(prev) + '"/>';
    if (cur.length) {
      out += '<path class="area" d="' + path(cur) + "L" + x(cur.length - 1) + "," + y(0) + "L" + x(0) + "," + y(0) + 'Z"/>';
      out += '<path class="line" d="' + path(cur) + '"/>';
    }
    out += '<line class="cursor" id="cursor" y1="' + pad.t + '" y2="' + (H - pad.b) + '" visibility="hidden"/>';
    out += '<circle class="marker" id="marker" r="4" visibility="hidden"/>';
    out += '<rect id="hit" x="' + pad.l + '" y="0" width="' + (W - pad.l - pad.r) + '" height="' + H + '" fill="transparent"/>';
    svg.innerHTML = out;

    const tip = document.getElementById("tooltip");
    const cursor = svg.querySelector("#cursor");
    const marker = svg.querySelector("#marker");
    const hit = svg.querySelector("#hit");

    function hide() {
      tip.hidden = true;
      cursor.setAttribute("visibility", "hidden");
      marker.setAttribute("visibility", "hidden");
    }
    hit.addEventListener("mouseleave", hide);
    hit.addEventListener("mousemove", function (e) {
      const rect = svg.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W;
      let i = Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (slots - 1));
      i = Math.max(0, Math.min(cur.length - 1, i));
      if (!cur.length) return hide();
      const cx = x(i);
      cursor.setAttribute("x1", cx); cursor.setAttribute("x2", cx);
      cursor.setAttribute("visibility", "visible");
      marker.setAttribute("cx", cx); marker.setAttribute("cy", y(cur[i]));
      marker.setAttribute("visibility", "visible");

      const d = data.current[i].date;
      const when = data.hourly ? hourFmt(d) : longDayFmt.format(d);
      let html = when + "<br><b>" + m.fmt(cur[i]) + "</b> " + m.label.toLowerCase();
      if (prev[i] !== undefined) {
        const pd = data.previous[i].date;
        const pwhen = data.hourly ? "yesterday" : dayFmt.format(pd);
        html += '<br><span class="t-prev">' + m.fmt(prev[i]) + " on " + pwhen + "</span>";
      }
      tip.innerHTML = html;
      tip.hidden = false;
      const left = (cx / W) * rect.width;
      tip.style.left = Math.max(70, Math.min(rect.width - 70, left)) + "px";
      tip.style.top = Math.max(0, (y(cur[i]) / H) * rect.height - 70) + "px";
    });
  }

  // ---------- Breakdowns ----------
  function escapeHtml(s) {
    return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  // Shares wobble a little per range so switching ranges doesn't just rescale identical lists.
  function jitter(seed) {
    const r = rng(seed);
    return () => 0.85 + r() * 0.3;
  }

  function renderBarList(id, rows, opts) {
    const el = document.getElementById(id);
    const max = Math.max.apply(null, rows.map((r) => r.value)) || 1;
    el.innerHTML = rows.map(function (r) {
      return "<tr>" +
        '<td class="bar-cell"><span class="bar" style="width:' + ((r.value / max) * 100).toFixed(1) + '%"></span>' +
        '<span class="name" title="' + escapeHtml(r.name) + '">' + (r.icon || "") + escapeHtml(r.name) +
        (r.note ? '<span class="value-note">' + escapeHtml(r.note) + "</span>" : "") + "</span></td>" +
        '<td class="num">' + fmtInt(r.value) + "</td>" +
        (opts && opts.sub ? '<td class="sub">' + r.sub + "</td>" : "") +
        "</tr>";
    }).join("");
  }

  function renderBreakdowns(data) {
    const site = data.site;
    const tot = sum(data.current);
    const j = jitter(site.seed * 7 + state.days);

    const pages = site.pages
      .map((p) => ({ name: p[0], value: Math.round(tot.visitors * p[1] * j()) }))
      .sort((a, b) => b.value - a.value);
    // Share of visitors that saw each page / came from each source
    const share = (v) => (tot.visitors ? Math.round((v / tot.visitors) * 100) : 0) + "%";
    pages.forEach((p) => { p.sub = share(p.value); });
    renderBarList("pages", pages, { sub: true });

    const refTotal = site.referrers.reduce((a, r) => a + r[1], 0);
    const refs = site.referrers
      .map((r) => ({
        name: r[0],
        value: Math.round((tot.visitors * r[1] / refTotal) * j()),
        icon: '<span class="favicon" style="background:' + r[2] + '">' + r[0].charAt(0).toUpperCase() + "</span>"
      }))
      .sort((a, b) => b.value - a.value);
    refs.forEach((r) => { r.sub = share(r.value); });
    renderBarList("referrers", refs, { sub: true });

    // Goals: the first goal's count is the "Conversions" KPI; others are relative to it.
    const goals = site.goals.map((g, i) => {
      const value = i === 0 ? tot.conversions : Math.round(tot.conversions * g[1] * j());
      return { name: g[0], value: value, note: g[2], sub: fmtPct(value / tot.visitors) };
    });
    renderBarList("goals", goals, { sub: true });

    // Funnel, anchored to the same total as the KPI.
    const steps = site.funnel.map((s, i, arr) => {
      const last = i === arr.length - 1;
      return { name: s[0], value: last ? tot.conversions : Math.round(tot.visitors * s[1] * j()) };
    });
    for (let i = 1; i < steps.length; i++) steps[i].value = Math.min(steps[i].value, steps[i - 1].value);
    document.getElementById("funnel-total").textContent = fmtInt(tot.visitors) + " visitors entered";
    const top = steps[0].value || 1;
    document.getElementById("funnel").innerHTML = steps.map(function (s, i) {
      const drop = i ? 1 - s.value / (steps[i - 1].value || 1) : null;
      return "<li>" +
        '<div class="step-top"><span>' + escapeHtml(s.name) + '</span><span class="n">' + fmtInt(s.value) +
        ' <span class="muted">' + fmtPct(s.value / tot.visitors) + "</span></span></div>" +
        '<div class="step-track"><div class="step-fill" style="width:' + ((s.value / top) * 100).toFixed(1) + '%"></div></div>' +
        (drop !== null ? '<div class="drop"><em>' + fmtPct(drop) + "</em> dropped off from the previous step</div>" : "") +
        "</li>";
    }).join("");
  }

  // ---------- Live counter ----------
  let liveTimer = null;
  function startLive() {
    const el = document.getElementById("live-count");
    const site = SITES[state.site];
    const r = rng(Date.now() & 0xffff);
    let n = Math.round(site.base / 60);
    el.textContent = n;
    clearInterval(liveTimer);
    liveTimer = setInterval(function () {
      n = Math.max(1, n + Math.round((r() - 0.5) * 4));
      el.textContent = n;
    }, 4000);
  }

  // ---------- Wiring ----------
  function render() {
    const data = getData();
    renderKpis(data);
    renderChart(data);
    renderBreakdowns(data);
  }

  document.querySelectorAll(".range button").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll(".range button").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      state.days = Number(b.dataset.days);
      render();
    });
  });

  document.getElementById("site").addEventListener("change", function (e) {
    state.site = e.target.value;
    document.title = "Tally · " + e.target.selectedOptions[0].textContent;
    startLive();
    render();
  });

  let resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { renderChart(getData()); }, 100);
  });

  startLive();
  render();
})();
