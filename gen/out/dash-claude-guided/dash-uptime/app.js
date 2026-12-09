(function () {
  "use strict";

  // ---------- data ----------
  var BUCKETS = 96;              // 24 h of 15-minute buckets
  var BUCKET_MS = 15 * 60 * 1000;
  var CHECKS_PER_BUCKET = 15;    // one check a minute

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var monitors = [
    { name: "Checkout API", url: "api.fernhill.app/v2/checkout", base: 180, threshold: 600, d30: 99.97, slow: [[59, 59]] },
    { name: "Web app", url: "fernhill.app", base: 240, threshold: 800, d30: 99.99 },
    { name: "Sign-in", url: "auth.fernhill.app", base: 120, threshold: 500, d30: 100 },
    { name: "Search", url: "search.fernhill.app", base: 290, threshold: 600, d30: 99.92, slow: [[88, 95]] },
    { name: "Webhooks", url: "hooks.fernhill.app", base: 95, threshold: 400, d30: 99.81, down: [[57, 59]], fails: [[70, 1]] },
    { name: "Image CDN", url: "img.fernhill.app", base: 55, threshold: 300, d30: 100 },
    { name: "Database", url: "db-1.internal:5432", base: 9, threshold: 50, d30: 100, unit: "tcp" },
    { name: "Email sending", url: "smtp relay, port 587", base: 410, threshold: 1500, d30: 99.95, slow: [[20, 21]], fails: [[21, 1]] }
  ];

  var now = new Date();
  var bucketEnd = function (i) { return new Date(now.getTime() - (BUCKETS - 1 - i) * BUCKET_MS); };
  var bucketStart = function (i) { return new Date(bucketEnd(i).getTime() - BUCKET_MS); };

  function inRanges(i, ranges) {
    if (!ranges) return false;
    for (var k = 0; k < ranges.length; k++) if (i >= ranges[k][0] && i <= ranges[k][1]) return true;
    return false;
  }

  monitors.forEach(function (m, idx) {
    var r = rng(1000 + idx * 97);
    m.buckets = [];
    m.failed = 0;
    for (var i = 0; i < BUCKETS; i++) {
      var state = "up", failed = 0;
      // daily traffic swell in the afternoon
      var hour = bucketEnd(i).getHours() + bucketEnd(i).getMinutes() / 60;
      var swell = 1 + 0.18 * Math.max(0, Math.sin((hour - 8) / 24 * Math.PI * 2));
      var ms = m.base * swell * (0.88 + r() * 0.24);
      if (inRanges(i, m.down)) { state = "down"; failed = CHECKS_PER_BUCKET; ms = null; }
      else if (inRanges(i, m.slow)) { state = "degraded"; ms = m.threshold * (1.45 + r() * 0.35); }
      if (m.fails) m.fails.forEach(function (f) { if (f[0] === i) failed += f[1]; });
      m.failed += failed;
      m.buckets.push({ state: state, ms: ms, failed: failed });
    }
    m.current = m.buckets[BUCKETS - 1].state;
    m.lastCheckAgo = Math.floor(r() * 50) + 4;
    m.d24 = (1 - m.failed / (BUCKETS * CHECKS_PER_BUCKET)) * 100;
    var valid = m.buckets.filter(function (b) { return b.ms != null; }).map(function (b) { return b.ms; });
    m.p95now = m.buckets[BUCKETS - 1].ms;
    m.max = Math.max.apply(null, valid);
  });

  // incidents derived from the buckets
  var incidents = [];
  monitors.forEach(function (m) {
    var i = 0;
    while (i < BUCKETS) {
      var s = m.buckets[i].state;
      if (s === "up") { i++; continue; }
      var j = i;
      while (j + 1 < BUCKETS && m.buckets[j + 1].state === s) j++;
      incidents.push({ monitor: m, state: s, from: i, to: j, ongoing: j === BUCKETS - 1 && m.current === s });
      i = j + 1;
    }
  });
  incidents.sort(function (a, b) { return b.from - a.from; });

  var notes = {
    "Search": "Response times are above the 600 ms threshold. Every check still returns results. The index rebuild that started at the same time is the likely cause.",
    "Webhooks": "Returned 503 to every check after a deploy to the delivery workers. Rolled back, and queued deliveries were retried.",
    "Email sending": "The mail provider throttled outbound messages, so the relay took over 2 seconds to answer. One check timed out.",
    "Checkout API": "Slow for one 15-minute window while webhook delivery was down. Checkout itself kept working."
  };

  // ---------- formatting ----------
  function hhmm(d) {
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  function dur(ms) {
    var min = Math.round(ms / 60000);
    if (min < 60) return min + " min";
    var h = Math.floor(min / 60), mm = min % 60;
    return h + " h" + (mm ? " " + mm + " min" : "");
  }
  function fmtMs(ms) {
    if (ms == null) return "no response";
    if (ms >= 1000) return (ms / 1000).toFixed(2) + " s";
    return Math.round(ms) + " ms";
  }
  function pct(v) {
    if (v >= 100) return "100%";
    return v.toFixed(2) + "%";
  }
  var stateWord = { up: "Up", degraded: "Slow", down: "Down" };

  // ---------- tooltip ----------
  var tip = document.getElementById("tip");
  function showTip(html, x, y) {
    tip.innerHTML = html;
    tip.hidden = false;
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var left = x + 14, top = y + 14;
    if (left + w > window.innerWidth - 8) left = x - w - 14;
    if (top + h > window.innerHeight - 8) top = y - h - 14;
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }
  function hideTip() { tip.hidden = true; }

  // ---------- dial ----------
  var NS = "http://www.w3.org/2000/svg";
  var svg = document.getElementById("dial");
  var CX = 290, CY = 290, OUTER = 240, RING = 15, GAP = 3;
  var SWEEP = 270, SEG_GAP = 0.45;

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function pt(r, deg) {
    var a = deg * Math.PI / 180;
    return [CX + r * Math.sin(a), CY - r * Math.cos(a)];
  }
  function sector(r0, r1, a0, a1) {
    var p0 = pt(r1, a0), p1 = pt(r1, a1), p2 = pt(r0, a1), p3 = pt(r0, a0);
    var large = a1 - a0 > 180 ? 1 : 0;
    return "M" + p0[0].toFixed(2) + " " + p0[1].toFixed(2) +
      "A" + r1 + " " + r1 + " 0 " + large + " 1 " + p1[0].toFixed(2) + " " + p1[1].toFixed(2) +
      "L" + p2[0].toFixed(2) + " " + p2[1].toFixed(2) +
      "A" + r0 + " " + r0 + " 0 " + large + " 0 " + p3[0].toFixed(2) + " " + p3[1].toFixed(2) + "Z";
  }

  var ringEls = [], labelEls = [];
  var step = SWEEP / BUCKETS;

  // hour ticks: every 6 h back from now
  [24, 18, 12, 6].forEach(function (hAgo) {
    var deg = SWEEP * (1 - hAgo / 24);
    var a = pt(OUTER + 6, deg), b = pt(OUTER + 13, deg), t = pt(OUTER + 28, deg);
    el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], "class": "tick-line" }, svg);
    var txt = el("text", { x: t[0], y: t[1], "class": "tick-text", "text-anchor": "middle", "dominant-baseline": "middle" }, svg);
    txt.textContent = hhmm(new Date(now.getTime() - hAgo * 3600000));
  });

  monitors.forEach(function (m, mi) {
    var r1 = OUTER - mi * (RING + GAP), r0 = r1 - RING;
    var g = el("g", { "class": "ring", "data-i": mi }, svg);
    m.buckets.forEach(function (b, i) {
      var a0 = i * step + SEG_GAP / 2, a1 = (i + 1) * step - SEG_GAP / 2;
      var p = el("path", { d: sector(r0, r1, a0, a1), "class": "seg seg-" + b.state }, g);
      p.addEventListener("mousemove", function (e) {
        var rows = "<strong>" + m.name + "</strong>" +
          hhmm(bucketStart(i)) + " to " + hhmm(bucketEnd(i)) + "<br>" +
          stateWord[b.state] + ", " + (b.state === "down" ? "15 of 15 checks failed" :
            "p95 " + fmtMs(b.ms) + (b.failed ? ", " + b.failed + " check failed" : ""));
        showTip(rows, e.clientX, e.clientY);
        setActive(mi, false);
      });
      p.addEventListener("mouseleave", function () { hideTip(); setActive(selected, false); });
    });
    ringEls.push(g);
    var lab = el("text", { x: CX - 10, y: CY - (r0 + r1) / 2 + 0.5, "class": "ring-label" }, svg);
    lab.textContent = m.name;
    labelEls.push(lab);
  });

  // now hand
  var innerR = OUTER - monitors.length * (RING + GAP) + GAP;
  var h0 = pt(innerR - 6, SWEEP), h1 = pt(OUTER + 14, SWEEP), ht = pt(OUTER + 18, SWEEP);
  el("line", { x1: h0[0], y1: h0[1], x2: h1[0], y2: h1[1], "class": "now-hand" }, svg);
  var nowLab = el("text", { x: ht[0], y: ht[1] - 12, "class": "now-text", "text-anchor": "start" }, svg);
  nowLab.textContent = "Now";

  // hub
  var upNow = monitors.filter(function (m) { return m.current === "up"; }).length;
  var hubBig = el("text", { x: CX, y: CY + 4, "class": "hub-big" }, svg);
  hubBig.textContent = upNow + "/" + monitors.length;
  var hubSmall = el("text", { x: CX, y: CY + 32, "class": "hub-small" }, svg);
  hubSmall.textContent = "up right now";

  // ---------- selection ----------
  var selected = -1;
  var rowEls = [];
  function setActive(i, fromRow) {
    ringEls.forEach(function (g, k) { g.classList.toggle("is-dim", i >= 0 && k !== i); });
    labelEls.forEach(function (l, k) { l.classList.toggle("is-active", k === i); });
    rowEls.forEach(function (r, k) { r.classList.toggle("is-active", k === selected); });
  }

  // ---------- summary ----------
  var problems = monitors.filter(function (m) { return m.current !== "up"; });
  var headline = document.getElementById("overview-title");
  var lede = document.getElementById("lede");
  var openBox = document.getElementById("open-incident");
  var ongoing = incidents.filter(function (x) { return x.ongoing; });

  if (!problems.length) {
    headline.textContent = "Every monitor is up.";
    lede.textContent = "All " + monitors.length + " monitors passed their last check.";
    openBox.hidden = true;
  } else {
    var p = problems[0];
    headline.textContent = p.name + " is " + (p.current === "down" ? "down" : "slow") +
      ". " + (problems.length === 1 ? "Everything else is up." : (monitors.length - problems.length) + " others are up.");
    var inc = ongoing[0];
    var since = bucketStart(inc.from);
    lede.textContent = p.name + " has answered above its " + fmtMs(p.threshold) + " threshold since " + hhmm(since) +
      ", " + dur(now - since) + " ago. The other " + (monitors.length - problems.length) +
      " monitors passed every check in the last 15 minutes.";

    openBox.dataset.kind = inc.state;
    openBox.innerHTML =
      "<h3>" + p.name + " is " + (inc.state === "down" ? "down" : "slow") + "</h3>" +
      "<p>Response p95 is " + fmtMs(p.p95now) + " against a " + fmtMs(p.threshold) + " threshold. " +
      (inc.state === "down" ? "Checks are failing." : "Checks still succeed.") + " Started " + hhmm(since) + ".</p>" +
      '<div class="row"><button class="btn" type="button" id="ack" aria-pressed="false">Acknowledge</button>' +
      '<span class="ack-state" id="ack-state" aria-live="polite">On-call is being paged every 10 minutes.</span></div>';
    var ack = document.getElementById("ack");
    var ackState = document.getElementById("ack-state");
    ack.addEventListener("click", function () {
      var on = ack.getAttribute("aria-pressed") !== "true";
      ack.setAttribute("aria-pressed", String(on));
      ack.textContent = on ? "Acknowledged" : "Acknowledge";
      ackState.textContent = on
        ? "You acknowledged this at " + hhmm(new Date()) + ". Paging is paused while it stays open."
        : "On-call is being paged every 10 minutes.";
    });
  }

  var totalChecks = monitors.length * BUCKETS * CHECKS_PER_BUCKET;
  var totalFailed = monitors.reduce(function (s, m) { return s + m.failed; }, 0);
  var fleet30 = monitors.reduce(function (s, m) { return s + m.d30; }, 0) / monitors.length;
  document.getElementById("fact-checks").textContent = totalChecks.toLocaleString("en");
  document.getElementById("fact-failed").textContent = totalFailed.toLocaleString("en");
  document.getElementById("fact-30d").textContent = pct(fleet30);

  // ---------- table ----------
  var icons = {
    up: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="currentColor"/><path d="M4.8 8.2l2.1 2.1 4.3-4.4" fill="none" style="stroke:var(--paper)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    degraded: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.2l7 13H1z" fill="currentColor"/><path d="M8 6v3.6" style="stroke:var(--paper)" stroke-width="1.8" stroke-linecap="round"/><circle cx="8" cy="11.8" r="1" style="fill:var(--paper)"/></svg>',
    down: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="3" fill="currentColor"/><path d="M5.3 5.3l5.4 5.4M10.7 5.3l-5.4 5.4" style="stroke:var(--paper)" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };

  var tbody = document.getElementById("monitor-rows");
  var agoCells = [];
  var SW = 200, SH = 34;

  monitors.forEach(function (m, mi) {
    var tr = document.createElement("tr");
    tr.innerHTML =
      '<td><button type="button" class="mon-btn" aria-pressed="false">' + m.name +
      '<span class="mon-url">' + m.url + "</span></button></td>" +
      '<td><span class="status status-' + m.current + '">' + icons[m.current] +
      '<span class="status-text">' + stateWord[m.current] + "</span></span></td>" +
      '<td class="num' + (m.d24 < 99.9 ? " warn-num" : "") + '">' + pct(m.d24) + "</td>" +
      '<td class="num">' + pct(m.d30) + "</td>" +
      '<td class="num' + (m.p95now > m.threshold ? " warn-num" : "") + '">' + fmtMs(m.p95now) + "</td>" +
      '<td class="spark-cell"></td>' +
      '<td class="num ago"></td>';
    tbody.appendChild(tr);
    rowEls.push(tr);
    agoCells.push(tr.querySelector(".ago"));

    var btn = tr.querySelector(".mon-btn");
    btn.addEventListener("click", function () {
      selected = selected === mi ? -1 : mi;
      rowEls.forEach(function (r, k) { r.querySelector(".mon-btn").setAttribute("aria-pressed", String(k === selected)); });
      setActive(selected, true);
    });
    tr.addEventListener("mouseenter", function () { setActive(mi, true); });
    tr.addEventListener("mouseleave", function () { setActive(selected, true); });

    // sparkline: response time, gaps where checks failed
    var s = el("svg", { "class": "spark", viewBox: "0 0 " + SW + " " + SH, role: "img",
      "aria-label": m.name + " response time over 24 hours, peak " + fmtMs(m.max) });
    var x = function (i) { return (i / (BUCKETS - 1)) * SW; };
    var y = function (v) { return SH - 3 - (v / m.max) * (SH - 6); };
    var d = "", pen = false;
    m.buckets.forEach(function (b, i) {
      if (b.ms == null) { pen = false; return; }
      d += (pen ? "L" : "M") + x(i).toFixed(1) + " " + y(b.ms).toFixed(1);
      pen = true;
    });
    el("path", { d: d, "class": "spark-line" }, s);
    var dot = el("circle", { r: 4, "class": "spark-dot", visibility: "hidden" }, s);
    var hit = el("rect", { x: -4, y: -4, width: SW + 8, height: SH + 8, "class": "spark-hit" }, s);
    hit.addEventListener("mousemove", function (e) {
      var box = s.getBoundingClientRect();
      var i = Math.round(((e.clientX - box.left) / box.width) * (BUCKETS - 1));
      i = Math.max(0, Math.min(BUCKETS - 1, i));
      var b = m.buckets[i];
      if (b.ms != null) {
        dot.setAttribute("cx", x(i)); dot.setAttribute("cy", y(b.ms)); dot.setAttribute("visibility", "visible");
      } else dot.setAttribute("visibility", "hidden");
      showTip("<strong>" + hhmm(bucketEnd(i)) + "</strong>" + (b.ms == null ? "Down, no response" : "p95 " + fmtMs(b.ms)), e.clientX, e.clientY);
    });
    hit.addEventListener("mouseleave", function () { dot.setAttribute("visibility", "hidden"); hideTip(); });
    tr.querySelector(".spark-cell").appendChild(s);
  });

  // ---------- incident log ----------
  var log = document.getElementById("incident-log");
  incidents.forEach(function (inc) {
    var start = bucketStart(inc.from), end = bucketEnd(inc.to);
    var li = document.createElement("li");
    var title = inc.monitor.name + (inc.state === "down" ? " was down" : " was slow");
    if (inc.ongoing) title = inc.monitor.name + (inc.state === "down" ? " is down" : " is slow");
    li.innerHTML =
      '<time datetime="' + start.toISOString() + '">' + hhmm(start) +
      '<span class="when-sub">' + (inc.ongoing ? "ongoing" : "to " + hhmm(end)) + "</span></time>" +
      '<span class="pip pip-' + inc.state + '" aria-hidden="true"></span>' +
      "<div><h3>" + title + "</h3>" +
      "<p>" + (notes[inc.monitor.name] || "") + "</p>" +
      '<p class="meta">' + (inc.ongoing ? '<span class="ongoing">Open for ' + dur(now - start) + "</span>" : "Lasted " + dur(end - start)) +
      (inc.state === "down" ? ", " + ((inc.to - inc.from + 1) * CHECKS_PER_BUCKET) + " failed checks" : "") + "</p></div>";
    log.appendChild(li);
  });

  // ---------- live clock ----------
  var nowEl = document.getElementById("now-time");
  function tick() {
    nowEl.textContent = hhmm(new Date());
    monitors.forEach(function (m, i) {
      m.lastCheckAgo = (m.lastCheckAgo + 1) % 60;
      agoCells[i].textContent = m.lastCheckAgo + " s ago";
    });
  }
  tick();
  setInterval(tick, 1000);
})();
