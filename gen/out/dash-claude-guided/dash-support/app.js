(() => {
  "use strict";

  const T0 = Date.now();
  const MIN = 60000;
  const at = (m) => T0 + m * MIN;

  // ---- Data ---------------------------------------------------------------
  const agents = [
    { id: "ab", name: "Astrid Berg", state: "Answering email", cap: 8 },
    { id: "jo", name: "Jonas Okafor", state: "In a call, 12 min", cap: 8 },
    { id: "mv", name: "Maja Virtanen", state: "Answering chat", cap: 8 },
    { id: "rs", name: "Rahim Said", state: "On break until 13:15", cap: 8 },
  ];
  const agentName = (id) => (agents.find((a) => a.id === id) || {}).name;

  // due = minutes from page load until reply deadline (negative = missed)
  const tickets = [
    { id: 48213, cust: "Henrik Dahl", subj: "Battery won’t charge past 40%", topic: "Battery", pri: "Urgent", ch: "Email", owner: null, due: -52, age: 290, model: "Fjord 2", msg: "Charger light goes green after an hour but the display stops at 40%. I commute 30 km each way, so I can’t get to work." },
    { id: 48227, cust: "Sofia Marín", subj: "Frame arrived with a dent on the top tube", topic: "Delivery damage", pri: "High", ch: "Email", owner: "ab", due: -31, age: 260, model: "Stad 3", msg: "The box was torn on one corner. There is a dent about 2 cm long near the seat post. Photos attached." },
    { id: 48231, cust: "Lukas Brandt", subj: "Display shows E-21 and motor cuts out", topic: "Error E-21", pri: "Urgent", ch: "Phone", owner: "jo", due: -12, age: 104, model: "Fjord 2", msg: "Callback requested. Motor stops assisting every few minutes and E-21 flashes. Rebooting fixes it for a while." },
    { id: 48240, cust: "Priya Nair", subj: "Where is my order? Tracking hasn’t moved in 4 days", topic: "Order status", pri: "Normal", ch: "Chat", owner: null, due: -6, age: 248, model: "Stad 3", msg: "Tracking says ‘handed to carrier’ since Tuesday. I need the bike before my holiday on the 14th." },
    { id: 48244, cust: "Ole Johansen", subj: "Rear brake squeals after first service", topic: "Brakes", pri: "Normal", ch: "Email", owner: "ab", due: 9, age: 231, model: "Terreng", msg: "Since the 500 km service the rear disc squeals on every stop. The shop says it’s normal, is it?" },
    { id: 48246, cust: "Camille Petit", subj: "Can I return the bike if my partner hates it?", topic: "Returns", pri: "Normal", ch: "Chat", owner: "mv", due: 17, age: 43, model: "Stad 3", msg: "Bought it as a gift. It is unridden and still in the box. What does a return cost?" },
    { id: 48249, cust: "Tomasz Wójcik", subj: "Battery swelling, side panel bulging", topic: "Battery", pri: "Urgent", ch: "Phone", owner: null, due: 24, age: 6, model: "Fjord 1", msg: "The battery case is visibly bulging. I’ve taken it off the bike and put it outside. What do I do now?" },
    { id: 48252, cust: "Ingrid Solberg", subj: "Warranty claim for cracked rear rack", topic: "Warranty", pri: "High", ch: "Email", owner: "rs", due: 33, age: 147, model: "Stad 3", msg: "Weld on the rack cracked with a 15 kg load, rated for 25 kg. Bike is 14 months old." },
    { id: 48255, cust: "Daniel Okoro", subj: "App won’t pair with the bike", topic: "App and pairing", pri: "Normal", ch: "Chat", owner: "mv", due: 41, age: 19, model: "Fjord 2", msg: "Bluetooth sees ‘LGB-2231’ but the app spins forever on ‘connecting’. iPhone 15." },
    { id: 48258, cust: "Elin Andersson", subj: "E-21 again after the firmware update", topic: "Error E-21", pri: "High", ch: "Email", owner: null, due: 52, age: 125, model: "Fjord 2", msg: "Updated to 3.4.1 as your last email said. Error came back on the second ride." },
    { id: 48261, cust: "Marco Ferri", subj: "Charger port cover snapped off", topic: "Warranty", pri: "Normal", ch: "Email", owner: "ab", due: 64, age: 112, model: "Terreng", msg: "Rubber cover broke at the hinge. Can you send a replacement? Happy to fit it myself." },
    { id: 48263, cust: "Hanna Lehtonen", subj: "Delivery slot changed without asking", topic: "Order status", pri: "Normal", ch: "Email", owner: null, due: 78, age: 98, model: "Stad 3", msg: "Carrier moved my delivery to Monday. I took Friday off for this." },
    { id: 48266, cust: "Yusuf Demir", subj: "Battery range dropped to 25 km", topic: "Battery", pri: "High", ch: "Chat", owner: "mv", due: 86, age: 14, model: "Fjord 1", msg: "Used to get 70 km in eco. Now 25. Bike is two years old, about 6,000 km." },
    { id: 48268, cust: "Grace Mensah", subj: "Wheel arrived buckled", topic: "Delivery damage", pri: "High", ch: "Email", owner: "jo", due: 97, age: 83, model: "Terreng", msg: "Front wheel rubs on the brake pad. You can see the wobble when it spins." },
    { id: 48270, cust: "Anders Holm", subj: "Torque sensor feels laggy uphill", topic: "Error E-21", pri: "Normal", ch: "Email", owner: null, due: 118, age: 62, model: "Fjord 2", msg: "Assist kicks in a full second late on steep starts. No error code shows." },
    { id: 48272, cust: "Lea Fischer", subj: "Return label never arrived", topic: "Returns", pri: "Normal", ch: "Email", owner: "rs", due: 131, age: 49, model: "Stad 3", msg: "You said the label would come within 24 hours. It’s been three days." },
    { id: 48275, cust: "Kwame Asante", subj: "Brake lever loose on the handlebar", topic: "Brakes", pri: "High", ch: "Phone", owner: null, due: 144, age: 4, model: "Stad 3", msg: "Left lever rotates when I squeeze hard. I don’t feel safe riding it." },
    { id: 48277, cust: "Nora Lindqvist", subj: "Can I fit a child seat to the Stad 3?", topic: "Accessories", pri: "Normal", ch: "Chat", owner: "mv", due: 162, age: 22, model: "Stad 3", msg: "Looking at a rear-mounted seat. Is the rack strong enough or do I need a frame mount?" },
    { id: 48279, cust: "Felix Weber", subj: "Second battery order, which charger?", topic: "Accessories", pri: "Normal", ch: "Email", owner: null, due: 183, age: 31, model: "Fjord 2", msg: "Buying a spare battery. Does the 4A fast charger work with the Fjord 2 pack?" },
    { id: 48281, cust: "Aisha Rahman", subj: "Warranty claim, motor hum", topic: "Warranty", pri: "High", ch: "Email", owner: "ab", due: 197, age: 28, model: "Fjord 1", msg: "Grinding hum from the motor at any speed above 15 km/h. Video attached." },
    { id: 48284, cust: "Pieter de Vries", subj: "Battery won’t unlock from the frame", topic: "Battery", pri: "Normal", ch: "Email", owner: null, due: 214, age: 11, model: "Stad 3", msg: "Key turns but the battery won’t slide out. Tried spraying the lock." },
    { id: 48286, cust: "Mei Tanaka", subj: "Order arrived without the pedals", topic: "Delivery damage", pri: "Normal", ch: "Chat", owner: "mv", due: 228, age: 3, model: "Terreng", msg: "Everything else is in the box. No pedals anywhere." },
  ].map((t) => ({ ...t, dueAt: at(t.due), openedAt: at(-t.age) }));

  const topicsWeek = [
    { name: "Battery", n: 61, prev: 44 },
    { name: "Order status", n: 48, prev: 52 },
    { name: "Error E-21", n: 37, prev: 12 },
    { name: "Delivery damage", n: 29, prev: 31 },
    { name: "Warranty", n: 24, prev: 22 },
    { name: "Returns", n: 18, prev: 20 },
    { name: "Brakes", n: 14, prev: 15 },
    { name: "App and pairing", n: 11, prev: 9 },
    { name: "Accessories", n: 9, prev: 8 },
  ];

  const csat = [91, 92, 89, 93, 90, 92, 94, 91, 88, 86, 84, 87, 85, 86]; // oldest first
  const quotes = [
    { tone: "bad", text: "Third time explaining the E-21 error. Every reply asks me to update firmware I already updated.", who: "Rated poor, Fjord 2 owner, yesterday" },
    { tone: "good", text: "Maja sent the replacement derailleur hanger the same day. Riding again by Thursday.", who: "Rated good, Terreng owner, yesterday" },
    { tone: "good", text: "Clear answer about the battery storage over winter. Didn’t need to ask twice.", who: "Rated good, Stad 3 owner, 2 days ago" },
  ];

  // ---- State --------------------------------------------------------------
  const state = { channel: "all", unassigned: false, sort: "due", dir: 1, selected: null };

  // ---- Helpers ------------------------------------------------------------
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => Date.now();
  const minsLeft = (t) => Math.round((t.dueAt - now()) / MIN);
  const status = (t) => { const m = minsLeft(t); return m < 0 ? "breach" : m <= 60 ? "soon" : "ok"; };
  const clock = (ms) => new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  const dur = (m) => {
    const a = Math.abs(m), h = Math.floor(a / 60), mm = a % 60;
    return h ? (mm ? `${h} h ${mm} min` : `${h} h`) : `${mm} min`;
  };
  const dueText = (t) => { const m = minsLeft(t); return m < 0 ? `${dur(m)} late` : `in ${dur(m)}`; };
  const shapeSVG = (s) => s === "breach"
    ? '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="2" width="8" height="8" transform="rotate(45 6 6)"/></svg>'
    : s === "soon"
    ? '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1 L11.5 11 H0.5 Z"/></svg>'
    : '<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.5"/></svg>';
  const statusWord = { breach: "Past deadline", soon: "Due within an hour", ok: "On track" };
  const priRank = { Urgent: 0, High: 1, Normal: 2 };

  const visible = () => tickets.filter((t) =>
    (state.channel === "all" || t.ch === state.channel) && (!state.unassigned || !t.owner));

  // ---- Headline -----------------------------------------------------------
  function renderHeadline() {
    const v = tickets;
    const late = v.filter((t) => status(t) === "breach").length;
    const soon = v.filter((t) => status(t) === "soon").length;
    const unowned = v.filter((t) => !t.owner && status(t) !== "ok").length;
    const by = clock(now() + 60 * MIN);
    let html;
    if (!late && !soon) html = "Every open ticket is inside its reply deadline.";
    else {
      const a = late ? `${late} ${late === 1 ? "ticket has" : "tickets have"} missed the reply deadline.` : "No ticket has missed its reply deadline.";
      const b = soon ? ` <span class="quiet">${soon} more will by ${by}${unowned ? `, and ${unowned} of these ${late + soon} have no owner` : ""}.</span>` : "";
      html = a + b;
    }
    $("#headline").innerHTML = html;
  }

  // ---- River --------------------------------------------------------------
  const X0 = -120, X1 = 240; // minutes relative to now
  const lanes = ["Urgent", "High", "Normal"];
  let firstDraw = true;

  function renderRiver() {
    const host = $("#riverPlot");
    const W = Math.max(320, host.clientWidth);
    const narrow = W < 600;
    const gutter = narrow ? 70 : 110, right = 14, top = 26, laneH = narrow ? 58 : 66;
    const H = top + laneH * lanes.length + 8;
    const x = (m) => gutter + ((m - X0) / (X1 - X0)) * (W - gutter - right);
    const nowMs = now();
    const rel = (t) => Math.max(X0 + 4, Math.min(X1 - 4, (t.dueAt - nowMs) / MIN));

    let s = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Deadline river">`;
    s += `<rect class="breach-zone" x="${x(X0)}" y="${top}" width="${x(0) - x(X0)}" height="${laneH * lanes.length}" rx="4"/>`;
    s += `<text class="zone-text" x="${x(X0) + 8}" y="${top - 10}">Past deadline</text>`;

    // ticks at whole hours of clock time
    const first = Math.ceil((nowMs + X0 * MIN) / (60 * MIN)) * 60 * MIN;
    for (let tm = first; tm <= nowMs + X1 * MIN; tm += 60 * MIN) {
      const m = (tm - nowMs) / MIN;
      const px = x(m);
      if (Math.abs(px - x(0)) < 34) continue;
      s += `<line class="tick-line" x1="${px}" x2="${px}" y1="${top}" y2="${top + laneH * lanes.length}"/>`;
      if (!narrow || Math.round(m / 60) % 2 === 0) s += `<text class="tick-text" x="${px}" y="${top - 10}" text-anchor="middle">${clock(tm)}</text>`;
    }

    lanes.forEach((ln, i) => {
      const y = top + laneH * i;
      if (i) s += `<line class="lane-line" x1="0" x2="${W}" y1="${y}" y2="${y}"/>`;
      const cnt = tickets.filter((t) => t.pri === ln).length;
      s += `<text class="lane-label" x="0" y="${y + laneH / 2 - 2}">${ln}</text>`;
      s += `<text class="lane-sub" x="0" y="${y + laneH / 2 + 15}">${cnt} open</text>`;
    });

    s += `<line class="now-line" x1="${x(0)}" x2="${x(0)}" y1="${top - 4}" y2="${top + laneH * lanes.length + 4}"/>`;
    s += `<text class="now-text" x="${x(0)}" y="${top - 10}" text-anchor="middle">Now ${clock(nowMs)}</text>`;

    // place dots, nudging vertically to avoid overlap
    const shown = new Set(visible().map((t) => t.id));
    const placed = [];
    const offsets = [0, -15, 15, -30 + 8, 30 - 8];
    lanes.forEach((ln, i) => {
      const cy = top + laneH * i + laneH / 2;
      const inLane = tickets.filter((t) => t.pri === ln && shown.has(t.id)).sort((a, b) => a.dueAt - b.dueAt);
      const lastX = {};
      inLane.forEach((t) => {
        const px = x(rel(t));
        let off = offsets[0];
        for (const o of offsets) { if (lastX[o] === undefined || px - lastX[o] >= 16) { off = o; break; } }
        lastX[off] = px;
        placed.push({ t, px, py: cy + off });
      });
    });

    placed.forEach(({ t, px, py }, k) => {
      const st = status(t);
      const cls = `dot ${st}${t.owner ? "" : " unassigned"}${state.selected === t.id ? " selected" : ""}`;
      const r = 7;
      const shape = st === "breach"
        ? `<path class="m" d="M${px} ${py - r - 1.5} L${px + r + 1.5} ${py} L${px} ${py + r + 1.5} L${px - r - 1.5} ${py} Z"/>`
        : st === "soon"
        ? `<path class="m" d="M${px} ${py - r - 1} L${px + r + 1} ${py + r - 1} H${px - r - 1} Z"/>`
        : `<circle class="m" cx="${px}" cy="${py}" r="${r - 0.5}"/>`;
      const label = `#${t.id}, ${t.subj}. ${statusWord[st]}, reply ${dueText(t)}. ${t.owner ? "Owner " + agentName(t.owner) : "No owner"}.`;
      s += `<g class="${cls}" data-id="${t.id}" tabindex="0" role="button" aria-label="${esc(label)}" style="animation-delay:${firstDraw ? 120 + k * 22 : 0}ms">
        <circle class="hit" cx="${px}" cy="${py}" r="13"/>
        <circle class="ring" cx="${px}" cy="${py}" r="12"/>${shape}</g>`;
    });
    s += `</svg>`;
    host.innerHTML = s;
    host.classList.toggle("intro", firstDraw);
    firstDraw = false;
  }

  // tooltip for river
  const tip = $("#tip");
  function showTip(g) {
    const t = tickets.find((x) => x.id === +g.dataset.id);
    if (!t) return;
    const st = status(t);
    tip.innerHTML = `<strong>${esc(t.subj)}</strong><span>#${t.id}, ${esc(t.cust)}<br>${statusWord[st]}: reply ${dueText(t)}<br>${t.owner ? esc(agentName(t.owner)) : "No owner yet"}, ${t.ch.toLowerCase()}</span>`;
    tip.hidden = false;
    const wrap = $(".river-wrap").getBoundingClientRect();
    const b = g.getBoundingClientRect();
    let left = b.left - wrap.left + b.width / 2 - tip.offsetWidth / 2;
    left = Math.max(8, Math.min(wrap.width - tip.offsetWidth - 8, left));
    let topPx = b.top - wrap.top - tip.offsetHeight - 10;
    if (topPx < 4) topPx = b.bottom - wrap.top + 10;
    tip.style.left = left + "px";
    tip.style.top = topPx + "px";
  }
  const hideTip = () => { tip.hidden = true; };

  // ---- Queue table --------------------------------------------------------
  function renderQueue() {
    const rows = visible().slice().sort((a, b) => {
      let d;
      if (state.sort === "priority") d = priRank[a.pri] - priRank[b.pri] || a.dueAt - b.dueAt;
      else if (state.sort === "assignee") d = (agentName(a.owner) || "").localeCompare(agentName(b.owner) || "") || a.dueAt - b.dueAt;
      else d = a.dueAt - b.dueAt;
      return d * state.dir;
    });
    $("#queueBody").innerHTML = rows.map((t) => {
      const st = status(t);
      return `<tr data-id="${t.id}" tabindex="0" class="${state.selected === t.id ? "selected" : ""}" aria-selected="${state.selected === t.id}">
        <td><span class="due ${st}" title="${statusWord[st]}">${shapeSVG(st)}${dueText(t)}</span></td>
        <td><div class="subj">${esc(t.subj)}</div><div class="who">#${t.id}, ${esc(t.cust)}</div></td>
        <td class="pri-${t.pri}">${t.pri}</td>
        <td>${t.ch}</td>
        <td>${t.owner ? esc(agentName(t.owner)) : '<span class="unowned">No owner</span>'}</td>
      </tr>`;
    }).join("");
    $("#queueEmpty").hidden = rows.length > 0;
    const late = rows.filter((t) => status(t) === "breach").length;
    $("#queueCount").textContent = `${rows.length} of ${tickets.length} open${late ? `, ${late} late` : ""}`;
    document.querySelectorAll(".sort").forEach((b) => {
      b.setAttribute("aria-sort", b.dataset.key === state.sort ? (state.dir === 1 ? "ascending" : "descending") : "none");
    });
  }

  // ---- Roster / detail ----------------------------------------------------
  function renderRoster() {
    $("#roster").innerHTML = agents.map((a) => {
      const n = tickets.filter((t) => t.owner === a.id).length;
      const full = n >= a.cap;
      const bars = Array.from({ length: a.cap }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("");
      return `<li>
        <span class="avatar" aria-hidden="true">${a.name.split(" ").map((p) => p[0]).join("")}</span>
        <span class="r-name">${esc(a.name)}</span>
        <span class="r-state">${esc(a.state)}</span>
        <span class="r-load"><b>${n}</b> of ${a.cap} tickets<span class="loadbar${full ? " full" : ""}" aria-hidden="true">${bars}</span></span>
      </li>`;
    }).join("") + `<li style="grid-template-columns:1fr"><span class="r-state" style="grid-column:1">${tickets.filter((t) => !t.owner).length} tickets have no owner.</span></li>`;
  }

  function renderDetail() {
    const t = tickets.find((x) => x.id === state.selected);
    $("#detailEmpty").hidden = !!t;
    const box = $("#detailTicket");
    box.hidden = !t;
    if (!t) return;
    const st = status(t);
    box.innerHTML = `
      <button class="d-back" id="dBack">Back to shift roster</button>
      <p class="d-id">#${t.id}, opened ${clock(t.openedAt)} by ${t.ch.toLowerCase()}</p>
      <h2 class="d-title" id="dTitle">${esc(t.subj)}</h2>
      <dl class="d-facts">
        <dt>Reply due</dt><dd><span class="due ${st}">${shapeSVG(st)}${dueText(t)}, ${clock(t.dueAt)}</span></dd>
        <dt>Customer</dt><dd>${esc(t.cust)}, rides a ${esc(t.model)}</dd>
        <dt>Priority</dt><dd>${t.pri}</dd>
        <dt>Owner</dt><dd>${t.owner ? esc(agentName(t.owner)) : '<span class="unowned">No owner</span>'}</dd>
      </dl>
      <blockquote class="d-msg"><p>${esc(t.msg)}</p><cite>${esc(t.cust)}, ${dur(Math.round((now() - t.openedAt) / MIN))} ago</cite></blockquote>
      <div class="d-actions">
        <button class="btn primary" id="dAssign" ${t.owner === "you" ? "disabled" : ""}>${t.owner === "you" ? "Assigned to you" : "Assign to me"}</button>
        <button class="btn secondary" id="dSnooze">Extend deadline 30 min</button>
      </div>`;
    $("#dBack").onclick = () => select(null);
    $("#dAssign").onclick = () => {
      if (!agents.find((a) => a.id === "you")) agents.push({ id: "you", name: "You", state: "Working the queue", cap: 8 });
      t.owner = "you";
      toast(`Assigned #${t.id} to you`);
      renderAll();
    };
    $("#dSnooze").onclick = () => {
      t.dueAt += 30 * MIN;
      toast(`Extended #${t.id} deadline to ${clock(t.dueAt)}`);
      renderAll();
    };
  }

  function select(id, focusDetail) {
    state.selected = id;
    renderAll();
    if (id && focusDetail) {
      const d = $("#detail");
      d.focus({ preventScroll: true });
      if (window.matchMedia("(max-width: 900px)").matches) d.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // ---- Topics -------------------------------------------------------------
  function renderTopics() {
    const max = Math.max(...topicsWeek.map((t) => t.n));
    $("#topics").innerHTML = topicsWeek.map((t) => {
      const d = t.n - t.prev;
      const pct = Math.round((d / t.prev) * 100);
      const change = Math.abs(pct) < 10 ? "about the same as last week" : `${pct > 0 ? "up" : "down"} ${Math.abs(pct)}% on last week`;
      return `<li tabindex="0" aria-label="${t.name}: ${t.n} tickets, ${change}">
        <span class="t-name">${t.name}</span>
        <span class="t-bar"><i style="width:${(t.n / max) * 80}%"></i><span class="t-val"><b>${t.n}</b>${Math.abs(pct) >= 50 ? `, ${change}` : ""}</span></span>
      </li>`;
    }).join("");
  }

  // ---- CSAT ---------------------------------------------------------------
  function renderCsat() {
    const host = $("#csat");
    const W = Math.max(280, host.clientWidth), H = 170;
    const L = 30, R = 44, T = 10, B = 22;
    const lo = 80, hi = 100, target = 90;
    const x = (i) => L + (i / (csat.length - 1)) * (W - L - R);
    const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    const day = (i) => { const d = new Date(T0 - (csat.length - 1 - i) * 864e5); return d.toLocaleDateString([], { day: "numeric", month: "short" }); };
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of good ratings, last 14 days, from ${csat[0]}% to ${csat[csat.length - 1]}%. Target ${target}%.">`;
    [80, 90, 100].forEach((v) => {
      s += `<line class="grid-line" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`;
    });
    s += `<line class="target" x1="${L}" x2="${W - R}" y1="${y(target)}" y2="${y(target)}"/><text class="target-text" x="${W - R + 6}" y="${y(target) + 4}">Target</text>`;
    s += `<text class="axis" x="${x(0)}" y="${H - 4}">${day(0)}</text><text class="axis" x="${x(csat.length - 1)}" y="${H - 4}" text-anchor="end">Today</text>`;
    s += `<path class="line" d="${csat.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ")}"/>`;
    const li = csat.length - 1;
    s += `<circle class="pt" cx="${x(li)}" cy="${y(csat[li])}" r="4.5"/><text class="end-label" x="${x(li) + 8}" y="${y(csat[li]) + 18}">${csat[li]}%</text>`;
    s += `<g id="cx" style="display:none"><line class="cross" y1="${T}" y2="${H - B}"/><circle class="pt" r="4.5"/></g>`;
    s += `<rect id="csatHit" x="${L}" y="0" width="${W - L - R}" height="${H}" fill="transparent"/></svg>`;
    host.innerHTML = s;
    host.style.position = "relative";
    const hit = host.querySelector("#csatHit"), cx = host.querySelector("#cx");
    const ctip = document.createElement("div");
    ctip.className = "tip"; ctip.hidden = true; host.appendChild(ctip);
    hit.addEventListener("pointermove", (e) => {
      const r = host.querySelector("svg").getBoundingClientRect();
      const px = (e.clientX - r.left) * (W / r.width);
      const i = Math.max(0, Math.min(li, Math.round(((px - L) / (W - L - R)) * li)));
      cx.style.display = "";
      cx.querySelector("line").setAttribute("x1", x(i)); cx.querySelector("line").setAttribute("x2", x(i));
      cx.querySelector("circle").setAttribute("cx", x(i)); cx.querySelector("circle").setAttribute("cy", y(csat[i]));
      ctip.innerHTML = `<strong>${csat[i]}% good</strong><span>${i === li ? "Today so far" : day(i)}</span>`;
      ctip.hidden = false;
      const sx = r.width / W;
      ctip.style.left = Math.min(r.width - ctip.offsetWidth, Math.max(0, x(i) * sx - ctip.offsetWidth / 2)) + "px";
      ctip.style.top = (y(csat[i]) * sx - ctip.offsetHeight - 12) + "px";
    });
    hit.addEventListener("pointerleave", () => { cx.style.display = "none"; ctip.hidden = true; });

    $("#quotes").innerHTML = quotes.map((q) => `<li class="${q.tone}"><span class="sr-only">${q.tone === "good" ? "Good rating" : "Poor rating"}: </span>“${esc(q.text)}”<cite>${esc(q.who)}</cite></li>`).join("");
  }

  // ---- Misc ---------------------------------------------------------------
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function renderClock() {
    $("#clock").textContent = clock(now());
    $("#shiftLabel").textContent = `${new Date().toLocaleDateString([], { weekday: "long" })} shift`;
  }

  function renderAll() {
    renderHeadline();
    renderRiver();
    renderQueue();
    renderRoster();
    renderDetail();
  }

  // ---- Events -------------------------------------------------------------
  document.querySelectorAll(".seg button").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".seg button").forEach((o) => o.setAttribute("aria-checked", o === b));
    state.channel = b.dataset.channel;
    renderAll();
  }));
  $(".seg").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const bs = [...document.querySelectorAll(".seg button")];
    const i = bs.findIndex((b) => b.getAttribute("aria-checked") === "true");
    const n = bs[(i + (e.key === "ArrowRight" ? 1 : bs.length - 1)) % bs.length];
    n.click(); n.focus();
  });
  $("#unassignedOnly").addEventListener("change", (e) => { state.unassigned = e.target.checked; renderAll(); });

  document.querySelectorAll(".sort").forEach((b) => b.addEventListener("click", () => {
    if (state.sort === b.dataset.key) state.dir *= -1; else { state.sort = b.dataset.key; state.dir = 1; }
    renderQueue();
  }));

  const plot = $("#riverPlot");
  plot.addEventListener("pointerover", (e) => { const g = e.target.closest(".dot"); if (g) showTip(g); });
  plot.addEventListener("pointerout", (e) => { if (e.target.closest(".dot") && !e.relatedTarget?.closest?.(".dot")) hideTip(); });
  plot.addEventListener("focusin", (e) => { const g = e.target.closest(".dot"); if (g) showTip(g); });
  plot.addEventListener("focusout", hideTip);
  plot.addEventListener("click", (e) => { const g = e.target.closest(".dot"); if (g) { hideTip(); select(+g.dataset.id, true); } });
  plot.addEventListener("keydown", (e) => {
    const g = e.target.closest(".dot");
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); hideTip(); select(+g.dataset.id, true); }
  });

  $("#queueBody").addEventListener("click", (e) => { const tr = e.target.closest("tr"); if (tr) select(+tr.dataset.id, true); });
  $("#queueBody").addEventListener("keydown", (e) => {
    const tr = e.target.closest("tr");
    if (tr && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(+tr.dataset.id, true); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && state.selected) select(null); });

  let rz;
  window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { renderRiver(); renderCsat(); }, 120); });

  // ---- Boot ---------------------------------------------------------------
  renderClock();
  renderAll();
  renderTopics();
  renderCsat();
  setInterval(() => {
    // keep keyboard focus on the same ticket across the live refresh
    const a = document.activeElement;
    const keep = a && a.dataset && a.dataset.id ? (a.tagName === "TR" ? "tr" : ".dot") + `[data-id="${a.dataset.id}"]` : null;
    renderClock(); renderHeadline(); renderRiver(); renderQueue();
    if (state.selected && !$("#detail").contains(a)) renderDetail();
    if (keep) { const el = document.querySelector(keep); if (el) el.focus({ preventScroll: true }); }
  }, 30000);
})();
