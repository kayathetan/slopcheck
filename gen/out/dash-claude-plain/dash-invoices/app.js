(function () {
  const { invoices, today } = window.DATA;
  const DAY = 86400000;
  const $ = (s) => document.querySelector(s);

  const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });
  const money2 = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
  const short = new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 });
  const fmtDate = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const monthKey = (d) => d.getFullYear() * 12 + d.getMonth();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const state = { months: 12, status: "all", q: "", sort: "issued", asc: false, page: 0, perPage: 15 };

  function inPeriod() {
    const start = monthKey(today) - state.months + 1;
    return invoices.filter((i) => monthKey(i.issued) >= start);
  }

  // ---------- KPIs ----------
  function renderKpis(list) {
    const issued = list.filter((i) => i.status !== "draft");
    const billed = issued.reduce((s, i) => s + i.amount, 0);
    const paid = issued.reduce((s, i) => s + (i.amount - i.balance), 0);
    const open = issued.filter((i) => i.balance > 0);
    const openAmt = open.reduce((s, i) => s + i.balance, 0);
    const overdue = open.filter((i) => i.status === "overdue");
    const overdueAmt = overdue.reduce((s, i) => s + i.balance, 0);
    const paidInv = issued.filter((i) => i.paidOn);
    const avgDays = paidInv.length
      ? paidInv.reduce((s, i) => s + (i.paidOn - i.issued) / DAY, 0) / paidInv.length
      : 0;
    const late = paidInv.filter((i) => i.paidOn > i.due).length;

    $("#k-billed").textContent = money.format(billed);
    $("#k-billed-sub").textContent = `${issued.length} invoices`;
    $("#k-paid").textContent = money.format(paid);
    $("#k-paid-sub").textContent = billed ? `${Math.round((paid / billed) * 100)}% of billed` : "";
    $("#k-open").textContent = money.format(openAmt);
    $("#k-open-sub").textContent = `${open.length} unpaid`;
    $("#k-overdue").textContent = money.format(overdueAmt);
    $("#k-overdue-sub").textContent = `${overdue.length} past due date`;
    $("#k-dso").textContent = avgDays.toFixed(1);
    $("#k-dso-sub").textContent = paidInv.length ? `${late} of ${paidInv.length} paid late` : "";
  }

  // ---------- Chart ----------
  function renderChart(list) {
    const el = $("#chart");
    const startKey = monthKey(today) - state.months + 1;
    const months = [];
    for (let k = startKey; k <= monthKey(today); k++) {
      months.push({ key: k, label: new Date(Math.floor(k / 12), k % 12, 1), billed: 0, paid: 0 });
    }
    const byKey = Object.fromEntries(months.map((m) => [m.key, m]));
    for (const i of list) {
      if (i.status === "draft") continue;
      byKey[monthKey(i.issued)].billed += i.amount;
    }
    // Collected is counted in the month cash arrived, not the month billed.
    for (const i of invoices) {
      if (i.paidOn && byKey[monthKey(i.paidOn)]) byKey[monthKey(i.paidOn)].paid += i.amount;
    }

    const W = el.clientWidth || 700, H = el.clientHeight || 240;
    const pad = { l: 44, r: 8, t: 10, b: 24 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const max = Math.max(1, ...months.map((m) => Math.max(m.billed, m.paid)));
    const step = niceStep(max / 4);
    const top = Math.ceil(max / step) * step;
    const y = (v) => pad.t + ih - (v / top) * ih;
    const band = iw / months.length;
    const bw = Math.min(16, band * 0.32);

    let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
    for (let v = 0; v <= top; v += step) {
      svg += `<line class="gridline" x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}"/>`;
      svg += `<text class="axis" x="${pad.l - 6}" y="${y(v) + 4}" text-anchor="end">${short.format(v)}</text>`;
    }
    months.forEach((m, idx) => {
      const cx = pad.l + band * idx + band / 2;
      svg += `<rect x="${cx - bw - 1}" y="${y(m.billed)}" width="${bw}" height="${pad.t + ih - y(m.billed)}" fill="var(--billed)" rx="1"/>`;
      svg += `<rect x="${cx + 1}" y="${y(m.paid)}" width="${bw}" height="${pad.t + ih - y(m.paid)}" fill="var(--paid)" rx="1"/>`;
      svg += `<rect data-i="${idx}" x="${pad.l + band * idx}" y="${pad.t}" width="${band}" height="${ih}" fill="transparent"/>`;
      const lbl = m.label.toLocaleDateString("en-GB", { month: "short" });
      svg += `<text class="axis" x="${cx}" y="${H - 6}" text-anchor="middle">${lbl}</text>`;
    });
    svg += `</svg><div class="tip" hidden></div>`;
    el.innerHTML = svg;

    const tip = el.querySelector(".tip");
    el.querySelector("svg").addEventListener("mousemove", (e) => {
      const idx = e.target.dataset && e.target.dataset.i;
      if (idx == null) { tip.hidden = true; return; }
      const m = months[idx];
      const r = el.getBoundingClientRect();
      tip.hidden = false;
      tip.style.left = e.clientX - r.left + "px";
      tip.style.top = e.clientY - r.top - 8 + "px";
      tip.innerHTML = `<b>${m.label.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</b><br>
        Billed ${money.format(m.billed)}<br>Collected ${money.format(m.paid)}`;
    });
    el.querySelector("svg").addEventListener("mouseleave", () => (tip.hidden = true));
  }

  function niceStep(raw) {
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const f = raw / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
  }

  // ---------- Aging ----------
  function renderAging(list) {
    const open = list.filter((i) => i.balance > 0 && i.status !== "draft");
    const buckets = [
      { label: "Not due", test: (d) => d < 0, color: "var(--sent)" },
      { label: "1–30", test: (d) => d >= 0 && d <= 30, color: "#d08a3a" },
      { label: "31–60", test: (d) => d > 30 && d <= 60, color: "#c1602f" },
      { label: "61–90", test: (d) => d > 60 && d <= 90, color: "#b3412e" },
      { label: "90+", test: (d) => d > 90, color: "#7d2a1e" },
    ].map((b) => ({ ...b, amt: 0, n: 0 }));
    for (const i of open) {
      const late = Math.floor((today - i.due) / DAY);
      const b = buckets.find((b) => b.test(late));
      b.amt += i.balance; b.n++;
    }
    const max = Math.max(1, ...buckets.map((b) => b.amt));
    $("#aging").innerHTML = buckets.map((b) => `
      <div class="age-row" title="${b.n} invoice${b.n === 1 ? "" : "s"}">
        <span>${b.label}</span>
        <span class="bar"><span style="width:${(b.amt / max) * 100}%;background:${b.color}"></span></span>
        <span class="amt">${money.format(b.amt)}</span>
      </div>`).join("");

    const byCust = {};
    for (const i of open) byCust[i.customer] = (byCust[i.customer] || 0) + i.balance;
    const top = Object.entries(byCust).sort((a, b) => b[1] - a[1]).slice(0, 5);
    $("#top-debtors").innerHTML = top.length
      ? top.map(([c, v]) => `<li>${esc(c)} <span>${money.format(v)}</span></li>`).join("")
      : "<li>No open balances</li>";
  }

  // ---------- Table ----------
  function filtered() {
    const q = state.q.trim().toLowerCase();
    let rows = inPeriod().filter((i) =>
      (state.status === "all" || i.status === state.status) &&
      (!q || i.number.toLowerCase().includes(q) || i.customer.toLowerCase().includes(q)));
    const k = state.sort;
    rows.sort((a, b) => {
      const av = a[k], bv = b[k];
      const c = av instanceof Date ? av - bv : typeof av === "number" ? av - bv : String(av).localeCompare(String(bv));
      return state.asc ? c : -c;
    });
    return rows;
  }

  function renderTable() {
    const rows = filtered();
    const pages = Math.max(1, Math.ceil(rows.length / state.perPage));
    state.page = Math.min(state.page, pages - 1);
    const slice = rows.slice(state.page * state.perPage, (state.page + 1) * state.perPage);

    $("#count").textContent = `(${rows.length})`;
    $("#table tbody").innerHTML = slice.length ? slice.map((i) => {
      const late = i.status === "overdue" ? ` <span class="muted">· ${Math.floor((today - i.due) / DAY)}d late</span>` : "";
      return `<tr data-n="${i.number}">
        <td>${i.number}</td>
        <td>${esc(i.customer)}</td>
        <td class="muted">${fmtDate(i.issued)}</td>
        <td class="muted">${fmtDate(i.due)}${late}</td>
        <td class="num">${money2.format(i.amount)}</td>
        <td class="num">${i.balance ? money2.format(i.balance) : "—"}</td>
        <td><span class="pill ${i.status}">${cap(i.status)}</span></td>
      </tr>`;
    }).join("") : `<tr><td colspan="7" class="muted">No invoices match these filters.</td></tr>`;

    $("#page-info").textContent = `Page ${state.page + 1} of ${pages}`;
    $("#prev").disabled = state.page === 0;
    $("#next").disabled = state.page >= pages - 1;

    document.querySelectorAll("th").forEach((th) => {
      th.classList.toggle("sorted", th.dataset.key === state.sort);
      th.classList.toggle("asc", th.dataset.key === state.sort && state.asc);
    });
  }

  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  // ---------- Drawer ----------
  function openDetail(num) {
    const i = invoices.find((x) => x.number === num);
    if (!i) return;
    const lines = i.lines.map((l) => `<tr><td>${esc(l.desc)}</td><td class="num">${l.qty}</td>
      <td class="num">${money2.format(l.price)}</td><td class="num">${money2.format(l.qty * l.price)}</td></tr>`).join("");
    $("#detail").innerHTML = `<div class="detail">
      <h2>${i.number}</h2>
      <div class="meta">${esc(i.customer)} · <span class="pill ${i.status}">${cap(i.status)}</span></div>
      <dl>
        <dt>Issued</dt><dd>${fmtDate(i.issued)}</dd>
        <dt>Terms</dt><dd>Net ${i.term}</dd>
        <dt>Due</dt><dd>${fmtDate(i.due)}</dd>
        <dt>Paid</dt><dd>${i.paidOn ? fmtDate(i.paidOn) + ` (${Math.round((i.paidOn - i.issued) / DAY)} days)` : "—"}</dd>
        <dt>Balance</dt><dd>${money2.format(i.balance)}</dd>
      </dl>
      <table>
        <thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Price</th><th class="num">Total</th></tr></thead>
        <tbody>${lines}
          <tr><td colspan="3">Subtotal</td><td class="num">${money2.format(i.subtotal)}</td></tr>
          <tr><td colspan="3">VAT 20%</td><td class="num">${money2.format(i.tax)}</td></tr>
          <tr class="total"><td colspan="3">Total</td><td class="num">${money2.format(i.amount)}</td></tr>
        </tbody>
      </table>
      <div class="actions">
        ${i.status === "draft" ? `<button class="btn" data-act="send">Mark as sent</button>` : ""}
        ${i.balance > 0 && i.status !== "draft" ? `<button class="btn" data-act="pay">Record full payment</button>` : ""}
      </div>
    </div>`;
    $("#detail").querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.act === "send") i.status = i.due < today ? "overdue" : "sent";
      if (b.dataset.act === "pay") { i.status = "paid"; i.balance = 0; i.paidOn = new Date(today); }
      renderAll();
      openDetail(i.number);
    }));
    $("#drawer").classList.add("open");
    $("#drawer").setAttribute("aria-hidden", "false");
    $("#scrim").classList.add("on");
  }
  function closeDetail() {
    $("#drawer").classList.remove("open");
    $("#drawer").setAttribute("aria-hidden", "true");
    $("#scrim").classList.remove("on");
  }

  // ---------- CSV ----------
  function exportCsv() {
    const rows = filtered();
    const iso = (d) => (d ? d.toISOString().slice(0, 10) : "");
    const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
    const csv = ["number,customer,issued,due,paid_on,amount,balance,status"]
      .concat(rows.map((i) => [i.number, q(i.customer), iso(i.issued), iso(i.due), iso(i.paidOn),
        i.amount.toFixed(2), i.balance.toFixed(2), i.status].join(",")))
      .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "invoices.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // ---------- Wiring ----------
  function renderAll() {
    const list = inPeriod();
    renderKpis(list);
    renderChart(list);
    renderAging(list);
    renderTable();
  }

  $("#period").addEventListener("change", (e) => { state.months = +e.target.value; state.page = 0; renderAll(); });
  $("#status-filter").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    state.status = b.dataset.status; state.page = 0;
    document.querySelectorAll("#status-filter button").forEach((x) => x.classList.toggle("on", x === b));
    renderTable();
  });
  $("#q").addEventListener("input", (e) => { state.q = e.target.value; state.page = 0; renderTable(); });
  document.querySelectorAll("th[data-key]").forEach((th) => th.addEventListener("click", () => {
    const k = th.dataset.key;
    state.asc = state.sort === k ? !state.asc : k === "customer" || k === "number";
    state.sort = k;
    renderTable();
  }));
  $("#prev").addEventListener("click", () => { state.page--; renderTable(); });
  $("#next").addEventListener("click", () => { state.page++; renderTable(); });
  $("#table tbody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-n]"); if (tr) openDetail(tr.dataset.n);
  });
  $("#close").addEventListener("click", closeDetail);
  $("#scrim").addEventListener("click", closeDetail);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDetail(); });
  $("#export").addEventListener("click", exportCsv);

  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => renderChart(inPeriod()), 120); });

  renderAll();
})();
