(function () {
  "use strict";

  /* ---------------- dates & money ---------------- */
  var DAY = 864e5;
  var D = function (s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var TODAY = D("2026-12-06");
  var addDays = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  var diff = function (a, b) { return Math.round((b - a) / DAY); };
  var fmtDate = function (d, year) {
    return d.toLocaleDateString("en-GB", year ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short" });
  };
  var gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });
  var money = function (n) { return gbp.format(n); };
  var compact = function (n) { return n >= 1000 ? "£" + (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k" : money(n); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var plural = function (n, one, many) { return n + " " + (n === 1 ? one : (many || one + "s")); };

  /* ---------------- data ---------------- */
  var CLIENTS = {
    "Greyfield Schools Trust": "accounts@greyfield-trust.example",
    "Corrie Lane Developments": "payables@corrielane.example",
    "Orrin Street Hotel": "finance@orrinstreet.example",
    "Halden Build Co.": "ap@haldenbuild.example",
    "Pell Architects": "studio@pell.example",
    "Marsh & Tidy Contractors": "office@marshtidy.example",
    "Northbank Dental": "practice@northbankdental.example",
    "Ada Okafor": "ada.okafor@mail.example"
  };

  // [no, client, job, issued, amount, paidOn|null, reminders, draft?]
  var RAW = [
    [391, "Greyfield Schools Trust", "Fire doors ×14, east wing", "2026-07-20", 6480, null, 3],
    [397, "Corrie Lane Developments", "Skirting and architrave, plots 2 to 5", "2026-08-03", 2140, null, 2],
    [400, "Halden Build Co.", "Oak staircase, plot 3", "2026-08-18", 4320, "2026-09-25", 0],
    [402, "Orrin Street Hotel", "Bar counter and back bar", "2026-08-24", 8950, null, 2],
    [405, "Halden Build Co.", "Oak staircase, plot 4", "2026-09-01", 4320, null, 1],
    [406, "Ada Okafor", "Alcove shelving", "2026-09-04", 1450, "2026-09-30", 0],
    [408, "Pell Architects", "Sample panels, walnut and ash", "2026-09-10", 640, null, 1],
    [409, "Marsh & Tidy Contractors", "Bay window repair", "2026-09-15", 2310, "2026-10-20", 0],
    [410, "Marsh & Tidy Contractors", "Sash windows ×6", "2026-09-18", 5780, null, 1],
    [411, "Orrin Street Hotel", "Lobby panelling", "2026-09-22", 9800, "2026-10-27", 0],
    [412, "Pell Architects", "Model stand", "2026-09-29", 520, "2026-10-14", 0],
    [413, "Northbank Dental", "Reception desk", "2026-10-02", 3960, null, 0],
    [414, "Halden Build Co.", "Oak staircase, plot 5", "2026-10-06", 4320, null, 0],
    [415, "Greyfield Schools Trust", "Classroom cupboards", "2026-10-09", 3640, "2026-11-10", 0],
    [416, "Ada Okafor", "Fitted wardrobes", "2026-10-14", 2875, null, 0],
    [417, "Northbank Dental", "Waiting room bench", "2026-10-16", 1280, "2026-11-14", 0],
    [418, "Greyfield Schools Trust", "Library shelving, block B", "2026-10-22", 7215, null, 0],
    [419, "Corrie Lane Developments", "Kitchen cabinetry, show home", "2026-10-29", 5460, null, 0],
    [420, "Corrie Lane Developments", "Stair balustrade", "2026-10-30", 3150, "2026-11-27", 0],
    [421, "Pell Architects", "Joinery survey", "2026-11-03", 380, null, 0],
    [422, "Orrin Street Hotel", "Headboards ×22", "2026-11-12", 6930, null, 0],
    [423, "Ada Okafor", "Wardrobe deposit", "2026-11-14", 1000, "2026-11-18", 0],
    [424, "Marsh & Tidy Contractors", "Front door and frame", "2026-11-19", 1840, null, 0],
    [425, "Halden Build Co.", "Oak staircase, plot 6", "2026-11-24", 4320, null, 0],
    [427, "Northbank Dental", "Surgery storage", "2026-12-01", 2260, null, 0],
    [428, "Corrie Lane Developments", "Window boards", "2026-12-03", 1190, null, 0],
    [429, "Greyfield Schools Trust", "Fire doors ×8, west wing", "2026-12-05", 3720, null, 0, true],
    [430, "Pell Architects", "Studio shelving", "2026-12-05", 1650, null, 0, true]
  ];

  var invoices = RAW.map(function (r) {
    return {
      no: r[0], client: r[1], job: r[2], issued: D(r[3]), terms: 30, amount: r[4],
      paidOn: r[5] ? D(r[5]) : null, reminders: r[6], lastReminder: null, draft: !!r[7]
    };
  });
  var nextNo = 431;

  function due(inv) { return addDays(inv.issued, inv.terms); }
  function daysLate(inv) { return diff(due(inv), TODAY); }
  function isOpen(inv) { return !inv.draft && !inv.paidOn; }
  function bucket(inv) {
    var l = daysLate(inv);
    if (l <= 0) return 0;
    if (l <= 30) return 1;
    if (l <= 60) return 2;
    if (l <= 90) return 3;
    return 4;
  }
  function statusKey(inv) {
    if (inv.draft) return "draft";
    if (inv.paidOn) return "paid";
    var b = bucket(inv);
    return b === 0 ? "open" : "late" + b;
  }
  function statusText(inv) {
    if (inv.draft) return "Draft";
    if (inv.paidOn) return "Paid " + fmtDate(inv.paidOn);
    var l = daysLate(inv);
    if (l < 0) return "Due in " + plural(-l, "day");
    if (l === 0) return "Due today";
    return plural(l, "day") + " late";
  }
  function invNo(inv) { return "INV-0" + inv.no; }
  function find(no) { return invoices.filter(function (i) { return i.no === no; })[0]; }

  function lineItems(inv) {
    var mat = Math.round(inv.amount * 0.38 / 5) * 5;
    var lab = Math.round(inv.amount * 0.47 / 5) * 5;
    return [
      ["Timber, ironmongery and finishes", mat],
      ["Workshop labour", lab],
      ["Delivery and fitting on site", inv.amount - mat - lab]
    ];
  }

  var BUCKETS = ["Not yet due", "1 to 30 days late", "31 to 60 days late", "61 to 90 days late", "Over 90 days late"];

  /* ---------------- elements ---------------- */
  var $ = function (id) { return document.getElementById(id); };
  var el = {
    asof: $("asof"), owed: $("owed"), owedSub: $("owedSub"), ladder: $("ladder"),
    filters: $("filters"), search: $("search"), rows: $("rows"), empty: $("empty"),
    chase: $("chase"), recNote: $("recNote"), recChart: $("recChart"),
    drawer: $("drawer"), drawerBody: $("drawerBody"), scrim: $("scrim"), toast: $("toast"),
    newInvoice: $("newInvoice")
  };

  var state = { filter: "unpaid", q: "", sort: "due", dir: 1, active: null };
  var FILTERS = [
    ["unpaid", "Unpaid", isOpen],
    ["late", "Late", function (i) { return isOpen(i) && daysLate(i) > 0; }],
    ["paid", "Paid", function (i) { return !!i.paidOn; }],
    ["draft", "Drafts", function (i) { return i.draft; }],
    ["all", "All", function () { return true; }]
  ];

  el.asof.textContent = "Receivables as of " + TODAY.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  /* ---------------- hero ---------------- */
  function renderHero() {
    var open = invoices.filter(isOpen);
    var total = sum(open);
    var old = open.filter(function (i) { return daysLate(i) > 60; });
    var oldTotal = sum(old);
    var late = open.filter(function (i) { return daysLate(i) > 0; });

    el.owed.innerHTML = "<b>" + money(total) + "</b> is owed to the workshop across " + plural(open.length, "invoice") + ".";
    if (!open.length) {
      el.owedSub.textContent = "Every sent invoice has been paid.";
    } else if (old.length) {
      var names = unique(old.slice().sort(function (a, b) { return b.amount - a.amount; }).map(function (i) { return i.client; }));
      el.owedSub.innerHTML = money(sum(late)) + " of that is past its due date, and <strong>" + money(oldTotal) +
        "</strong> has been waiting more than 60 days, mostly from " + esc(listJoin(names.slice(0, 2))) + ".";
    } else if (late.length) {
      el.owedSub.textContent = money(sum(late)) + " of that is past its due date. Nothing is more than 60 days late.";
    } else {
      el.owedSub.textContent = "Nothing is past its due date.";
    }
  }
  function sum(list) { return list.reduce(function (s, i) { return s + i.amount; }, 0); }
  function unique(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function listJoin(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }

  /* ---------------- the aging ladder ---------------- */
  function renderLadder(animate) {
    var open = invoices.filter(isOpen);
    var cols = [[], [], [], [], []];
    open.forEach(function (i) { cols[bucket(i)].push(i); });
    cols.forEach(function (c) { c.sort(function (a, b) { return a.issued - b.issued; }); });

    var h = parseFloat(getComputedStyle(el.ladder).getPropertyValue("--h")) || 260;
    var gap = 3;
    var maxTotal = Math.max.apply(null, cols.map(function (c) { return sum(c) + c.length * 40; }).concat([1]));
    var scale = (h - 8) / maxTotal;

    el.ladder.innerHTML = cols.map(function (c, b) {
      var slips = c.map(function (inv, k) {
        var px = Math.max(7, Math.round(inv.amount * scale) - gap);
        var label = invNo(inv) + ", " + inv.client + ", " + money(inv.amount) + ", " + statusText(inv);
        return '<button type="button" class="slip' + (px < 22 ? " is-short" : "") + (state.active === inv.no ? " is-active" : "") +
          '" data-b="' + b + '" data-no="' + inv.no + '" style="height:' + px + "px;transition-delay:" + (animate ? (b * 70 + k * 45) : 0) + 'ms" aria-label="' + esc(label) + '">' +
          '<span>' + esc(inv.client) + '</span><span class="slip-amt">' + compact(inv.amount) + "</span></button>";
      }).join("");
      return '<div class="rung" data-b="' + b + '">' +
        '<div class="rung-stack">' + slips + "</div>" +
        '<div class="rung-foot"><p class="rung-label">' + BUCKETS[b] + "</p>" +
        '<p class="rung-total">' + money(sum(c)) + "</p>" +
        '<p class="rung-count">' + (c.length ? plural(c.length, "invoice") : "None") + "</p></div></div>";
    }).join("");

    if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.ladder.classList.add("is-loading");
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.ladder.classList.remove("is-loading"); }); });
    }
  }

  el.ladder.addEventListener("click", function (e) {
    var s = e.target.closest(".slip");
    if (s) openInvoice(+s.dataset.no, s);
  });

  /* ---------------- ledger ---------------- */
  function renderFilters() {
    el.filters.innerHTML = FILTERS.map(function (f) {
      var n = invoices.filter(f[2]).length;
      var on = state.filter === f[0];
      return '<button type="button" role="radio" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-f="' + f[0] + '">' +
        f[1] + '<span class="n">' + n + "</span></button>";
    }).join("");
  }
  el.filters.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    state.filter = b.dataset.f;
    renderFilters(); renderRows();
    el.filters.querySelector('[data-f="' + state.filter + '"]').focus();
  });
  el.filters.addEventListener("keydown", function (e) {
    if (["ArrowRight", "ArrowLeft"].indexOf(e.key) < 0) return;
    var i = FILTERS.map(function (f) { return f[0]; }).indexOf(state.filter);
    i = (i + (e.key === "ArrowRight" ? 1 : -1) + FILTERS.length) % FILTERS.length;
    state.filter = FILTERS[i][0];
    renderFilters(); renderRows();
    el.filters.querySelector('[data-f="' + state.filter + '"]').focus();
    e.preventDefault();
  });
  el.search.addEventListener("input", function () { state.q = el.search.value.trim().toLowerCase(); renderRows(); });

  var SORTERS = {
    no: function (i) { return i.no; },
    client: function (i) { return i.client.toLowerCase(); },
    issued: function (i) { return +i.issued; },
    due: function (i) { return +due(i); },
    amount: function (i) { return i.amount; },
    status: function (i) { return i.draft ? 9e9 : i.paidOn ? 8e9 : -daysLate(i); }
  };
  document.querySelectorAll("th button").forEach(function (b) {
    b.addEventListener("click", function () {
      var k = b.dataset.sort;
      if (state.sort === k) state.dir = -state.dir; else { state.sort = k; state.dir = k === "amount" ? -1 : 1; }
      renderRows();
    });
  });

  function renderRows() {
    var f = FILTERS.filter(function (x) { return x[0] === state.filter; })[0][2];
    var q = state.q;
    var list = invoices.filter(f).filter(function (i) {
      return !q || (invNo(i) + " " + i.client + " " + i.job).toLowerCase().indexOf(q) >= 0;
    });
    var key = SORTERS[state.sort];
    list.sort(function (a, b) { var x = key(a), y = key(b); return (x > y ? 1 : x < y ? -1 : 0) * state.dir; });

    document.querySelectorAll("th").forEach(function (th) {
      var k = th.querySelector("button").dataset.sort;
      if (k === state.sort) th.setAttribute("aria-sort", state.dir > 0 ? "ascending" : "descending");
      else th.removeAttribute("aria-sort");
    });

    el.rows.innerHTML = list.map(function (i) {
      return '<tr data-no="' + i.no + '"' + (state.active === i.no ? ' class="is-active"' : "") + ">" +
        '<td><button type="button" class="inv-no">' + invNo(i) + "</button></td>" +
        "<td>" + esc(i.client) + '<span class="job">' + esc(i.job) + "</span></td>" +
        "<td>" + fmtDate(i.issued) + "</td>" +
        "<td>" + (i.draft ? '<span class="muted">Not sent</span>' : fmtDate(due(i))) + "</td>" +
        '<td class="num amt">' + money(i.amount) + "</td>" +
        '<td><span class="status" data-s="' + statusKey(i) + '">' + statusText(i) + "</span></td></tr>";
    }).join("");

    el.empty.hidden = list.length > 0;
    if (!list.length) {
      if (q) {
        el.empty.innerHTML = "No invoices match “" + esc(el.search.value.trim()) + "”." +
          '<button type="button" class="btn btn-small" id="clearSearch">Clear search</button>';
        $("clearSearch").onclick = function () { el.search.value = ""; state.q = ""; renderRows(); el.search.focus(); };
      } else if (state.filter === "draft") {
        el.empty.textContent = "No drafts. Invoices you start but don’t send will wait here.";
      } else if (state.filter === "late") {
        el.empty.textContent = "Nothing is late. Every unpaid invoice is still within its terms.";
      } else {
        el.empty.textContent = "No invoices here yet.";
      }
    }
  }
  el.rows.addEventListener("click", function (e) {
    var tr = e.target.closest("tr");
    if (tr) openInvoice(+tr.dataset.no, tr.querySelector(".inv-no"));
  });

  /* ---------------- chase next ---------------- */
  function renderChase() {
    var late = invoices.filter(function (i) { return isOpen(i) && daysLate(i) > 0; });
    late.sort(function (a, b) { return b.amount * daysLate(b) - a.amount * daysLate(a); });
    var top = late.slice(0, 5);
    if (!top.length) {
      el.chase.innerHTML = '<li class="chase-empty">Nobody to chase. Every unpaid invoice is within its terms.</li>';
      return;
    }
    el.chase.innerHTML = top.map(function (i) {
      var sentToday = i.lastReminder && +i.lastReminder === +TODAY;
      var hist = sentToday ? "Reminder sent today" :
        i.reminders ? plural(i.reminders, "reminder") + " sent so far" : "No reminders sent yet";
      return "<li>" +
        '<span class="who">' + esc(i.client) + "</span>" +
        '<span class="owe">' + money(i.amount) + "</span>" +
        '<span class="meta">' + invNo(i) + ', <span class="late">' + plural(daysLate(i), "day") + " late</span></span>" +
        '<div class="act">' +
        (sentToday
          ? '<button type="button" class="btn btn-small" disabled>Reminder sent</button>'
          : '<button type="button" class="btn btn-small" data-remind="' + i.no + '">Send reminder</button>') +
        '<span class="reminded">' + hist + "</span></div></li>";
    }).join("");
  }
  el.chase.addEventListener("click", function (e) {
    var b = e.target.closest("[data-remind]");
    if (b) remind(+b.dataset.remind);
  });

  /* ---------------- money in ---------------- */
  function renderReceived() {
    var weeks = 8;
    var end = TODAY; // Sunday
    var starts = [];
    for (var w = weeks - 1; w >= 0; w--) starts.push(addDays(end, -6 - 7 * w));
    var totals = starts.map(function (s) {
      var e = addDays(s, 7);
      return sum(invoices.filter(function (i) { return i.paidOn && i.paidOn >= s && i.paidOn < e; }));
    });
    var all = totals.reduce(function (a, b) { return a + b; }, 0);
    el.recNote.textContent = money(all) + " paid in over the last 8 weeks.";

    var W = 320, H = 150, top = 18, bottom = 22, gap = 8;
    var bw = (W - gap * (weeks - 1)) / weeks;
    var max = Math.max.apply(null, totals.concat([1]));
    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Payments received per week for the last 8 weeks">';
    totals.forEach(function (t, k) {
      var x = k * (bw + gap);
      var bh = t ? Math.max(3, (H - top - bottom) * t / max) : 0;
      var y = H - bottom - bh;
      var last = k === weeks - 1;
      svg += "<g><title>Week of " + fmtDate(starts[k]) + ": " + money(t) + "</title>";
      if (bh) svg += '<rect class="bar" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="1.5"/>';
      svg += '<text class="val" x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle">' + (t ? compact(t) : "–") + "</text>";
      if ((k % 2 === 0 && k < weeks - 2) || last) {
        svg += '<text class="wk" x="' + (last ? x + bw : x + bw / 2).toFixed(1) + '" y="' + (H - 5) + '" text-anchor="' + (last ? "end" : "middle") + '">' + (last ? "This week" : fmtDate(starts[k])) + "</text>";
      }
      svg += "</g>";
    });
    svg += '<line class="base" x1="0" x2="' + W + '" y1="' + (H - bottom) + '" y2="' + (H - bottom) + '"/></svg>';
    el.recChart.innerHTML = svg;
  }

  /* ---------------- drawer ---------------- */
  var lastFocus = null;
  var closeIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

  function showDrawer(html, opener) {
    var wasHidden = el.drawer.hidden;
    lastFocus = opener || document.activeElement;
    el.drawerBody.innerHTML = html;
    el.drawer.hidden = false; el.scrim.hidden = false;
    if (wasHidden) {
      el.drawer.classList.add("is-hidden");
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.drawer.classList.remove("is-hidden"); }); });
    }
    var first = el.drawer.querySelector("[autofocus]") || el.drawer.querySelector(".d-close");
    first.focus();
  }
  function closeDrawer() {
    if (el.drawer.hidden) return;
    el.drawer.hidden = true; el.scrim.hidden = true;
    state.active = null;
    markActive();
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }
  el.scrim.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) {
    if (el.drawer.hidden) return;
    if (e.key === "Escape") closeDrawer();
    if (e.key === "Tab") {
      var f = el.drawer.querySelectorAll("button:not([disabled]), input, select, [tabindex]:not([tabindex='-1'])");
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); }
    }
  });

  function markActive() {
    document.querySelectorAll(".slip.is-active, tr.is-active").forEach(function (n) { n.classList.remove("is-active"); });
    if (state.active == null) return;
    document.querySelectorAll('[data-no="' + state.active + '"]').forEach(function (n) { n.classList.add("is-active"); });
  }

  function openInvoice(no, opener) {
    var i = find(no);
    state.active = no;
    markActive();
    var items = lineItems(i);
    var facts = [
      ["Client", esc(i.client)],
      ["Send to", esc(CLIENTS[i.client] || "")],
      ["Issued", fmtDate(i.issued, true)],
      ["Terms", i.terms + " days"],
      ["Due", i.draft ? "30 days after sending" : fmtDate(due(i), true)]
    ];
    if (i.paidOn) facts.push(["Paid", fmtDate(i.paidOn, true)]);
    if (isOpen(i)) facts.push(["Reminders", i.reminders ? plural(i.reminders, "reminder") + (i.lastReminder ? ", last one today" : "") : "None sent"]);

    var actions = "";
    if (i.draft) {
      actions = '<button type="button" class="btn btn-primary" data-act="send">Send invoice</button>' +
        '<button type="button" class="btn" data-act="discard">Delete draft</button>';
    } else if (isOpen(i)) {
      var sentToday = i.lastReminder && +i.lastReminder === +TODAY;
      actions = '<button type="button" class="btn btn-primary" data-act="paid">Mark as paid</button>' +
        (sentToday ? '<button type="button" class="btn" disabled>Reminder sent</button>'
                   : '<button type="button" class="btn" data-act="remind">Send reminder</button>');
    }

    showDrawer(
      '<div class="d-top"><div><p class="d-no">' + invNo(i) + '</p><h2 class="d-title" id="drawerTitle">' + esc(i.client) + "</h2>" +
      '<p class="d-job">' + esc(i.job) + "</p></div>" +
      '<button type="button" class="d-close" aria-label="Close">' + closeIcon + "</button></div>" +
      '<p class="d-amount">' + money(i.amount) + "</p>" +
      '<p class="d-status"><span class="status" data-s="' + statusKey(i) + '">' + statusText(i) + "</span></p>" +
      '<dl class="d-facts">' + facts.map(function (f) { return "<dt>" + f[0] + "</dt><dd>" + f[1] + "</dd>"; }).join("") + "</dl>" +
      '<table class="d-lines"><tbody>' +
      items.map(function (l) { return "<tr><td>" + l[0] + '</td><td class="num">' + money(l[1]) + "</td></tr>"; }).join("") +
      '<tr class="total"><td>Total</td><td class="num">' + money(i.amount) + "</td></tr></tbody></table>" +
      (actions ? '<div class="d-actions">' + actions + "</div>" : ""),
      opener
    );

    el.drawerBody.querySelector(".d-close").onclick = closeDrawer;
    el.drawerBody.querySelectorAll("[data-act]").forEach(function (b) {
      b.onclick = function () {
        var a = b.dataset.act;
        if (a === "paid") markPaid(no);
        if (a === "remind") { remind(no); openInvoice(no, lastFocus); }
        if (a === "send") sendDraft(no);
        if (a === "discard") discardDraft(no);
      };
    });
  }

  /* ---------------- actions ---------------- */
  function remind(no) {
    var i = find(no);
    i.reminders += 1; i.lastReminder = TODAY;
    renderChase();
    toast("Reminder sent to " + i.client + " for " + invNo(i));
  }

  function markPaid(no) {
    var i = find(no);
    var slip = el.ladder.querySelector('.slip[data-no="' + no + '"]');
    closeDrawer();
    var finish = function () {
      i.paidOn = TODAY;
      renderAll(false);
      toast("Marked " + invNo(i) + " as paid. " + money(i.amount) + " added to this week.");
    };
    if (slip && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      slip.style.transitionDelay = "0ms";
      slip.classList.add("is-leaving");
      setTimeout(finish, 380);
    } else finish();
  }

  function sendDraft(no) {
    var i = find(no);
    i.draft = false; i.issued = TODAY;
    closeDrawer();
    renderAll(false);
    toast("Sent " + invNo(i) + " to " + (CLIENTS[i.client] || i.client));
  }

  function discardDraft(no) {
    var i = find(no);
    invoices = invoices.filter(function (x) { return x.no !== no; });
    closeDrawer();
    renderAll(false);
    toast("Deleted draft " + invNo(i));
  }

  function newInvoiceForm() {
    var opts = Object.keys(CLIENTS).sort().map(function (c) { return "<option>" + esc(c) + "</option>"; }).join("");
    showDrawer(
      '<div class="d-top"><div><p class="d-no">INV-0' + nextNo + '</p><h2 class="d-title" id="drawerTitle">New invoice</h2></div>' +
      '<button type="button" class="d-close" aria-label="Close">' + closeIcon + "</button></div>" +
      '<form class="form" id="nf" novalidate>' +
      '<div class="field"><label for="nfClient">Client</label><select id="nfClient" autofocus>' + opts + "</select></div>" +
      '<div class="field"><label for="nfJob">Job</label><input id="nfJob" placeholder="For example, oak staircase, plot 7"><p class="err" id="nfJobErr" hidden>Add a job so the client knows what this invoice covers.</p></div>' +
      '<div class="field-row">' +
      '<div class="field"><label for="nfAmt">Amount (£)</label><input id="nfAmt" inputmode="decimal" placeholder="0"><p class="err" id="nfAmtErr" hidden>Enter an amount above £0.</p></div>' +
      '<div class="field"><label for="nfTerms">Payment terms</label><select id="nfTerms"><option value="14">14 days</option><option value="30" selected>30 days</option><option value="60">60 days</option></select></div>' +
      "</div>" +
      '<p class="form-hint">Save it as a draft to check later, or send it now to the client’s accounts address.</p>' +
      '<div class="d-actions"><button type="submit" class="btn btn-primary" data-mode="send">Send invoice</button><button type="submit" class="btn" data-mode="draft">Save draft</button></div>' +
      "</form>",
      el.newInvoice
    );
    el.drawerBody.querySelector(".d-close").onclick = closeDrawer;
    var form = $("nf"), mode = "send";
    form.querySelectorAll("[data-mode]").forEach(function (b) { b.onclick = function () { mode = b.dataset.mode; }; });
    form.onsubmit = function (e) {
      e.preventDefault();
      var job = $("nfJob").value.trim();
      var amt = Math.round(parseFloat($("nfAmt").value.replace(/[£,\s]/g, "")));
      $("nfJobErr").hidden = !!job;
      $("nfAmtErr").hidden = amt > 0;
      if (!job) { $("nfJob").focus(); return; }
      if (!(amt > 0)) { $("nfAmt").focus(); return; }
      var inv = {
        no: nextNo++, client: $("nfClient").value, job: job, issued: TODAY, terms: +$("nfTerms").value,
        amount: amt, paidOn: null, reminders: 0, lastReminder: null, draft: mode === "draft"
      };
      invoices.push(inv);
      closeDrawer();
      renderAll(false);
      toast(inv.draft ? "Saved draft " + invNo(inv) : "Sent " + invNo(inv) + " to " + CLIENTS[inv.client]);
    };
  }
  el.newInvoice.addEventListener("click", newInvoiceForm);

  /* ---------------- toast ---------------- */
  var toastTimer;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.remove("is-on"); }, 3200);
  }

  /* ---------------- go ---------------- */
  function renderAll(animate) {
    renderHero(); renderLadder(animate); renderFilters(); renderRows(); renderChase(); renderReceived();
  }
  renderAll(true);

  var resizeT;
  window.addEventListener("resize", function () { clearTimeout(resizeT); resizeT = setTimeout(function () { renderLadder(false); }, 150); });
})();
