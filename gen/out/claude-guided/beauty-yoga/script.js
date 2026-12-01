(function () {
  "use strict";

  var CLASSES = {
    foundations: { name: "Foundations", kind: "pilates", mins: 45, cap: 10, level: "Beginners" },
    reformer:    { name: "Reformer pilates", kind: "pilates", mins: 50, cap: 8, level: "After one mat class" },
    mat:         { name: "Mat pilates", kind: "pilates", mins: 55, cap: 14, level: "Open level" },
    vinyasa:     { name: "Vinyasa", kind: "yoga", mins: 60, cap: 14, level: "Open level" },
    yin:         { name: "Yin", kind: "yoga", mins: 75, cap: 14, level: "Open level" },
    natal:       { name: "Pre- and postnatal", kind: "pilates", mins: 50, cap: 8, level: "From 14 weeks" }
  };

  // [time, class, teacher, places already taken]
  var WEEK = [
    { day: "Monday", rows: [
      ["06:45", "reformer", "Ines", 8], ["09:30", "mat", "Freya", 9], ["12:30", "foundations", "Freya", 4],
      ["18:00", "vinyasa", "Tom", 12], ["19:30", "yin", "Mira", 6] ] },
    { day: "Tuesday", rows: [
      ["07:00", "vinyasa", "Tom", 7], ["10:00", "natal", "Mira", 5], ["12:30", "reformer", "Ines", 6],
      ["18:30", "reformer", "Ines", 7], ["19:45", "mat", "Freya", 10] ] },
    { day: "Wednesday", rows: [
      ["06:45", "reformer", "Ines", 5], ["09:30", "foundations", "Freya", 3], ["13:00", "mat", "Freya", 6],
      ["18:00", "reformer", "Ines", 8], ["19:30", "vinyasa", "Tom", 11] ] },
    { day: "Thursday", rows: [
      ["07:00", "mat", "Freya", 8], ["10:00", "natal", "Mira", 7], ["12:30", "vinyasa", "Tom", 5],
      ["18:30", "reformer", "Ines", 8], ["20:00", "yin", "Mira", 9] ] },
    { day: "Friday", rows: [
      ["06:45", "reformer", "Ines", 4], ["09:30", "mat", "Freya", 7], ["12:30", "foundations", "Freya", 2],
      ["17:30", "vinyasa", "Tom", 13] ] },
    { day: "Saturday", rows: [
      ["08:30", "reformer", "Ines", 8], ["09:45", "vinyasa", "Tom", 14], ["11:00", "foundations", "Freya", 6],
      ["12:15", "natal", "Mira", 3] ] },
    { day: "Sunday", rows: [
      ["09:30", "mat", "Freya", 5], ["11:00", "reformer", "Ines", 6], ["16:00", "yin", "Mira", 10] ] }
  ];

  var STORE = "plumbline-bookings";
  var booked = {};
  try { booked = JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { booked = {}; }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(booked)); } catch (e) {} }

  var daysEl = document.getElementById("days");
  var sessionsEl = document.getElementById("sessions");
  var statusEl = document.getElementById("status");
  var kind = "all";

  // Monday-first index for today; dates for this week
  var now = new Date();
  var todayIdx = (now.getDay() + 6) % 7;
  var monday = new Date(now); monday.setDate(now.getDate() - todayIdx);
  var current = todayIdx;

  function endTime(t, mins) {
    var p = t.split(":"), m = +p[0] * 60 + +p[1] + mins;
    return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  }

  WEEK.forEach(function (d, i) {
    var date = new Date(monday); date.setDate(monday.getDate() + i);
    var b = document.createElement("button");
    b.type = "button";
    b.className = "day";
    b.id = "day-" + i;
    b.setAttribute("role", "tab");
    b.setAttribute("aria-controls", "sessions");
    b.setAttribute("aria-label", d.day + " " + date.getDate() + (i === todayIdx ? ", today" : ""));
    b.innerHTML = d.day.slice(0, 3) + "<small>" + (i === todayIdx ? "Today" : date.getDate()) + "</small>";
    b.addEventListener("click", function () { select(i, false); });
    daysEl.appendChild(b);
  });

  daysEl.addEventListener("keydown", function (e) {
    var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    select((current + dir + 7) % 7, true);
  });

  document.querySelectorAll('input[name="kind"]').forEach(function (r) {
    r.addEventListener("change", function () { kind = r.value; render(); });
  });

  function select(i, focus) {
    current = i;
    Array.prototype.forEach.call(daysEl.children, function (b, j) {
      b.setAttribute("aria-selected", j === i ? "true" : "false");
      b.tabIndex = j === i ? 0 : -1;
    });
    sessionsEl.setAttribute("aria-labelledby", "day-" + i);
    if (focus) daysEl.children[i].focus();
    statusEl.textContent = "";
    render();
  }

  function render() {
    var d = WEEK[current];
    var rows = d.rows.filter(function (r) { return kind === "all" || CLASSES[r[1]].kind === kind; });
    sessionsEl.innerHTML = "";

    if (!rows.length) {
      var p = document.createElement("p");
      p.className = "sessions__empty";
      p.textContent = "No " + kind + " classes on " + d.day + ". Try another day, or show everything.";
      sessionsEl.appendChild(p);
      return;
    }

    rows.forEach(function (r) {
      var c = CLASSES[r[1]];
      var key = current + "-" + r[0];
      var mine = booked[key];               // "booked" | "waitlist" | undefined
      var taken = r[3] + (mine === "booked" ? 1 : 0);
      var left = c.cap - taken;
      var full = left <= 0 && mine !== "booked";

      var row = document.createElement("div");
      row.className = "session";

      var spaces;
      if (mine === "booked") spaces = "You’re booked";
      else if (mine === "waitlist") spaces = "You’re on the waitlist";
      else if (full) spaces = "Full";
      else spaces = left === 1 ? "1 place left" : left + " places left";

      var label;
      if (mine === "booked") label = "Booked";
      else if (mine === "waitlist") label = "On waitlist";
      else label = full ? "Join waitlist" : "Book";

      row.innerHTML =
        '<p class="session__time">' + r[0] + "<small>to " + endTime(r[0], c.mins) + "</small></p>" +
        "<div><p class=\"session__name\">" + c.name + "</p>" +
        '<p class="session__detail">With ' + r[2] + ". " + c.level + ".</p></div>" +
        '<div class="session__right"><p class="session__spaces' + (!mine && left <= 2 ? " is-low" : "") + '">' + spaces + "</p></div>";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "book";
      btn.textContent = label;
      btn.setAttribute("aria-pressed", mine ? "true" : "false");
      btn.setAttribute("aria-label", label + ": " + c.name + ", " + d.day + " " + r[0]);
      btn.addEventListener("click", function () {
        var when = c.name + " on " + d.day + " at " + r[0];
        if (mine) {
          delete booked[key];
          statusEl.textContent = (mine === "booked" ? "Cancelled " : "Left the waitlist for ") + when + ".";
        } else if (full) {
          booked[key] = "waitlist";
          statusEl.textContent = "On the waitlist for " + when + ". We’ll email you if a place opens.";
        } else {
          booked[key] = "booked";
          statusEl.textContent = "Booked " + when + ". Arrive ten minutes early.";
        }
        save();
        render();
        var again = sessionsEl.querySelector('[aria-label$="' + d.day + " " + r[0] + '"]');
        if (again) again.focus();
      });
      row.querySelector(".session__right").appendChild(btn);
      sessionsEl.appendChild(row);
    });
  }

  select(current, false);
})();
