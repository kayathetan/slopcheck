(function () {
  "use strict";

  var money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  var TAX_RATE = 0.08;

  /* ---------- Sticky nav border ---------- */
  var nav = document.querySelector(".nav");
  function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Interactive invoice ---------- */
  var invoice = document.getElementById("invoice");
  var rows = invoice.querySelectorAll("tbody tr");
  var subtotalEl = document.getElementById("subtotal");
  var taxEl = document.getElementById("tax");
  var totalEl = document.getElementById("total");
  var sendBtn = document.getElementById("sendBtn");
  var timeline = document.getElementById("timeline");
  var stamp = document.getElementById("stamp");
  var timers = [];

  function recalc() {
    var subtotal = 0;
    rows.forEach(function (row) {
      var input = row.querySelector("[data-hours]");
      var rate = Number(row.querySelector("[data-rate]").dataset.rate);
      var hours = Math.max(0, Math.min(999, Number(input.value) || 0));
      var amount = hours * rate;
      subtotal += amount;
      row.querySelector("[data-amount]").textContent = money.format(amount);
    });
    var tax = Math.round(subtotal * TAX_RATE * 100) / 100;
    subtotalEl.textContent = money.format(subtotal);
    taxEl.textContent = money.format(tax);
    totalEl.textContent = money.format(subtotal + tax);
    return subtotal + tax;
  }

  function reset() {
    timers.forEach(clearTimeout);
    timers = [];
    timeline.innerHTML = "";
    stamp.classList.remove("is-on");
    sendBtn.disabled = false;
    sendBtn.textContent = "Send invoice";
  }

  function addEvent(when, text, cls) {
    var li = document.createElement("li");
    if (cls) li.className = cls;
    var t = document.createElement("time");
    t.textContent = when;
    li.appendChild(t);
    li.appendChild(document.createTextNode(text));
    timeline.appendChild(li);
  }

  invoice.addEventListener("input", function (e) {
    if (e.target.matches("[data-hours]")) {
      if (sendBtn.disabled) reset();
      recalc();
    }
  });

  sendBtn.addEventListener("click", function () {
    var total = recalc();
    if (total <= 0) {
      reset();
      addEvent("—", "Add some hours before sending.");
      return;
    }
    reset();
    sendBtn.disabled = true;
    sendBtn.textContent = "Sent ✓";

    var steps = [
      [0,    "Dec 01", "Sent to accounts@northfield.example"],
      [700,  "Dec 02", "Opened by client"],
      [1400, "Dec 15", "Due today — gentle reminder sent"],
      [2100, "Dec 18", "3 days late — follow-up sent"],
      [2900, "Dec 19", "Paid " + money.format(total) + " by bank transfer", "is-paid"]
    ];
    steps.forEach(function (s) {
      timers.push(setTimeout(function () {
        addEvent(s[1], s[2], s[3]);
        if (s[3] === "is-paid") {
          stamp.classList.add("is-on");
          sendBtn.disabled = false;
          sendBtn.textContent = "Send it again";
        }
      }, s[0]));
    });
  });

  recalc();

  /* ---------- Pricing toggle ---------- */
  var toggles = document.querySelectorAll(".toggle__opt");
  var prices = document.querySelectorAll("[data-monthly]");
  toggles.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var period = btn.dataset.period;
      toggles.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      prices.forEach(function (p) { p.textContent = p.dataset[period]; });
    });
  });

  /* ---------- Signup form ---------- */
  var form = document.getElementById("signup");
  var email = document.getElementById("email");
  var msg = document.getElementById("signupMsg");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var value = email.value.trim();
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    email.setAttribute("aria-invalid", String(!ok));
    if (!ok) {
      msg.textContent = "That email doesn't look quite right — mind checking it?";
      email.focus();
      return;
    }
    msg.textContent = "You're in. Check " + value + " for a link to set up your first invoice.";
    form.reset();
  });
})();
