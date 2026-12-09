(function () {
  const { providers, appointments, rooms, inbox } = window.CLINIC_DATA;
  const OPEN = 8 * 60;
  const CLOSE = 17 * 60;
  const PX_PER_MIN = 1.5;

  // ---- Clock ---------------------------------------------------------------
  // During clinic hours we use the real time. Outside them the dashboard shows
  // a mid-morning snapshot so there is something to look at.
  const realNow = new Date();
  const realMin = realNow.getHours() * 60 + realNow.getMinutes() + realNow.getSeconds() / 60;
  const live = realMin >= OPEN && realMin < CLOSE;
  const startMin = live ? realMin : 10 * 60 + 40;
  const startedAt = Date.now();
  const now = () => startMin + (Date.now() - startedAt) / 60000;

  const $ = (id) => document.getElementById(id);
  const providerById = Object.fromEntries(providers.map((p) => [p.id, p]));
  const state = { filter: "all", query: "", selected: null };

  function fmt(min) {
    const h = Math.floor(min / 60);
    const m = Math.floor(min % 60);
    const ampm = h >= 12 ? "pm" : "am";
    const h12 = ((h + 11) % 12) + 1;
    return `${h12}:${String(m).padStart(2, "0")}${ampm}`;
  }
  const mins = (n) => `${Math.max(0, Math.round(n))} min`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---- Seed statuses from the clock ----------------------------------------
  function seedStatuses() {
    const t = now();
    const sorted = [...appointments].sort((a, b) => a.start - b.start);
    for (const a of sorted) {
      const end = a.start + a.length;
      const r = a._r;
      if (end <= t - 5) {
        if (r < 0.07) { a.status = "noshow"; continue; }
        a.status = "done";
        a.arrivedAt = a.start - 8 + r * 14;
        a.roomedAt = Math.max(a.arrivedAt + 2, a.start + r * 12);
        a.doneAt = Math.min(t - 1, a.roomedAt + a.length + r * 6);
      } else if (a.start <= t) {
        a.status = r < 0.55 ? "roomed" : "arrived";
        a.arrivedAt = Math.min(t - 1, a.start - 10 + r * 16);
        if (a.status === "roomed") a.roomedAt = Math.min(t, a.arrivedAt + 4 + r * 8);
      } else if (a.start - t <= 20 && r < 0.45) {
        a.status = "arrived";
        a.arrivedAt = t - r * 12;
      }
    }
    // Give roomed patients rooms; anyone who doesn't fit goes back to waiting.
    for (const a of sorted.filter((x) => x.status === "roomed")) {
      const free = freeRooms();
      if (free.length) a.room = free[0];
      else { a.status = "arrived"; a.roomedAt = null; }
    }
  }

  function freeRooms() {
    const used = new Set(appointments.filter((a) => a.status === "roomed").map((a) => a.room));
    return rooms.filter((r) => !used.has(r));
  }

  // ---- Actions -------------------------------------------------------------
  const actions = {
    checkin(a) { a.status = "arrived"; a.arrivedAt = now(); toast(`${a.name} checked in`); },
    room(a, room) {
      const free = freeRooms();
      room = room || free[0];
      if (!room || !free.includes(room)) { toast("No free exam room"); return; }
      a.status = "roomed"; a.room = room; a.roomedAt = now();
      toast(`${a.name} → ${room}`);
    },
    checkout(a) { a.status = "done"; a.doneAt = now(); toast(`${a.name} checked out, ${a.room} is free`); a.room = null; },
    noshow(a) { a.status = "noshow"; toast(`${a.name} marked no-show`); },
    reopen(a) {
      Object.assign(a, { status: "booked", arrivedAt: null, roomedAt: null, doneAt: null, room: null });
      toast(`${a.name} set back to booked`);
    },
  };

  function run(action, id, extra) {
    const a = appointments.find((x) => x.id === id);
    if (!a) return;
    actions[action](a, extra);
    render();
    if (state.selected === id) openDrawer(id);
  }

  // ---- Rendering -----------------------------------------------------------
  function visible(a) {
    if (state.filter !== "all" && a.provider !== state.filter) return false;
    return true;
  }
  function matches(a) {
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    return a.name.toLowerCase().includes(q) || a.mrn.includes(q);
  }

  function renderHeader() {
    const d = new Date();
    $("today-label").textContent = d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
    $("clock-label").textContent = live
      ? `${fmt(now())} · live`
      : `Showing a ${fmt(now())} snapshot (clinic hours are 8am–5pm)`;
  }

  function renderKpis() {
    const list = appointments.filter(visible);
    const t = now();
    const count = (s) => list.filter((a) => a.status === s).length;
    const waits = list.filter((a) => a.roomedAt != null).map((a) => a.roomedAt - a.arrivedAt);
    const avgWait = waits.length ? waits.reduce((x, y) => x + y, 0) / waits.length : 0;
    const waiting = list.filter((a) => a.status === "arrived");
    const longest = waiting.length ? Math.max(...waiting.map((a) => t - a.arrivedAt)) : 0;
    const pastDue = list.filter((a) => a.start < t && a.status !== "noshow").length;
    const noshows = count("noshow");
    const remaining = list.filter((a) => a.status === "booked" && a.start >= t).length;

    const kpis = [
      { label: "Booked today", value: list.length, note: `${remaining} still to come` },
      { label: "Waiting", value: waiting.length, note: waiting.length ? `longest ${mins(longest)}` : "nobody waiting", warn: longest > 20 },
      { label: "In rooms", value: count("roomed"), note: `${freeRooms().length} of ${rooms.length} rooms free` },
      { label: "Seen", value: count("done"), note: `${Math.round((count("done") / Math.max(1, list.length)) * 100)}% of the day` },
      { label: "Avg wait to room", value: mins(avgWait), note: "arrival to exam room", warn: avgWait > 15 },
      { label: "No-shows", value: noshows, note: `${Math.round((noshows / Math.max(1, pastDue + noshows)) * 100)}% of past slots` },
    ];
    $("kpis").innerHTML = kpis.map((k) => `
      <div class="kpi ${k.warn ? "warn" : ""}">
        <div class="kpi-label">${k.label}</div>
        <div class="kpi-value">${k.value}</div>
        <div class="kpi-note">${k.note}</div>
      </div>`).join("");
  }

  function renderSchedule() {
    const cols = providers.filter((p) => state.filter === "all" || p.id === state.filter);
    const height = (CLOSE - OPEN) * PX_PER_MIN;
    const t = now();
    let hours = "";
    for (let h = OPEN; h <= CLOSE; h += 60) {
      hours += `<div class="hour" style="top:${(h - OPEN) * PX_PER_MIN}px">${fmt(h).replace(":00", "")}</div>`;
    }
    const lines = Array.from({ length: (CLOSE - OPEN) / 60 }, (_, i) =>
      `<div class="gridline" style="top:${i * 60 * PX_PER_MIN}px"></div>`).join("");
    const lunch = `<div class="lunch" style="top:${(12 * 60 - OPEN) * PX_PER_MIN}px;height:${60 * PX_PER_MIN}px">Lunch</div>`;
    const nowTop = (Math.min(Math.max(t, OPEN), CLOSE) - OPEN) * PX_PER_MIN;

    const colHtml = cols.map((p) => {
      const appts = appointments.filter((a) => a.provider === p.id).map((a) => {
        const late = a.status === "booked" && a.start + 10 < t;
        const cls = [a.status, late ? "late" : "", matches(a) ? "" : "dim", state.selected === a.id ? "selected" : ""].join(" ");
        const short = a.length < 20;
        return `<button class="appt ${cls}" data-id="${a.id}"
          style="top:${(a.start - OPEN) * PX_PER_MIN}px;height:${a.length * PX_PER_MIN - 2}px"
          title="${esc(`${fmt(a.start)} ${a.name} — ${a.reason}`)}">
          <span class="appt-name">${esc(a.name)}${a.newPatient ? ' <em class="tag">new</em>' : ""}</span>
          ${short ? "" : `<span class="appt-meta">${fmt(a.start)} · ${esc(a.reason)}</span>`}
        </button>`;
      }).join("");
      return `<div class="col">
        <div class="col-head"><span class="swatch" style="background:${p.color}"></span>${esc(p.short)}<span class="muted"> · ${esc(p.role)}</span></div>
        <div class="col-body" style="height:${height}px">${lines}${lunch}${appts}</div>
      </div>`;
    }).join("");

    $("schedule-grid").style.setProperty("--cols", cols.length);
    $("schedule-grid").innerHTML = `
      <div class="times"><div class="col-head"></div><div class="times-body" style="height:${height}px">${hours}</div></div>
      <div class="cols">${colHtml}<div class="now-line" style="top:${nowTop}px"><span>${fmt(t)}</span></div></div>`;
  }

  function renderQueue() {
    const t = now();
    const q = appointments.filter((a) => a.status === "arrived" && visible(a)).sort((a, b) => a.arrivedAt - b.arrivedAt);
    $("queue-count").textContent = q.length ? `${q.length} waiting` : "";
    const hasRoom = freeRooms().length > 0;
    $("queue-list").innerHTML = q.length ? q.map((a) => {
      const wait = t - a.arrivedAt;
      const level = wait > 30 ? "alert" : wait > 15 ? "warn" : "";
      const early = a.start - t;
      const apptNote = early > 0 ? `appt ${fmt(a.start)}, early` : `appt ${fmt(a.start)}`;
      return `<li class="${matches(a) ? "" : "dim"}">
        <button class="linkish" data-open="${a.id}">
          <strong>${esc(a.name)}</strong>
          <span class="muted">${esc(providerById[a.provider].short)} · ${apptNote}</span>
        </button>
        <span class="wait ${level}">${mins(wait)}</span>
        <button class="btn small" data-act="room" data-id="${a.id}" ${hasRoom ? "" : "disabled title='All rooms are in use'"}>Room</button>
      </li>`;
    }).join("") : `<li class="empty">Nobody in the waiting room.</li>`;
  }

  function renderRooms() {
    const t = now();
    const free = freeRooms();
    $("rooms-free").textContent = `${free.length} free`;
    $("rooms-grid").innerHTML = rooms.map((r) => {
      const a = appointments.find((x) => x.status === "roomed" && x.room === r);
      if (!a) return `<div class="room free"><div class="room-name">${r}</div><div class="muted">Free</div></div>`;
      const inRoom = t - a.roomedAt;
      const over = inRoom > a.length + 10;
      const p = providerById[a.provider];
      return `<div class="room busy ${over ? "over" : ""} ${matches(a) ? "" : "dim"}" style="--accent:${p.color}">
        <div class="room-name">${r}<span class="room-time">${mins(inRoom)}</span></div>
        <button class="linkish" data-open="${a.id}"><strong>${esc(a.name)}</strong></button>
        <div class="muted">${esc(p.short)} · ${esc(a.reason)}</div>
        <button class="btn small" data-act="checkout" data-id="${a.id}">Check out</button>
      </div>`;
    }).join("");
  }

  function renderChart() {
    const t = now();
    const list = appointments.filter(visible);
    const buckets = [];
    for (let h = OPEN; h < CLOSE; h += 60) {
      const booked = list.filter((a) => a.start >= h && a.start < h + 60).length;
      const arrived = list.filter((a) => a.arrivedAt != null && a.arrivedAt >= h && a.arrivedAt < h + 60).length;
      buckets.push({ h, booked, arrived, future: h > t });
    }
    const max = Math.max(4, ...buckets.map((b) => Math.max(b.booked, b.arrived)));
    const W = 360, H = 170, pad = { l: 24, r: 6, t: 10, b: 22 };
    const bw = (W - pad.l - pad.r) / buckets.length;
    const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - v / max);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Arrivals per hour compared with booked appointments">`;
    for (let v = 0; v <= max; v += Math.ceil(max / 4)) {
      svg += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}" class="axis"/>
              <text x="${pad.l - 6}" y="${y(v) + 3}" class="tick" text-anchor="end">${v}</text>`;
    }
    buckets.forEach((b, i) => {
      const x = pad.l + i * bw;
      svg += `<rect x="${x + 4}" y="${y(b.booked)}" width="${bw - 8}" height="${y(0) - y(b.booked)}" class="bar-booked"><title>${fmt(b.h)}: ${b.booked} booked</title></rect>`;
      if (!b.future) {
        svg += `<rect x="${x + 9}" y="${y(b.arrived)}" width="${bw - 18}" height="${y(0) - y(b.arrived)}" class="bar-arrived"><title>${fmt(b.h)}: ${b.arrived} arrived</title></rect>`;
      }
      svg += `<text x="${x + bw / 2}" y="${H - 6}" class="tick" text-anchor="middle">${fmt(b.h).replace(":00", "")}</text>`;
    });
    svg += `</svg>`;
    $("arrivals-chart").innerHTML = svg +
      `<div class="legend"><span><i class="dot booked-outline"></i>Booked</span><span><i class="dot arrived-solid"></i>Arrived</span></div>`;
  }

  function renderInbox() {
    const open = inbox.filter((i) => !i.done);
    $("inbox-count").textContent = `${open.length} open`;
    $("inbox-list").innerHTML = inbox.map((i) => `
      <li class="${i.done ? "done" : ""}">
        <label>
          <input type="checkbox" data-inbox="${i.id}" ${i.done ? "checked" : ""}>
          <span class="kind ${i.urgent ? "urgent" : ""}">${i.kind}</span>
          <span class="inbox-text">${esc(i.text)}<span class="muted">${esc(i.meta)}</span></span>
        </label>
      </li>`).join("");
  }

  function render() {
    renderHeader();
    renderKpis();
    renderSchedule();
    renderQueue();
    renderRooms();
    renderChart();
    renderInbox();
  }

  // ---- Drawer --------------------------------------------------------------
  const statusText = { booked: "Booked", arrived: "Waiting", roomed: "In room", done: "Checked out", noshow: "No-show" };

  function openDrawer(id) {
    const a = appointments.find((x) => x.id === id);
    if (!a) return;
    state.selected = id;
    const p = providerById[a.provider];
    const t = now();
    const free = freeRooms();
    const timeline = [
      ["Booked for", fmt(a.start) + ` (${a.length} min)`],
      a.arrivedAt != null && ["Arrived", fmt(a.arrivedAt)],
      a.roomedAt != null && ["Roomed", `${fmt(a.roomedAt)} · waited ${mins(a.roomedAt - a.arrivedAt)}`],
      a.doneAt != null && ["Checked out", fmt(a.doneAt)],
    ].filter(Boolean);

    let buttons = "";
    if (a.status === "booked") {
      buttons += `<button class="btn primary" data-act="checkin" data-id="${a.id}">Check in</button>`;
      if (a.start < t) buttons += `<button class="btn" data-act="noshow" data-id="${a.id}">Mark no-show</button>`;
    } else if (a.status === "arrived") {
      buttons += free.length
        ? `<select id="room-pick">${free.map((r) => `<option>${r}</option>`).join("")}</select>
           <button class="btn primary" data-act="room" data-id="${a.id}" data-room-from="room-pick">Move to room</button>`
        : `<span class="muted">All rooms are in use.</span>`;
    } else if (a.status === "roomed") {
      buttons += `<button class="btn primary" data-act="checkout" data-id="${a.id}">Check out</button>`;
    }
    if (a.status !== "booked") buttons += `<button class="btn ghost" data-act="reopen" data-id="${a.id}">Reset to booked</button>`;

    $("drawer-body").innerHTML = `
      <div class="pill ${a.status}">${statusText[a.status]}${a.room ? " · " + a.room : ""}</div>
      <h2>${esc(a.name)}</h2>
      <div class="muted">MRN ${a.mrn} · ${a.age == null ? "age not recorded" : a.age + " yrs"}${a.newPatient ? " · new patient" : ""}</div>
      <dl>
        <dt>Reason</dt><dd>${esc(a.reason)}</dd>
        <dt>Provider</dt><dd><span class="swatch" style="background:${p.color}"></span>${esc(p.name)}</dd>
        <dt>Insurance</dt><dd>${esc(a.insurance)}</dd>
        <dt>Balance due</dt><dd>${a.balance ? `<strong class="owed">$${a.balance}.00</strong>` : "None"}</dd>
        ${timeline.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}
      </dl>
      <div class="drawer-actions">${buttons}</div>`;
    $("drawer").classList.add("open");
    $("drawer").setAttribute("aria-hidden", "false");
    $("drawer-backdrop").hidden = false;
    renderSchedule();
  }

  function closeDrawer() {
    state.selected = null;
    $("drawer").classList.remove("open");
    $("drawer").setAttribute("aria-hidden", "true");
    $("drawer-backdrop").hidden = true;
    renderSchedule();
  }

  // ---- Toast ---------------------------------------------------------------
  let toastTimer;
  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // ---- Events --------------------------------------------------------------
  document.addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]");
    if (act) {
      const roomFrom = act.dataset.roomFrom && $(act.dataset.roomFrom);
      run(act.dataset.act, act.dataset.id, roomFrom ? roomFrom.value : undefined);
      return;
    }
    const appt = e.target.closest(".appt[data-id]");
    if (appt) return openDrawer(appt.dataset.id);
    const opener = e.target.closest("[data-open]");
    if (opener) return openDrawer(opener.dataset.open);
  });

  document.addEventListener("change", (e) => {
    const id = e.target.dataset && e.target.dataset.inbox;
    if (id) {
      const item = inbox.find((i) => i.id === id);
      item.done = e.target.checked;
      renderInbox();
    }
  });

  $("drawer-close").addEventListener("click", closeDrawer);
  $("drawer-backdrop").addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && state.selected) closeDrawer(); });

  const filter = $("provider-filter");
  const walkinProvider = $("walkin-provider");
  for (const p of providers) {
    filter.insertAdjacentHTML("beforeend", `<option value="${p.id}">${esc(p.name)}</option>`);
    walkinProvider.insertAdjacentHTML("beforeend", `<option value="${p.id}">${esc(p.name)}</option>`);
  }
  filter.addEventListener("change", () => { state.filter = filter.value; render(); });

  $("search").addEventListener("input", (e) => {
    state.query = e.target.value;
    render();
    const hit = state.query.trim() && appointments.find((a) => visible(a) && matches(a));
    if (hit) {
      const el = document.querySelector(`.appt[data-id="${hit.id}"]`);
      if (el) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  });

  const dialog = $("walkin-dialog");
  $("walkin-btn").addEventListener("click", () => {
    $("walkin-form").reset();
    dialog.returnValue = ""; // Escape keeps the old value otherwise

    if (state.filter !== "all") walkinProvider.value = state.filter;
    dialog.showModal();
  });
  dialog.addEventListener("close", () => {
    if (dialog.returnValue !== "ok") return;
    const f = new FormData($("walkin-form"));
    const t = now();
    const a = {
      id: "w" + Date.now(),
      mrn: String(500000 + Math.floor(Math.random() * 99999)),
      name: String(f.get("name")).trim(),
      age: null,
      reason: String(f.get("reason")).trim() + " (walk-in)",
      insurance: "Not verified",
      provider: f.get("provider"),
      start: Math.min(CLOSE - 15, Math.ceil(t / 5) * 5),
      length: 15,
      newPatient: false,
      balance: 0,
      status: "arrived",
      arrivedAt: t,
      roomedAt: null, doneAt: null, room: null,
    };
    appointments.push(a);
    toast(`${a.name} added to the waiting room`);
    render();
  });

  // ---- Boot ----------------------------------------------------------------
  seedStatuses();
  render();
  // Scroll the schedule so the current time is in view.
  const wrap = document.querySelector(".schedule-wrap");
  wrap.scrollTop = Math.max(0, (now() - OPEN) * PX_PER_MIN - 120);
  setInterval(() => {
    const scroll = wrap.scrollTop;
    render();
    wrap.scrollTop = scroll;
    if (state.selected) {
      // keep the drawer's timeline fresh without stealing focus from a select
      if (!document.activeElement || document.activeElement.id !== "room-pick") openDrawer(state.selected);
    }
  }, 20000);
})();
