(function () {
  const N = 90;
  const regions = ["Frankfurt", "Virginia", "Singapore", "São Paulo", "Sydney", "Oregon", "London", "Tokyo", "Mumbai", "Paris", "Toronto", "Johannesburg"];
  const endpoints = [
    { method: "GET",  path: "/v1/health",   desc: "Load balancer health", base: 42,  jitter: 10, threshold: 200 },
    { method: "POST", path: "/v1/charges",  desc: "Create a charge",      base: 210, jitter: 60, threshold: 400, slowRun: [52, 58] },
    { method: "GET",  path: "/v1/orders",   desc: "List orders",          base: 140, jitter: 40, threshold: 350, downRun: [66, 70] },
    { method: "GET",  path: "/v1/customers/:id", desc: "Fetch a customer", base: 95, jitter: 30, threshold: 300 },
    { method: "POST", path: "/v1/webhooks/test", desc: "Webhook delivery", base: 320, jitter: 90, threshold: 600, slowRun: [20, 22] }
  ];

  // seeded RNG so the page looks the same on each load
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  function makeCheck(ep, i) {
    let ms = Math.round(ep.base + (rand() - 0.5) * 2 * ep.jitter);
    let state = "up";
    if (ep.downRun && i >= ep.downRun[0] && i <= ep.downRun[1]) { state = "down"; ms = 30000; }
    else if (ep.slowRun && i >= ep.slowRun[0] && i <= ep.slowRun[1]) { ms = Math.round(ep.threshold * (1.15 + rand() * 0.5)); }
    else if (rand() < 0.015) { ms = Math.round(ep.threshold * (1.05 + rand() * 0.3)); }
    if (state !== "down" && ms > ep.threshold) state = "slow";
    return { ms, state, region: regions[Math.floor(rand() * regions.length)], at: new Date() };
  }

  const rowsEl = document.getElementById("rows");
  const tip = document.createElement("div");
  tip.className = "tip"; tip.hidden = true; tip.setAttribute("role", "tooltip");
  document.body.appendChild(tip);

  const now = Date.now();
  const state = endpoints.map((ep) => {
    const checks = [];
    for (let i = 0; i < N; i++) {
      const c = makeCheck(ep, i);
      c.at = new Date(now - (N - i) * 30000);
      checks.push(c);
    }
    return { ep, checks };
  });

  function heightFor(ep, ms) {
    const cap = ep.threshold * 1.6;
    return Math.max(12, Math.min(100, (ms / cap) * 100));
  }

  function barEl(row, c, isNew) {
    const b = document.createElement("span");
    b.className = "bar" + (c.state !== "up" ? " " + c.state : "") + (isNew ? " new" : "");
    b.style.setProperty("--h", heightFor(row.ep, c.ms) + "%");
    b._check = c; b._ep = row.ep;
    return b;
  }

  function stats(row) {
    const ok = row.checks.filter((c) => c.state !== "down");
    const sorted = ok.map((c) => c.ms).sort((a, b) => a - b);
    const p50 = sorted[Math.floor(sorted.length / 2)] || 0;
    const uptime = (ok.length / row.checks.length) * 100;
    return { p50, uptime: uptime === 100 ? "100%" : uptime.toFixed(1) + "%" };
  }

  state.forEach((row) => {
    const r = document.createElement("div");
    r.className = "row";
    r.innerHTML =
      '<div class="ep"><span class="ep-path"><b>' + row.ep.method + "</b>" + row.ep.path + '</span><span class="ep-desc">' + row.ep.desc + "</span></div>" +
      '<div class="bars" aria-hidden="true"></div>' +
      '<div class="stat"><strong data-p50></strong><span>median</span></div>' +
      '<div class="stat"><strong data-up></strong><span>uptime</span></div>';
    const bars = r.querySelector(".bars");
    row.checks.forEach((c) => bars.appendChild(barEl(row, c, false)));
    row.el = r; row.bars = bars;
    rowsEl.appendChild(r);
    render(row);
  });

  function render(row) {
    const s = stats(row);
    row.el.querySelector("[data-p50]").textContent = s.p50 + " ms";
    row.el.querySelector("[data-up]").textContent = s.uptime;
  }

  // tooltip
  function fmtTime(d) { return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }); }
  function showTip(bar) {
    const c = bar._check, ep = bar._ep;
    const label = c.state === "down"
      ? '<span class="t-down">Failed: 503 after 30.0 s</span>'
      : c.state === "slow"
        ? '<span class="t-slow">' + c.ms + " ms, over your " + ep.threshold + " ms threshold</span>"
        : '<span class="t-up">Passed in ' + c.ms + " ms</span>";
    tip.innerHTML = "<b>" + ep.method + " " + ep.path + "</b>" + label + "<br>" + c.region + " at " + fmtTime(c.at);
    const r = bar.getBoundingClientRect();
    tip.style.left = Math.min(window.innerWidth - 140, Math.max(140, r.left + r.width / 2)) + "px";
    tip.style.top = r.top + "px";
    tip.hidden = false;
    document.querySelectorAll(".bar.active").forEach((b) => b.classList.remove("active"));
    bar.classList.add("active");
  }
  function hideTip() {
    tip.hidden = true;
    document.querySelectorAll(".bar.active").forEach((b) => b.classList.remove("active"));
  }
  rowsEl.addEventListener("pointerover", (e) => { if (e.target.classList.contains("bar")) showTip(e.target); });
  rowsEl.addEventListener("pointerleave", hideTip);
  rowsEl.addEventListener("click", (e) => { if (e.target.classList.contains("bar")) showTip(e.target); });
  window.addEventListener("scroll", hideTip, { passive: true });

  // live ticking: a new check lands on one endpoint at a time
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  let turn = 0, tick = N;
  setInterval(() => {
    if (document.hidden) return;
    const row = state[turn % state.length];
    turn++;
    const ep = Object.assign({}, row.ep, { downRun: null, slowRun: null });
    const c = makeCheck(ep, tick++);
    c.at = new Date();
    row.checks.push(c); row.checks.shift();
    row.bars.firstElementChild.remove();
    row.bars.appendChild(barEl(row, c, true));
    render(row);
  }, 1100);
})();
