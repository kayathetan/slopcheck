(function () {
  "use strict";

  const TODAY = new Date(2026, 11, 6, 15, 30);
  const QUOTA = 640000;

  const STAGES = [
    { id: "lead",        name: "Lead",        prob: 0.10, color: "#9fb4c4" },
    { id: "qualified",   name: "Qualified",   prob: 0.25, color: "#7d9db4" },
    { id: "proposal",    name: "Proposal",    prob: 0.50, color: "#5a83a1" },
    { id: "negotiation", name: "Negotiation", prob: 0.75, color: "#2f5d7c" },
    { id: "won",         name: "Won",         prob: 1.00, color: "#3c7a4f" },
    { id: "lost",        name: "Lost",        prob: 0.00, color: "#a8473b" },
  ];
  const OPEN = ["lead", "qualified", "proposal", "negotiation"];
  const stageById = Object.fromEntries(STAGES.map(s => [s.id, s]));

  const OWNERS = [
    { id: "mr", name: "Maya Reyes",    color: "#3b6e8f" },
    { id: "dk", name: "Daniel Kwon",   color: "#7a5c99" },
    { id: "ao", name: "Amara Okafor",  color: "#b0683a" },
    { id: "tl", name: "Tomás Lindqvist", color: "#4f7f6a" },
  ];
  const ownerById = Object.fromEntries(OWNERS.map(o => [o.id, o]));

  const d = (m, day) => new Date(2026, m - 1, day);

  let deals = [
    { id: 1,  name: "Warehouse analytics rollout", company: "Northfield Logistics", contact: "Priya Shah",      amount: 84000,  stage: "negotiation", owner: "mr", close: d(12, 19), updated: d(12, 5) },
    { id: 2,  name: "Annual platform renewal",     company: "Corvid Health",        contact: "James Whitlock",  amount: 126000, stage: "negotiation", owner: "dk", close: d(12, 22), updated: d(12, 4) },
    { id: 3,  name: "Finance team seats (40)",     company: "Halden & Co",          contact: "Elena Moretti",   amount: 38400,  stage: "proposal",    owner: "ao", close: d(12, 30), updated: d(12, 6) },
    { id: 4,  name: "EU expansion pilot",          company: "Bramble Foods",        contact: "Lukas Brandt",    amount: 52000,  stage: "proposal",    owner: "tl", close: d(1, 15),  updated: d(11, 28) },
    { id: 5,  name: "Procurement integration",     company: "Ostara Manufacturing", contact: "Grace Liu",       amount: 67500,  stage: "proposal",    owner: "mr", close: d(1, 9),   updated: d(12, 3) },
    { id: 6,  name: "Reporting add-on",            company: "Pinecrest Schools",    contact: "Marcus Bell",     amount: 14200,  stage: "qualified",   owner: "ao", close: d(1, 31),  updated: d(12, 2) },
    { id: 7,  name: "Multi-region deployment",     company: "Tessellate Cloud",     contact: "Aisha Rahman",    amount: 148000, stage: "qualified",   owner: "dk", close: d(2, 20),  updated: d(11, 30) },
    { id: 8,  name: "Store ops dashboards",        company: "Lumen Retail Group",   contact: "Sofia Alvarez",   amount: 45000,  stage: "qualified",   owner: "tl", close: d(2, 6),   updated: d(12, 1) },
    { id: 9,  name: "Claims workflow",             company: "Sable Insurance",      contact: "Owen Fraser",     amount: 91000,  stage: "qualified",   owner: "mr", close: d(2, 27),  updated: d(11, 24) },
    { id: 10, name: "Inbound: pricing request",    company: "Kettle & Pine",        contact: "Hannah Cho",      amount: 9800,   stage: "lead",        owner: "ao", close: d(2, 28),  updated: d(12, 6) },
    { id: 11, name: "Partner referral",            company: "Driftwood Media",      contact: "Felix Navarro",   amount: 22000,  stage: "lead",        owner: "tl", close: d(3, 14),  updated: d(12, 5) },
    { id: 12, name: "Webinar follow-up",           company: "Arcadia Biotech",      contact: "Nina Petrova",    amount: 36000,  stage: "lead",        owner: "dk", close: d(3, 31),  updated: d(12, 4) },
    { id: 13, name: "Field team tablets",          company: "Granite Construction", contact: "Ray Dempsey",     amount: 27500,  stage: "lead",        owner: "mr", close: d(3, 20),  updated: d(11, 26) },
    { id: 14, name: "Data warehouse connector",    company: "Fathom Analytics",     contact: "Chloe Martin",    amount: 58000,  stage: "won",         owner: "dk", close: d(11, 21), updated: d(11, 21) },
    { id: 15, name: "Company-wide license",        company: "Westmere Bank",        contact: "Adrian Cole",     amount: 172000, stage: "won",         owner: "mr", close: d(10, 30), updated: d(10, 30) },
    { id: 16, name: "Support tier upgrade",        company: "Corvid Health",        contact: "James Whitlock",  amount: 24000,  stage: "won",         owner: "dk", close: d(12, 2),  updated: d(12, 2) },
    { id: 17, name: "Operations seats (25)",       company: "Bramble Foods",        contact: "Lukas Brandt",    amount: 31500,  stage: "won",         owner: "tl", close: d(11, 7),  updated: d(11, 7) },
    { id: 18, name: "Campus analytics",            company: "Pinecrest Schools",    contact: "Marcus Bell",     amount: 47000,  stage: "won",         owner: "ao", close: d(10, 18), updated: d(10, 18) },
    { id: 19, name: "Fleet tracking module",       company: "Northfield Logistics", contact: "Priya Shah",      amount: 39000,  stage: "won",         owner: "mr", close: d(11, 14), updated: d(11, 14) },
    { id: 20, name: "Clinical reporting",          company: "Meridian Labs",        contact: "Ben Adeyemi",     amount: 63000,  stage: "lost",        owner: "ao", close: d(11, 12), updated: d(11, 12), lostReason: "Chose incumbent" },
    { id: 21, name: "Retail POS sync",             company: "Lumen Retail Group",   contact: "Sofia Alvarez",   amount: 18000,  stage: "lost",        owner: "tl", close: d(10, 25), updated: d(10, 25), lostReason: "No budget this year" },
    { id: 22, name: "Underwriting pilot",          company: "Sable Insurance",      contact: "Owen Fraser",     amount: 42000,  stage: "lost",        owner: "dk", close: d(12, 1),  updated: d(12, 1),  lostReason: "Timing" },
  ];

  const h = (hrs) => new Date(TODAY.getTime() - hrs * 3600e3);
  let activity = [
    { type: "email",   owner: "ao", deal: 10, text: "replied to Hannah Cho with the Team plan pricing sheet", at: h(0.4) },
    { type: "call",    owner: "mr", deal: 1,  text: "call with Priya Shah — legal review of the MSA expected by Friday", at: h(1.5) },
    { type: "stage",   owner: "ao", deal: 3,  text: "moved deal to Proposal", at: h(3) },
    { type: "meeting", owner: "dk", deal: 2,  text: "pricing meeting with James Whitlock and their CFO", at: h(5) },
    { type: "note",    owner: "tl", deal: 11, text: "logged a note: intro came through the Driftwood agency partner", at: h(22) },
    { type: "email",   owner: "mr", deal: 5,  text: "sent revised proposal (v2) to Grace Liu", at: h(26) },
    { type: "stage",   owner: "dk", deal: 12, text: "created deal from webinar sign-up", at: h(30) },
    { type: "call",    owner: "tl", deal: 8,  text: "discovery call with Sofia Alvarez — 60 stores in scope", at: h(48) },
    { type: "stage",   owner: "dk", deal: 16, text: "marked deal as Won", at: h(98) },
    { type: "stage",   owner: "dk", deal: 22, text: "marked deal as Lost — timing", at: h(122) },
    { type: "meeting", owner: "dk", deal: 7,  text: "architecture review with Tessellate's platform team", at: h(150) },
    { type: "email",   owner: "ao", deal: 6,  text: "shared case study with Marcus Bell", at: h(170) },
  ];

  const state = { owner: "all", q: "", metric: "value", actType: "all" };

  // ---------- helpers ----------
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const moneyShort = (n) => {
    if (n >= 1e6) return "$" + (n / 1e6).toFixed(n >= 1e7 ? 0 : 2).replace(/\.?0+$/, "") + "M";
    if (n >= 1e3) return "$" + (n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace(/\.0$/, "") + "k";
    return "$" + n;
  };
  const fmtDate = (dt) => dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const ago = (dt) => {
    const m = Math.round((TODAY - dt) / 60000);
    if (m < 60) return m + "m ago";
    const hr = Math.round(m / 60);
    if (hr < 24) return hr + "h ago";
    const dy = Math.round(hr / 24);
    return dy === 1 ? "Yesterday" : dy + "d ago";
  };
  const daysUntil = (dt) => Math.round((dt - new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate())) / 864e5);
  const initials = (name) => name.split(" ").map(p => p[0]).slice(0, 2).join("");
  const avatar = (o, sm) => `<span class="avatar${sm ? " sm" : ""}" style="--c:${o.color}" title="${esc(o.name)}">${initials(o.name)}</span>`;
  const inQuarter = (dt) => dt >= d(10, 1) && dt <= d(12, 31);

  function visibleDeals() {
    const q = state.q.trim().toLowerCase();
    return deals.filter(x =>
      (state.owner === "all" || x.owner === state.owner) &&
      (!q || x.name.toLowerCase().includes(q) || x.company.toLowerCase().includes(q) || x.contact.toLowerCase().includes(q))
    );
  }

  // ---------- KPIs ----------
  function renderKpis(list) {
    const open = list.filter(x => OPEN.includes(x.stage));
    const openVal = open.reduce((s, x) => s + x.amount, 0);
    const weighted = open.reduce((s, x) => s + x.amount * stageById[x.stage].prob, 0);
    const wonQ = list.filter(x => x.stage === "won" && inQuarter(x.close));
    const wonVal = wonQ.reduce((s, x) => s + x.amount, 0);
    const closed = list.filter(x => (x.stage === "won" || x.stage === "lost") && inQuarter(x.close));
    const winRate = closed.length ? wonQ.length / closed.length : 0;
    const quota = state.owner === "all" ? QUOTA : QUOTA / OWNERS.length;
    const pct = Math.min(1, wonVal / quota);
    const closingSoon = open.filter(x => daysUntil(x.close) >= 0 && daysUntil(x.close) <= 30).length;

    $("#kpis").innerHTML = `
      <div class="kpi">
        <div class="kpi-label">Open pipeline</div>
        <div class="kpi-value num">${money(openVal)}</div>
        <div class="kpi-note">${open.length} open deals · ${closingSoon} closing in 30 days</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Weighted forecast</div>
        <div class="kpi-value num">${money(weighted)}</div>
        <div class="kpi-note">Stage probability × deal value</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Closed won this quarter</div>
        <div class="kpi-value num">${money(wonVal)}</div>
        <div class="kpi-note">${Math.round(pct * 100)}% of ${moneyShort(quota)} quota</div>
        <div class="quota-bar" aria-hidden="true"><span style="width:${pct * 100}%"></span></div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Win rate</div>
        <div class="kpi-value num">${Math.round(winRate * 100)}%</div>
        <div class="kpi-note">${wonQ.length} won, ${closed.length - wonQ.length} lost this quarter</div>
      </div>`;
  }

  // ---------- Stage chart ----------
  function renderStageChart(list) {
    const rows = [...OPEN, "won"].map(id => {
      const ds = list.filter(x => x.stage === id && (id !== "won" || inQuarter(x.close)));
      return { s: stageById[id], count: ds.length, value: ds.reduce((a, x) => a + x.amount, 0) };
    });
    const key = state.metric;
    const max = Math.max(1, ...rows.map(r => r[key]));
    // Conversion: share of deals that reached the next stage or beyond (current snapshot)
    const order = [...OPEN, "won"];
    const reached = order.map((_, i) => rows.slice(i).reduce((a, r) => a + r.count, 0));

    $("#stageChart").innerHTML = rows.map((r, i) => {
      const w = (r[key] / max) * 100;
      const primary = key === "value" ? money(r.value) : r.count + (r.count === 1 ? " deal" : " deals");
      const secondary = key === "value" ? r.count + "" : moneyShort(r.value);
      const conv = i < rows.length - 1 && reached[i]
        ? `<p class="stage-conv">${Math.round((reached[i + 1] / reached[i]) * 100)}%reached ${rows[i + 1].s.name} or later</p>`
        : "";
      return `
        <div class="stage-row">
          <div class="stage-name">${r.s.name}${r.s.id === "won" ? " (Q4)" : ""}</div>
          <div class="stage-track"><div class="stage-fill" style="width:${w}%;background:${r.s.color}"></div></div>
          <div class="stage-val num">${primary}<small>${secondary}</small></div>
        </div>${conv}`;
    }).join("");
  }

  // ---------- Activity ----------
  function renderActivity() {
    const dealIds = new Set(visibleDeals().map(x => x.id));
    const items = activity
      .filter(a => dealIds.has(a.deal))
      .filter(a => state.actType === "all" || a.type === state.actType)
      .sort((a, b) => b.at - a.at);

    if (!items.length) {
      $("#activity").innerHTML = `<li class="empty">No activity matches these filters.</li>`;
      return;
    }
    $("#activity").innerHTML = items.map(a => {
      const o = ownerById[a.owner];
      const deal = deals.find(x => x.id === a.deal);
      return `
        <li>
          ${avatar(o, true)}
          <div class="act-text"><span class="act-type">${a.type === "stage" ? "update" : a.type}</span>
            <b>${esc(o.name.split(" ")[0])}</b> ${esc(a.text)}
            · <button data-open="${deal.id}">${esc(deal.company)}</button>
          </div>
          <div class="act-meta">${ago(a.at)}</div>
        </li>`;
    }).join("");
  }

  // ---------- Board ----------
  function renderBoard(list) {
    $("#board").innerHTML = STAGES.map(s => {
      const ds = list.filter(x => x.stage === s.id).sort((a, b) => a.close - b.close);
      const sum = ds.reduce((a, x) => a + x.amount, 0);
      return `
        <div class="col" data-stage="${s.id}" style="--stage-c:${s.color}">
          <div class="col-head">
            <span class="col-title">${s.name}<small>${ds.length}</small></span>
            <span class="col-sum num">${moneyShort(sum)}</span>
          </div>
          ${ds.map(dealCard).join("")}
        </div>`;
    }).join("");
  }

  function dealCard(x) {
    const o = ownerById[x.owner];
    let tag = "";
    if (x.stage === "won") tag = `<span class="tag won">Won ${fmtDate(x.close)}</span>`;
    else if (x.stage === "lost") tag = `<span class="tag lost">Lost</span>`;
    else {
      const days = daysUntil(x.close);
      if (days < 0) tag = `<span class="tag">Overdue ${-days}d</span>`;
      else if (days <= 14) tag = `<span class="tag">Closes in ${days}d</span>`;
    }
    const stale = OPEN.includes(x.stage) && (TODAY - x.updated) / 864e5 >= 7;
    return `
      <article class="deal" draggable="true" tabindex="0" data-id="${x.id}" aria-label="${esc(x.name)}, ${esc(x.company)}, ${money(x.amount)}">
        <div class="deal-top">
          <div>
            <div class="deal-name">${esc(x.name)}</div>
            <div class="deal-co">${esc(x.company)}</div>
          </div>
          ${avatar(o, true)}
        </div>
        <div class="deal-foot">
          <span class="deal-amt num">${money(x.amount)}</span>
          ${tag || (stale ? `<span class="tag">No activity 7d+</span>` : `<span>${fmtDate(x.close)}</span>`)}
        </div>
      </article>`;
  }

  function moveDeal(id, stage) {
    const x = deals.find(v => v.id === id);
    if (!x || x.stage === stage) return;
    x.stage = stage;
    x.updated = new Date(TODAY);
    if (stage === "won" || stage === "lost") x.close = new Date(TODAY);
    const text = stage === "won" ? "marked deal as Won" : stage === "lost" ? "marked deal as Lost" : "moved deal to " + stageById[stage].name;
    activity.push({ type: "stage", owner: "mr", deal: id, text, at: new Date(TODAY) });
    toast(`${x.company} → ${stageById[stage].name}`);
    render();
  }

  // ---------- Drawer ----------
  function openDrawer(html) {
    $("#drawerBody").innerHTML = html;
    $("#drawer").hidden = false;
    const f = $("#drawerBody").querySelector("input, select, button");
    (f || $(".drawer .close")).focus();
  }
  function closeDrawer() {
    $("#drawer").hidden = true;
    if (lastFocus) lastFocus.focus();
  }
  let lastFocus = null;

  function showDeal(id) {
    const x = deals.find(v => v.id === id);
    if (!x) return;
    lastFocus = document.activeElement;
    const o = ownerById[x.owner];
    const s = stageById[x.stage];
    const log = activity.filter(a => a.deal === id).sort((a, b) => b.at - a.at);
    openDrawer(`
      <div class="d-co">${esc(x.company)}</div>
      <h3 class="d-title" id="drawerTitle">${esc(x.name)}</h3>
      <dl class="d-grid">
        <div><dt>Value</dt><dd class="num">${money(x.amount)}</dd></div>
        <div><dt>Weighted</dt><dd class="num">${money(x.amount * s.prob)} <span style="color:var(--ink-3);font-weight:400">(${Math.round(s.prob * 100)}%)</span></dd></div>
        <div><dt>Contact</dt><dd>${esc(x.contact)}</dd></div>
        <div><dt>Owner</dt><dd>${esc(o.name)}</dd></div>
        <div><dt>${x.stage === "won" || x.stage === "lost" ? "Closed" : "Expected close"}</dt><dd>${x.close.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</dd></div>
        <div><dt>Last updated</dt><dd>${ago(x.updated)}</dd></div>
        ${x.lostReason ? `<div><dt>Lost reason</dt><dd>${esc(x.lostReason)}</dd></div>` : ""}
      </dl>
      <div class="form">
        <label>Stage
          <select id="dStage">${STAGES.map(st => `<option value="${st.id}"${st.id === x.stage ? " selected" : ""}>${st.name}</option>`).join("")}</select>
        </label>
      </div>
      <div class="d-section">Activity</div>
      <ol class="activity">${log.length ? log.map(a => `
        <li>${avatar(ownerById[a.owner], true)}
          <div class="act-text"><b>${esc(ownerById[a.owner].name.split(" ")[0])}</b> ${esc(a.text)}</div>
          <div class="act-meta">${ago(a.at)}</div></li>`).join("") : `<li class="empty">Nothing logged yet.</li>`}
      </ol>`);
    $("#dStage").addEventListener("change", (e) => { moveDeal(id, e.target.value); showDeal(id); });
  }

  function showNewDeal() {
    lastFocus = document.activeElement;
    const def = new Date(TODAY.getTime() + 30 * 864e5).toISOString().slice(0, 10);
    openDrawer(`
      <h3 class="d-title" id="drawerTitle">New deal</h3>
      <form class="form" id="newForm">
        <label>Deal name <input name="name" required maxlength="80"></label>
        <label>Company <input name="company" required maxlength="80"></label>
        <label>Contact <input name="contact" maxlength="80"></label>
        <div class="row">
          <label>Value (USD) <input name="amount" type="number" min="0" step="100" required></label>
          <label>Expected close <input name="close" type="date" value="${def}" required></label>
        </div>
        <div class="row">
          <label>Stage <select name="stage">${OPEN.map(id => `<option value="${id}">${stageById[id].name}</option>`).join("")}</select></label>
          <label>Owner <select name="owner">${OWNERS.map(o => `<option value="${o.id}">${o.name}</option>`).join("")}</select></label>
        </div>
        <div class="form-actions">
          <button type="button" class="btn" data-close>Cancel</button>
          <button type="submit" class="btn primary">Create deal</button>
        </div>
      </form>`);
    $("#newForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const [y, m, dd] = f.get("close").split("-").map(Number);
      const id = Math.max(...deals.map(x => x.id)) + 1;
      deals.push({
        id,
        name: f.get("name").trim(),
        company: f.get("company").trim(),
        contact: f.get("contact").trim() || "—",
        amount: Number(f.get("amount")),
        stage: f.get("stage"),
        owner: f.get("owner"),
        close: new Date(y, m - 1, dd),
        updated: new Date(TODAY),
      });
      activity.push({ type: "stage", owner: f.get("owner"), deal: id, text: "created deal", at: new Date(TODAY) });
      closeDrawer();
      toast("Deal created");
      render();
    });
  }

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  // ---------- render + events ----------
  function render() {
    const list = visibleDeals();
    renderKpis(list);
    renderStageChart(list);
    renderActivity();
    renderBoard(list);
  }

  function init() {
    $("#owner").innerHTML = `<option value="all">All owners</option>` +
      OWNERS.map(o => `<option value="${o.id}">${o.name}</option>`).join("");

    $("#owner").addEventListener("change", e => { state.owner = e.target.value; render(); });
    $("#search").addEventListener("input", e => { state.q = e.target.value; render(); });
    $("#activityType").addEventListener("change", e => { state.actType = e.target.value; renderActivity(); });
    $("#stageMetric").addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      state.metric = b.dataset.m;
      $("#stageMetric").querySelectorAll("button").forEach(x => x.setAttribute("aria-selected", x === b));
      renderStageChart(visibleDeals());
    });
    $("#newDeal").addEventListener("click", showNewDeal);

    document.addEventListener("click", e => {
      if (e.target.closest("[data-close]")) { closeDrawer(); return; }
      const open = e.target.closest("[data-open]");
      if (open) { showDeal(Number(open.dataset.open)); return; }
      const card = e.target.closest(".deal");
      if (card) showDeal(Number(card.dataset.id));
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && !$("#drawer").hidden) closeDrawer();
      if (e.key === "Enter" && e.target.classList && e.target.classList.contains("deal")) showDeal(Number(e.target.dataset.id));
    });

    // Drag and drop
    const board = $("#board");
    board.addEventListener("dragstart", e => {
      const card = e.target.closest(".deal");
      if (!card) return;
      e.dataTransfer.setData("text/plain", card.dataset.id);
      e.dataTransfer.effectAllowed = "move";
      card.classList.add("dragging");
    });
    board.addEventListener("dragend", e => {
      const card = e.target.closest(".deal");
      if (card) card.classList.remove("dragging");
      board.querySelectorAll(".col.over").forEach(c => c.classList.remove("over"));
    });
    board.addEventListener("dragover", e => {
      const col = e.target.closest(".col");
      if (!col) return;
      e.preventDefault();
      board.querySelectorAll(".col.over").forEach(c => c !== col && c.classList.remove("over"));
      col.classList.add("over");
    });
    board.addEventListener("dragleave", e => {
      const col = e.target.closest(".col");
      if (col && !col.contains(e.relatedTarget)) col.classList.remove("over");
    });
    board.addEventListener("drop", e => {
      const col = e.target.closest(".col");
      if (!col) return;
      e.preventDefault();
      col.classList.remove("over");
      moveDeal(Number(e.dataTransfer.getData("text/plain")), col.dataset.stage);
    });

    render();
  }

  init();
})();
