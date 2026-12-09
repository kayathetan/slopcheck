(function () {
  "use strict";

  // Demo data is pinned to one moment so the "past / now / upcoming" states stay consistent.
  var NOW_MIN = 12 * 60 + 40; // 12:40

  var ROOMS = {
    A: { name: "Studio A", cap: 24 },
    B: { name: "Studio B", cap: 14 },
    H: { name: "Heated room", cap: 20 }
  };

  var INSTRUCTORS = [
    { id: "maya", name: "Maya Okafor", role: "Vinyasa, lead teacher", color: "#4e6b56" },
    { id: "dev", name: "Dev Patel", role: "Flow, Ashtanga", color: "#7a8f5a" },
    { id: "ines", name: "Ines Larsen", role: "Vinyasa, mobility", color: "#5d7f8c" },
    { id: "tom", name: "Tom Reyes", role: "Hot power", color: "#b85c3a" },
    { id: "hana", name: "Hana Mori", role: "Hatha, Yin", color: "#a08a5c" },
    { id: "priya", name: "Priya Shah", role: "Prenatal, restorative", color: "#8a6d8a" }
  ];
  var byId = {};
  INSTRUCTORS.forEach(function (i) { byId[i.id] = i; });

  // start, minutes, class, level, instructor, room, booked, waitlist, checked in (past/now only)
  var TODAY = [
    ["06:30", 60, "Vinyasa Flow", "All levels", "ines", "A", 22, 0, 20],
    ["07:45", 60, "Hot Power", "Intermediate", "tom", "H", 20, 4, 19],
    ["09:30", 75, "Gentle Hatha", "Beginners welcome", "hana", "B", 11, 0, 10],
    ["12:15", 45, "Lunch Express Flow", "All levels", "dev", "A", 16, 0, 15],
    ["16:30", 60, "Prenatal Yoga", "Trimester 2+", "priya", "B", 8, 0, null],
    ["17:45", 60, "Vinyasa Flow", "All levels", "maya", "A", 24, 6, null],
    ["18:00", 75, "Yin", "All levels", "hana", "B", 14, 2, null],
    ["19:15", 60, "Hot Power", "Intermediate", "tom", "H", 17, 0, null],
    ["20:30", 60, "Restorative", "All levels", "priya", "B", 9, 0, null]
  ].map(function (r) {
    var p = r[0].split(":");
    var start = +p[0] * 60 + +p[1];
    var end = start + r[1];
    return {
      time: r[0], start: start, end: end, name: r[2], level: r[3],
      instructor: byId[r[4]], room: ROOMS[r[5]], booked: r[6], waitlist: r[7], checkedIn: r[8],
      state: end <= NOW_MIN ? "past" : start <= NOW_MIN ? "now" : "upcoming"
    };
  });

  // 12 weeks of check-ins vs spots offered; last entry is the week just finished.
  var WEEKS = [
    ["14 Sep", 812, 1090], ["21 Sep", 846, 1090], ["28 Sep", 831, 1090], ["5 Oct", 878, 1112],
    ["12 Oct", 902, 1112], ["19 Oct", 889, 1112], ["26 Oct", 861, 1112], ["2 Nov", 924, 1136],
    ["9 Nov", 951, 1136], ["16 Nov", 938, 1136], ["23 Nov", 897, 1136], ["30 Nov", 967, 1160]
  ];

  // Average fill % by time slot (rows) × day (Mon..Sun). null = no classes scheduled.
  var DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  var SLOTS = ["6–9am", "9–12", "12–2pm", "4–6pm", "6–8pm", "8–9:30pm"];
  var HEAT = [
    [88, 84, 90, 82, 71, null, null],
    [62, 58, 66, 60, 55, 97, 94],
    [69, 74, 71, 76, 52, 81, 73],
    [51, 47, 55, 49, null, 63, 58],
    [98, 96, 99, 95, 72, null, 61],
    [64, 58, 70, 57, null, null, null]
  ];

  var PLANS = [
    { name: "Unlimited monthly", note: "£119 / month", count: 168, delta: +6, color: "#4e6b56" },
    { name: "Annual", note: "£1,150 / year", count: 61, delta: +2, color: "#8faa94" },
    { name: "10-class pack", note: "£140, valid 4 months", count: 94, delta: -3, color: "#d9c7a5" },
    { name: "Student & concession", note: "£79 / month", count: 52, delta: +1, color: "#a08a5c" },
    { name: "Intro 30 days", note: "£45 one-off", count: 37, delta: +3, color: "#b85c3a" }
  ];

  var NUDGES = [
    { who: "Leah Kim", why: "Intro offer ends · 11 classes in 3 weeks", when: "Tomorrow", soon: true },
    { who: "Marcus Bell", why: "Unlimited card declined on renewal", when: "Today", soon: true },
    { who: "Amira Haddad", why: "10-class pack: 1 class left", when: "Wed 9 Dec" },
    { who: "Joe Turner", why: "Hasn't booked in 24 days (Unlimited)", when: "—" },
    { who: "Sofia Greco", why: "Annual renews · asked about freezing", when: "Fri 11 Dec" }
  ];

  // Week grid: instructor -> day index -> list of [time, class, needsCover]
  var WEEK = {
    maya: { 0: [["17:45", "Vinyasa Flow"]], 1: [["07:00", "Vinyasa Flow"], ["18:15", "Vinyasa Flow"]], 3: [["18:15", "Vinyasa Flow"]], 5: [["10:00", "Vinyasa Flow"], ["13:00", "Teacher mentoring"]] },
    dev: { 0: [["12:15", "Lunch Express Flow"]], 2: [["06:30", "Ashtanga Led"], ["12:15", "Lunch Express Flow"]], 4: [["12:15", "Lunch Express Flow"]], 6: [["09:00", "Ashtanga Mysore"]] },
    ines: { 0: [["06:30", "Vinyasa Flow"]], 1: [["12:15", "Mobility"]], 2: [["18:15", "Vinyasa Flow"]], 3: [["06:30", "Vinyasa Flow"]], 4: [["17:30", "Vinyasa Flow", true]], 6: [["11:00", "Vinyasa Flow"]] },
    tom: { 0: [["07:45", "Hot Power"], ["19:15", "Hot Power"]], 1: [["19:15", "Hot Power"]], 3: [["07:45", "Hot Power"], ["19:15", "Hot Power"]], 5: [["09:00", "Hot Power"]] },
    hana: { 0: [["09:30", "Gentle Hatha"], ["18:00", "Yin"]], 2: [["09:30", "Gentle Hatha"]], 3: [["20:00", "Yin"]], 5: [["11:30", "Gentle Hatha"]], 6: [["17:00", "Yin"]] },
    priya: { 0: [["16:30", "Prenatal Yoga"], ["20:30", "Restorative"]], 2: [["16:30", "Prenatal Yoga"], ["20:00", "Restorative"]], 4: [["10:00", "Postnatal"]], 6: [["15:00", "Restorative"]] }
  };
  var WEEK_DATES = [7, 8, 9, 10, 11, 12, 13];
  var TODAY_INDEX = 0;

  // ---------- helpers ----------

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function fmt(n) { return n.toLocaleString("en-GB"); }
  function hhmm(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
  }
  function sum(arr, f) { return arr.reduce(function (a, x) { return a + f(x); }, 0); }

  // ---------- stats ----------

  function renderStats() {
    var done = TODAY.filter(function (c) { return c.state !== "upcoming"; });
    var checkedIn = sum(done, function (c) { return c.checkedIn || 0; });
    var bookedSoFar = sum(done, function (c) { return c.booked; });
    var bookedTotal = sum(TODAY, function (c) { return c.booked; });
    var capTotal = sum(TODAY, function (c) { return c.room.cap; });
    var waitlist = sum(TODAY, function (c) { return c.waitlist; });
    var noShows = bookedSoFar - checkedIn;
    var members = sum(PLANS, function (p) { return p.count; });
    var net = sum(PLANS, function (p) { return p.delta; });
    var last4 = WEEKS.slice(-4);
    var fill4 = Math.round(100 * sum(last4, function (w) { return w[1]; }) / sum(last4, function (w) { return w[2]; }));
    var prev4 = WEEKS.slice(-8, -4);
    var fillPrev = Math.round(100 * sum(prev4, function (w) { return w[1]; }) / sum(prev4, function (w) { return w[2]; }));

    var stats = [
      {
        label: "Checked in today",
        value: checkedIn + "<small>of " + bookedSoFar + " booked so far</small>",
        foot: noShows + " no-shows across " + done.length + " classes"
      },
      {
        label: "Booked for today",
        value: bookedTotal + "<small>/ " + capTotal + " spots</small>",
        foot: waitlist + " people on waitlists"
      },
      {
        label: "Class fill, last 4 weeks",
        value: fill4 + "<small>%</small>",
        foot: '<span class="' + (fill4 >= fillPrev ? "up" : "down") + '">' + (fill4 >= fillPrev ? "+" : "") + (fill4 - fillPrev) + " pts</span> on the 4 weeks before"
      },
      {
        label: "Active memberships",
        value: fmt(members),
        foot: '<span class="' + (net >= 0 ? "up" : "down") + '">' + (net >= 0 ? "+" : "") + net + "</span> net since 1 December"
      }
    ];

    var root = document.getElementById("stats");
    stats.forEach(function (s) {
      root.appendChild(el("div", { class: "stat" },
        '<div class="stat-label">' + s.label + '</div>' +
        '<div class="stat-value">' + s.value + '</div>' +
        '<div class="stat-foot">' + s.foot + '</div>'));
    });
  }

  // ---------- today's classes ----------

  var classFilter = "all";

  function renderClasses() {
    var rows = TODAY.filter(function (c) {
      if (classFilter === "upcoming") return c.state !== "past";
      if (classFilter === "full") return c.booked >= c.room.cap;
      return true;
    });
    var tbody = document.getElementById("class-rows");
    tbody.innerHTML = "";

    if (!rows.length) {
      tbody.appendChild(el("tr", null, '<td colspan="7" class="empty">No classes match this filter.</td>'));
      return;
    }

    rows.forEach(function (c) {
      var full = c.booked >= c.room.cap;
      var pct = Math.min(100, Math.round(100 * c.booked / c.room.cap));
      var status;
      if (c.state === "past") status = '<span class="tag">' + c.checkedIn + " attended</span>";
      else if (c.state === "now") status = '<span class="tag now">In class · ' + c.checkedIn + " in</span>";
      else if (full) status = '<span class="tag full">Full</span>';
      else status = '<span class="tag open">' + (c.room.cap - c.booked) + " spots left</span>";

      var tr = el("tr", { class: c.state });
      tr.innerHTML =
        '<td class="time">' + c.time + "<span>to " + hhmm(c.end) + "</span></td>" +
        '<td class="cname">' + esc(c.name) + "<span>" + esc(c.level) + "</span></td>" +
        "<td>" + esc(c.instructor.name) + "</td>" +
        "<td>" + esc(c.room.name) + "</td>" +
        '<td><div class="fill"><div class="fill-bar" role="img" aria-label="' + pct + '% booked"><i class="' + (full ? "full" : "") + '" style="width:' + pct + '%"></i></div>' +
        '<span class="fill-num">' + c.booked + " / " + c.room.cap + "</span></div></td>" +
        '<td class="num">' + (c.waitlist || "–") + "</td>" +
        "<td>" + status + "</td>";
      tbody.appendChild(tr);
    });
  }

  function initClassFilter() {
    var upcoming = TODAY.filter(function (c) { return c.state === "upcoming"; });
    var next = upcoming[0];
    document.getElementById("today-sub").textContent =
      TODAY.length + " classes · " + upcoming.length + " still to come" +
      (next ? " · next is " + next.name + " at " + next.time : "");

    var buttons = document.querySelectorAll(".seg button");
    Array.prototype.forEach.call(buttons, function (b) {
      b.addEventListener("click", function () {
        classFilter = b.getAttribute("data-filter");
        Array.prototype.forEach.call(buttons, function (x) {
          x.setAttribute("aria-selected", String(x === b));
        });
        renderClasses();
      });
    });
  }

  // ---------- weekly chart ----------

  function renderWeekly() {
    var W = 560, H = 230, padL = 36, padR = 8, padT = 14, padB = 26;
    var max = 1200;
    var innerW = W - padL - padR, innerH = H - padT - padB;
    var step = innerW / WEEKS.length;
    var barW = step * 0.58;
    function y(v) { return padT + innerH * (1 - v / max); }

    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Weekly check-ins for the last 12 weeks, rising from ' +
      WEEKS[0][1] + " to " + WEEKS[WEEKS.length - 1][1] + '">';

    svg += '<g class="grid axis">';
    [0, 300, 600, 900, 1200].forEach(function (t) {
      svg += '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + y(t) + '" y2="' + y(t) + '"/>';
      svg += '<text x="' + (padL - 8) + '" y="' + (y(t) + 4) + '" text-anchor="end">' + (t ? fmt(t) : "0") + "</text>";
    });
    svg += "</g>";

    var capPts = [];
    WEEKS.forEach(function (w, i) {
      var x = padL + i * step + (step - barW) / 2;
      var last = i === WEEKS.length - 1;
      var pct = Math.round(100 * w[1] / w[2]);
      svg += '<rect class="bar' + (last ? " current" : "") + '" x="' + x.toFixed(1) + '" y="' + y(w[1]).toFixed(1) +
        '" width="' + barW.toFixed(1) + '" height="' + (innerH - (y(w[1]) - padT)).toFixed(1) + '" rx="2">' +
        "<title>Week of " + w[0] + ": " + fmt(w[1]) + " check-ins, " + pct + "% of " + fmt(w[2]) + " spots</title></rect>";
      if (last) {
        svg += '<text class="val" x="' + (x + barW / 2).toFixed(1) + '" y="' + (y(w[1]) - 6).toFixed(1) + '" text-anchor="middle">' + fmt(w[1]) + "</text>";
      }
      if (i % 2 === 1 || last) {
        svg += '<g class="axis"><text x="' + (x + barW / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + w[0] + "</text></g>";
      }
      capPts.push([padL + i * step, y(w[2])], [padL + (i + 1) * step, y(w[2])]);
    });
    svg += '<polyline class="cap" points="' + capPts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ") + '"/>';
    svg += "</svg>";

    document.getElementById("weekly-chart").innerHTML = svg;
  }

  // ---------- heatmap ----------

  function heatColor(v) {
    // 50% -> pale, 100% -> sage. Mix in sRGB.
    var t = Math.max(0, Math.min(1, (v - 45) / 55));
    var a = [238, 242, 236], b = [78, 107, 86];
    var c = a.map(function (x, i) { return Math.round(x + (b[i] - x) * t); });
    return "rgb(" + c.join(",") + ")";
  }

  function renderHeatmap() {
    var root = document.getElementById("heatmap");
    var html = "<div></div>";
    DAYS.forEach(function (d, i) {
      html += '<div class="h-col"' + (i === TODAY_INDEX ? ' style="color:var(--sage);font-weight:600"' : "") + ">" + d + "</div>";
    });
    SLOTS.forEach(function (s, r) {
      html += '<div class="h-row">' + s + "</div>";
      HEAT[r].forEach(function (v, c) {
        if (v == null) {
          html += '<div class="cell none" title="' + DAYS[c] + " " + s + ': no classes"></div>';
        } else {
          var dark = v >= 78;
          html += '<div class="cell" style="background:' + heatColor(v) + ";color:" + (dark ? "#fff" : "var(--ink-2)") +
            '" title="' + DAYS[c] + " " + s + ": " + v + '% full on average">' + v + "%</div>";
        }
      });
    });
    root.innerHTML = html;
    root.setAttribute("role", "img");
    root.setAttribute("aria-label", "Heatmap of average class fill. Weekday 6 to 8pm and weekend mornings are close to full; weekday 4 to 6pm is the quietest.");
  }

  // ---------- memberships ----------

  function renderMemberships() {
    var total = sum(PLANS, function (p) { return p.count; });
    document.getElementById("members-sub").textContent =
      fmt(total) + " active · 41% of intro offers converted to a paid plan in the last 90 days";

    var bar = document.getElementById("mix-bar");
    var list = document.getElementById("mix-list");
    bar.setAttribute("role", "img");
    bar.setAttribute("aria-label", PLANS.map(function (p) { return p.name + " " + p.count; }).join(", "));

    PLANS.forEach(function (p) {
      var pct = 100 * p.count / total;
      bar.appendChild(el("span", { style: "width:" + pct + "%;background:" + p.color, title: p.name + ": " + p.count }));
      var cls = p.delta > 0 ? "up" : p.delta < 0 ? "down" : "";
      list.appendChild(el("li", null,
        '<span class="sw" style="background:' + p.color + '"></span>' +
        '<span class="plan">' + esc(p.name) + "<span>" + Math.round(pct) + "% of members</span></span>" +
        '<span class="price">' + esc(p.note) + "</span>" +
        '<span class="delta ' + cls + '">' + (p.delta > 0 ? "+" : "") + p.delta + " this month</span>" +
        '<span class="count">' + p.count + "</span>"));
    });

    var nudges = document.getElementById("nudges");
    NUDGES.forEach(function (n) {
      nudges.appendChild(el("li", null,
        "<div><strong>" + esc(n.who) + '</strong><span class="why">' + esc(n.why) + "</span></div>" +
        '<span class="when' + (n.soon ? " soon" : "") + '">' + esc(n.when) + "</span>"));
    });
  }

  // ---------- instructor week ----------

  function renderWeek(filter) {
    var table = document.getElementById("week-table");
    var head = "<thead><tr><th scope=\"col\">Instructor</th>";
    DAYS.forEach(function (d, i) {
      head += '<th scope="col" class="' + (i === TODAY_INDEX ? "today" : "") + '">' + d + " " + WEEK_DATES[i] + (i === TODAY_INDEX ? " · today" : "") + "</th>";
    });
    head += "</tr></thead>";

    var body = "<tbody>";
    INSTRUCTORS.forEach(function (ins) {
      if (filter !== "all" && filter !== ins.id) return;
      var sched = WEEK[ins.id] || {};
      var count = 0;
      Object.keys(sched).forEach(function (k) { count += sched[k].length; });
      body += '<tr><th scope="row" class="who"><strong>' + esc(ins.name) + "</strong><span>" + count + " classes · " + esc(ins.role) + "</span></th>";
      DAYS.forEach(function (_, d) {
        var items = sched[d] || [];
        body += '<td class="' + (d === TODAY_INDEX ? "today" : "") + '">';
        if (!items.length) body += '<span class="off">Off</span>';
        items.forEach(function (it) {
          body += '<span class="slot' + (it[2] ? " cover" : "") + '" style="--c:' + ins.color + '"><b>' + it[0] + "</b><span>" + esc(it[1]) + "</span></span>";
        });
        body += "</td>";
      });
      body += "</tr>";
    });
    body += "</tbody>";
    table.innerHTML = head + body;
  }

  function initWeek() {
    var select = document.getElementById("instructor-filter");
    INSTRUCTORS.forEach(function (i) {
      select.appendChild(el("option", { value: i.id }, esc(i.name)));
    });
    select.addEventListener("change", function () { renderWeek(select.value); });
    renderWeek("all");

    var covers = [];
    INSTRUCTORS.forEach(function (ins) {
      var s = WEEK[ins.id] || {};
      Object.keys(s).forEach(function (d) {
        s[d].forEach(function (it) {
          if (it[2]) covers.push(it[1] + " on " + DAYS[d] + " " + WEEK_DATES[d] + " at " + it[0] + " (" + ins.name + " is away)");
        });
      });
    });
    document.getElementById("cover-note").innerHTML = covers.length
      ? "<strong>" + covers.length + (covers.length === 1 ? " class needs" : " classes need") + " cover:</strong> " + esc(covers.join("; ")) + "."
      : "Every class this week has a teacher.";
  }

  // ---------- go ----------

  document.getElementById("now-label").textContent = "Front desk open · updated " + hhmm(NOW_MIN);
  renderStats();
  initClassFilter();
  renderClasses();
  renderWeekly();
  renderHeatmap();
  renderMemberships();
  initWeek();
})();
