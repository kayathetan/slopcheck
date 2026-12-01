(function () {
  var DAYS = 30;
  var $ = function (id) { return document.getElementById(id); };
  var fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  var inputs = { pay: $("pay"), rent: $("rent"), bills: $("bills"), save: $("save") };
  var hero = document.querySelector(".hero");
  var headline = $("headline");
  var subline = $("subline");
  var lastText = "";

  function num(el) {
    var v = parseFloat(el.value);
    return isFinite(v) && v > 0 ? v : 0;
  }

  function setSeg(id, value, total) {
    var el = $(id);
    var pct = total > 0 ? (value / total) * 100 : 0;
    el.style.flexBasis = pct + "%";
    el.classList.toggle("empty", pct === 0);
  }

  function update() {
    var pay = num(inputs.pay);
    var rent = num(inputs.rent);
    var bills = num(inputs.bills);
    var save = num(inputs.save);
    var committed = rent + bills + save;
    var free = pay - committed;

    $("save-out").textContent = fmt.format(save);
    $("l-rent").textContent = fmt.format(rent);
    $("l-bills").textContent = fmt.format(bills);
    $("l-save").textContent = fmt.format(save);
    $("l-free").textContent = fmt.format(Math.max(free, 0));

    var total = Math.max(pay, committed);
    setSeg("seg-rent", rent, total);
    setSeg("seg-bills", bills, total);
    setSeg("seg-save", save, total);
    setSeg("seg-free", Math.max(free, 0), total);

    var text;
    if (pay === 0) {
      hero.classList.remove("short");
      headline.innerHTML = 'Enter your pay to see <span class="amt" id="daily">your number</span>.';
      subline.textContent = "Use what lands in your account each month, after tax.";
      text = "empty";
    } else if (free < 0) {
      hero.classList.add("short");
      text = fmt.format(-free);
      headline.innerHTML = 'You’re <span class="amt" id="daily">' + text + "</span> short this month.";
      subline.textContent = save > 0
        ? "Lower your savings for this month, or look at the bills envelope. Stash shows you what to trim first."
        : "Your rent and bills are more than your pay. Stash flags this before payday so you can plan for it.";
    } else {
      hero.classList.remove("short");
      text = fmt.format(Math.floor(free / DAYS));
      headline.innerHTML = 'You can spend <span class="amt" id="daily">' + text + "</span> today.";
      var parts = [];
      if (rent > 0) parts.push(fmt.format(rent) + " rent");
      if (bills > 0) parts.push(fmt.format(bills) + " in bills");
      var covered = parts.length ? "cover " + parts.join(" and ") : "";
      var saving = save > 0 ? "put " + fmt.format(save) + " toward savings" : "";
      var clauses = [covered, saving].filter(Boolean);
      subline.textContent = clauses.length
        ? "And still " + clauses.join(" and ") + " this month."
        : "Nothing committed yet, so the whole paycheck is yours to spend.";
    }

    if (text !== lastText && lastText !== "") {
      var amt = $("daily");
      amt.classList.add("bump");
    }
    lastText = text;
  }

  Object.keys(inputs).forEach(function (k) {
    inputs[k].addEventListener("input", update);
  });

  // Fill the paycheck bar once on load so the split visibly happens.
  update();
  var segs = document.querySelectorAll(".seg");
  var basis = [];
  segs.forEach(function (s, i) { basis[i] = s.style.flexBasis; s.style.flexBasis = "0%"; });
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      segs.forEach(function (s, i) { s.style.flexBasis = basis[i]; });
    });
  });
})();
