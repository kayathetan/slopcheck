(() => {
  const fmt = (n) => "$" + n.toFixed(2);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- receipt ---------- */
  const lines = document.getElementById("lines");
  const totalEl = document.getElementById("total");
  let total = 0;

  const seed = [
    ["Oat flat white", 4.35],
    ["Bus fare", 2.75],
    ["Groceries", 38.12],
    ["Bike inner tube", 7.9],
    ["Lunch, Thu", 11.4],
    ["Phone bill", 45.0],
  ];

  const roundUp = (amt) => {
    const cents = Math.round(amt * 100);
    return (Math.ceil(cents / 100) * 100 - cents) / 100;
  };

  function addLine(name, amt, mine) {
    const saved = roundUp(amt);
    const li = document.createElement("li");
    li.className = "new" + (mine ? " yours" : "");
    li.innerHTML = `<span></span><span>${fmt(amt)}</span><span class="saved">${saved ? "+" + fmt(saved).slice(1) : "—"}</span>`;
    li.firstChild.textContent = name;
    lines.appendChild(li);
    total += saved;
    totalEl.textContent = fmt(total);
    if (!reduce) {
      totalEl.classList.remove("bump");
      void totalEl.offsetWidth;
      totalEl.classList.add("bump");
    }
  }

  // Print the seed lines one at a time, once, after the receipt slides out.
  if (reduce) {
    seed.forEach(([n, a]) => addLine(n, a));
  } else {
    seed.forEach(([n, a], i) => setTimeout(() => addLine(n, a), 700 + i * 260));
  }

  const form = document.getElementById("try");
  const input = document.getElementById("amt");
  const err = document.getElementById("err");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = input.value.replace(/[$,\s]/g, "");
    const amt = Number(raw);
    if (!raw || !isFinite(amt) || amt <= 0) {
      err.textContent = "Enter an amount like 12.40.";
      return;
    }
    if (amt > 10000) {
      err.textContent = "Enter an amount under $10,000.";
      return;
    }
    err.textContent = "";
    addLine("Your purchase", Math.round(amt * 100) / 100, true);
    input.value = "";
    // keep only the latest 9 lines visible so the receipt doesn't grow forever
    while (lines.children.length > 9) {
      const first = lines.firstElementChild;
      lines.removeChild(first);
    }
  });

  /* ---------- growth chart ---------- */
  const AVG_ROUNDUP = 0.5; // average spare change per purchase
  const RATE = 0.06;
  const buys = document.getElementById("buys");
  const mult = document.getElementById("mult");
  const years = document.getElementById("years");
  const svg = document.getElementById("chart");
  const NS = "http://www.w3.org/2000/svg";
  const W = 600, H = 340, P = { l: 56, r: 92, t: 12, b: 30 };

  const el = (tag, attrs, text) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  };
  const money0 = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const short = (n) => (n >= 1000 ? "$" + (n / 1000).toFixed(n >= 10000 ? 0 : 1) + "k" : "$" + Math.round(n));

  function draw() {
    const b = +buys.value, m = +mult.value, y = +years.value;
    document.getElementById("buysOut").textContent = b;
    document.getElementById("multOut").textContent = m + "×";
    document.getElementById("yearsOut").textContent = y;

    const monthly = (b * AVG_ROUNDUP * m * 52) / 12;
    const r = RATE / 12;
    const dep = [0], val = [0];
    for (let i = 1; i <= y * 12; i++) {
      dep.push(dep[i - 1] + monthly);
      val.push(val[i - 1] * (1 + r) + monthly);
    }
    const end = val[val.length - 1];
    document.getElementById("endVal").textContent = money0(end);
    document.getElementById("endNote").textContent =
      `after ${y} year${y > 1 ? "s" : ""}, from about ${money0(monthly)} a month in spare change. You put in ${money0(dep[dep.length - 1])}.`;

    const max = end * 1.05;
    const x = (i) => P.l + (i / (y * 12)) * (W - P.l - P.r);
    const yy = (v) => H - P.b - (v / max) * (H - P.t - P.b);

    svg.querySelectorAll(":scope > :not(desc)").forEach((n) => n.remove());

    // gridlines at quarter steps
    for (let k = 0; k <= 4; k++) {
      const v = (max / 4) * k, gy = yy(v);
      svg.appendChild(el("line", { class: "grid", x1: P.l, x2: W - P.r, y1: gy, y2: gy }));
      svg.appendChild(el("text", { class: "axis", x: P.l - 8, y: gy + 4, "text-anchor": "end" }, short(v)));
    }
    // year ticks
    const step = y <= 10 ? (y <= 5 ? 1 : 2) : 5;
    for (let t = 0; t <= y; t += step) {
      svg.appendChild(el("text", { class: "axis", x: x(t * 12), y: H - 8, "text-anchor": "middle" }, t === 0 ? "Now" : "Yr " + t));
    }

    const path = (arr) => arr.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + yy(v).toFixed(1)).join("");
    svg.appendChild(el("path", { class: "a-val", d: path(val) + `L${x(val.length - 1)} ${yy(0)}L${x(0)} ${yy(0)}Z` }));
    svg.appendChild(el("path", { class: "l-dep", d: path(dep) }));
    svg.appendChild(el("path", { class: "l-val", d: path(val) }));

    const lx = x(val.length - 1) + 10;
    let vy = yy(end), dy = yy(dep[dep.length - 1]);
    if (dy - vy < 18) { vy = (vy + dy) / 2 - 9; dy = vy + 18; }
    svg.appendChild(el("text", { class: "lab", x: lx, y: vy + 4, fill: "#1f7a55" }, "Value"));
    svg.appendChild(el("text", { class: "lab", x: lx, y: dy + 4, fill: "#18213a" }, "You put in"));
  }

  [buys, mult, years].forEach((n) => n.addEventListener("input", draw));
  draw();
})();
