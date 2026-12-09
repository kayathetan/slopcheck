(function () {
  "use strict";

  // Demo data is pinned to a fixed "today" so the figures stay coherent.
  var YEAR = 2026, MONTH = 11; // December
  var TODAY = 7;
  var PAYDAY = 28;
  var DAYS_IN_MONTH = 31;

  var accounts = [
    { id: "current", name: "Current account", sub: "Spending and bills", balance: 1899.62 },
    { id: "savings", name: "Rainy-day savings", sub: "Easy access, 3.9%", balance: 4850.0 },
    { id: "holiday", name: "Holiday pot", sub: "£640 of £1,200 saved", balance: 640.0 },
    { id: "card", name: "Credit card", sub: "Statement due 24 Dec", balance: -318.4 }
  ];

  var bills = [
    { day: 1, name: "Rent", amount: 950.0, from: "current", paid: true },
    { day: 9, name: "Phone", amount: 18.0, from: "current" },
    { day: 15, name: "Council tax", amount: 142.0, from: "current" },
    { day: 18, name: "Electricity", amount: 64.0, from: "current" },
    { day: 20, name: "Gym", amount: 32.0, from: "current" },
    { day: 22, name: "Streaming", amount: 10.99, from: "current" },
    { day: 24, name: "Credit card", amount: 318.4, from: "current" },
    { day: 27, name: "Broadband", amount: 30.0, from: "current" }
  ];

  var categories = [
    { id: "groceries", name: "Groceries", budget: 400 },
    { id: "eating", name: "Eating out", budget: 120 },
    { id: "gifts", name: "Gifts", budget: 250 },
    { id: "transport", name: "Transport", budget: 90 },
    { id: "fun", name: "Going out", budget: 80 },
    { id: "household", name: "Household", budget: 60 },
    { id: "health", name: "Health", budget: 40 }
  ];

  var transactions = [
    { day: 1, cat: "transport", payee: "Bus pass top-up", amount: 30.0 },
    { day: 2, cat: "groceries", payee: "Corner shop", amount: 8.4 },
    { day: 2, cat: "eating", payee: "Thai takeaway", amount: 42.0 },
    { day: 3, cat: "groceries", payee: "Weekly shop", amount: 64.3 },
    { day: 3, cat: "eating", payee: "Coffee", amount: 3.8 },
    { day: 3, cat: "gifts", payee: "Book for Mum", amount: 22.0 },
    { day: 4, cat: "eating", payee: "Pizza with Sam", amount: 38.5 },
    { day: 4, cat: "gifts", payee: "Jumper for Alex", amount: 85.0 },
    { day: 4, cat: "household", payee: "Light bulbs", amount: 12.49 },
    { day: 5, cat: "groceries", payee: "Market veg", amount: 11.2 },
    { day: 5, cat: "eating", payee: "Coffee", amount: 4.2 },
    { day: 5, cat: "transport", payee: "Train to Leeds", amount: 11.6 },
    { day: 5, cat: "fun", payee: "Cinema", amount: 24.0 },
    { day: 6, cat: "groceries", payee: "Weekly shop", amount: 62.3 },
    { day: 6, cat: "eating", payee: "Brunch", amount: 27.0 },
    { day: 6, cat: "gifts", payee: "Secret Santa", amount: 15.0 },
    { day: 6, cat: "fun", payee: "Climbing session", amount: 30.0 },
    { day: 7, cat: "eating", payee: "Office lunch", amount: 23.0 },
    { day: 7, cat: "gifts", payee: "Headphones for Jo", amount: 60.0 }
  ];

  // ---------- helpers ----------
  var gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
  var gbp0 = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });
  function money(n) { return gbp.format(n); }
  function money0(n) { return gbp0.format(n); }
  function date(d) { return new Date(YEAR, MONTH, d); }
  function weekday(d, style) { return date(d).toLocaleDateString("en-GB", { weekday: style || "long" }); }
  function longDate(d) { return weekday(d) + " " + d + " December"; }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function accountName(id) {
    for (var i = 0; i < accounts.length; i++) if (accounts[i].id === id) return accounts[i].name;
    return id;
  }
  function sum(list, key) { return list.reduce(function (a, x) { return a + x[key]; }, 0); }

  // ---------- derived figures ----------
  var current = accounts[0].balance;
  var upcoming = bills.filter(function (b) { return !b.paid && b.day >= TODAY && b.day < PAYDAY; });
  var upcomingTotal = sum(upcoming, "amount");
  var leftToSpend = current - upcomingTotal;
  var daysLeft = PAYDAY - TODAY;
  var perDay = leftToSpend / daysLeft;
  var pace = TODAY / DAYS_IN_MONTH;

  var spendByDay = {};
  transactions.forEach(function (t) { spendByDay[t.day] = (spendByDay[t.day] || 0) + t.amount; });
  var maxDaySpend = Math.max.apply(null, Object.keys(spendByDay).map(function (k) { return spendByDay[k]; }));

  // ---------- hero ----------
  document.getElementById("headline").textContent =
    money0(Math.floor(leftToSpend)) + " to spend before payday";
  document.getElementById("hero-sub").innerHTML =
    "That’s about <strong>" + money0(Math.floor(perDay)) + " a day</strong> for the next " + daysLeft +
    " days, after " + upcoming.length + " bills worth " + money(upcomingTotal) + " come out of your current account.";

  // ---------- runway ----------
  var runway = document.getElementById("runway");
  var detail = document.getElementById("runway-detail");
  var dayButtons = {};
  var billButtons = {};
  var selected = null;

  function billOn(d) { for (var i = 0; i < bills.length; i++) if (bills[i].day === d) return bills[i]; return null; }

  for (var d = 1; d <= DAYS_IN_MONTH; d++) {
    var b = el("button", "day");
    b.type = "button";
    b.dataset.day = d;
    var slot = el("span", "day-slot");
    var bill = billOn(d);
    var parts = [longDate(d)];

    if (d < TODAY) b.classList.add("is-past");
    if (d === TODAY) b.classList.add("is-today");
    if (d === PAYDAY) b.classList.add("is-payday");
    if (date(d).getDay() === 1) b.classList.add("is-label");

    if (spendByDay[d]) {
      var bar = el("span", "day-spend");
      bar.style.setProperty("--h", Math.max(6, (spendByDay[d] / maxDaySpend) * 62) + "%");
      bar.style.setProperty("--i", d);
      slot.appendChild(bar);
      parts.push("spent " + money(spendByDay[d]));
    }
    if (bill) {
      if (bill.paid) b.classList.add("is-paid");
      slot.appendChild(el("span", "day-bill", money0(Math.round(bill.amount)).replace(".00", "")));
      parts.push(bill.name + " " + money(bill.amount) + (bill.paid ? " paid" : " due"));
    }
    if (d === PAYDAY) {
      slot.appendChild(el("span", "day-payday", "Payday"));
      parts.push("payday");
    }
    if (d === TODAY) parts.push("today");

    b.setAttribute("aria-label", parts.join(", "));
    b.appendChild(slot);
    b.appendChild(el("span", "day-num", String(d)));
    b.addEventListener("click", select.bind(null, d));
    b.addEventListener("keydown", onDayKey);
    runway.appendChild(b);
    dayButtons[d] = b;
  }

  function onDayKey(e) {
    var d = Number(e.currentTarget.dataset.day);
    var next = null;
    if (e.key === "ArrowRight") next = Math.min(DAYS_IN_MONTH, d + 1);
    if (e.key === "ArrowLeft") next = Math.max(1, d - 1);
    if (next) { e.preventDefault(); select(next); dayButtons[next].focus(); }
  }

  function describe(d) {
    var bill = billOn(d);
    var spent = spendByDay[d];
    var bits = [];
    if (d === TODAY) bits.push("today");
    if (spent) {
      var n = transactions.filter(function (t) { return t.day === d; }).length;
      bits.push("you spent " + money(spent) + " across " + n + (n === 1 ? " payment" : " payments"));
    } else if (d < TODAY) {
      bits.push("no spending");
    }
    if (bill) {
      bits.push(bill.paid
        ? bill.name + " (" + money(bill.amount) + ") was paid from your " + accountName(bill.from).toLowerCase()
        : bill.name + " (" + money(bill.amount) + ") is due from your " + accountName(bill.from).toLowerCase());
    }
    if (d === PAYDAY) bits.push("your salary arrives");
    if (!bits.length || (bits.length === 1 && d === TODAY)) bits.push("nothing scheduled");
    return longDate(d) + ": " + bits.join(", ") + ".";
  }

  function select(d) {
    if (selected) {
      dayButtons[selected].classList.remove("is-selected");
      dayButtons[selected].setAttribute("aria-pressed", "false");
      if (billButtons[selected]) billButtons[selected].classList.remove("is-selected");
    }
    selected = d;
    dayButtons[d].classList.add("is-selected");
    dayButtons[d].setAttribute("aria-pressed", "true");
    if (billButtons[d]) billButtons[d].classList.add("is-selected");
    detail.textContent = describe(d);
  }

  // ---------- categories ----------
  var catList = document.getElementById("cat-list");
  var totalBudget = sum(categories, "budget");
  var totalSpent = sum(transactions, "amount");
  document.getElementById("cat-note").innerHTML =
    money(totalSpent) + " of " + money0(totalBudget) + " spent. <span class=\"pace-mark\" aria-hidden=\"true\"></span>Where you’d be at an even pace";

  categories.forEach(function (c) {
    var tx = transactions.filter(function (t) { return t.cat === c.id; });
    var spent = sum(tx, "amount");
    var ratio = spent / c.budget;
    var over = spent - c.budget;
    var li = el("li");

    var row = el("button", "cat-row");
    row.type = "button";
    row.setAttribute("aria-expanded", "false");
    row.setAttribute("aria-controls", "tx-" + c.id);

    row.appendChild(el("span", "cat-name", c.name));
    row.appendChild(el("span", "cat-figure", money(spent) + " <span>of " + money0(c.budget) + "</span>"));

    var bar = el("span", "cat-bar");
    bar.setAttribute("aria-hidden", "true");
    var fill = el("span", "cat-fill");
    fill.style.setProperty("--w", Math.min(ratio, 1) * 100 + "%");
    bar.appendChild(fill);
    if (over > 0) {
      var o = el("span", "cat-over");
      o.style.setProperty("--o", Math.min(over / c.budget, 0.25) * 100 + "%");
      bar.appendChild(o);
    }
    var p = el("span", "cat-pace");
    p.style.setProperty("--pace", pace * 100 + "%");
    bar.appendChild(p);
    row.appendChild(bar);

    var status;
    if (over > 0) {
      status = el("span", "cat-status is-over", money(over) + " over budget");
    } else if (spent === 0) {
      status = el("span", "cat-status", "Nothing spent yet");
    } else if (ratio > pace * 1.5) {
      status = el("span", "cat-status", money(c.budget - spent) + " left, spending faster than usual");
    } else {
      status = el("span", "cat-status", money(c.budget - spent) + " left");
    }
    row.appendChild(status);

    var panel = el("div", "cat-tx");
    panel.id = "tx-" + c.id;
    var inner = el("div");
    var ul = el("ul");
    if (!tx.length) {
      ul.appendChild(el("li", "empty", "No payments in " + c.name.toLowerCase() + " this month."));
    } else {
      tx.slice().reverse().forEach(function (t) {
        ul.appendChild(el("li", null,
          "<span><time datetime=\"" + YEAR + "-12-" + String(t.day).padStart(2, "0") + "\">" +
          weekday(t.day, "short") + " " + t.day + "</time>" + t.payee + "</span><span>" + money(t.amount) + "</span>"));
      });
    }
    inner.appendChild(ul);
    panel.appendChild(inner);
    panel.hidden = false;
    panel.setAttribute("inert", "");

    row.addEventListener("click", function () {
      var open = row.getAttribute("aria-expanded") === "true";
      row.setAttribute("aria-expanded", String(!open));
      panel.classList.toggle("is-open", !open);
      if (open) panel.setAttribute("inert", ""); else panel.removeAttribute("inert");
    });

    li.appendChild(row);
    li.appendChild(panel);
    catList.appendChild(li);
  });

  // ---------- accounts ----------
  var accList = document.getElementById("accounts");
  accounts.forEach(function (a) {
    var li = el("li");
    li.appendChild(el("span", "acc-name", a.name + "<span class=\"acc-sub\">" + a.sub + "</span>"));
    li.appendChild(el("span", "acc-bal" + (a.balance < 0 ? " is-neg" : ""), money(a.balance)));
    accList.appendChild(li);
  });
  document.getElementById("net").textContent =
    "Everything together, after the card: " + money(sum(accounts, "balance"));

  // ---------- bills ----------
  var billList = document.getElementById("bills");
  upcoming.forEach(function (bill) {
    var li = el("li");
    var btn = el("button", "bill");
    btn.type = "button";
    btn.setAttribute("aria-label", bill.name + ", " + money(bill.amount) + ", due " + longDate(bill.day) + ". Show on the month.");
    btn.innerHTML =
      "<span class=\"bill-date\">" + bill.day + "<small>" + weekday(bill.day, "short") + "</small></span>" +
      "<span class=\"bill-name\">" + bill.name + "<span class=\"bill-from\">From " + accountName(bill.from).toLowerCase() + "</span></span>" +
      "<span class=\"bill-amt\">" + (bill.day - TODAY <= 3 ? "<mark>" + money(bill.amount) + "</mark>" : money(bill.amount)) + "</span>";
    btn.addEventListener("click", function () { select(bill.day); });
    billButtons[bill.day] = btn;
    li.appendChild(btn);
    billList.appendChild(li);
  });
  document.getElementById("bills-total").innerHTML =
    "<span>Still to pay</span><span>" + money(upcomingTotal) + "</span>";

  select(upcoming.length ? upcoming[0].day : TODAY);
})();
