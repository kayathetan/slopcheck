(function () {
  "use strict";

  // ---- Timetable data -------------------------------------------------
  // day: 0 = Monday ... 6 = Sunday
  var CLASSES = {
    slow:   { name: "Slow Flow",            type: "yoga",    mins: 60, cap: 18 },
    vin:    { name: "Vinyasa",              type: "yoga",    mins: 60, cap: 18 },
    yin:    { name: "Yin & Restore",        type: "yoga",    mins: 75, cap: 18 },
    rfound: { name: "Reformer Foundations", type: "pilates", mins: 50, cap: 12 },
    rflow:  { name: "Reformer Flow",        type: "pilates", mins: 50, cap: 12 },
    mat:    { name: "Mat Pilates",          type: "pilates", mins: 45, cap: 18 }
  };

  var WEEK = [
    // Monday
    [["06:30","rflow","Theo"],["07:30","vin","Maya"],["12:15","mat","Jonah"],["17:30","rfound","Jonah"],["18:30","vin","Theo"],["19:45","yin","Rosa"]],
    // Tuesday
    [["06:30","vin","Maya"],["07:30","rfound","Jonah"],["12:15","slow","Rosa"],["17:30","rflow","Theo"],["18:30","mat","Jonah"],["19:45","slow","Maya"]],
    // Wednesday
    [["06:30","rflow","Jonah"],["07:30","slow","Maya"],["12:15","rflow","Theo"],["17:30","vin","Maya"],["18:30","rflow","Theo"],["19:45","yin","Rosa"]],
    // Thursday
    [["06:30","vin","Theo"],["07:30","rflow","Jonah"],["12:15","mat","Jonah"],["17:30","rfound","Theo"],["18:30","vin","Maya"],["19:45","yin","Rosa"]],
    // Friday
    [["06:30","rflow","Theo"],["07:30","slow","Maya"],["12:15","rfound","Jonah"],["17:30","vin","Theo"],["18:30","yin","Rosa"]],
    // Saturday
    [["08:00","rflow","Theo"],["09:00","vin","Maya"],["10:15","rfound","Jonah"],["11:15","mat","Jonah"],["16:00","yin","Rosa"]],
    // Sunday
    [["09:00","slow","Maya"],["10:15","rflow","Jonah"],["11:30","mat","Theo"],["17:00","yin","Rosa"]]
  ];

  var TEACHERS = { Maya: "Maya Okafor", Jonah: "Jonah Lindqvist", Rosa: "Rosa Serrano", Theo: "Theo Adeyemi" };
  var DAY_SHORT = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  var DAY_LONG = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

  var STORE_KEY = "linden-bookings";
  var booked = {};
  try { booked = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { booked = {}; }
  function saveBooked() { try { localStorage.setItem(STORE_KEY, JSON.stringify(booked)); } catch (e) {} }

  var now = new Date();
  var todayIdx = (now.getDay() + 6) % 7; // Monday = 0
  var monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - todayIdx);

  function dateFor(dayIdx) {
    return new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + dayIdx);
  }
  function slotDate(dayIdx, time) {
    var d = dateFor(dayIdx);
    var p = time.split(":");
    d.setHours(+p[0], +p[1], 0, 0);
    return d;
  }
  function fmtTime(t) {
    var p = t.split(":"), h = +p[0], m = p[1];
    var suffix = h >= 12 ? "pm" : "am";
    h = h % 12 || 12;
    return h + ":" + m + suffix;
  }
  function endTime(t, mins) {
    var p = t.split(":"), total = +p[0] * 60 + +p[1] + mins;
    var hh = Math.floor(total / 60), mm = total % 60;
    return fmtTime(hh + ":" + (mm < 10 ? "0" : "") + mm);
  }
  // Deterministic "spots taken" so the numbers stay stable between reloads
  function takenFor(key, cap) {
    var h = 0;
    for (var i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
    return Math.min(cap, Math.floor(cap * 0.35) + (h % Math.ceil(cap * 0.75)));
  }

  var activeDay = todayIdx;
  var activeFilter = "all";

  var tabsEl = document.querySelector(".day-tabs");
  var listEl = document.getElementById("schedule-list");

  function renderTabs() {
    tabsEl.innerHTML = "";
    DAY_SHORT.forEach(function (d, i) {
      var b = document.createElement("button");
      b.className = "day-tab";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", i === activeDay ? "true" : "false");
      b.setAttribute("aria-controls", "schedule-list");
      b.tabIndex = i === activeDay ? 0 : -1;
      var date = dateFor(i);
      b.innerHTML = (i === todayIdx ? "Today" : d) + "<small>" + date.getDate() + " " + date.toLocaleString("en-GB", { month: "short" }) + "</small>";
      b.addEventListener("click", function () { activeDay = i; renderTabs(); renderList(); });
      tabsEl.appendChild(b);
    });
  }

  tabsEl.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    activeDay = (activeDay + (e.key === "ArrowRight" ? 1 : 6)) % 7;
    renderTabs(); renderList();
    tabsEl.children[activeDay].focus();
  });

  function renderList() {
    listEl.innerHTML = "";
    var items = WEEK[activeDay].filter(function (s) {
      return activeFilter === "all" || CLASSES[s[1]].type === activeFilter;
    });
    if (!items.length) {
      listEl.innerHTML = '<li class="empty">No ' + activeFilter + " classes on " + DAY_LONG[activeDay] + ".</li>";
      return;
    }
    items.forEach(function (s) {
      var c = CLASSES[s[1]];
      var key = activeDay + "-" + s[0] + "-" + s[1];
      var past = slotDate(activeDay, s[0]) < now;
      var isBooked = !!booked[key];
      var taken = takenFor(key, c.cap) + (isBooked ? 1 : 0);
      var left = Math.max(0, c.cap - taken);

      var li = document.createElement("li");
      li.className = "slot" + (past ? " past" : "");
      li.innerHTML =
        '<div class="slot-time">' + fmtTime(s[0]) + "<small>to " + endTime(s[0], c.mins) + "</small></div>" +
        '<div class="slot-name">' + c.name + '<span class="tag tag-' + c.type + '">' + c.type + "</span></div>" +
        '<div class="slot-teacher">with ' + TEACHERS[s[2]] + "</div>" +
        '<div class="slot-book"></div>';

      var wrap = li.querySelector(".slot-book");
      var btn = document.createElement("button");
      var spots = document.createElement("span");
      spots.className = "spots";

      if (past) {
        btn.textContent = "Finished"; btn.disabled = true;
      } else if (isBooked) {
        btn.textContent = "Booked ✓"; btn.className = "booked";
        btn.setAttribute("aria-label", "Cancel booking for " + c.name + " at " + fmtTime(s[0]));
        spots.textContent = "You're in";
      } else if (left === 0) {
        btn.textContent = "Waitlist";
        spots.textContent = "Full"; spots.classList.add("low");
      } else {
        btn.textContent = "Book";
        btn.setAttribute("aria-label", "Book " + c.name + " at " + fmtTime(s[0]) + " with " + TEACHERS[s[2]]);
        spots.textContent = left + (left === 1 ? " spot" : " spots") + " left";
        if (left <= 3) spots.classList.add("low");
      }

      btn.addEventListener("click", function () {
        if (left === 0 && !isBooked) {
          btn.textContent = "On waitlist"; btn.disabled = true;
          return;
        }
        if (isBooked) delete booked[key]; else booked[key] = 1;
        saveBooked();
        renderList();
      });

      wrap.appendChild(btn);
      if (spots.textContent) wrap.appendChild(spots);
      listEl.appendChild(li);
    });
  }

  document.querySelectorAll(".chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      activeFilter = chip.getAttribute("data-filter");
      document.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("is-active", c === chip); });
      renderList();
    });
  });

  renderTabs();
  renderList();

  // ---- Next class in hero ---------------------------------------------
  (function nextClass() {
    var el = document.getElementById("next-class");
    for (var off = 0; off < 8; off++) {
      var di = (todayIdx + off) % 7;
      var slots = WEEK[di];
      for (var j = 0; j < slots.length; j++) {
        var d = slotDate(di, slots[j][0]);
        if (off >= 7 || di < todayIdx) d.setDate(d.getDate() + 7);
        if (d > now) {
          var when = off === 0 ? "Today" : off === 1 ? "Tomorrow" : DAY_LONG[di];
          el.textContent = CLASSES[slots[j][1]].name + " · " + when + " " + fmtTime(slots[j][0]);
          return;
        }
      }
    }
  })();

  // ---- Header + nav ---------------------------------------------------
  var header = document.querySelector(".site-header");
  window.addEventListener("scroll", function () {
    header.classList.toggle("scrolled", window.scrollY > 8);
  }, { passive: true });

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "Close" : "Menu";
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A" && nav.classList.contains("open")) toggle.click();
  });

  // ---- Form -----------------------------------------------------------
  var form = document.getElementById("book");
  var msg = form.querySelector(".form-msg");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.elements.name, email = form.elements.email;
    var errors = [];
    name.classList.remove("invalid"); email.classList.remove("invalid");
    if (!name.value.trim()) { errors.push("your name"); name.classList.add("invalid"); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { errors.push("a valid email"); email.classList.add("invalid"); }
    if (errors.length) {
      msg.className = "form-msg error";
      msg.textContent = "Please add " + errors.join(" and ") + ".";
      (name.classList.contains("invalid") ? name : email).focus();
      return;
    }
    msg.className = "form-msg ok";
    msg.textContent = "Thanks, " + name.value.trim().split(" ")[0] + " — your free pass is on its way to " + email.value.trim() + ".";
    form.reset();
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
