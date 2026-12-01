(function () {
  var $ = function (id) { return document.getElementById(id); };
  var balance = $("balance"), bills = $("bills"), days = $("days"), cushion = $("cushion");
  var daysOut = $("daysOut"), cushionOut = $("cushionOut");
  var perDay = $("perDay"), note = $("note"), bar = $("runwayBar");

  var colors = { good: "#2e7d5b", tight: "#c98a12", zero: "#b63f1b" };

  function num(el) {
    var v = parseFloat(el.value);
    return isFinite(v) && v > 0 ? v : 0;
  }

  function money(n) {
    return "$" + Math.floor(n).toLocaleString("en-US");
  }

  function update() {
    var d = Math.max(1, Math.round(num(days)));
    var c = num(cushion);
    var free = num(balance) - num(bills) - c;
    var daily = free > 0 ? free / d : 0;

    daysOut.textContent = d + (d === 1 ? " day" : " days");
    cushionOut.textContent = money(c);
    perDay.textContent = money(daily);

    var state, msg;
    if (free <= 0) {
      state = "zero";
      var short = -free;
      msg = short > c
        ? "Bills are bigger than your balance by " + money(short - c) + ". Runway would flag this now, not on the due date."
        : "Bills are covered, but only by dipping into your cushion. Hold off on extras until payday.";
    } else if (daily < 15) {
      state = "tight";
      msg = "Tight but doable — groceries and transit, skip the takeout this week.";
    } else if (daily < 40) {
      state = "good";
      msg = "That covers groceries and a coffee. You're fine.";
    } else {
      state = "good";
      msg = "Comfortable. Room for dinner out — or move some into savings.";
    }

    perDay.setAttribute("data-state", state);
    note.textContent = msg;
    bar.style.width = Math.min(100, (daily / 60) * 100) + "%";
    bar.style.color = colors[state];
  }

  [balance, bills, days, cushion].forEach(function (el) {
    el.addEventListener("input", update);
  });
  update();

  // Nav border once the page scrolls
  var nav = document.querySelector(".nav");
  function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
