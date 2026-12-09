(() => {
  "use strict";

  const STORE = "wellness-dash-v1";
  const WATER_GOAL = 8;
  const STEP_GOAL = 8000;
  const SLEEP_GOAL = 8;
  const HABITS = ["Meditate", "Stretch", "Outside 30 min", "No alcohol"];
  const MOODS = [
    { v: 1, sym: "1", label: "Low" },
    { v: 2, sym: "2", label: "Meh" },
    { v: 3, sym: "3", label: "Okay" },
    { v: 4, sym: "4", label: "Good" },
    { v: 5, sym: "5", label: "Great" },
  ];

  // ---------- sample history (deterministic) ----------
  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rand = rng(20261207);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const round = (v, d = 0) => Math.round(v * 10 ** d) / 10 ** d;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const DAYS = 180;

  const history = [];
  let fitness = 0;
  for (let i = DAYS - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dow = date.getDay();
    const weekend = dow === 0 || dow === 6;
    fitness = clamp(fitness + (rand() - 0.45) * 0.08, -1, 1.2);
    const trend = (DAYS - i) / DAYS; // gentle improvement over time

    const sleep = clamp(6.6 + trend * 0.6 + (weekend ? 0.6 : 0) + (rand() - 0.5) * 1.8, 4.6, 9.4);
    const deep = sleep * (0.15 + rand() * 0.07);
    const rem = sleep * (0.2 + rand() * 0.06);
    const steps = Math.round(clamp(6200 + trend * 1800 + fitness * 1500 + (weekend ? 2200 : 0) + (rand() - 0.5) * 5000, 1800, 18000));
    const hr = Math.round(clamp(63 - trend * 4 - fitness * 2 - (sleep - 7) * 1.2 + (rand() - 0.5) * 4, 50, 74));
    const hrv = Math.round(clamp(42 + trend * 8 + fitness * 4 + (sleep - 7) * 4 + (rand() - 0.5) * 12, 18, 90));
    const mood = clamp(Math.round(2.2 + (sleep - 6) * 0.6 + (steps - 7000) / 6000 + (rand() - 0.5) * 2), 1, 5);
    const water = clamp(Math.round(5 + trend * 2 + (rand() - 0.5) * 5), 1, 11);
    const habits = [
      rand() < 0.45 + trend * 0.35,
      rand() < 0.55,
      rand() < (weekend ? 0.85 : 0.5),
      rand() < (dow === 5 || dow === 6 ? 0.35 : 0.85),
    ];
    history.push({ date, sleep: round(sleep, 2), deep: round(deep, 2), rem: round(rem, 2), steps, hr, hrv, mood, water, habits, note: "" });
  }

  // ---------- today's entries persist locally ----------
  const todayRec = history[history.length - 1];
  const fresh = { water: 0, mood: null, habits: HABITS.map(() => false), note: "" };
  let saved = fresh;
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) || "null");
    if (raw && raw.day === today.toDateString()) saved = { ...fresh, ...raw };
  } catch (_) { /* storage unavailable: run without persistence */ }
  Object.assign(todayRec, { water: saved.water, mood: saved.mood, habits: saved.habits.slice(), note: saved.note });

  function persist() {
    try {
      localStorage.setItem(STORE, JSON.stringify({
        day: today.toDateString(), water: todayRec.water, mood: todayRec.mood,
        habits: todayRec.habits, note: todayRec.note,
      }));
    } catch (_) { /* ignore */ }
  }

  // ---------- helpers ----------
  const $ = (s) => document.querySelector(s);
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs = {}, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  const fmtDay = (d) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const fmtHrs = (h) => `${Math.floor(h)}h ${String(Math.round((h % 1) * 60)).padStart(2, "0")}m`;
  const fmtInt = (n) => n.toLocaleString();
  const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  // tooltip
  const tip = $("#tip");
  document.addEventListener("mousemove", (e) => {
    const t = e.target.closest && e.target.closest("[data-tip]");
    if (!t) { tip.hidden = true; return; }
    tip.innerHTML = t.getAttribute("data-tip");
    tip.style.left = e.clientX + "px";
    tip.style.top = e.clientY + "px";
    tip.hidden = false;
  });

  let range = 30;
  // Past days only for averages: today is still in progress.
  const pastDays = () => history.slice(0, -1);
  const windowed = (n, offset = 0) => {
    const past = pastDays();
    return past.slice(Math.max(0, past.length - n - offset), past.length - offset);
  };

  // ---------- tiles ----------
  function sparkline(svg, values, color) {
    const w = 200, h = 34;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.setAttribute("preserveAspectRatio", "none");
    const lo = Math.min(...values), hi = Math.max(...values);
    const x = (i) => (i / (values.length - 1)) * w;
    const y = (v) => h - 3 - ((v - lo) / (hi - lo || 1)) * (h - 6);
    const d = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
    el("path", { d, fill: "none", stroke: color, "stroke-width": 1.5, "vector-effect": "non-scaling-stroke" }, svg);
  }

  function renderTiles() {
    const cur = windowed(range), prev = windowed(range, range);
    const defs = [
      { label: "Sleep", key: "sleep", fmt: (v) => fmtHrs(v), better: 1, color: css("--deep"), unit: "" },
      { label: "Steps", key: "steps", fmt: (v) => fmtInt(Math.round(v)), better: 1, color: css("--steps"), unit: "/ day" },
      { label: "Resting heart rate", key: "hr", fmt: (v) => v.toFixed(1), better: -1, color: css("--accent"), unit: "bpm" },
      { label: "Heart rate variability", key: "hrv", fmt: (v) => Math.round(v), better: 1, color: css("--rem"), unit: "ms" },
    ];
    const box = $("#tiles");
    box.innerHTML = "";
    for (const d of defs) {
      const a = mean(cur.map((r) => r[d.key]));
      const b = mean(prev.map((r) => r[d.key]));
      const pct = b ? ((a - b) / b) * 100 : 0;
      const cls = Math.abs(pct) < 1 ? "flat" : (pct > 0) === (d.better > 0) ? "up" : "down";
      const arrow = Math.abs(pct) < 1 ? "" : pct > 0 ? "▲ " : "▼ ";
      const tile = document.createElement("div");
      tile.className = "tile";
      tile.innerHTML = `
        <div class="label">${d.label}</div>
        <div class="value">${d.fmt(a)}<small>${d.unit}</small></div>
        <div class="delta ${cls}">${prev.length ? `${arrow}${Math.abs(pct).toFixed(1)}% vs. previous ${range} days` : "&nbsp;"}</div>`;
      const svg = el("svg", { "aria-hidden": "true" });
      sparkline(svg, cur.map((r) => r[d.key]), d.color);
      tile.appendChild(svg);
      box.appendChild(tile);
    }
  }

  // ---------- bar chart frame ----------
  function frame(container, { w = 720, h = 220, yMax, yTicks, yFmt = (v) => v, pad = { l: 40, r: 8, t: 8, b: 22 } }) {
    container.innerHTML = "";
    const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, role: "img" }, container);
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const y = (v) => pad.t + ih - (v / yMax) * ih;
    const axis = el("g", { class: "axis" }, svg);
    for (const t of yTicks) {
      el("line", { x1: pad.l, x2: w - pad.r, y1: y(t), y2: y(t) }, axis);
      const tx = el("text", { x: pad.l - 6, y: y(t) + 3, "text-anchor": "end" }, svg);
      tx.textContent = yFmt(t);
    }
    return { svg, pad, iw, ih, y, w, h };
  }

  function xLabels(f, data, slot) {
    const every = data.length <= 7 ? 1 : data.length <= 31 ? 7 : 14;
    data.forEach((r, i) => {
      if ((data.length - 1 - i) % every) return;
      const t = el("text", { x: f.pad.l + slot * i + slot / 2, y: f.h - 6, "text-anchor": "middle" }, f.svg);
      t.textContent = data.length <= 7 ? r.date.toLocaleDateString(undefined, { weekday: "short" }) : fmtDay(r.date);
    });
  }

  function renderSleep() {
    const data = windowed(range);
    const f = frame($("#sleepChart"), { yMax: 10, yTicks: [0, 2, 4, 6, 8, 10], yFmt: (v) => v + "h" });
    f.svg.setAttribute("aria-label", `Sleep per night, last ${range} days`);
    const slot = f.iw / data.length, bw = Math.max(2, slot * 0.7);
    data.forEach((r, i) => {
      const x = f.pad.l + slot * i + (slot - bw) / 2;
      const light = r.sleep - r.deep - r.rem;
      const g = el("g", { "data-tip": `<b>${fmtDay(r.date)}</b><br>${fmtHrs(r.sleep)} total<br>Deep ${fmtHrs(r.deep)} · REM ${fmtHrs(r.rem)} · Light ${fmtHrs(light)}` }, f.svg);
      let base = 0;
      for (const [v, c] of [[r.deep, "--deep"], [r.rem, "--rem"], [light, "--light"]]) {
        el("rect", { x, width: bw, y: f.y(base + v), height: f.y(base) - f.y(base + v), fill: css(c) }, g);
        base += v;
      }
      el("rect", { x: f.pad.l + slot * i, width: slot, y: f.pad.t, height: f.ih, fill: "transparent" }, g);
    });
    el("line", { x1: f.pad.l, x2: f.w - f.pad.r, y1: f.y(SLEEP_GOAL), y2: f.y(SLEEP_GOAL), stroke: css("--accent"), "stroke-width": 1.5, "stroke-dasharray": "5 4" }, f.svg);
    xLabels(f, data, slot);
  }

  function renderSteps() {
    const data = windowed(range);
    const top = Math.ceil(Math.max(STEP_GOAL, ...data.map((r) => r.steps)) / 4000) * 4000;
    const ticks = []; for (let t = 0; t <= top; t += 4000) ticks.push(t);
    const f = frame($("#stepsChart"), { h: 200, yMax: top, yTicks: ticks, yFmt: (v) => (v ? v / 1000 + "k" : "0") });
    f.svg.setAttribute("aria-label", `Steps per day, last ${range} days`);
    const slot = f.iw / data.length, bw = Math.max(2, slot * 0.7);
    data.forEach((r, i) => {
      const hit = r.steps >= STEP_GOAL;
      el("rect", {
        x: f.pad.l + slot * i + (slot - bw) / 2, width: bw, y: f.y(r.steps), height: f.y(0) - f.y(r.steps),
        fill: css("--steps"), opacity: hit ? 1 : 0.45,
        "data-tip": `<b>${fmtDay(r.date)}</b><br>${fmtInt(r.steps)} steps`,
      }, f.svg);
    });
    el("line", { x1: f.pad.l, x2: f.w - f.pad.r, y1: f.y(STEP_GOAL), y2: f.y(STEP_GOAL), stroke: css("--ink"), "stroke-width": 1, "stroke-dasharray": "5 4", opacity: 0.6 }, f.svg);
    xLabels(f, data, slot);
    const hits = data.filter((r) => r.steps >= STEP_GOAL).length;
    $("#stepsGoalNote").textContent = `Hit ${fmtInt(STEP_GOAL)} on ${hits} of ${data.length} days`;
  }

  function renderHR() {
    const data = windowed(range);
    const vals = data.map((r) => r.hr);
    const lo = Math.floor((Math.min(...vals) - 2) / 5) * 5, hi = Math.ceil((Math.max(...vals) + 2) / 5) * 5;
    const w = 360, h = 220, pad = { l: 30, r: 10, t: 10, b: 22 };
    const box = $("#hrChart");
    box.innerHTML = "";
    const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, role: "img", "aria-label": `Resting heart rate, last ${range} days` }, box);
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const x = (i) => pad.l + (data.length === 1 ? iw / 2 : (i / (data.length - 1)) * iw);
    const y = (v) => pad.t + ih - ((v - lo) / (hi - lo)) * ih;
    const axis = el("g", { class: "axis" }, svg);
    for (let t = lo; t <= hi; t += 5) {
      el("line", { x1: pad.l, x2: w - pad.r, y1: y(t), y2: y(t) }, axis);
      el("text", { x: pad.l - 5, y: y(t) + 3, "text-anchor": "end" }, svg).textContent = t;
    }
    // 7-day rolling average for the trend line
    const all = pastDays(), off = all.length - data.length;
    const roll = data.map((_, i) => mean(all.slice(Math.max(0, off + i - 6), off + i + 1).map((r) => r.hr)));
    const accent = css("--accent");
    data.forEach((r, i) => el("circle", { cx: x(i), cy: y(r.hr), r: data.length > 40 ? 1.6 : 2.6, fill: accent, opacity: 0.35 }, svg));
    el("path", { d: roll.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(""), fill: "none", stroke: accent, "stroke-width": 2 }, svg);
    const slot = iw / data.length;
    data.forEach((r, i) => el("rect", { x: x(i) - slot / 2, width: slot, y: pad.t, height: ih, fill: "transparent", "data-tip": `<b>${fmtDay(r.date)}</b><br>${r.hr} bpm · 7-day avg ${roll[i].toFixed(1)}` }, svg));
    [0, data.length - 1].forEach((i, k) => {
      el("text", { x: x(i), y: h - 6, "text-anchor": k ? "end" : "start" }, svg).textContent = fmtDay(data[i].date);
    });
  }

  function renderHeat() {
    const weeks = 12, cell = 11, gap = 3;
    const end = history.length;            // includes today
    const days = history.slice(end - weeks * 7);
    const labelW = 108;
    const w = labelW + days.length * (cell + gap), rowH = cell + 10;
    const h = HABITS.length * rowH + 18;
    const box = $("#heat");
    box.innerHTML = "";
    const svg = el("svg", { width: w, height: h, role: "img", "aria-label": "Habit completion, last 12 weeks" }, box);
    const on = css("--deep");
    HABITS.forEach((name, hi) => {
      const yy = hi * rowH;
      el("text", { x: 0, y: yy + cell - 1, style: "font-size:12px;fill:" + css("--ink") }, svg).textContent = name;
      let streak = 0;
      for (let i = days.length - 1; i >= 0 && days[i].habits[hi]; i--) streak++;
      days.forEach((r, i) => {
        el("rect", {
          class: "cell", x: labelW + i * (cell + gap), y: yy, width: cell, height: cell,
          fill: r.habits[hi] ? on : css("--line"),
          opacity: i === days.length - 1 && !r.habits[hi] ? 0.5 : 1,
          "data-tip": `<b>${fmtDay(r.date)}</b><br>${name}: ${r.habits[hi] ? "done" : "missed"}`,
        }, svg);
      });
      if (streak > 1) el("text", { x: labelW - 10, y: yy + cell - 1, "text-anchor": "end" }, svg).textContent = streak + "d";
    });
    for (let wk = 0; wk < weeks; wk += 2) {
      const r = days[wk * 7];
      el("text", { x: labelW + wk * 7 * (cell + gap), y: h - 2 }, svg).textContent = fmtDay(r.date);
    }
  }

  function renderScatter() {
    const data = windowed(Math.max(range, 30)).filter((r) => r.mood);
    const w = 360, h = 220, pad = { l: 30, r: 10, t: 10, b: 28 };
    const box = $("#scatter");
    box.innerHTML = "";
    const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, role: "img", "aria-label": "Mood against hours slept" }, box);
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const x = (v) => pad.l + ((v - 4.5) / 5) * iw;
    const y = (v) => pad.t + ih - ((v - 0.5) / 5) * ih;
    const axis = el("g", { class: "axis" }, svg);
    for (let m = 1; m <= 5; m++) {
      el("line", { x1: pad.l, x2: w - pad.r, y1: y(m), y2: y(m) }, axis);
      el("text", { x: pad.l - 6, y: y(m) + 3, "text-anchor": "end" }, svg).textContent = m;
    }
    for (let s = 5; s <= 9; s++) el("text", { x: x(s), y: h - 12, "text-anchor": "middle" }, svg).textContent = s + "h";
    el("text", { x: pad.l + iw / 2, y: h, "text-anchor": "middle" }, svg).textContent = "hours slept the night before";
    const jit = rng(7);
    data.forEach((r) => el("circle", {
      cx: x(r.sleep), cy: y(r.mood + (jit() - 0.5) * 0.4), r: 3.2, fill: css("--deep"), opacity: 0.45,
      "data-tip": `<b>${fmtDay(r.date)}</b><br>${fmtHrs(r.sleep)} sleep · mood ${r.mood}`,
    }, svg));
    // least-squares fit and Pearson r
    const xs = data.map((r) => r.sleep), ys = data.map((r) => r.mood);
    const mx = mean(xs), my = mean(ys);
    let sxy = 0, sxx = 0, syy = 0;
    xs.forEach((v, i) => { sxy += (v - mx) * (ys[i] - my); sxx += (v - mx) ** 2; syy += (ys[i] - my) ** 2; });
    const slope = sxy / sxx, b = my - slope * mx, r = sxy / Math.sqrt(sxx * syy);
    el("line", { x1: x(4.6), y1: y(b + slope * 4.6), x2: x(9.4), y2: y(b + slope * 9.4), stroke: css("--accent"), "stroke-width": 1.5 }, svg);
    const words = Math.abs(r) > 0.5 ? "strong" : Math.abs(r) > 0.3 ? "moderate" : "weak";
    $("#corr").textContent = `r = ${r.toFixed(2)}, ${words} · ${data.length} days`;
  }

  function renderLog() {
    const rows = history.slice(-Math.min(range, 30)).reverse();
    const tb = $("#log tbody");
    tb.innerHTML = rows.map((r, i) => `
      <tr>
        <td>${i === 0 ? "Today" : r.date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</td>
        <td>${fmtHrs(r.sleep)}</td>
        <td>${i === 0 ? "—" : fmtInt(r.steps)}</td>
        <td>${r.hr}</td>
        <td>${r.hrv} ms</td>
        <td>${r.water} / ${WATER_GOAL}</td>
        <td>${r.mood ? MOODS[r.mood - 1].label : "—"}</td>
      </tr>`).join("");
  }

  // ---------- today panel ----------
  function renderWater() {
    const g = $("#glasses");
    g.innerHTML = "";
    const n = Math.max(WATER_GOAL, todayRec.water);
    for (let i = 0; i < n; i++) {
      const d = document.createElement("span");
      d.className = "glass" + (i < todayRec.water ? " full" : "");
      g.appendChild(d);
    }
    const left = WATER_GOAL - todayRec.water;
    $("#waterLabel").textContent = left > 0 ? `${todayRec.water} of ${WATER_GOAL} glasses` : `${todayRec.water} glasses, goal met`;
    $("#waterMinus").disabled = todayRec.water === 0;
  }

  function renderMood() {
    const box = $("#mood");
    box.innerHTML = "";
    MOODS.forEach((m) => {
      const b = document.createElement("button");
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(todayRec.mood === m.v));
      b.innerHTML = `<b>${m.sym}</b>${m.label}`;
      b.onclick = () => {
        todayRec.mood = todayRec.mood === m.v ? null : m.v;
        persist(); renderMood(); renderLog();
      };
      box.appendChild(b);
    });
  }

  function renderChecks() {
    const ul = $("#checks");
    ul.innerHTML = "";
    HABITS.forEach((name, i) => {
      const li = document.createElement("li");
      li.innerHTML = `<label><input type="checkbox" ${todayRec.habits[i] ? "checked" : ""}> ${name}</label>`;
      li.querySelector("input").onchange = (e) => {
        todayRec.habits[i] = e.target.checked;
        persist(); renderHeat();
      };
      ul.appendChild(li);
    });
  }

  $("#waterPlus").onclick = () => { todayRec.water = Math.min(16, todayRec.water + 1); persist(); renderWater(); renderLog(); };
  $("#waterMinus").onclick = () => { todayRec.water = Math.max(0, todayRec.water - 1); persist(); renderWater(); renderLog(); };
  const note = $("#note");
  note.value = todayRec.note;
  note.addEventListener("input", () => { todayRec.note = note.value; persist(); });

  document.querySelectorAll(".range button").forEach((b) => {
    b.onclick = () => {
      range = Number(b.dataset.range);
      document.querySelectorAll(".range button").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      renderRange();
    };
  });

  function renderRange() {
    renderTiles(); renderSleep(); renderSteps(); renderHR(); renderScatter(); renderLog();
  }

  $("#today").textContent = today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  renderWater(); renderMood(); renderChecks(); renderHeat(); renderRange();
})();
