(function () {
  "use strict";

  // ---------- Data ----------
  var TODAY = 14;
  var SHOOT_DAYS = 24;
  var BUDGET = 298000;

  var depts = [
    { id: "camera",   name: "Camera and lenses",   note: "Rental house, two bodies",    budget: 62000, spent: 41280, committed: 9400, efc: 60900 },
    { id: "sound",    name: "Sound",               note: "Kit hire and consumables",    budget: 18500, spent: 11020, committed: 1800, efc: 17600 },
    { id: "crew",     name: "Crew fees",           note: "Weekly, nine people",         budget: 96000, spent: 57600, committed: 0,    efc: 96000 },
    { id: "travel",   name: "Travel and lodging",  note: "Ferries, vans, guesthouses",  budget: 48000, spent: 36950, committed: 6200, efc: 53400 },
    { id: "locations",name: "Locations and permits", note: "Harbour, nature reserve",   budget: 22000, spent: 14300, committed: 2500, efc: 21200 },
    { id: "perdiems", name: "Per diems and catering", note: "$45 a day each",           budget: 19500, spent: 12880, committed: 0,    efc: 20100 },
    { id: "insurance",name: "Insurance",           note: "Paid in full on day 1",       budget: 14000, spent: 14000, committed: 0,    efc: 14000 },
    { id: "contingency", name: "Contingency",      note: "Held back for surprises",     budget: 18000, spent: 3170,  committed: 0,    efc: 15000 }
  ];

  var daily = [26400, 11800, 12950, 10400, 14700, 9800, 4200, 13900, 12600, 15850, 11200, 12300, 18700, 16400];
  var dayNotes = {
    1: "Insurance premium paid up front",
    7: "Rest day",
    10: "Moved crew to the island: ferry and van hire",
    13: "Second location move, to the north shore",
    14: "Today. Receipts still coming in"
  };

  var receipts = [
    { id: "r1", who: "Ines Okafor", role: "Location manager", what: "Ferry crossing for crew and van, return", dept: "travel", amount: 1240 },
    { id: "r2", who: "Priya Raman", role: "Producer", what: "Harbourmaster mooring permit", dept: "locations", amount: 320 },
    { id: "r3", who: "Ines Okafor", role: "Location manager", what: "Crew lunch at the harbour café", dept: "perdiems", amount: 412 },
    { id: "r4", who: "Tom Hale", role: "Sound recordist", what: "Six replacement windshields for lav mics", dept: "sound", amount: 186 },
    { id: "r5", who: "Jonas Berg", role: "Camera assistant", what: "Lens cleaning kit and silica packs", dept: "camera", amount: 74 }
  ];

  var floats = [
    { who: "Ines Okafor", role: "Location manager", issued: 2000, receipted: 1310 },
    { who: "Tom Hale", role: "Sound recordist", issued: 500, receipted: 410 },
    { who: "Jonas Berg", role: "Camera assistant", issued: 300, receipted: 74 }
  ];

  // Plan: insurance and deposits on day 1, then an even daily burn.
  var plan = [0];
  (function () {
    var first = 26000;
    var rest = (BUDGET - first) / (SHOOT_DAYS - 1);
    for (var d = 1; d <= SHOOT_DAYS; d++) plan.push(first + rest * (d - 1));
  })();

  // ---------- Helpers ----------
  var fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  function money(n) { return fmt.format(Math.round(n)); }
  function compact(n) {
    if (Math.abs(n) >= 1000) {
      var k = n / 1000;
      return "$" + (Math.abs(k) >= 100 || k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)) + "K";
    }
    return "$" + Math.round(n);
  }
  function roundTo(n, step) { return Math.round(n / step) * step; }
  function sum(a, f) { return a.reduce(function (s, x) { return s + (f ? f(x) : x); }, 0); }
  function el(tag, attrs, parent) {
    var ns = "http://www.w3.org/2000/svg";
    var e = document.createElementNS(ns, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function deptById(id) { return depts.filter(function (d) { return d.id === id; })[0]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function cumulative() {
    var out = [0], run = 0;
    daily.forEach(function (v) { run += v; out.push(run); });
    return out;
  }
  function totals() {
    return {
      budget: sum(depts, function (d) { return d.budget; }),
      spent: sum(depts, function (d) { return d.spent; }),
      committed: sum(depts, function (d) { return d.committed; }),
      efc: sum(depts, function (d) { return d.efc; })
    };
  }

  // ---------- Tooltip ----------
  var tip = document.getElementById("tooltip");
  function showTip(html, x, y) {
    tip.innerHTML = html;
    tip.hidden = false;
    var r = tip.getBoundingClientRect();
    var left = x + 14, top = y + 14;
    if (left + r.width > window.innerWidth - 8) left = x - r.width - 14;
    if (top + r.height > window.innerHeight - 8) top = y - r.height - 14;
    tip.style.left = Math.max(8, left) + "px";
    tip.style.top = Math.max(8, top) + "px";
  }
  function hideTip() { tip.hidden = true; }
  function tipRows(title, rows) {
    return "<b>" + esc(title) + "</b>" + rows.map(function (r) {
      return '<div class="row"><span>' + esc(r[0]) + "</span><span>" + esc(r[1]) + "</span></div>";
    }).join("");
  }

  // ---------- Headline ----------
  function renderHeadline() {
    var cum = cumulative();
    var spent = cum[TODAY];
    var diff = spent - plan[TODAY];
    var t = totals();
    var worst = depts.slice().sort(function (a, b) { return (b.efc - b.budget) - (a.efc - a.budget); })[0];
    var over = worst.efc - worst.budget;
    var wrapDiff = BUDGET - t.efc;

    document.getElementById("headline").textContent =
      money(spent) + " spent by shoot day " + TODAY + ", " +
      money(roundTo(Math.abs(diff), 100)) + (diff >= 0 ? " ahead of the plan." : " behind the plan.");

    var note = "";
    if (over > 0) {
      note += worst.name + " is forecast to finish " + money(over) + " over budget after the ferry to the island was rebooked twice. ";
    }
    note += "With contingency covering it, the shoot is forecast to wrap at " + money(t.efc) + ", " +
      money(Math.abs(wrapDiff)) + (wrapDiff >= 0 ? " under" : " over") + " the " + money(BUDGET) + " budget.";
    document.getElementById("heroNote").textContent = note;
  }

  // ---------- Cumulative chart ----------
  var cumEl = document.getElementById("cumChart");
  var dayEl = document.getElementById("dayChart");

  function layout(width) {
    var narrow = width < 560;
    return {
      w: width,
      left: narrow ? 40 : 52,
      right: narrow ? 64 : 112,
      narrow: narrow
    };
  }
  function xScale(L) {
    var inner = L.w - L.left - L.right;
    return function (d) { return L.left + (d / SHOOT_DAYS) * inner; };
  }

  function renderCum() {
    var width = cumEl.clientWidth;
    if (!width) return;
    var L = layout(width);
    var H = L.narrow ? 220 : 270, top = 18, bottom = 26;
    var x = xScale(L);
    var yMax = 320000;
    var y = function (v) { return top + (1 - v / yMax) * (H - top - bottom); };
    var cum = cumulative();
    var t = totals();

    // forecast: straight line from today's actual to forecast at wrap
    var fc = {};
    for (var d = TODAY; d <= SHOOT_DAYS; d++) {
      fc[d] = cum[TODAY] + (t.efc - cum[TODAY]) * (d - TODAY) / (SHOOT_DAYS - TODAY);
    }

    cumEl.innerHTML = "";
    var svg = el("svg", { viewBox: "0 0 " + width + " " + H, height: H, "aria-hidden": "true" }, cumEl);

    var grid = el("g", { class: "grid" }, svg);
    [0, 100000, 200000, 300000].forEach(function (v) {
      if (v) el("line", { x1: L.left, x2: width - L.right, y1: y(v), y2: y(v) }, grid);
      var tl = el("text", { x: L.left - 8, y: y(v) + 4, "text-anchor": "end", class: "tick-label" }, svg);
      tl.textContent = v === 0 ? "$0" : compact(v);
    });
    el("line", { x1: L.left, x2: width - L.right, y1: y(0), y2: y(0), class: "baseline" }, svg);

    // x ticks
    [1, 7, 14, 21, 24].forEach(function (d) {
      var tl = el("text", { x: x(d), y: H - 6, "text-anchor": "middle", class: "tick-label" }, svg);
      tl.textContent = d === 1 ? "Day 1" : String(d);
    });

    // budget reference
    el("line", { x1: L.left, x2: width - L.right, y1: y(BUDGET), y2: y(BUDGET), class: "budget-line" }, svg);
    var bl = el("text", { x: L.left + 4, y: y(BUDGET) - 7, class: "end-label quiet" }, svg);
    bl.textContent = "Budget " + money(BUDGET);

    // today marker
    el("line", { x1: x(TODAY), x2: x(TODAY), y1: y(BUDGET) + 10, y2: y(0), class: "today-line" }, svg);

    // area wash under spent
    var area = "M" + x(0) + "," + y(0);
    for (var i = 0; i <= TODAY; i++) area += " L" + x(i) + "," + y(cum[i]);
    area += " L" + x(TODAY) + "," + y(0) + " Z";
    el("path", { d: area, style: "fill:var(--wash)" }, svg);

    function line(points, cls) {
      var p = points.map(function (pt, k) { return (k ? "L" : "M") + pt[0] + "," + pt[1]; }).join(" ");
      return el("path", { d: p, fill: "none", style: "stroke:var(" + cls + ")", "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }, svg);
    }
    var planPts = [], actPts = [], fcPts = [];
    for (i = 0; i <= SHOOT_DAYS; i++) planPts.push([x(i), y(plan[i])]);
    for (i = 0; i <= TODAY; i++) actPts.push([x(i), y(cum[i])]);
    for (i = TODAY; i <= SHOOT_DAYS; i++) fcPts.push([x(i), y(fc[i])]);
    line(planPts, "--plan");
    line(fcPts, "--forecast");
    line(actPts, "--spent");

    // end dots + labels
    el("circle", { cx: x(TODAY), cy: y(cum[TODAY]), r: 5, class: "dot", style: "fill:var(--spent)" }, svg);
    el("circle", { cx: x(SHOOT_DAYS), cy: y(t.efc), r: 5, class: "dot", style: "fill:var(--forecast)" }, svg);
    var al = el("text", { x: x(TODAY) - 10, y: y(cum[TODAY]) - 12, "text-anchor": "end", class: "end-label" }, svg);
    al.textContent = compact(cum[TODAY]) + " today";
    var fl = el("text", { x: x(SHOOT_DAYS) + 10, y: y(t.efc) + 18, class: "end-label quiet" }, svg);
    fl.textContent = (L.narrow ? "" : "Wrap ") + compact(t.efc);

    // hover layer
    var hover = el("g", { style: "display:none" }, svg);
    var cross = el("line", { y1: top, y2: y(0), class: "crosshair" }, hover);
    var hp = el("circle", { r: 4.5, class: "dot", style: "fill:var(--plan)" }, hover);
    var ha = el("circle", { r: 4.5, class: "dot", style: "fill:var(--spent)" }, hover);
    var overlay = el("rect", { x: L.left, y: top, width: width - L.left - L.right, height: H - top - bottom, fill: "transparent" }, svg);

    function move(ev) {
      var r = svg.getBoundingClientRect();
      var px = (ev.clientX - r.left) * (width / r.width);
      var d = Math.round(((px - L.left) / (width - L.left - L.right)) * SHOOT_DAYS);
      d = Math.max(1, Math.min(SHOOT_DAYS, d));
      hover.style.display = "";
      cross.setAttribute("x1", x(d)); cross.setAttribute("x2", x(d));
      hp.setAttribute("cx", x(d)); hp.setAttribute("cy", y(plan[d]));
      var past = d <= TODAY;
      var v = past ? cum[d] : fc[d];
      ha.setAttribute("cx", x(d)); ha.setAttribute("cy", y(v));
      ha.style.fill = past ? "var(--spent)" : "var(--forecast)";
      var rows = [[past ? "Spent" : "Forecast", money(v)], ["Plan", money(plan[d])]];
      rows.push([v >= plan[d] ? "Ahead by" : "Behind by", money(Math.abs(v - plan[d]))]);
      showTip(tipRows("Shoot day " + d + (d === TODAY ? " (today)" : ""), rows), ev.clientX, ev.clientY);
    }
    overlay.addEventListener("pointermove", move);
    overlay.addEventListener("pointerdown", move);
    overlay.addEventListener("pointerleave", function () { hover.style.display = "none"; hideTip(); });
  }

  // ---------- Daily columns ----------
  function colPath(cx, w, yTop, yBase) {
    var r = Math.min(4, w / 2, yBase - yTop);
    var x0 = cx - w / 2, x1 = cx + w / 2;
    return "M" + x0 + "," + yBase + " L" + x0 + "," + (yTop + r) +
      " Q" + x0 + "," + yTop + " " + (x0 + r) + "," + yTop +
      " L" + (x1 - r) + "," + yTop + " Q" + x1 + "," + yTop + " " + x1 + "," + (yTop + r) +
      " L" + x1 + "," + yBase + " Z";
  }

  function renderDays() {
    var width = dayEl.clientWidth;
    if (!width) return;
    var L = layout(width);
    var H = 120, top = 10, bottom = 24;
    var x = xScale(L);
    var yMax = 30000;
    var y = function (v) { return top + (1 - v / yMax) * (H - top - bottom); };
    var band = x(1) - x(0);
    var bw = Math.min(24, Math.max(4, band - 2));

    dayEl.innerHTML = "";
    var svg = el("svg", { viewBox: "0 0 " + width + " " + H, height: H, "aria-hidden": "true" }, dayEl);
    var grid = el("g", { class: "grid" }, svg);
    [0, 10000, 20000, 30000].forEach(function (v) {
      if (v) el("line", { x1: L.left, x2: width - L.right, y1: y(v), y2: y(v) }, grid);
      if (v === 0 || v === 30000 || !L.narrow) {
        var tl = el("text", { x: L.left - 8, y: y(v) + 4, "text-anchor": "end", class: "tick-label" }, svg);
        tl.textContent = v === 0 ? "$0" : compact(v);
      }
    });

    for (var d = 1; d <= SHOOT_DAYS; d++) {
      var cx = x(d) - band / 2;
      if (d <= TODAY) {
        var v = daily[d - 1];
        var p = el("path", { d: colPath(cx, bw, y(v), y(0)), class: "col" + (d === TODAY ? " is-hot" : "") }, svg);
        (function (day, val, node) {
          var hit = el("rect", { x: x(day) - band, y: top, width: band, height: H - top - bottom, fill: "transparent" }, svg);
          function on(ev) {
            node.style.opacity = "0.8";
            var rows = [["Spent", money(val)]];
            showTip(tipRows("Shoot day " + day, rows) + (dayNotes[day] ? '<div class="row"><span>' + esc(dayNotes[day]) + "</span></div>" : ""), ev.clientX, ev.clientY);
          }
          hit.addEventListener("pointermove", on);
          hit.addEventListener("pointerdown", on);
          hit.addEventListener("pointerleave", function () { node.style.opacity = ""; hideTip(); });
        })(d, v, p);
      } else {
        el("rect", { x: cx - bw / 2, y: y(0) - 3, width: bw, height: 3, rx: 1.5, class: "col-future" }, svg);
      }
    }
    el("line", { x1: L.left, x2: width - L.right, y1: y(0), y2: y(0), class: "baseline" }, svg);

    // label the peak and the rest day
    var peak = 1;
    daily.forEach(function (v, i) { if (v > daily[peak - 1]) peak = i + 1; });
    var pl = el("text", { x: x(peak) - band / 2 + bw / 2 + 5, y: y(daily[peak - 1]) + 10, class: "end-label quiet" }, svg);
    pl.textContent = L.narrow ? "" : compact(daily[peak - 1]) + " insurance";

    [1, 7, 14, 21, 24].forEach(function (d) {
      var tl = el("text", { x: x(d) - band / 2, y: H - 6, "text-anchor": "middle", class: "tick-label" }, svg);
      tl.textContent = d === 1 ? "Day 1" : d === 7 ? "7 rest" : String(d);
    });
  }

  function renderDayTable() {
    var cum = cumulative();
    var html = "<thead><tr><th scope='col'>Shoot day</th><th scope='col'>Spent that day</th><th scope='col'>Spent to date</th><th scope='col'>Plan to date</th><th scope='col'>Note</th></tr></thead><tbody>";
    for (var d = 1; d <= TODAY; d++) {
      html += "<tr><td>" + d + "</td><td>" + money(daily[d - 1]) + "</td><td>" + money(cum[d]) + "</td><td>" + money(plan[d]) + "</td><td style='text-align:left'>" + esc(dayNotes[d] || "") + "</td></tr>";
    }
    document.getElementById("dayTable").innerHTML = html + "</tbody>";
  }

  // ---------- Ledger ----------
  var warnIcon = '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 15 14H1L8 1.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 6v3.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="8" cy="11.6" r="0.9" fill="currentColor"/></svg>';

  function varianceCell(budget, efc) {
    var v = budget - efc;
    if (v < 0) return '<span class="variance over">' + warnIcon + money(-v) + " over</span>";
    if (v === 0) return '<span class="variance under">On budget</span>';
    return '<span class="variance under">' + money(v) + " under</span>";
  }

  function renderLedger(flashId) {
    var scale = Math.max.apply(null, depts.map(function (d) { return Math.max(d.budget, d.efc, d.spent + d.committed); }));
    var body = document.getElementById("ledgerBody");
    body.innerHTML = depts.map(function (d) {
      var tocome = Math.max(0, d.efc - d.spent - d.committed);
      var segs = [["spent", d.spent], ["committed", d.committed], ["tocome", tocome]].filter(function (s) { return s[1] > 0; });
      var left = 0;
      var segHtml = segs.map(function (s, i) {
        var pct = s[1] / scale * 100;
        var gap = i < segs.length - 1 ? 2 : 0;
        var h = '<span class="seg ' + s[0] + '" style="left:' + left + '%;width:calc(' + pct + '% - ' + gap + 'px)"></span>';
        left += pct;
        return h;
      }).join("");
      var tick = '<span class="budget-tick" style="left:calc(' + (d.budget / scale * 100) + '% - 1px)"></span>';
      return '<tr data-id="' + d.id + '"' + (d.id === flashId ? ' class="is-flash"' : "") + ">" +
        '<td class="dept">' + esc(d.name) + "<small>" + esc(d.note) + "</small></td>" +
        '<td class="num">' + money(d.budget) + "</td>" +
        '<td class="num">' + money(d.spent) + "</td>" +
        '<td class="num">' + (d.committed ? money(d.committed) : "") + "</td>" +
        '<td class="num">' + money(d.efc) + "</td>" +
        '<td class="bar-col"><span class="dept-bar" data-id="' + d.id + '">' + segHtml + tick + "</span></td>" +
        '<td class="num">' + varianceCell(d.budget, d.efc) + "</td></tr>";
    }).join("");

    var t = totals();
    document.getElementById("ledgerFoot").innerHTML =
      "<tr><td>All departments</td><td class='num'>" + money(t.budget) + "</td><td class='num'>" + money(t.spent) +
      "</td><td class='num'>" + money(t.committed) + "</td><td class='num'>" + money(t.efc) + "</td><td></td><td class='num'>" +
      varianceCell(t.budget, t.efc) + "</td></tr>";

    Array.prototype.forEach.call(body.querySelectorAll(".dept-bar"), function (bar) {
      var d = deptById(bar.getAttribute("data-id"));
      function on(ev) {
        showTip(tipRows(d.name, [
          ["Spent", money(d.spent)],
          ["Committed", money(d.committed)],
          ["Still to come", money(Math.max(0, d.efc - d.spent - d.committed))],
          ["Budget", money(d.budget)]
        ]), ev.clientX, ev.clientY);
      }
      bar.parentNode.addEventListener("pointermove", on);
      bar.parentNode.addEventListener("pointerleave", hideTip);
    });
  }

  // ---------- Receipts ----------
  var queried = {};
  function renderReceipts() {
    var list = document.getElementById("receiptList");
    var total = sum(receipts, function (r) { return r.amount; });
    document.getElementById("receiptCount").textContent =
      receipts.length ? receipts.length + " waiting, " + money(total) : "";
    if (!receipts.length) {
      list.innerHTML = '<li class="empty">Nothing waiting. New receipts from the crew show up here as they send them in.</li>';
      return;
    }
    list.innerHTML = receipts.map(function (r) {
      var q = queried[r.id];
      return '<li class="receipt' + (q ? " is-queried" : "") + '" data-id="' + r.id + '">' +
        '<span class="what">' + esc(r.what) + "</span>" +
        '<span class="amount">' + money(r.amount) + "</span>" +
        '<span class="meta">' + esc(r.who) + ", " + esc(r.role.toLowerCase()) + ". " + esc(deptById(r.dept).name) + "</span>" +
        (q ? '<span class="note">Asked ' + esc(r.who.split(" ")[0]) + " for an itemised receipt.</span>" : "") +
        '<span class="actions">' +
        '<button type="button" class="btn primary" data-act="approve">Approve</button>' +
        (q ? "" : '<button type="button" class="btn secondary" data-act="query">Query</button>') +
        "</span></li>";
    }).join("");
  }

  document.getElementById("receiptList").addEventListener("click", function (ev) {
    var btn = ev.target.closest("button[data-act]");
    if (!btn) return;
    var li = btn.closest(".receipt");
    var id = li.getAttribute("data-id");
    var r = receipts.filter(function (x) { return x.id === id; })[0];
    if (!r) return;

    if (btn.getAttribute("data-act") === "query") {
      queried[id] = true;
      renderReceipts();
      toast("Queried: asked " + r.who.split(" ")[0] + " for an itemised receipt");
      var again = document.querySelector('.receipt[data-id="' + id + '"] button');
      if (again) again.focus();
      return;
    }

    var d = deptById(r.dept);
    d.spent += r.amount;
    if (d.spent + d.committed > d.efc) d.efc = d.spent + d.committed;
    daily[TODAY - 1] += r.amount;
    receipts = receipts.filter(function (x) { return x.id !== id; });

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function commit() {
      renderReceipts();
      renderAll(d.id);
      toast("Approved: " + money(r.amount) + " added to " + d.name);
      var next = document.querySelector("#receiptList button");
      (next || document.getElementById("receiptsTitle")).focus && (next || document.getElementById("receiptsTitle")).focus();
    }
    if (reduce) commit();
    else { li.classList.add("is-leaving"); setTimeout(commit, 300); }
  });
  document.getElementById("receiptsTitle").setAttribute("tabindex", "-1");

  // ---------- Floats ----------
  function renderFloats() {
    document.getElementById("floatList").innerHTML = floats.map(function (f) {
      var out = f.issued - f.receipted;
      return '<li class="float"><span class="who">' + esc(f.who) + "<small>" + esc(f.role) + "</small></span>" +
        '<span class="out">' + money(out) + "<small>of " + money(f.issued) + " unreceipted</small></span>" +
        '<span class="track" role="img" aria-label="' + money(f.receipted) + " of " + money(f.issued) + ' receipted"><span style="width:' + (f.receipted / f.issued * 100) + '%"></span></span></li>';
    }).join("");
  }

  // ---------- Toast ----------
  var toastEl = document.getElementById("toast"), toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }

  // ---------- Theme ----------
  var toggle = document.getElementById("themeToggle");
  function isDark() {
    var set = document.documentElement.getAttribute("data-theme");
    if (set) return set === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function syncToggle() {
    var dark = isDark();
    toggle.textContent = dark ? "Light mode" : "Dark mode";
    toggle.setAttribute("aria-pressed", String(dark));
  }
  toggle.addEventListener("click", function () {
    document.documentElement.setAttribute("data-theme", isDark() ? "light" : "dark");
    syncToggle();
  });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncToggle);

  // ---------- Boot ----------
  function renderAll(flashId) {
    renderHeadline();
    renderCum();
    renderDays();
    renderDayTable();
    renderLedger(flashId);
  }

  syncToggle();
  renderAll();
  renderReceipts();
  renderFloats();

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { renderCum(); renderDays(); }, 80);
  });
})();
