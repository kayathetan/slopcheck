(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Deterministic PRNG so the board looks the same on every load.
  function rng(seed) {
    return function () {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  }

  /* ---------- status board ---------- */
  var monitors = [
    { name: "GET /v2/health", base: 84, jitter: 18, seed: 7, incidents: [61] },
    { name: "POST /v2/charges", base: 212, jitter: 40, seed: 19, incidents: [23, 24], degraded: [70] },
    { name: "GET /v2/customers/:id", base: 131, jitter: 25, seed: 31, degraded: [12, 48] },
    { name: "auth.acme.dev/token", base: 96, jitter: 14, seed: 43, incidents: [] },
    { name: "webhooks.acme.dev", base: 158, jitter: 30, seed: 59, degraded: [83], flaky: true }
  ];

  var rowsEl = document.getElementById("board-rows");
  if (rowsEl) {
    monitors.forEach(function (m) {
      var r = rng(m.seed);
      var li = document.createElement("li");
      li.className = "row";

      var bars = "";
      var bad = 0;
      for (var d = 0; d < 90; d++) {
        var cls = "";
        if (m.incidents && m.incidents.indexOf(d) !== -1) { cls = "down"; bad += 1; }
        else if ((m.degraded && m.degraded.indexOf(d) !== -1) || r() > 0.985) { cls = "deg"; bad += 0.2; }
        if (d === 89) cls = "today";
        bars += '<i class="' + cls + '" title="' + (89 - d) + ' days ago"></i>';
      }
      var pct = (100 - (bad / 90) * 1.6).toFixed(2);

      li.innerHTML =
        '<div class="row__top">' +
          '<span class="dot dot--up" aria-hidden="true"></span>' +
          '<span class="row__name">' + m.name + "</span>" +
          '<span class="row__lat">' + m.base + "ms</span>" +
          '<span class="row__pct">' + pct + "%</span>" +
        "</div>" +
        '<div class="bars" aria-hidden="true">' + bars + "</div>";

      m.el = li;
      m.lat = li.querySelector(".row__lat");
      m.dot = li.querySelector(".dot");
      m.rand = rng(m.seed * 3);
      rowsEl.appendChild(li);
    });

    var tick = 0;
    function updateLatency() {
      tick++;
      monitors.forEach(function (m) {
        // The flaky one briefly blips every ~14 ticks, then recovers.
        var down = m.flaky && tick % 14 >= 11;
        var ms = Math.round(m.base + (m.rand() - 0.5) * 2 * m.jitter);
        m.el.classList.toggle("is-down", down);
        m.dot.className = "dot " + (down ? "dot--down" : "dot--up");
        m.lat.textContent = down ? "timeout" : ms + "ms";
      });
    }
    if (!reduceMotion) setInterval(updateLatency, 1500);
  }

  /* ---------- clock ---------- */
  var clock = document.getElementById("clock");
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function updateClock() {
    var d = new Date();
    clock.textContent = pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()) + ":" + pad(d.getUTCSeconds());
  }
  if (clock) { updateClock(); setInterval(updateClock, 1000); }

  /* ---------- quorum demo ---------- */
  var regionsEl = document.getElementById("regions");
  if (regionsEl) {
    var regions = [
      { code: "iad", city: "Virginia", ms: 42 },
      { code: "fra", city: "Frankfurt", ms: 88 },
      { code: "sin", city: "Singapore", ms: 191 },
      { code: "gru", city: "São Paulo", ms: 143 },
      { code: "syd", city: "Sydney", ms: 224 }
    ];
    // Scenarios cycle: one region fails (no alert), then three fail (alert), then all healthy.
    var scenarios = [
      { fail: [], verdict: "<strong>5/5 passing.</strong> Nothing to see." },
      { fail: ["gru"], verdict: "<strong>1/5 failing.</strong> Below quorum — logged, nobody paged." },
      { fail: [], verdict: "<strong>5/5 passing.</strong> gru recovered after 1 check." },
      { fail: ["fra", "iad", "sin"], verdict: "<strong>3/5 failing.</strong> Quorum met — incident opened, @acme/payments paged." }
    ];

    regions.forEach(function (rg) {
      var el = document.createElement("div");
      el.className = "region";
      el.innerHTML = '<b>' + rg.code + ' <span class="dot dot--up" aria-hidden="true"></span></b><span>' + rg.ms + "ms</span>";
      rg.el = el;
      rg.dot = el.querySelector(".dot");
      rg.label = el.querySelector("span:last-child");
      regionsEl.appendChild(el);
    });
    var verdict = document.createElement("div");
    verdict.className = "regions__verdict";
    verdict.setAttribute("aria-live", "polite");
    regionsEl.appendChild(verdict);

    var s = 0;
    function showScenario() {
      var sc = scenarios[s % scenarios.length];
      regions.forEach(function (rg) {
        var failing = sc.fail.indexOf(rg.code) !== -1;
        rg.el.classList.toggle("is-fail", failing);
        rg.dot.className = "dot " + (failing ? "dot--down" : "dot--up");
        rg.label.textContent = failing ? "502" : rg.ms + "ms";
      });
      verdict.innerHTML = sc.verdict;
      s++;
    }
    if (reduceMotion) { s = 3; showScenario(); }
    else { showScenario(); setInterval(showScenario, 2800); }
  }

  /* ---------- copy buttons ---------- */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var src = document.querySelector(btn.getAttribute("data-copy"));
      if (!src) return;
      var text = src.textContent;
      var done = function () {
        btn.textContent = "Copied";
        btn.classList.add("is-done");
        setTimeout(function () { btn.textContent = "Copy"; btn.classList.remove("is-done"); }, 1600);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "absolute"; ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) { /* ignore */ }
        document.body.removeChild(ta);
      }
    });
  });
})();
