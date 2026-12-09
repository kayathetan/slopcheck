(function () {
  const D = window.SupportData;
  const { MIN, HOUR, DAY, AGENTS, PRIORITIES, SLA_MIN } = D;
  const now = D.now;
  const STORE = "support-dash:overrides:v1";
  const PAGE = 25;

  const agentName = Object.fromEntries(AGENTS.map((a) => [a.id, a.name]));
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // ---- Local edits (status, assignee, priority, replies) persist in localStorage.
  let overrides = {};
  try { overrides = JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { overrides = {}; }
  const tickets = D.tickets.map((t) => Object.assign({}, t, overrides[t.id] || {}));
  const byId = new Map(tickets.map((t) => [t.id, t]));
  const baseById = new Map(D.tickets.map((t) => [t.id, t]));

  function saveTicket(t, patch) {
    Object.assign(t, patch);
    overrides[t.id] = Object.assign(overrides[t.id] || {}, patch);
    try { localStorage.setItem(STORE, JSON.stringify(overrides)); } catch (e) { /* storage full or blocked */ }
  }

  const state = {
    range: 30, q: "", status: "unsolved", priority: "all", assignee: "all", breached: false,
    sort: { key: "due", dir: 1 }, page: 0, open: null,
  };

  // ---- Formatting
  const nf = new Intl.NumberFormat();
  function fmtDur(min) {
    if (min == null || !isFinite(min)) return "–";
    min = Math.round(min);
    if (min < 60) return min + "m";
    if (min < 1440) { const h = Math.floor(min / 60), m = min % 60; return m ? `${h}h ${m}m` : `${h}h`; }
    const d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60);
    return h ? `${d}d ${h}h` : `${d}d`;
  }
  const fmtAgo = (ts) => { const m = (now - ts) / MIN; return m < 1 ? "just now" : fmtDur(m) + " ago"; };
  const fmtDate = (ts) => new Date(ts).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const fmtDay = (ts) => new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const pct = (x) => (x == null ? "–" : (x * 100).toFixed(x >= 0.995 || x < 0.1 ? 0 : 1).replace(/\.0$/, "") + "%");

  // ---- Metrics
  const median = (arr) => {
    if (!arr.length) return null;
    const s = arr.slice().sort((a, b) => a - b), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  const isSolved = (t) => t.status === "solved";
  const breached = (t, at = now) => (t.respondedAt != null ? t.respondedAt > t.slaDue : at > t.slaDue);
  const frMin = (t) => (t.respondedAt != null ? (t.respondedAt - t.created) / MIN : null);

  function periodStats(a, b) {
    const created = tickets.filter((t) => t.created >= a && t.created < b);
    const solved = tickets.filter((t) => t.resolvedAt != null && t.resolvedAt >= a && t.resolvedAt < b);
    const frs = created.map(frMin).filter((x) => x != null);
    // SLA attainment counts tickets whose deadline has passed or that have been answered.
    const judged = created.filter((t) => t.respondedAt != null || t.slaDue <= now);
    const met = judged.filter((t) => !breached(t)).length;
    const rated = solved.filter((t) => t.csat != null);
    const happy = rated.filter((t) => t.csat >= 4).length;
    return {
      created, solved,
      medianFr: median(frs),
      sla: judged.length ? met / judged.length : null,
      csat: rated.length ? happy / rated.length : null,
      rated,
    };
  }
  const backlogAt = (T) => tickets.filter((t) => t.created <= T && (t.resolvedAt == null || t.resolvedAt > T)).length;

  // ---- KPIs
  function renderKpis(cur, prev) {
    const items = [
      { label: "Open backlog", value: nf.format(backlogAt(now)), cur: backlogAt(now), prev: backlogAt(now - state.range * DAY), better: "down", note: "unsolved right now" },
      { label: "Tickets created", value: nf.format(cur.created.length), cur: cur.created.length, prev: prev.created.length, better: "none" },
      { label: "Tickets solved", value: nf.format(cur.solved.length), cur: cur.solved.length, prev: prev.solved.length, better: "up" },
      { label: "Median first response", value: fmtDur(cur.medianFr), cur: cur.medianFr, prev: prev.medianFr, better: "down" },
      { label: "First-response SLA met", value: pct(cur.sla), cur: cur.sla, prev: prev.sla, better: "up", points: true },
      { label: "Satisfaction", value: pct(cur.csat), cur: cur.csat, prev: prev.csat, better: "up", points: true, note: `${cur.rated.length} ratings` },
    ];
    $("#kpis").innerHTML = items.map((k) => {
      let delta = "";
      if (k.cur != null && k.prev != null && k.prev !== 0) {
        let txt, dir;
        if (k.points) {
          const d = (k.cur - k.prev) * 100;
          dir = Math.sign(Math.round(d * 10));
          txt = (d >= 0 ? "+" : "−") + Math.abs(d).toFixed(1) + " pts";
        } else {
          const d = (k.cur - k.prev) / k.prev;
          dir = Math.sign(Math.round(d * 1000));
          txt = (d >= 0 ? "+" : "−") + Math.abs(d * 100).toFixed(0) + "%";
        }
        let tone = "flat";
        if (dir !== 0 && k.better !== "none") tone = (dir > 0) === (k.better === "up") ? "good" : "bad";
        delta = `<span class="delta ${tone}">${txt}</span>`;
      }
      return `<div class="kpi">
        <div class="kpi-label">${k.label}</div>
        <div class="kpi-value">${k.value}</div>
        <div class="kpi-foot">${delta}<span class="muted">${k.note || "vs previous " + state.range + " days"}</span></div>
      </div>`;
    }).join("");
  }

  // ---- Volume chart (SVG)
  const SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, parent) {
    const el = document.createElementNS(SVGNS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function niceMax(v) {
    if (v <= 0) return 4;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
    return 10 * p;
  }

  function renderVolume() {
    const host = $("#volume");
    const days = state.range;
    const start = new Date(now); start.setHours(0, 0, 0, 0);
    const first = start.getTime() - (days - 1) * DAY;
    const series = [];
    for (let i = 0; i < days; i++) series.push({ day: first + i * DAY, created: 0, solved: 0 });
    for (const t of tickets) {
      const ci = Math.floor((t.created - first) / DAY);
      if (ci >= 0 && ci < days) series[ci].created++;
      if (t.resolvedAt != null) {
        const si = Math.floor((t.resolvedAt - first) / DAY);
        if (si >= 0 && si < days) series[si].solved++;
      }
    }

    const W = Math.max(280, host.clientWidth), H = 240;
    const m = { t: 10, r: 8, b: 26, l: 34 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const max = niceMax(Math.max(...series.map((s) => Math.max(s.created, s.solved))));
    const step = iw / days;
    const bw = Math.max(2, step * 0.62);
    const y = (v) => m.t + ih - (v / max) * ih;

    host.innerHTML = "";
    const svg = svgEl("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "img",
      "aria-label": `Tickets created and solved per day over the last ${days} days` }, host);

    for (let i = 0; i <= 4; i++) {
      const v = (max / 4) * i, yy = Math.round(y(v)) + 0.5;
      svgEl("line", { x1: m.l, x2: W - m.r, y1: yy, y2: yy, class: "grid" }, svg);
      svgEl("text", { x: m.l - 6, y: yy + 4, class: "axis", "text-anchor": "end" }, svg).textContent = nf.format(v);
    }
    const labelEvery = days <= 7 ? 1 : days <= 30 ? 5 : 14;
    series.forEach((s, i) => {
      if ((days - 1 - i) % labelEvery === 0) {
        svgEl("text", { x: m.l + step * i + step / 2, y: H - 8, class: "axis", "text-anchor": "middle" }, svg).textContent = fmtDay(s.day);
      }
    });

    series.forEach((s, i) => {
      const x = m.l + step * i + (step - bw) / 2;
      svgEl("rect", { x, y: y(s.created), width: bw, height: Math.max(0, m.t + ih - y(s.created)), class: "bar", rx: 1.5 }, svg);
    });
    const pts = series.map((s, i) => `${(m.l + step * i + step / 2).toFixed(1)},${y(s.solved).toFixed(1)}`).join(" ");
    svgEl("polyline", { points: pts, class: "line" }, svg);
    if (days <= 30) series.forEach((s, i) => svgEl("circle", { cx: m.l + step * i + step / 2, cy: y(s.solved), r: 2.5, class: "dot" }, svg));

    const guide = svgEl("line", { x1: 0, x2: 0, y1: m.t, y2: m.t + ih, class: "guide", visibility: "hidden" }, svg);
    const tip = $("#tooltip");
    const hit = svgEl("rect", { x: m.l, y: m.t, width: iw, height: ih, fill: "transparent" }, svg);
    hit.addEventListener("mousemove", (e) => {
      const r = svg.getBoundingClientRect();
      const i = Math.min(days - 1, Math.max(0, Math.floor((e.clientX - r.left - m.l) / step)));
      const s = series[i], cx = m.l + step * i + step / 2;
      guide.setAttribute("x1", cx); guide.setAttribute("x2", cx); guide.setAttribute("visibility", "visible");
      tip.innerHTML = `<strong>${new Date(s.day).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</strong>
        <div><i class="sw sw-created"></i>Created <b>${s.created}</b></div>
        <div><i class="sw sw-solved"></i>Solved <b>${s.solved}</b></div>`;
      tip.hidden = false;
      const tx = Math.min(window.innerWidth - tip.offsetWidth - 8, e.clientX + 14);
      tip.style.left = tx + "px";
      tip.style.top = e.clientY - tip.offsetHeight - 10 + "px";
    });
    hit.addEventListener("mouseleave", () => { tip.hidden = true; guide.setAttribute("visibility", "hidden"); });
  }

  // ---- Breakdown bars
  function hbars(rows, opts = {}) {
    const max = Math.max(1, ...rows.map((r) => r.value));
    const total = rows.reduce((a, r) => a + r.value, 0) || 1;
    return `<ul class="hbars">${rows.map((r) => `
      <li ${r.filter ? `data-filter='${esc(JSON.stringify(r.filter))}' tabindex="0" role="button"` : ""}>
        <div class="hb-top"><span>${esc(r.label)}</span><span class="num">${nf.format(r.value)}${opts.share !== false ? ` <span class="muted">${pct(r.value / total)}</span>` : ""}${r.extra || ""}</span></div>
        <div class="hb-track"><div class="hb-fill ${r.cls || ""}" style="width:${(r.value / max) * 100}%"></div></div>
      </li>`).join("")}</ul>`;
  }

  function renderBreakdowns(cur) {
    const unsolved = tickets.filter((t) => !isSolved(t));
    $("#backlog").innerHTML = hbars(PRIORITIES.map((p) => {
      const list = unsolved.filter((t) => t.priority === p);
      const br = list.filter((t) => breached(t)).length;
      return {
        label: cap(p), value: list.length, cls: "p-" + p,
        extra: br ? ` <span class="tag bad">${br} breached</span>` : "",
        filter: { priority: p, status: "unsolved" },
      };
    }), { share: false }) +
      `<p class="muted small sla-note">First-response targets: ${PRIORITIES.map((p) => `${cap(p)} ${fmtDur(SLA_MIN[p])}`).join(" · ")}</p>`;

    const count = (key, vals) => vals.map((v) => ({ label: v, value: cur.created.filter((t) => t[key] === v).length }))
      .sort((a, b) => b.value - a.value);
    $("#channels").innerHTML = hbars(count("channel", D.CHANNELS));
    $("#categories").innerHTML = hbars(count("category", D.CATEGORIES));

    const dist = [5, 4, 3, 2, 1].map((s) => ({ label: s + (s === 1 ? " star" : " stars"), value: cur.rated.filter((t) => t.csat === s).length, cls: s >= 4 ? "good" : s === 3 ? "mid" : "bad" }));
    $("#csat").innerHTML = hbars(dist);
    $("#csat-n").textContent = cur.rated.length + " responses";
  }

  // ---- Agents
  function renderAgents(cur) {
    const rows = AGENTS.map((a) => {
      const open = tickets.filter((t) => t.assignee === a.id && !isSolved(t)).length;
      const solved = cur.solved.filter((t) => t.assignee === a.id);
      const handled = cur.created.filter((t) => t.assignee === a.id);
      const fr = median(handled.map(frMin).filter((x) => x != null));
      const judged = handled.filter((t) => t.respondedAt != null || t.slaDue <= now);
      const sla = judged.length ? judged.filter((t) => !breached(t)).length / judged.length : null;
      const rated = solved.filter((t) => t.csat != null);
      const csat = rated.length ? rated.filter((t) => t.csat >= 4).length / rated.length : null;
      return { a, open, solved: solved.length, fr, sla, csat, rated: rated.length };
    }).sort((x, y) => y.solved - x.solved);
    const unassigned = tickets.filter((t) => !t.assignee && !isSolved(t)).length;
    const maxOpen = Math.max(1, ...rows.map((r) => r.open));

    $("#agents").innerHTML = `<thead><tr>
        <th>Agent</th><th class="num">Open</th><th class="num">Solved</th><th class="num">Median first response</th>
        <th class="num">SLA met</th><th class="num">Satisfaction</th></tr></thead>
      <tbody>${rows.map((r) => `<tr>
        <td><button class="link" data-assignee="${r.a.id}">${esc(r.a.name)}</button></td>
        <td class="num"><span class="mini-bar"><span style="width:${(r.open / maxOpen) * 100}%"></span></span>${r.open}</td>
        <td class="num">${r.solved}</td>
        <td class="num">${fmtDur(r.fr)}</td>
        <td class="num ${r.sla != null && r.sla < 0.85 ? "warn" : ""}">${pct(r.sla)}</td>
        <td class="num">${pct(r.csat)} <span class="muted small">(${r.rated})</span></td>
      </tr>`).join("")}
      <tr class="sub"><td><button class="link" data-assignee="none">Unassigned</button></td><td class="num">${unassigned}</td><td colspan="4"></td></tr>
      </tbody>`;
  }

  // ---- Queue
  const PRI_RANK = { urgent: 0, high: 1, normal: 2, low: 3 };
  function slaCell(t) {
    if (t.respondedAt != null) {
      return t.respondedAt > t.slaDue
        ? `<span class="tag bad">Missed by ${fmtDur((t.respondedAt - t.slaDue) / MIN)}</span>`
        : `<span class="tag ok">Met</span>`;
    }
    const left = (t.slaDue - now) / MIN;
    if (left < 0) return `<span class="tag bad">Overdue ${fmtDur(-left)}</span>`;
    return `<span class="tag ${left < 60 ? "warn" : ""}">Due in ${fmtDur(left)}</span>`;
  }

  function filtered() {
    const q = state.q.trim().toLowerCase();
    let list = tickets.filter((t) => {
      if (state.status === "unsolved" ? isSolved(t) : state.status !== "all" && t.status !== state.status) return false;
      if (state.priority !== "all" && t.priority !== state.priority) return false;
      if (state.assignee === "none" ? t.assignee : state.assignee !== "all" && t.assignee !== state.assignee) return false;
      if (state.breached && !breached(t)) return false;
      if (q && !(String(t.id).includes(q.replace(/^#/, "")) || t.subject.toLowerCase().includes(q) ||
        t.customer.toLowerCase().includes(q) || t.company.toLowerCase().includes(q))) return false;
      return true;
    });
    const { key, dir } = state.sort;
    const val = {
      id: (t) => t.id,
      subject: (t) => t.subject.toLowerCase(),
      priority: (t) => PRI_RANK[t.priority],
      status: (t) => t.status,
      assignee: (t) => (t.assignee ? agentName[t.assignee] : "~"),
      created: (t) => t.created,
      due: (t) => (t.respondedAt != null ? Infinity : t.slaDue),
    }[key];
    list.sort((a, b) => {
      const x = val(a), y = val(b);
      return (x < y ? -1 : x > y ? 1 : b.created - a.created) * dir;
    });
    return list;
  }

  function renderQueue() {
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    state.page = Math.min(state.page, pages - 1);
    const slice = list.slice(state.page * PAGE, state.page * PAGE + PAGE);
    $("#queue-count").textContent = `${nf.format(list.length)} ticket${list.length === 1 ? "" : "s"}`;

    const cols = [["id", "ID"], ["subject", "Subject"], ["priority", "Priority"], ["status", "Status"],
      ["assignee", "Assignee"], ["created", "Created"], ["due", "First-response SLA"]];
    const head = cols.map(([k, l]) => {
      const active = state.sort.key === k;
      const aria = active ? (state.sort.dir > 0 ? "ascending" : "descending") : "none";
      return `<th aria-sort="${aria}"><button class="sort ${active ? "active" : ""}" data-sort="${k}">${l}<span class="arrow">${active ? (state.sort.dir > 0 ? "↑" : "↓") : ""}</span></button></th>`;
    }).join("");

    const body = slice.length ? slice.map((t) => `<tr data-id="${t.id}" tabindex="0" class="${state.open === t.id ? "selected" : ""}">
        <td class="mono">#${t.id}</td>
        <td class="subject"><div>${esc(t.subject)}</div><div class="muted small">${esc(t.customer)} · ${esc(t.company)} · ${t.channel}</div></td>
        <td><span class="pri p-${t.priority}">${cap(t.priority)}</span></td>
        <td><span class="status s-${t.status}">${cap(t.status)}</span></td>
        <td>${t.assignee ? esc(agentName[t.assignee]) : '<span class="muted">Unassigned</span>'}</td>
        <td title="${fmtDate(t.created)}">${fmtAgo(t.created)}</td>
        <td>${slaCell(t)}</td>
      </tr>`).join("") : `<tr><td colspan="7" class="empty">No tickets match these filters.</td></tr>`;

    $("#queue").innerHTML = `<thead><tr>${head}</tr></thead><tbody>${body}</tbody>`;
    $("#pager").innerHTML = list.length > PAGE ? `
      <button type="button" data-page="-1" ${state.page === 0 ? "disabled" : ""}>Previous</button>
      <span class="muted">Page ${state.page + 1} of ${pages}</span>
      <button type="button" data-page="1" ${state.page >= pages - 1 ? "disabled" : ""}>Next</button>` : "";
  }

  // ---- Ticket drawer
  const drawer = $("#drawer"), scrim = $("#scrim");
  let lastFocus = null;

  function thread(t) {
    const msgs = [{ who: t.customer, role: "customer", at: t.created,
      text: `Hi, ${t.subject.charAt(0).toLowerCase() + t.subject.slice(1).replace(/[?.]$/, "")}${t.subject.endsWith("?") ? "?" : "."} We're on the ${t.company} workspace. Could someone take a look?` }];
    // Only show the canned first reply when the seed data had one; replies typed here are listed below.
    if (baseById.get(t.id).respondedAt != null && t.respondedAt != null) {
      msgs.push({ who: agentName[t.assignee] || "Support", role: "agent", at: t.respondedAt,
        text: t.category === "Bug"
          ? "Thanks for the report. I've reproduced this and passed it to engineering with your workspace details. I'll update you here as soon as there's a fix."
          : t.category === "Feature request"
            ? "Thanks for the suggestion. I've added your vote and use case to the request our product team tracks."
            : "Thanks for getting in touch. I've looked into your account and the steps to sort this out are below. Let me know if anything doesn't match what you see." });
    }
    for (const r of t.replies) msgs.push(r);
    if (t.resolvedAt && !t.replies.length) msgs.push({ who: "System", role: "system", at: t.resolvedAt, text: "Ticket marked as solved." });
    if (t.csat) msgs.push({ who: t.customer, role: "system", at: Math.min(now, t.resolvedAt + 2 * HOUR), text: `Rated ${t.csat} out of 5.` });
    return msgs.sort((a, b) => a.at - b.at);
  }

  function renderDrawer() {
    const t = byId.get(state.open);
    if (!t) return;
    const opt = (v, l, sel) => `<option value="${v}" ${v === sel ? "selected" : ""}>${l}</option>`;
    drawer.innerHTML = `
      <header class="d-head">
        <div>
          <div class="muted mono small">#${t.id} · ${t.channel} · ${t.category}</div>
          <h3 id="d-title">${esc(t.subject)}</h3>
        </div>
        <button class="icon" id="d-close" aria-label="Close">×</button>
      </header>
      <div class="d-body">
        <dl class="meta">
          <div><dt>Requester</dt><dd>${esc(t.customer)}<div class="muted small">${esc(t.company)}</div></dd></div>
          <div><dt>Created</dt><dd>${fmtDate(t.created)}<div class="muted small">${fmtAgo(t.created)}</div></dd></div>
          <div><dt>First response</dt><dd>${t.respondedAt ? fmtDur(frMin(t)) : "Waiting"}<div class="small">${slaCell(t)}</div></dd></div>
          <div><dt>Solved</dt><dd>${t.resolvedAt ? fmtDate(t.resolvedAt) : "–"}</dd></div>
        </dl>
        <div class="fields">
          <label>Status<select data-field="status">${["open", "pending", "solved"].map((s) => opt(s, cap(s), t.status)).join("")}</select></label>
          <label>Priority<select data-field="priority">${PRIORITIES.map((p) => opt(p, cap(p), t.priority)).join("")}</select></label>
          <label>Assignee<select data-field="assignee">${opt("", "Unassigned", t.assignee || "")}${AGENTS.map((a) => opt(a.id, a.name, t.assignee)).join("")}</select></label>
        </div>
        <ol class="thread">${thread(t).map((m) => `
          <li class="msg ${m.role}">
            <div class="msg-head"><strong>${esc(m.who)}</strong><span class="muted small">${fmtDate(m.at)}</span></div>
            <p>${esc(m.text)}</p>
          </li>`).join("")}
        </ol>
      </div>
      <form class="reply" id="reply">
        <label for="reply-text" class="small muted">Reply to ${esc(t.customer.split(" ")[0])}</label>
        <textarea id="reply-text" rows="3" placeholder="Write a reply…" required></textarea>
        <div class="reply-actions">
          <button type="submit" name="then" value="pending">Send and set pending</button>
          <button type="submit" name="then" value="solved" class="secondary">Send and solve</button>
        </div>
      </form>`;
  }

  function openTicket(id) {
    lastFocus = document.activeElement;
    state.open = id;
    renderDrawer();
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    scrim.hidden = false;
    drawer.focus();
    renderQueue();
  }
  function closeTicket() {
    if (state.open == null) return;
    state.open = null;
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    scrim.hidden = true;
    renderQueue();
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  function setStatus(t, status) {
    const patch = { status };
    if (status === "solved") {
      patch.resolvedAt = t.resolvedAt || now;
      if (t.respondedAt == null) patch.respondedAt = now;
    } else {
      patch.resolvedAt = null;
      patch.csat = null;
    }
    saveTicket(t, patch);
  }

  drawer.addEventListener("change", (e) => {
    const f = e.target.dataset.field;
    if (!f) return;
    const t = byId.get(state.open);
    if (f === "status") setStatus(t, e.target.value);
    else saveTicket(t, { [f]: e.target.value || null });
    renderAll();
    const again = drawer.querySelector(`[data-field="${f}"]`);
    if (again) again.focus();
  });
  drawer.addEventListener("click", (e) => { if (e.target.id === "d-close") closeTicket(); });
  drawer.addEventListener("submit", (e) => {
    e.preventDefault();
    const t = byId.get(state.open);
    const text = $("#reply-text").value.trim();
    if (!text) return;
    const then = (e.submitter && e.submitter.value) || "pending";
    const who = t.assignee ? agentName[t.assignee] : "You";
    const patch = { replies: t.replies.concat({ who, role: "agent", at: Date.now(), text }) };
    if (t.respondedAt == null) patch.respondedAt = now;
    saveTicket(t, patch);
    setStatus(t, then);
    renderAll();
  });
  scrim.addEventListener("click", closeTicket);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeTicket(); });

  // ---- Wiring
  function renderAll() {
    const r = state.range * DAY;
    const cur = periodStats(now - r, now + 1);
    const prev = periodStats(now - 2 * r, now - r);
    renderKpis(cur, prev);
    renderVolume();
    renderBreakdowns(cur);
    renderAgents(cur);
    renderQueue();
    if (state.open != null) renderDrawer();
  }

  function syncFilters() {
    $("#f-status").value = state.status;
    $("#f-priority").value = state.priority;
    $("#f-assignee").value = state.assignee;
    $("#f-breached").checked = state.breached;
    $("#q").value = state.q;
  }
  function jumpToQueue() {
    state.page = 0;
    syncFilters();
    renderQueue();
    $("#queue").closest(".card").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("#f-assignee").innerHTML = `<option value="all">Anyone</option><option value="none">Unassigned</option>` +
    AGENTS.map((a) => `<option value="${a.id}">${esc(a.name)}</option>`).join("");
  $("#asof").textContent = "Updated " + new Date(now).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" });

  document.querySelector(".range").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-range]");
    if (!b) return;
    state.range = +b.dataset.range;
    document.querySelectorAll(".range button").forEach((x) => x.classList.toggle("active", x === b));
    renderAll();
  });

  let qTimer;
  $("#q").addEventListener("input", (e) => {
    clearTimeout(qTimer);
    qTimer = setTimeout(() => { state.q = e.target.value; state.page = 0; renderQueue(); }, 120);
  });
  $("#f-status").addEventListener("change", (e) => { state.status = e.target.value; state.page = 0; renderQueue(); });
  $("#f-priority").addEventListener("change", (e) => { state.priority = e.target.value; state.page = 0; renderQueue(); });
  $("#f-assignee").addEventListener("change", (e) => { state.assignee = e.target.value; state.page = 0; renderQueue(); });
  $("#f-breached").addEventListener("change", (e) => { state.breached = e.target.checked; state.page = 0; renderQueue(); });

  $("#queue").addEventListener("click", (e) => {
    const s = e.target.closest("button[data-sort]");
    if (s) {
      const k = s.dataset.sort;
      state.sort = state.sort.key === k ? { key: k, dir: -state.sort.dir } : { key: k, dir: k === "created" ? -1 : 1 };
      renderQueue();
      return;
    }
    const tr = e.target.closest("tr[data-id]");
    if (tr) openTicket(+tr.dataset.id);
  });
  $("#queue").addEventListener("keydown", (e) => {
    const tr = e.target.closest("tr[data-id]");
    if (tr && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openTicket(+tr.dataset.id); }
  });
  $("#pager").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-page]");
    if (b) { state.page += +b.dataset.page; renderQueue(); }
  });

  $("#agents").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-assignee]");
    if (!b) return;
    Object.assign(state, { assignee: b.dataset.assignee, status: "unsolved", priority: "all", breached: false, q: "" });
    jumpToQueue();
  });
  const fromBar = (e) => {
    const li = e.target.closest("li[data-filter]");
    if (!li || (e.type === "keydown" && e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    Object.assign(state, { assignee: "all", breached: false, q: "" }, JSON.parse(li.dataset.filter));
    jumpToQueue();
  };
  $("#backlog").addEventListener("click", fromBar);
  $("#backlog").addEventListener("keydown", fromBar);

  let rTimer;
  window.addEventListener("resize", () => { clearTimeout(rTimer); rTimer = setTimeout(renderVolume, 100); });

  renderAll();
})();
