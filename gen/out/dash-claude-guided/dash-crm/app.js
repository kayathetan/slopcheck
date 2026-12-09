(() => {
  "use strict";

  /* ---------- reference data ---------- */
  const STAGES = [
    { id: "lead",      name: "Lead",          roast: "Green",     color: "#9DB06A" },
    { id: "sample",    name: "Samples sent",  roast: "Yellow",    color: "#D6A93F" },
    { id: "tasting",   name: "Tasting visit", roast: "Cinnamon",  color: "#B26A33" },
    { id: "terms",     name: "Terms offered", roast: "City",      color: "#7B3F22" },
    { id: "supplying", name: "Supplying",     roast: "Full city", color: "#3E2318" },
  ];
  const STAGE = Object.fromEntries(STAGES.map(s => [s.id, s]));
  const OWNERS = { MR: "Maya Reyes", TO: "Tomás Ortega", JA: "Joel Adeyemi" };
  const PRICE_PER_KG = 26; // wholesale average, USD
  const perMonth = kg => Math.round(kg * PRICE_PER_KG * 52 / 12);
  const STORE = "halfmoon-crm-v1";

  const DAY = 86400000;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const iso = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
  const offset = n => iso(today.getTime() + n * DAY);
  const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const daysFrom = s => Math.round((parse(s) - today) / DAY);

  // 12 weeks of kg, oldest first
  const hist = (base, drift, noise = 0.08, seed = 1) => {
    let r = seed; const rand = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    return Array.from({ length: 12 }, (_, i) => Math.max(1, Math.round(base * (1 + drift * (i / 11)) * (1 + (rand() - .5) * noise * 2))));
  };

  const SEED = [
    { cafe: "Little Wren Coffee", contact: "Priya Nair", area: "Eastside", kg: 14, blend: "Halfmoon House", stage: "lead", owner: "MR", next: "Call about switching from current roaster", due: offset(1), notes: "Two sites, opening a third in spring. Unhappy with current delivery times." },
    { cafe: "Fold Bakery", contact: "Sam Okafor", area: "Old Market", kg: 6, blend: "Halfmoon House", stage: "lead", owner: "JA", next: "Drop in with a bag of House", due: offset(3), notes: "Bakery first, coffee second. Wants something simple that works with milk." },
    { cafe: "Corner of Ash", contact: "Lena Fischer", area: "Northgate", kg: 9, blend: "Guji Natural", stage: "lead", owner: "TO", next: "Reply to Instagram message", due: offset(-2), notes: "Found us at the market stall." },
    { cafe: "Platform 4", contact: "Rory Byrne", area: "Station Quarter", kg: 22, blend: "Night Shift Espresso", stage: "lead", owner: "MR", next: "Book intro meeting", due: offset(5), notes: "Commuter kiosk, very high volume, mostly flat whites." },
    { cafe: "Saltmarsh Kitchen", contact: "Ada Lindqvist", area: "Harbour", kg: 8, blend: "Kiambu AA", stage: "sample", owner: "TO", next: "Ask how the Kiambu tasted", due: offset(0), notes: "Sent 1 kg Kiambu and 1 kg House on Tuesday." },
    { cafe: "Bramble & Bean", contact: "Theo Marsh", area: "Westbrook", kg: 12, blend: "Halfmoon House", stage: "sample", owner: "JA", next: "Send decaf sample too", due: offset(-1), notes: "Lots of decaf requests from evening customers." },
    { cafe: "Upstairs Records Café", contact: "Mina Cho", area: "Eastside", kg: 5, blend: "Guji Natural", stage: "sample", owner: "MR", next: "Follow up on samples", due: offset(4), notes: "" },
    { cafe: "The Long Table", contact: "Hugo Reyes", area: "Old Market", kg: 18, blend: "Night Shift Espresso", stage: "tasting", owner: "TO", next: "Cupping with their baristas", due: offset(2), notes: "Bring grinder burrs. They run a Mythos." },
    { cafe: "Hearth Co-op", contact: "Jess Aldana", area: "Northgate", kg: 26, blend: "Halfmoon House", stage: "tasting", owner: "MR", next: "Dial in House on their machine", due: offset(1), notes: "Co-op board decides by vote on the 15th." },
    { cafe: "Juniper Books", contact: "Owen Price", area: "Riverside", kg: 4, blend: "Huila Decaf", stage: "tasting", owner: "JA", next: "Train staff on batch brew", due: offset(6), notes: "Batch brew only, no espresso." },
    { cafe: "Moth & Lamp", contact: "Ines Duarte", area: "Westbrook", kg: 16, blend: "Night Shift Espresso", stage: "terms", owner: "TO", next: "Send revised price for 15 kg+", due: offset(-3), notes: "Asked for $24/kg at 15 kg a week. Can do $25 with free grinder service." },
    { cafe: "Greenhouse Deli", contact: "Ben Asante", area: "Harbour", kg: 10, blend: "Halfmoon House", stage: "terms", owner: "JA", next: "Get signed supply agreement", due: offset(2), notes: "" },
    // supplying (existing customers)
    { cafe: "Kettle & Crane", contact: "Nora Blake", area: "Old Market", kg: 32, blend: "Night Shift Espresso", stage: "supplying", owner: "MR", next: "Quarterly machine check", due: offset(9), hist: hist(30, .06, .06, 3), notes: "Biggest account. Delivery Mon and Thu." },
    { cafe: "Pilot Light", contact: "Kofi Mensah", area: "Station Quarter", kg: 18, blend: "Halfmoon House", stage: "supplying", owner: "TO", next: "Ask why orders dropped", due: offset(0), hist: hist(27, -.38, .05, 7), notes: "New manager since October." },
    { cafe: "Sundial", contact: "Clara Voss", area: "Riverside", kg: 21, blend: "Halfmoon House", stage: "supplying", owner: "JA", next: "Introduce winter seasonal", due: offset(4), hist: hist(19, .12, .07, 11), notes: "" },
    { cafe: "Oddfellows", contact: "Marcus Lee", area: "Eastside", kg: 9, blend: "Guji Natural", stage: "supplying", owner: "MR", next: "Check in on filter sales", due: offset(1), hist: hist(14, -.42, .08, 5), notes: "Trialling a guest roaster on filter." },
    { cafe: "Half Past", contact: "Yara Haddad", area: "Northgate", kg: 15, blend: "Night Shift Espresso", stage: "supplying", owner: "TO", next: "Renew supply agreement", due: offset(12), hist: hist(15, .0, .06, 13), notes: "" },
    { cafe: "Tidewater", contact: "Dan Walsh", area: "Harbour", kg: 11, blend: "Kiambu AA", stage: "supplying", owner: "JA", next: "Deliver new hopper lid", due: offset(-1), hist: hist(12, -.05, .07, 17), notes: "" },
    { cafe: "Marigold Café", contact: "Sofia Ricci", area: "Westbrook", kg: 7, blend: "Huila Decaf", stage: "supplying", owner: "MR", next: "Send invoice reminder", due: offset(3), hist: hist(10, -.3, .06, 19), notes: "Paying 30 days late twice in a row." },
    { cafe: "Common Ground", contact: "Ali Rahman", area: "Riverside", kg: 24, blend: "Halfmoon House", stage: "supplying", owner: "TO", next: "Barista training day", due: offset(7), hist: hist(20, .18, .06, 23), notes: "" },
  ];

  /* ---------- state ---------- */
  let deals;
  try { deals = JSON.parse(localStorage.getItem(STORE)); } catch (_) { deals = null; }
  if (!Array.isArray(deals)) deals = SEED.map((d, i) => ({ id: "d" + (i + 1), done: false, ...d }));
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(deals)); } catch (_) {} };

  const ui = { view: "pipeline", q: "", owner: "all", sort: { key: "kg", dir: -1 }, editing: null };
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = n => n.toLocaleString("en-US");
  const money = n => "$" + fmt(n);

  const visible = () => deals.filter(d => {
    if (ui.owner !== "all" && d.owner !== ui.owner) return false;
    if (!ui.q) return true;
    const q = ui.q.toLowerCase();
    return [d.cafe, d.contact, d.area, d.blend].some(v => (v || "").toLowerCase().includes(q));
  });

  const whenText = s => {
    const n = daysFrom(s);
    if (n === 0) return "Today";
    if (n === 1) return "Tomorrow";
    if (n === -1) return "Yesterday";
    if (n < 0) return `${-n} days late`;
    if (n < 7) return parse(s).toLocaleDateString("en-US", { weekday: "long" });
    return parse(s).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const change = d => {
    if (!d.hist || d.hist.length < 12) return null;
    const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
    const prev = avg(d.hist.slice(0, 8)), recent = avg(d.hist.slice(8));
    return Math.round((recent - prev) / prev * 100);
  };

  /* ---------- tooltip ---------- */
  const tip = $("#tip");
  const showTip = (html, x, y) => {
    tip.innerHTML = html; tip.hidden = false;
    const r = tip.getBoundingClientRect();
    let left = x + 14, top = y - r.height - 10;
    if (left + r.width > innerWidth - 8) left = x - r.width - 14;
    if (top < 8) top = y + 18;
    tip.style.left = left + "px"; tip.style.top = top + "px";
  };
  const hideTip = () => { tip.hidden = true; };

  /* ---------- toast ---------- */
  let toastTimer;
  const toast = (msg, undo) => {
    const t = $("#toast");
    t.innerHTML = esc(msg) + (undo ? ' <button type="button">Undo</button>' : "");
    if (undo) t.querySelector("button").onclick = () => { undo(); t.classList.remove("is-on"); };
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-on"), 5000);
  };

  /* ---------- roast strip ---------- */
  function renderStrip(list) {
    const totals = STAGES.map(s => {
      const ds = list.filter(d => d.stage === s.id);
      return { ...s, kg: ds.reduce((a, d) => a + Number(d.kg), 0), n: ds.length };
    });
    const open = totals.filter(t => t.id !== "supplying");
    const openKg = open.reduce((a, t) => a + t.kg, 0);
    const supplyKg = totals[4].kg;
    $("#pipeKg").textContent = fmt(openKg);
    $("#pipeSub").textContent = `${money(perMonth(openKg))} a month if every open deal signs. We already supply ${fmt(supplyKg)} kg a week.`;

    const strip = $("#strip"), labels = $("#stripLabels");
    strip.setAttribute("aria-label", "Weekly kilograms by stage: " + totals.map(t => `${t.name} ${t.kg} kg`).join(", "));
    strip.innerHTML = totals.map((t, i) =>
      `<div class="roast-seg" data-i="${i}" style="flex:${Math.max(t.kg, 0.001)} 1 0;background:${t.color}"></div>`).join("");
    labels.innerHTML = totals.map(t =>
      `<div style="flex:${Math.max(t.kg, 0.001)} 1 0"><strong>${esc(t.name)}</strong><span>${fmt(t.kg)} kg, ${t.n} ${t.n === 1 ? "café" : "cafés"}</span></div>`).join("");
    strip.querySelectorAll(".roast-seg").forEach(seg => {
      const t = totals[seg.dataset.i];
      seg.onmousemove = e => showTip(`<strong>${esc(t.name)}</strong>${fmt(t.kg)} kg a week across ${t.n} ${t.n === 1 ? "café" : "cafés"}<br>${money(perMonth(t.kg))} a month`, e.clientX, e.clientY);
      seg.onmouseleave = hideTip;
    });
  }

  /* ---------- board ---------- */
  function renderBoard(list) {
    const board = $("#board");
    board.innerHTML = STAGES.map(s => {
      const ds = list.filter(d => d.stage === s.id).sort((a, b) => b.kg - a.kg);
      const kg = ds.reduce((a, d) => a + Number(d.kg), 0);
      return `<section class="col" data-stage="${s.id}" aria-label="${esc(s.name)}">
        <div class="col-head" style="border-color:${s.color}"><h3>${esc(s.name)}</h3><span class="sum">${fmt(kg)} kg</span></div>
        <p class="col-sub">${esc(s.roast)} roast</p>
        <div class="deals">${ds.length ? ds.map(dealCard).join("") : `<p class="col-empty">${ui.q ? "No matches" : "Drag a deal here"}</p>`}</div>
      </section>`;
    }).join("");

    board.querySelectorAll(".deal").forEach(el => {
      el.addEventListener("click", () => openDrawer(el.dataset.id));
      el.addEventListener("dragstart", e => { e.dataTransfer.setData("text/plain", el.dataset.id); e.dataTransfer.effectAllowed = "move"; el.classList.add("is-dragging"); });
      el.addEventListener("dragend", () => el.classList.remove("is-dragging"));
    });
    board.querySelectorAll(".col").forEach(col => {
      col.addEventListener("dragover", e => { e.preventDefault(); col.classList.add("is-over"); });
      col.addEventListener("dragleave", e => { if (!col.contains(e.relatedTarget)) col.classList.remove("is-over"); });
      col.addEventListener("drop", e => {
        e.preventDefault(); col.classList.remove("is-over");
        moveDeal(e.dataTransfer.getData("text/plain"), col.dataset.stage);
      });
    });
  }

  function dealCard(d) {
    const late = !d.done && daysFrom(d.due) < 0;
    return `<button type="button" class="deal" draggable="true" data-id="${d.id}">
      <span class="deal-top"><span class="deal-name">${esc(d.cafe)}</span><span class="deal-kg">${fmt(d.kg)} kg</span></span>
      <span class="deal-meta"><span class="deal-next${late ? " is-late" : ""}">${d.done ? "No next step" : esc(whenText(d.due))}</span><span class="av" title="${esc(OWNERS[d.owner])}">${d.owner}</span></span>
    </button>`;
  }

  function moveDeal(id, stage) {
    const d = deals.find(x => x.id === id);
    if (!d || d.stage === stage) return;
    const from = d.stage;
    d.stage = stage;
    if (stage === "supplying" && !d.hist) d.hist = null;
    save(); render();
    toast(`Moved ${d.cafe} to ${STAGE[stage].name}`, () => { d.stage = from; save(); render(); });
  }

  /* ---------- tasks ---------- */
  function taskItem(d) {
    const n = daysFrom(d.due);
    return `<li><label class="task${d.done ? " is-done" : ""}">
      <input type="checkbox" data-done="${d.id}" ${d.done ? "checked" : ""} aria-label="Mark done: ${esc(d.next)} for ${esc(d.cafe)}">
      <span class="task-text"><span class="task-what">${esc(d.next)}</span><br>
        <span class="task-who"><button type="button" data-open="${d.id}">${esc(d.cafe)}</button>, ${esc(d.contact || "no contact")}</span></span>
      <span class="task-when${!d.done && n < 0 ? " is-late" : ""}">${esc(whenText(d.due))}</span>
    </label></li>`;
  }

  function bindTasks(root) {
    root.querySelectorAll("[data-done]").forEach(cb => cb.addEventListener("change", () => {
      const d = deals.find(x => x.id === cb.dataset.done);
      d.done = cb.checked; save();
      if (d.done) toast(`Marked done: ${d.next}`, () => { d.done = false; save(); render(); });
      setTimeout(render, 250);
    }));
    root.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); openDrawer(b.dataset.open); }));
  }

  function renderDue(list) {
    const due = list.filter(d => !d.done && d.next && daysFrom(d.due) <= 6).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 7);
    const el = $("#dueList");
    el.innerHTML = due.length ? due.map(taskItem).join("") : `<li class="empty">Nothing due this week. Add a next step to a deal to see it here.</li>`;
    bindTasks(el);
  }

  /* ---------- sparkline ---------- */
  function spark(d, w, h) {
    const vals = d.hist;
    if (!vals) return `<span class="acct-area">New this month</span>`;
    const max = Math.max(...vals) * 1.1, min = 0;
    const x = i => (i / (vals.length - 1)) * w;
    const y = v => h - ((v - min) / (max - min)) * h;
    const c = change(d);
    const down = c !== null && c <= -15 ? " is-down" : "";
    const pts = vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
    const last = vals.length - 1;
    return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" data-spark="${d.id}" role="img" aria-label="${esc(d.cafe)}: ${vals[0]} kg twelve weeks ago, ${vals[last]} kg last week">
      <line class="base" x1="0" y1="${h}" x2="${w}" y2="${h}"/>
      <polyline class="ln${down}" points="${pts}"/>
      <circle class="dot${down}" cx="${x(last)}" cy="${y(vals[last])}" r="4"/>
      <rect class="hit" x="-6" y="-6" width="${w + 12}" height="${h + 12}"/>
    </svg>`;
  }

  function bindSparks(root) {
    root.querySelectorAll("[data-spark]").forEach(svg => {
      const d = deals.find(x => x.id === svg.dataset.spark);
      svg.addEventListener("mousemove", e => {
        const r = svg.getBoundingClientRect();
        const i = Math.max(0, Math.min(11, Math.round((e.clientX - r.left) / r.width * 11)));
        const wk = new Date(today.getTime() - (11 - i) * 7 * DAY);
        showTip(`<strong>Week of ${wk.toLocaleDateString("en-US", { month: "short", day: "numeric" })}</strong>${d.hist[i]} kg`, e.clientX, e.clientY);
      });
      svg.addEventListener("mouseleave", hideTip);
    });
  }

  function renderRisk(list) {
    const risky = list.filter(d => d.stage === "supplying").map(d => ({ d, c: change(d) }))
      .filter(r => r.c !== null && r.c <= -15).sort((a, b) => a.c - b.c);
    const el = $("#riskList");
    el.innerHTML = risky.length ? risky.map(({ d, c }) => {
      const avg8 = Math.round(d.hist.slice(0, 8).reduce((a, b) => a + b, 0) / 8);
      const avg4 = Math.round(d.hist.slice(8).reduce((a, b) => a + b, 0) / 4);
      return `<li class="risk-row">
        <div><button type="button" class="link risk-name" data-open="${d.id}">${esc(d.cafe)}</button><div class="risk-sub">${esc(d.blend)}, ${esc(OWNERS[d.owner])}</div></div>
        ${spark(d, 120, 30)}
        <div class="risk-chg">${c}%<small>${avg8} to ${avg4} kg</small></div>
      </li>`;
    }).join("") : `<li class="empty">Every café is ordering at its usual pace.</li>`;
    el.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => openDrawer(b.dataset.open)));
    bindSparks(el);
  }

  /* ---------- accounts ---------- */
  function renderAccounts(list) {
    const rows = list.filter(d => d.stage === "supplying").map(d => ({ d, change: change(d) }));
    const { key, dir } = ui.sort;
    const val = r => key === "name" ? r.d.cafe : key === "blend" ? r.d.blend : key === "owner" ? OWNERS[r.d.owner] : key === "change" ? (r.change ?? 0) : Number(r.d.kg);
    rows.sort((a, b) => { const A = val(a), B = val(b); return (typeof A === "string" ? A.localeCompare(B) : A - B) * dir; });
    document.querySelectorAll(".accounts th button").forEach(b => {
      if (b.dataset.sort === key) b.setAttribute("aria-sort", dir > 0 ? "ascending" : "descending"); else b.removeAttribute("aria-sort");
    });
    const body = $("#acctBody");
    body.innerHTML = rows.length ? rows.map(({ d, change: c }) => `<tr>
      <td><button type="button" class="link acct-name" data-open="${d.id}">${esc(d.cafe)}</button><div class="acct-area">${esc(d.area)}, ${esc(d.contact)}</div></td>
      <td>${esc(d.blend)}</td>
      <td class="num">${fmt(d.kg)}</td>
      <td>${spark(d, 140, 28)}</td>
      <td class="num ${c === null ? "" : c <= -15 ? "chg-down" : "chg-up"}">${c === null ? "" : (c > 0 ? "+" : "") + c + "%"}</td>
      <td>${esc(OWNERS[d.owner])}</td>
    </tr>`).join("") : `<tr><td colspan="6" class="empty">No cafés match. Clear the search or switch to the whole team.</td></tr>`;
    body.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => openDrawer(b.dataset.open)));
    bindSparks(body);
  }

  /* ---------- follow-ups ---------- */
  function renderFollowups(list) {
    const open = list.filter(d => !d.done && d.next).sort((a, b) => a.due.localeCompare(b.due));
    const groups = [
      { title: "Late", items: open.filter(d => daysFrom(d.due) < 0) },
      { title: "Today", items: open.filter(d => daysFrom(d.due) === 0) },
      { title: "Next 7 days", items: open.filter(d => daysFrom(d.due) > 0 && daysFrom(d.due) <= 7) },
      { title: "Later", items: open.filter(d => daysFrom(d.due) > 7) },
      { title: "Done", items: list.filter(d => d.done) },
    ].filter(g => g.items.length);
    const el = $("#fuGroups");
    el.innerHTML = groups.length ? groups.map(g => `<section class="panel"><div class="panel-head"><h2>${g.title}<span class="n">${g.items.length}</span></h2></div><ul class="tasks">${g.items.map(taskItem).join("")}</ul></section>`).join("")
      : `<p class="empty">No follow-ups match. Add a next step to a deal to plan the next conversation.</p>`;
    bindTasks(el);
  }

  /* ---------- drawer ---------- */
  const drawer = $("#drawer"), scrim = $("#scrim"), form = $("#dealForm");
  let lastFocus = null;
  $("#stagePick").innerHTML = STAGES.map(s =>
    `<label><input type="radio" name="stage" value="${s.id}"><span class="sw" style="background:${s.color}"></span><span class="nm">${esc(s.name)}</span></label>`).join("");

  function openDrawer(id) {
    lastFocus = document.activeElement;
    hideTip();
    const d = id ? deals.find(x => x.id === id) : null;
    ui.editing = d ? d.id : null;
    $("#drawerTitle").textContent = d ? d.cafe : "New deal";
    $("#saveDeal").textContent = d ? "Save deal" : "Add deal";
    $("#deleteDeal").hidden = !d;
    $("#formError").hidden = true;
    const v = d || { cafe: "", contact: "", area: "", kg: "", blend: "Halfmoon House", stage: "lead", next: "", due: offset(2), owner: ui.owner === "all" ? "MR" : ui.owner, notes: "" };
    ["cafe", "contact", "area", "kg", "blend", "next", "due", "owner", "notes"].forEach(k => { form.elements[k].value = v[k] ?? ""; });
    form.querySelector(`input[name=stage][value=${v.stage}]`).checked = true;
    scrim.hidden = false; drawer.hidden = false;
    form.elements.cafe.focus();
  }
  function closeDrawer() {
    drawer.hidden = true; scrim.hidden = true; ui.editing = null;
    if (lastFocus) lastFocus.focus();
  }
  $("#closeDrawer").onclick = closeDrawer;
  scrim.onclick = closeDrawer;
  document.addEventListener("keydown", e => {
    if (drawer.hidden) return;
    if (e.key === "Escape") closeDrawer();
    if (e.key === "Tab") {
      const f = [...drawer.querySelectorAll("button, input, select, textarea")].filter(x => !x.hidden && x.offsetParent !== null);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const f = form.elements;
    const cafe = f.cafe.value.trim(), kg = Number(f.kg.value);
    const err = $("#formError");
    if (!cafe) { err.textContent = "Add the café's name to save this deal."; err.hidden = false; f.cafe.focus(); return; }
    if (!kg || kg < 1) { err.textContent = "Enter how many kilograms a week they'd order, 1 or more."; err.hidden = false; f.kg.focus(); return; }
    const data = {
      cafe, kg, contact: f.contact.value.trim(), area: f.area.value.trim(), blend: f.blend.value,
      stage: form.querySelector("input[name=stage]:checked").value,
      next: f.next.value.trim(), due: f.due.value || offset(2), owner: f.owner.value, notes: f.notes.value.trim(),
    };
    if (ui.editing) {
      const d = deals.find(x => x.id === ui.editing);
      if (data.next !== d.next || data.due !== d.due) d.done = false;
      Object.assign(d, data);
      toast(`Saved ${cafe}`);
    } else {
      deals.push({ id: "d" + Date.now(), done: false, hist: null, ...data });
      toast(`Added ${cafe} to ${STAGE[data.stage].name}`);
    }
    save(); closeDrawer(); render();
  });

  $("#deleteDeal").onclick = () => {
    const i = deals.findIndex(x => x.id === ui.editing);
    if (i < 0) return;
    const [d] = deals.splice(i, 1);
    save(); closeDrawer(); render();
    toast(`Deleted ${d.cafe}`, () => { deals.splice(i, 0, d); save(); render(); });
  };

  /* ---------- views & controls ---------- */
  const TITLES = { pipeline: "Pipeline", accounts: "Cafés we supply", followups: "Follow-ups" };
  function setView(v) {
    ui.view = v;
    document.querySelectorAll(".nav-item").forEach(b => {
      const on = b.dataset.view === v;
      b.classList.toggle("is-active", on);
      if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    document.querySelectorAll(".view").forEach(s => { s.hidden = s.id !== "view-" + v; });
    $("#viewTitle").textContent = TITLES[v];
    hideTip(); render();
  }
  document.querySelectorAll(".nav-item").forEach(b => b.onclick = () => setView(b.dataset.view));
  document.querySelectorAll("[data-goto]").forEach(b => b.onclick = () => setView(b.dataset.goto));
  $("#q").addEventListener("input", e => { ui.q = e.target.value.trim(); render(); });
  $("#owner").addEventListener("change", e => { ui.owner = e.target.value; render(); });
  $("#newDeal").onclick = () => openDrawer(null);
  document.querySelectorAll(".accounts th button").forEach(b => b.onclick = () => {
    const k = b.dataset.sort;
    ui.sort = ui.sort.key === k ? { key: k, dir: -ui.sort.dir } : { key: k, dir: (k === "kg" || k === "change") ? -1 : 1 };
    render();
  });

  $("#today").textContent = today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  function render() {
    const list = visible();
    const lateOrToday = list.filter(d => !d.done && d.next && daysFrom(d.due) <= 0).length;
    $("#navDue").textContent = lateOrToday || "";
    $("#navDue").setAttribute("aria-label", lateOrToday ? `${lateOrToday} due today or late` : "");
    if (ui.view === "pipeline") { renderStrip(list); renderBoard(list); renderDue(list); renderRisk(list); }
    if (ui.view === "accounts") renderAccounts(list);
    if (ui.view === "followups") renderFollowups(list);
  }
  render();
})();
