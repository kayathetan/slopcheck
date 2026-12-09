(function () {
  "use strict";

  const MIN = 60 * 1000;
  const NOW = Math.floor(Date.now() / MIN) * MIN;
  const SLO = 400;

  const SERVICES = [
    { id: "gateway",  name: "Public gateway",      host: "api.pollard.dev",            region: "global",    every: 30, base: 48,  spread: 14 },
    { id: "auth",     name: "Auth",                host: "auth.pollard.dev/v1",        region: "us-east-1", every: 30, base: 92,  spread: 30 },
    { id: "payments", name: "Payments",            host: "api.pollard.dev/v2/charges", region: "us-east-1", every: 30, base: 168, spread: 55 },
    { id: "search",   name: "Search",              host: "search.pollard.dev",         region: "eu-west-1", every: 60, base: 140, spread: 60 },
    { id: "files",    name: "Files",               host: "files.pollard.dev/upload",   region: "us-west-2", every: 60, base: 210, spread: 70 },
    { id: "webhooks", name: "Webhook dispatcher",  host: "hooks.pollard.dev",          region: "us-east-1", every: 60, base: 75,  spread: 25 },
    { id: "notify",   name: "Notifications",       host: "notify.pollard.dev",         region: "eu-west-1", every: 120, base: 120, spread: 40 },
    { id: "reports",  name: "Report exports",      host: "reports.pollard.dev",        region: "us-west-2", every: 300, base: 320, spread: 90 },
  ];

  // start/end in minutes ago; end null = still ongoing
  const INCIDENTS = [
    {
      id: "INC-214", service: "webhooks", kind: "down", state: "open",
      title: "Webhook deliveries timing out",
      start: 23, end: null,
      detail: "All checks to <code>hooks.pollard.dev</code> failing with connect timeout after 10s.",
      updates: [
        [23, "Check failed from 3 of 3 locations. Incident opened automatically."],
        [19, "Paged on-call (M. Okafor). Acknowledged."],
        [8, "Queue workers restarted. Checks still failing; looking at the load balancer."],
      ],
    },
    {
      id: "INC-213", service: "search", kind: "degraded", state: "monitoring",
      title: "p95 latency over SLO in eu-west-1",
      start: 130, end: null,
      detail: "p95 has been above 400 ms since a reindex job started. Requests still succeed.",
      updates: [
        [130, "p95 crossed 400 ms for 5 consecutive checks."],
        [95, "Reindex job throttled to half concurrency."],
        [40, "p95 back near 380 ms. Watching until the job finishes."],
      ],
    },
    {
      id: "INC-209", service: "auth", kind: "down", state: "resolved",
      title: "Token refresh returning 401",
      start: 3 * 1440 + 310, end: 3 * 1440 + 263,
      detail: "A key rotation went out before the new public key was published.",
      updates: [
        [3 * 1440 + 310, "Check on <code>/v1/token/refresh</code> returned 401."],
        [3 * 1440 + 291, "Rolled back signing key."],
        [3 * 1440 + 263, "All locations passing. Resolved."],
      ],
    },
    {
      id: "INC-204", service: "payments", kind: "down", state: "resolved",
      title: "Charges failing during database failover",
      start: 9 * 1440 + 620, end: 9 * 1440 + 608,
      detail: "Primary failover took 12 minutes instead of the expected 40 seconds.",
      updates: [
        [9 * 1440 + 620, "503s from <code>/v2/charges</code> in all regions."],
        [9 * 1440 + 608, "Replica promoted. Charges succeeding again."],
      ],
    },
    {
      id: "INC-198", service: "files", kind: "degraded", state: "resolved",
      title: "Uploads over 50 MB slow or failing",
      start: 18 * 1440 + 900, end: 18 * 1440 + 775,
      detail: "Multipart uploads hit a proxy body-size limit after a config change.",
      updates: [
        [18 * 1440 + 900, "Upload check latency above 2 s."],
        [18 * 1440 + 775, "Proxy limit restored. Resolved."],
      ],
    },
    {
      id: "INC-191", service: "gateway", kind: "down", state: "resolved",
      title: "DNS lookups failing for api.pollard.dev",
      start: 26 * 1440 + 200, end: 26 * 1440 + 194,
      detail: "Registrar-side outage. Cached resolvers kept most traffic working.",
      updates: [
        [26 * 1440 + 200, "NXDOMAIN from 2 of 3 check locations."],
        [26 * 1440 + 194, "Lookups resolving again."],
      ],
    },
  ];

  const RANGES = {
    "24h": { minutes: 1440, points: 96, label: "24 hours" },
    "7d": { minutes: 7 * 1440, points: 168, label: "7 days" },
    "30d": { minutes: 30 * 1440, points: 120, label: "30 days" },
  };

  const state = { range: "24h", selected: "payments", filter: "all" };

  // ---------- helpers ----------
  function rng(seedStr) {
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h += 0x6d2b79f5;
      let t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function ago(min) {
    if (min < 1) return "just now";
    if (min < 60) return min + "m ago";
    if (min < 1440) return Math.floor(min / 60) + "h " + (min % 60) + "m ago";
    const d = Math.floor(min / 1440);
    return d + (d === 1 ? " day ago" : " days ago");
  }
  function dur(min) {
    if (min < 60) return min + " min";
    const h = Math.floor(min / 60), m = min % 60;
    return h + "h" + (m ? " " + m + "m" : "");
  }
  function clock(minAgo, withDate) {
    const d = new Date(NOW - minAgo * MIN);
    const t = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
    if (!withDate) return t;
    return d.toLocaleDateString([], { month: "short", day: "numeric" }) + " " + t;
  }
  function pct(x) {
    if (x >= 0.99995) return "100%";
    return (Math.floor(x * 10000) / 100).toFixed(2) + "%";
  }

  // ---------- derived data ----------
  function incidentsFor(svc) { return INCIDENTS.filter((i) => i.service === svc); }

  function statusOf(svc) {
    const open = incidentsFor(svc).filter((i) => i.end === null);
    if (open.some((i) => i.kind === "down")) return "down";
    if (open.length) return "degraded";
    return "up";
  }

  function conditionAt(svc, minAgo) {
    let c = "up";
    for (const i of incidentsFor(svc)) {
      const end = i.end === null ? -1 : i.end;
      if (minAgo <= i.start && minAgo > end) {
        if (i.kind === "down") return "down";
        c = "degraded";
      }
    }
    return c;
  }

  function downMinutes(svc, windowMin) {
    let total = 0;
    for (const i of incidentsFor(svc)) {
      if (i.kind !== "down") continue;
      const s = Math.min(i.start, windowMin);
      const e = Math.max(i.end === null ? 0 : i.end, 0);
      if (s > e) total += s - e;
    }
    return total;
  }

  function uptime(svc, windowMin) { return 1 - downMinutes(svc, windowMin) / windowMin; }

  const seriesCache = {};
  function series(svcId, rangeKey) {
    const key = svcId + rangeKey;
    if (seriesCache[key]) return seriesCache[key];
    const svc = SERVICES.find((s) => s.id === svcId);
    const r = RANGES[rangeKey];
    const step = r.minutes / r.points;
    const rand = rng(key);
    const out = [];
    let drift = 0;
    for (let k = r.points - 1; k >= 0; k--) {
      const minAgo = k * step;
      const t = new Date(NOW - minAgo * MIN);
      const hour = t.getUTCHours() + t.getUTCMinutes() / 60;
      const daily = 0.5 + 0.5 * Math.sin(((hour - 9) / 24) * Math.PI * 2); // busier mid-day UTC
      drift = drift * 0.85 + (rand() - 0.5) * 0.3;
      let p50 = svc.base * (1 + daily * 0.25 + drift * 0.3) + (rand() - 0.5) * svc.spread * 0.3;
      let p95 = p50 * (1.7 + rand() * 0.5 + daily * 0.3);
      if (rand() < 0.03) p95 *= 1.6; // occasional spike
      const cond = conditionAt(svcId, Math.round(minAgo));
      if (cond === "degraded") { p50 *= 1.9; p95 *= 2.6; }
      out.push({ minAgo, cond, p50: cond === "down" ? null : Math.round(p50), p95: cond === "down" ? null : Math.round(p95) });
    }
    seriesCache[key] = out;
    return out;
  }

  function percentile(arr, p) {
    const a = arr.filter((v) => v != null).sort((x, y) => x - y);
    if (!a.length) return null;
    return a[Math.min(a.length - 1, Math.floor(p * a.length))];
  }

  // ---------- render ----------
  function renderOverall() {
    const down = SERVICES.filter((s) => statusOf(s.id) === "down");
    const deg = SERVICES.filter((s) => statusOf(s.id) === "degraded");
    let cls = "up", text = "<strong>All services operational</strong>";
    if (down.length) {
      cls = "down";
      text = "<strong>" + down.map((s) => esc(s.name)).join(", ") + " down</strong>";
      if (deg.length) text += " · " + deg.map((s) => esc(s.name)).join(", ") + " degraded";
    } else if (deg.length) {
      cls = "degraded";
      text = "<strong>" + deg.map((s) => esc(s.name)).join(", ") + " degraded</strong>";
    }
    $("#overall").innerHTML = '<span class="dot ' + cls + '"></span>' + text;
  }

  function renderStats() {
    const r = RANGES[state.range];
    const up = SERVICES.filter((s) => statusOf(s.id) === "up").length;
    const totalDown = SERVICES.reduce((a, s) => a + downMinutes(s.id, r.minutes), 0);
    const avgUp = SERVICES.reduce((a, s) => a + uptime(s.id, r.minutes), 0) / SERVICES.length;
    const p95s = SERVICES.map((s) => percentile(series(s.id, state.range).map((p) => p.p95), 0.95));
    const slowest = SERVICES[p95s.indexOf(Math.max.apply(null, p95s))];
    const medP95 = percentile(p95s, 0.5);
    const open = INCIDENTS.filter((i) => i.end === null);
    const oldest = open.reduce((a, i) => Math.max(a, i.start), 0);
    const overSlo = p95s.filter((v) => v > SLO).length;

    $("#stats").innerHTML = [
      stat("Operational", up + '<small>/ ' + SERVICES.length + "</small>",
        up === SERVICES.length ? "Every check passing" : '<span class="bad">' + (SERVICES.length - up) + " need attention</span>"),
      stat("Uptime, " + r.label, pct(avgUp),
        totalDown ? dur(totalDown) + " of downtime across all services" : "No downtime"),
      stat("Median p95, " + r.label, medP95 + "<small>ms</small>",
        overSlo ? '<span class="bad">' + overSlo + " over SLO</span> · slowest: " + esc(slowest.name)
                : "All under the " + SLO + " ms SLO"),
      stat("Open incidents", String(open.length),
        open.length ? "Oldest opened " + ago(oldest) : '<span class="good">Nothing open</span>'),
    ].join("");
  }
  function stat(label, value, sub) {
    return '<div class="stat"><div class="label">' + label + '</div><div class="value">' + value +
      '</div><div class="sub">' + sub + "</div></div>";
  }

  function renderServices() {
    const r = RANGES[state.range];
    const order = { down: 0, degraded: 1, up: 2 };
    const rows = SERVICES.slice().sort((a, b) => order[statusOf(a.id)] - order[statusOf(b.id)]);
    $("#svc-body").innerHTML = rows.map((s) => {
      const st = statusOf(s.id);
      const u = uptime(s.id, r.minutes);
      const uCls = u < 0.999 ? "uptime-low" : u < 0.9999 ? "uptime-mid" : "";
      const p95 = percentile(series(s.id, state.range).map((p) => p.p95), 0.95);
      const bars = [];
      const everyMin = s.every / 60;
      for (let k = 89; k >= 0; k--) {
        const minAgo = Math.round(k * everyMin);
        const c = conditionAt(s.id, minAgo);
        bars.push('<i class="' + (c === "up" ? "" : c) + '" title="' + clock(k * everyMin) + " · " + c + '"></i>');
      }
      const checkedSec = (s.id.length * 7) % s.every;
      const lastCheck = checkedSec < 60 ? checkedSec + "s ago" : Math.round(checkedSec / 60) + "m ago";
      return '<tr tabindex="0" data-id="' + s.id + '" aria-selected="' + (s.id === state.selected) + '">' +
        '<td><div class="svc-name"><span class="dot ' + st + '" title="' + st + '"></span><b>' + esc(s.name) + "</b></div>" +
        '<div class="svc-meta">' + esc(s.host) + " · " + esc(s.region) + "</div></td>" +
        '<td class="num ' + uCls + '">' + pct(u) + "</td>" +
        '<td class="hist-cell"><div class="hist" aria-label="Last 90 checks, every ' + (s.every >= 60 ? s.every / 60 + " min" : s.every + " s") + '">' + bars.join("") + "</div></td>" +
        '<td class="num' + (p95 > SLO ? " uptime-low" : "") + '">' + p95 + " ms</td>" +
        '<td class="num muted">' + lastCheck + "</td></tr>";
    }).join("");
  }

  function renderChart() {
    const svc = SERVICES.find((s) => s.id === state.selected);
    const data = series(svc.id, state.range);
    const r = RANGES[state.range];
    $("#chart-name").textContent = svc.name + " · " + r.label;

    const box = $("#chart");
    const W = box.clientWidth || 500, H = box.clientHeight || 230;
    const pad = { l: 48, r: 10, t: 14, b: 24 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const maxV = Math.max(SLO * 1.15, ...data.map((d) => d.p95 || 0));
    const niceMax = Math.ceil(maxV / 100) * 100;
    const x = (i) => pad.l + (i / (data.length - 1)) * iw;
    const y = (v) => pad.t + ih - (v / niceMax) * ih;

    function path(key) {
      let d = "", pen = false;
      data.forEach((p, i) => {
        if (p[key] == null) { pen = false; return; }
        d += (pen ? "L" : "M") + x(i).toFixed(1) + "," + y(p[key]).toFixed(1);
        pen = true;
      });
      return d;
    }
    function area() {
      let d = "", run = [];
      const flush = () => {
        if (run.length > 1) {
          d += "M" + run.map((i) => x(i).toFixed(1) + "," + y(data[i].p95).toFixed(1)).join("L");
          d += "L" + run.slice().reverse().map((i) => x(i).toFixed(1) + "," + y(data[i].p50).toFixed(1)).join("L") + "Z";
        }
        run = [];
      };
      data.forEach((p, i) => { if (p.p95 == null) flush(); else run.push(i); });
      flush();
      return d;
    }

    let svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="p50 and p95 response time for ' + esc(svc.name) + '">';
    const ticks = 4;
    for (let t = 0; t <= ticks; t++) {
      const v = (niceMax / ticks) * t;
      svg += '<line class="grid-line" x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>';
      svg += '<text class="axis" x="' + (pad.l - 8) + '" y="' + (y(v) + 3.5) + '" text-anchor="end">' + Math.round(v) + "</text>";
    }
    // outage bands
    data.forEach((p, i) => {
      if (p.cond !== "down") return;
      const w = iw / (data.length - 1);
      svg += '<rect class="gap" x="' + (x(i) - w / 2) + '" y="' + pad.t + '" width="' + w + '" height="' + ih + '"/>';
    });
    svg += '<line class="slo" x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + y(SLO) + '" y2="' + y(SLO) + '"/>';
    svg += '<path class="a95" d="' + area() + '"/>';
    svg += '<path class="l95" d="' + path("p95") + '"/>';
    svg += '<path class="l50" d="' + path("p50") + '"/>';
    // x labels
    const nLabels = W < 420 ? 3 : 5;
    for (let j = 0; j < nLabels; j++) {
      const i = Math.round((j / (nLabels - 1)) * (data.length - 1));
      const anchor = j === 0 ? "start" : j === nLabels - 1 ? "end" : "middle";
      const label = j === nLabels - 1 ? "now" : clock(data[i].minAgo, state.range !== "24h");
      svg += '<text class="axis" x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="' + anchor + '">' + label + "</text>";
    }
    svg += '<line class="cursor" id="cursor" y1="' + pad.t + '" y2="' + (pad.t + ih) + '" x1="-10" x2="-10"/>';
    svg += "</svg>";

    const tip = $("#tip");
    box.innerHTML = svg;
    box.appendChild(tip);
    tip.hidden = true;

    const svgEl = box.querySelector("svg");
    const cursor = box.querySelector("#cursor");
    svgEl.addEventListener("mousemove", (e) => {
      const rect = svgEl.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * W;
      const i = Math.max(0, Math.min(data.length - 1, Math.round(((mx - pad.l) / iw) * (data.length - 1))));
      const p = data[i];
      cursor.setAttribute("x1", x(i)); cursor.setAttribute("x2", x(i));
      tip.hidden = false;
      tip.style.left = Math.max(70, Math.min(W - 70, (x(i) / W) * rect.width)) + "px";
      tip.innerHTML = '<div class="t">' + clock(p.minAgo, state.range !== "24h") + "</div>" +
        (p.cond === "down" ? "Down: checks failing"
          : "p50 " + p.p50 + " ms<br>p95 " + p.p95 + " ms" + (p.cond === "degraded" ? " · degraded" : ""));
    });
    svgEl.addEventListener("mouseleave", () => { tip.hidden = true; cursor.setAttribute("x1", -10); cursor.setAttribute("x2", -10); });

    const p50 = percentile(data.map((d) => d.p50), 0.5);
    const p95 = percentile(data.map((d) => d.p95), 0.95);
    const over = data.filter((d) => d.p95 != null && d.p95 > SLO).length;
    const live = data.filter((d) => d.p95 != null).length;
    $("#chart-foot").innerHTML =
      "<div><dt>Median p50</dt><dd>" + p50 + " ms</dd></div>" +
      "<div><dt>p95</dt><dd>" + p95 + " ms</dd></div>" +
      "<div><dt>Time over SLO</dt><dd>" + (live ? Math.round((over / live) * 1000) / 10 : 0) + "%</dd></div>";
  }

  function renderIncidents() {
    const list = INCIDENTS.filter((i) =>
      state.filter === "all" ? true : state.filter === "open" ? i.end === null : i.end !== null);
    if (!list.length) {
      $("#inc-list").innerHTML = '<li class="empty">No ' + state.filter + " incidents.</li>";
      return;
    }
    $("#inc-list").innerHTML = list.map((i) => {
      const svc = SERVICES.find((s) => s.id === i.service);
      const length = (i.end === null ? i.start : i.start - i.end);
      const when = i.end === null ? "for " + dur(length) : ago(i.start) + " · " + dur(length);
      return '<li class="inc">' +
        '<div class="inc-top"><span class="badge ' + i.state + '">' + i.state + "</span>" +
        '<span class="inc-title">' + esc(i.title) + "</span>" +
        '<span class="inc-when">' + when + "</span></div>" +
        '<p class="inc-meta">' + esc(i.id) + " · " + esc(svc.name) + " · " + (i.kind === "down" ? "outage" : "degraded") + ". " + i.detail + "</p>" +
        "<details" + (i.end === null ? " open" : "") + "><summary>" + i.updates.length + " updates</summary>" +
        '<ol class="timeline">' + i.updates.map((u) =>
          "<li><time>" + clock(u[0], i.end !== null) + "</time>" + u[1] + "</li>").join("") +
        "</ol></details></li>";
    }).join("");
  }

  function renderAll() {
    renderOverall();
    renderStats();
    renderServices();
    renderChart();
    renderIncidents();
  }

  // ---------- events ----------
  function selectTab(group, btn) {
    group.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
  }
  $(".range").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    state.range = b.dataset.range; selectTab(e.currentTarget, b);
    renderStats(); renderServices(); renderChart();
  });
  $(".filter").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    state.filter = b.dataset.f; selectTab(e.currentTarget, b);
    renderIncidents();
  });
  function pick(row) {
    if (!row) return;
    state.selected = row.dataset.id;
    document.querySelectorAll("#svc-body tr").forEach((tr) =>
      tr.setAttribute("aria-selected", String(tr === row)));
    renderChart();
  }
  $("#svc-body").addEventListener("click", (e) => pick(e.target.closest("tr")));
  $("#svc-body").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(e.target.closest("tr")); }
  });
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(renderChart, 120); });

  renderAll();
})();
