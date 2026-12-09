(function () {
  "use strict";

  // ---------- Sample data (deterministic so the page reads the same on every load) ----------

  function rng(seed) {
    return function () {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  }

  var TODAY = new Date(2026, 11, 7);
  var CLOSE_DATE = new Date(2026, 11, 10);
  var RECEIPT_THRESHOLD = 75; // receipts required above this amount

  var TEAMS = [
    { id: "eng", name: "Engineering", budget: 38000, people: ["Priya Raman", "Tom Becker", "Lena Ortiz", "Sam Whitfield"] },
    { id: "sales", name: "Sales", budget: 31000, people: ["Marcus Hale", "Joanna Pierce", "Diego Alvarez", "Rachel Moss"] },
    { id: "mkt", name: "Marketing", budget: 24000, people: ["Ines Duarte", "Kofi Mensah", "Hannah Cole"] },
    { id: "ops", name: "Operations", budget: 15000, people: ["Grace Liu", "Pete Novak"] },
    { id: "design", name: "Design", budget: 9000, people: ["Ana Sousa", "Felix Brandt"] },
    { id: "people", name: "People", budget: 7000, people: ["Nadia Karim"] }
  ];

  var MERCHANTS = {
    eng: [["AWS", "Cloud", 900, 4200], ["GitHub", "Software", 200, 900], ["Datadog", "Software", 600, 1800], ["Linear", "Software", 80, 240], ["JetBrains", "Software", 90, 650], ["Amazon", "Equipment", 40, 520]],
    sales: [["United Airlines", "Travel", 280, 1400], ["Marriott", "Lodging", 190, 860], ["Uber", "Ground transport", 18, 95], ["The Capital Grille", "Client meals", 140, 720], ["LinkedIn Sales Nav", "Software", 99, 320], ["Delta", "Travel", 260, 1250]],
    mkt: [["Google Ads", "Advertising", 700, 3200], ["Meta Ads", "Advertising", 500, 2600], ["Canva", "Software", 15, 120], ["Vistaprint", "Print", 60, 680], ["Eventbrite", "Events", 120, 900]],
    ops: [["WeWork", "Office", 1200, 2800], ["Staples", "Supplies", 25, 340], ["FedEx", "Shipping", 18, 260], ["Instacart", "Office", 60, 380]],
    design: [["Figma", "Software", 45, 540], ["Adobe", "Software", 55, 400], ["B&H Photo", "Equipment", 80, 1200], ["Envato", "Assets", 16, 120]],
    people: [["Greenhouse", "Software", 300, 900], ["Sweetgreen", "Team meals", 40, 260], ["Etsy", "Gifts", 30, 180], ["Lattice", "Software", 150, 500]]
  };

  function genMonth(seed, year, month, days, scale) {
    var r = rng(seed);
    var out = [];
    var id = 0;
    TEAMS.forEach(function (team) {
      var target = team.budget * scale * (0.78 + r() * 0.42);
      var spent = 0;
      while (spent < target) {
        var m = MERCHANTS[team.id][Math.floor(r() * MERCHANTS[team.id].length)];
        var amount = Math.round((m[2] + Math.pow(r(), 1.8) * (m[3] - m[2])) * 100) / 100;
        var day = 1 + Math.floor(r() * days);
        out.push({
          id: month + "-" + id++,
          date: new Date(year, month, day),
          team: team.id,
          person: team.people[Math.floor(r() * team.people.length)],
          merchant: m[0],
          category: m[1],
          amount: amount,
          roll: r()
        });
        spent += amount;
      }
    });
    out.sort(function (a, b) { return b.date - a.date || b.amount - a.amount; });
    return out;
  }

  var NOV = genMonth(20261101, 2026, 10, 30, 1);
  var OCT = genMonth(20261001, 2026, 9, 31, 0.93);

  // Receipt status: anything under the threshold is exempt; most of the rest are attached.
  // Later in the month = more likely still missing.
  NOV.forEach(function (t) {
    if (t.amount < RECEIPT_THRESHOLD) { t.receipt = "exempt"; return; }
    var lateness = t.date.getDate() / 30;
    t.receipt = t.roll < 0.04 + lateness * 0.16 ? "missing" : "attached";
  });

  var CARDS = { active: 16, unused: 3, frozen: 1 };

  // ---------- State ----------

  var state = { team: "all", reminded: {} };

  // ---------- Helpers ----------

  var $ = function (s) { return document.querySelector(s); };
  var fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  var fmtCents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  var fmtShort = function (n) { return n >= 1000 ? "$" + (n / 1000).toFixed(n >= 10000 ? 0 : 1) + "k" : "$" + Math.round(n); };
  var fmtDate = function (d) { return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }); };
  var daysBetween = function (a, b) { return Math.round((b - a) / 86400000); };
  var initials = function (n) { return n.split(" ").map(function (p) { return p[0]; }).join(""); };
  var teamById = function (id) { return TEAMS.find(function (t) { return t.id === id; }); };
  var sum = function (arr) { return arr.reduce(function (s, t) { return s + t.amount; }, 0); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  function inScope(list) {
    return state.team === "all" ? list : list.filter(function (t) { return t.team === state.team; });
  }
  function scopeBudget() {
    return state.team === "all" ? TEAMS.reduce(function (s, t) { return s + t.budget; }, 0) : teamById(state.team).budget;
  }

  var toastTimer;
  function toast(msg) {
    var el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2400);
  }

  // ---------- Renderers ----------

  function renderHeader() {
    var left = daysBetween(TODAY, CLOSE_DATE);
    $("#close-note").textContent = "1–30 Nov 2026 · Books close " + fmtDate(CLOSE_DATE) + ", " + left + " days from now";

    var sel = $("#team-select");
    sel.innerHTML = '<option value="all">All teams</option>' + TEAMS.map(function (t) {
      return '<option value="' + t.id + '">' + t.name + "</option>";
    }).join("");
    sel.addEventListener("change", function () { setTeam(sel.value); });
  }

  function renderKpis() {
    var tx = inScope(NOV);
    var spend = sum(tx);
    var budget = scopeBudget();
    var prev = sum(inScope(OCT));
    var delta = (spend - prev) / prev * 100;
    var missing = tx.filter(function (t) { return t.receipt === "missing"; });
    var oldMissing = missing.filter(function (t) { return daysBetween(t.date, TODAY) > 14; });
    var pct = Math.min(spend / budget, 1) * 100;

    var third;
    if (state.team === "all") {
      var over = TEAMS.filter(function (t) { return sum(NOV.filter(function (x) { return x.team === t.id; })) > t.budget; });
      third = kpi("Teams over budget", over.length + " of " + TEAMS.length,
        over.length ? over.map(function (t) { return t.name; }).join(", ") : "Everyone landed inside budget", over.length > 0);
    } else {
      var rem = budget - spend;
      third = kpi(rem >= 0 ? "Budget remaining" : "Over budget by", fmt.format(Math.abs(rem)),
        "Monthly budget " + fmt.format(budget), rem < 0);
    }

    $("#kpis").innerHTML =
      '<div class="kpi"><div class="label">Card spend</div><div class="value">' + fmt.format(spend) + "</div>" +
      '<div class="sub"><b>' + (delta >= 0 ? "+" : "") + delta.toFixed(1) + "%</b> vs October · " + Math.round(spend / budget * 100) + "% of budget</div>" +
      '<div class="meter"><span style="width:' + pct + '%"></span></div></div>' +
      kpi("Receipts pending", String(missing.length),
        "<b>" + fmt.format(sum(missing)) + "</b> unreconciled" + (oldMissing.length ? " · " + oldMissing.length + " older than 14 days" : ""),
        missing.length > 0) +
      third +
      kpi("Active cards", String(state.team === "all" ? CARDS.active : teamById(state.team).people.length),
        state.team === "all" ? CARDS.unused + " unused in 30 days · " + CARDS.frozen + " frozen" : "One card per team member", false);
  }

  function kpi(label, value, sub, alert) {
    return '<div class="kpi' + (alert ? " alert" : "") + '"><div class="label">' + label +
      '</div><div class="value">' + value + '</div><div class="sub">' + sub + "</div></div>";
  }

  function cumulative(list, days) {
    var daily = new Array(days).fill(0);
    list.forEach(function (t) { daily[t.date.getDate() - 1] += t.amount; });
    var acc = 0;
    return daily.map(function (v) { return (acc += v); });
  }

  function renderTrend() {
    var box = $("#trend");
    var W = box.clientWidth || 700, H = 240;
    var pad = { l: 48, r: 12, t: 12, b: 24 };
    var now = cumulative(inScope(NOV), 30);
    var prev = cumulative(inScope(OCT), 31).slice(0, 30);
    var budget = scopeBudget();
    var max = Math.max(budget, now[29], prev[29]) * 1.08;
    var x = function (i) { return pad.l + i / 29 * (W - pad.l - pad.r); };
    var y = function (v) { return H - pad.b - v / max * (H - pad.t - pad.b); };
    var line = function (arr) { return arr.map(function (v, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1); }).join(""); };

    var grid = "";
    for (var g = 0; g <= 4; g++) {
      var v = max / 4 * g;
      grid += '<line x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#efeee9"/>' +
        '<text x="' + (pad.l - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + fmtShort(v) + "</text>";
    }
    var ticks = [0, 6, 13, 20, 27, 29].map(function (i) {
      return '<text x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="middle">Nov ' + (i + 1) + "</text>";
    }).join("");
    var area = line(now) + "L" + x(29) + " " + y(0) + "L" + x(0) + " " + y(0) + "Z";

    box.innerHTML =
      '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Cumulative card spend in November against October and budget">' +
      grid + ticks +
      '<line x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + y(budget) + '" y2="' + y(budget) + '" stroke="var(--warn)" stroke-dasharray="4 4" stroke-width="1.5"/>' +
      '<text x="' + (W - pad.r) + '" y="' + (y(budget) - 6) + '" text-anchor="end" style="fill:var(--warn)">Budget ' + fmtShort(budget) + "</text>" +
      '<path d="' + line(prev) + '" fill="none" stroke="var(--prev)" stroke-width="1.5"/>' +
      '<path d="' + area + '" fill="var(--accent)" opacity="0.07"/>' +
      '<path d="' + line(now) + '" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<line class="hover-line" y1="' + pad.t + '" y2="' + (H - pad.b) + '" stroke="#999" visibility="hidden"/>' +
      '<circle class="hover-dot" r="4" fill="var(--accent)" stroke="#fff" stroke-width="2" visibility="hidden"/>' +
      '<rect x="' + pad.l + '" y="0" width="' + (W - pad.l - pad.r) + '" height="' + H + '" fill="transparent" class="hit"/>' +
      '</svg><div class="tip" hidden></div>';

    var svg = box.querySelector("svg"), tip = box.querySelector(".tip");
    var hl = svg.querySelector(".hover-line"), dot = svg.querySelector(".hover-dot");
    svg.querySelector(".hit").addEventListener("mousemove", function (e) {
      var rect = svg.getBoundingClientRect();
      var i = Math.round((e.clientX - rect.left - pad.l) / (W - pad.l - pad.r) * 29);
      i = Math.max(0, Math.min(29, i));
      hl.setAttribute("x1", x(i)); hl.setAttribute("x2", x(i)); hl.setAttribute("visibility", "visible");
      dot.setAttribute("cx", x(i)); dot.setAttribute("cy", y(now[i])); dot.setAttribute("visibility", "visible");
      tip.hidden = false;
      tip.style.left = x(i) + "px";
      tip.style.top = y(now[i]) + "px";
      tip.innerHTML = "Nov " + (i + 1) + ": <b>" + fmt.format(now[i]) + "</b> · Oct " + fmt.format(prev[i]);
    });
    svg.querySelector(".hit").addEventListener("mouseleave", function () {
      tip.hidden = true; hl.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden");
    });
  }

  function renderTeams() {
    var rows = TEAMS.map(function (t) {
      return { team: t, spend: sum(NOV.filter(function (x) { return x.team === t.id; })) };
    }).sort(function (a, b) { return b.spend - a.spend; });
    var scaleMax = Math.max.apply(null, rows.map(function (r) { return Math.max(r.spend, r.team.budget); }));

    $("#teams").innerHTML = rows.map(function (r) {
      var over = r.spend > r.team.budget;
      var dim = state.team !== "all" && state.team !== r.team.id;
      return '<li data-team="' + r.team.id + '" class="' + (dim ? "dim" : "") + '" title="Filter to ' + r.team.name + '">' +
        '<div class="row"><span>' + r.team.name + (over ? '<span class="over-tag">+' + fmt.format(r.spend - r.team.budget) + "</span>" : "") + "</span>" +
        '<span class="num"><b>' + fmt.format(r.spend) + "</b> / " + fmtShort(r.team.budget) + "</span></div>" +
        '<div class="bar' + (over ? " over" : "") + '"><span style="width:' + (r.spend / scaleMax * 100) + '%"></span>' +
        '<i style="left:' + (r.team.budget / scaleMax * 100) + '%"></i></div></li>';
    }).join("");
  }

  function renderReceipts() {
    var missing = inScope(NOV).filter(function (t) { return t.receipt === "missing"; })
      .sort(function (a, b) { return a.date - b.date; });
    var body = $("#receipts tbody");
    body.innerHTML = missing.slice(0, 8).map(function (t) {
      var age = daysBetween(t.date, TODAY);
      var sent = state.reminded[t.id];
      return "<tr>" +
        '<td><div class="person"><span class="avatar">' + initials(t.person) + "</span><div>" + esc(t.person) +
        '<div class="team-chip">' + teamById(t.team).name + "</div></div></div></td>" +
        "<td>" + esc(t.merchant) + '<div class="team-chip">' + fmtDate(t.date) + "</div></td>" +
        '<td class="num">' + fmtCents.format(t.amount) + "</td>" +
        '<td class="num' + (age > 14 ? " age-old" : "") + '">' + age + " days</td>" +
        '<td class="num"><button class="btn" data-remind="' + t.id + '"' + (sent ? " disabled" : "") + ">" + (sent ? "Reminded" : "Remind") + "</button></td></tr>";
    }).join("");
    if (missing.length > 8) {
      body.innerHTML += '<tr><td colspan="5" class="muted small">' + (missing.length - 8) + " more pending · " +
        fmt.format(sum(missing.slice(8))) + "</td></tr>";
    }
    $("#receipts-empty").hidden = missing.length > 0;
    $("#receipts").hidden = missing.length === 0;
    var allSent = missing.every(function (t) { return state.reminded[t.id]; });
    $("#remind-all").disabled = missing.length === 0 || allSent;
    $("#remind-all").textContent = allSent && missing.length ? "All reminded" : "Remind all";
  }

  function renderMerchants() {
    var by = {};
    inScope(NOV).forEach(function (t) {
      by[t.merchant] = by[t.merchant] || { name: t.merchant, cat: t.category, amount: 0, n: 0 };
      by[t.merchant].amount += t.amount;
      by[t.merchant].n++;
    });
    var top = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.amount - a.amount; }).slice(0, 6);
    $("#merchants").innerHTML = top.map(function (m) {
      return "<li><span>" + esc(m.name) + '</span><span class="num">' + fmt.format(m.amount) + "</span>" +
        '<span class="cat">' + m.cat + " · " + m.n + (m.n === 1 ? " charge" : " charges") + "</span></li>";
    }).join("");
  }

  function renderTx() {
    var tx = inScope(NOV);
    var shown = tx.slice(0, 12);
    $("#tx-count").textContent = "Showing " + shown.length + " of " + tx.length;
    var label = { attached: "Attached", missing: "Missing", exempt: "Under $" + RECEIPT_THRESHOLD };
    var cls = { attached: "ok", missing: "missing", exempt: "" };
    $("#tx tbody").innerHTML = shown.map(function (t) {
      return '<tr><td class="muted">' + fmtDate(t.date) + "</td><td>" + esc(t.merchant) + "</td>" +
        '<td><div class="person"><span class="avatar">' + initials(t.person) + "</span>" + esc(t.person) + "</div></td>" +
        '<td class="muted">' + t.category + "</td>" +
        '<td><span class="pill ' + cls[t.receipt] + '">' + label[t.receipt] + "</span></td>" +
        '<td class="num">' + fmtCents.format(t.amount) + "</td></tr>";
    }).join("");
  }

  function renderAll() {
    renderKpis();
    renderTrend();
    renderTeams();
    renderReceipts();
    renderMerchants();
    renderTx();
  }

  function setTeam(id) {
    state.team = id;
    $("#team-select").value = id;
    renderAll();
  }

  // ---------- Events ----------

  $("#teams").addEventListener("click", function (e) {
    var li = e.target.closest("li[data-team]");
    if (!li) return;
    setTeam(state.team === li.dataset.team ? "all" : li.dataset.team);
  });

  $("#receipts").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-remind]");
    if (!b) return;
    var t = NOV.find(function (x) { return x.id === b.dataset.remind; });
    state.reminded[t.id] = true;
    renderReceipts();
    toast("Reminder sent to " + t.person.split(" ")[0] + " for " + t.merchant + " (" + fmtCents.format(t.amount) + ")");
  });

  $("#remind-all").addEventListener("click", function () {
    var pending = inScope(NOV).filter(function (t) { return t.receipt === "missing" && !state.reminded[t.id]; });
    var people = {};
    pending.forEach(function (t) { state.reminded[t.id] = true; people[t.person] = 1; });
    renderReceipts();
    var n = Object.keys(people).length;
    toast("Reminders sent to " + n + (n === 1 ? " person" : " people") + " for " + pending.length + " receipts");
  });

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderTrend, 120);
  });

  renderHeader();
  renderAll();
})();
