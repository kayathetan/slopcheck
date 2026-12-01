(function () {
  // ----- Swatch ring -----
  var shades = [
    { code: "4.0", name: "Espresso", c1: "#2a1d18", c2: "#4a362c",
      body: "A rich natural brown for levels 3–5. Covers grey softly and fades evenly. Global colour from $165." },
    { code: "5.35", name: "Chestnut", c1: "#4b2a1b", c2: "#7a4a2e",
      body: "Warm brown with a gold-red sheen. Suits olive and warm skin. Global colour from $165." },
    { code: "6.43", name: "Copper gold", c1: "#7a3a1c", c2: "#c4703a",
      body: "Our most-asked-for red. Needs a gloss every 6–8 weeks to stay bright. Global colour from $165, plus toner." },
    { code: "7.3", name: "Honey", c1: "#8a6232", c2: "#c49a5c",
      body: "Golden dark blonde, lovely as balayage through brown hair. Balayage from $320." },
    { code: "8.1", name: "Ash", c1: "#8c8a80", c2: "#bdb8a8",
      body: "Cool, smoky blonde that cancels brass. Usually done as foils with a toner. Half head from $210." },
    { code: "9.31", name: "Sand", c1: "#b59d70", c2: "#e1cea4",
      body: "Soft beige blonde that grows out gently. Good first step for lightening. Half head from $210." },
    { code: "10.2", name: "Pearl", c1: "#c9c2c4", c2: "#efe9ea",
      body: "Very light, cool blonde with a violet tone. Needs pre-lightening and a bond treatment. Full head from $280." },
    { code: "V", name: "Violet toner", c1: "#5b3f99", c2: "#9c86c9",
      body: "A semi-permanent tone over pre-lightened hair. Lasts 4–6 washes. Toner $55 with any colour service." }
  ];

  var ring = document.querySelector(".ring");
  var hint = document.getElementById("readout-hint");
  var readout = document.getElementById("readout");
  var nameEl = document.getElementById("readout-name");
  var bodyEl = document.getElementById("readout-body");
  var chip = document.getElementById("readout-chip");

  if (ring) {
    var spread = 64; // total degrees of the fan
    var n = shades.length;
    var buttons = shades.map(function (s, i) {
      var r = -spread / 2 + (spread / (n - 1)) * i;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "tress";
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", s.code + " " + s.name);
      b.style.setProperty("--r", r.toFixed(2) + "deg");
      b.style.setProperty("--i", i);
      b.style.setProperty("--c1", s.c1);
      b.style.setProperty("--c2", s.c2);
      b.innerHTML = '<span class="tab" aria-hidden="true">' + s.code + '</span><span class="hair" aria-hidden="true"></span>';
      b.addEventListener("click", function () { select(i); });
      ring.appendChild(b);
      return b;
    });

    function select(i) {
      var s = shades[i];
      buttons.forEach(function (b, j) { b.setAttribute("aria-pressed", String(i === j)); });
      hint.hidden = true;
      readout.hidden = false;
      nameEl.textContent = s.code + " " + s.name;
      bodyEl.textContent = s.body;
      chip.style.setProperty("--chip", s.c2);
      var notes = document.getElementById("f-notes");
      if (notes) notes.dataset.shade = s.code + " " + s.name;
    }

    // Arrow keys move along the ring
    ring.addEventListener("keydown", function (e) {
      var idx = buttons.indexOf(document.activeElement);
      if (idx < 0) return;
      var next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = Math.min(n - 1, idx + 1);
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = Math.max(0, idx - 1);
      if (next !== null) { e.preventDefault(); buttons[next].focus(); select(next); }
    });
  }

  // ----- Today's hours (Melbourne time) -----
  try {
    var dayName = new Intl.DateTimeFormat("en-AU", { weekday: "short", timeZone: "Australia/Melbourne" }).format(new Date());
    var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    var row = document.querySelector('#hours [data-day="' + map[dayName] + '"]');
    if (row) row.classList.add("today");
  } catch (e) { /* older browsers: no highlight */ }

  // ----- Booking form -----
  var form = document.getElementById("book-form");
  if (!form) return;
  var confirmBox = document.getElementById("confirm");
  var notesField = document.getElementById("f-notes");

  // If someone picked a shade, offer it in their notes when they reach the form
  if (notesField) {
    notesField.addEventListener("focus", function () {
      if (notesField.dataset.shade && !notesField.value) {
        notesField.value = "I liked " + notesField.dataset.shade + " from the swatch ring.";
      }
    });
  }

  function check(id, valid) {
    var input = document.getElementById(id);
    var err = document.getElementById(id + "-error");
    input.setAttribute("aria-invalid", String(!valid));
    if (valid) { input.removeAttribute("aria-describedby"); err.hidden = true; }
    else { input.setAttribute("aria-describedby", id + "-error"); err.hidden = false; }
    return valid;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var phone = form.phone.value.replace(/[^\d+]/g, "");
    var okName = check("f-name", name.length > 0);
    var okPhone = check("f-phone", phone.length >= 8);
    if (!okName) { document.getElementById("f-name").focus(); return; }
    if (!okPhone) { document.getElementById("f-phone").focus(); return; }

    var days = Array.prototype.slice.call(form.querySelectorAll('input[name="days"]:checked')).map(function (d) { return d.value; });
    var first = name.split(/\s+/)[0];
    confirmBox.innerHTML = "";
    var p1 = document.createElement("p");
    p1.textContent = "Request sent, " + first + ". We'll text " + form.phone.value.trim() + " with a time for " + form.service.value.toLowerCase() + ".";
    var p2 = document.createElement("p");
    p2.textContent = days.length ? "We'll look at " + days.join(", ") + " first." : "We'll offer the earliest time that's free.";
    confirmBox.appendChild(p1);
    confirmBox.appendChild(p2);
    confirmBox.hidden = false;
    form.querySelector('button[type="submit"]').textContent = "Request another time";
  });
})();
