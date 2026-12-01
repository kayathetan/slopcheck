(function () {
  const $ = (sel) => document.querySelector(sel);
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");

  /* ---------- Quote estimator ---------- */
  const form = $("#quote");
  const property = $("#property");
  const propertyOut = $("#propertyOut");
  const zip = $("#zip");
  const note = $("#quoteNote");

  function estimate() {
    const prop = Number(property.value);
    const liability = Number(form.querySelector('input[name="liability"]:checked').value);
    const deductible = Number(form.querySelector('input[name="deductible"]:checked').value);

    let monthly = 4 + (prop / 1000) * 0.3;
    monthly += { 100000: 0, 300000: 1.5, 500000: 3 }[liability];
    monthly *= { 250: 1.15, 500: 1, 1000: 0.88 }[deductible];

    // Light regional nudge so the ZIP field does something visible.
    if (/^\d{5}$/.test(zip.value)) {
      const first = Number(zip.value[0]);
      const factor = [1.08, 1.05, 1.12, 1.18, 0.95, 0.92, 1.0, 1.22, 0.97, 1.06][first];
      monthly *= factor;
    }

    const yearly = monthly * 12 * 0.95;
    propertyOut.textContent = money(prop);
    $("#priceMonthly").textContent = money(monthly);
    $("#priceYearly").textContent = "or " + money(yearly) + "/yr paid upfront";
  }

  form.addEventListener("input", estimate);
  zip.addEventListener("input", () => {
    zip.value = zip.value.replace(/\D/g, "").slice(0, 5);
    zip.classList.remove("invalid");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!/^\d{5}$/.test(zip.value)) {
      zip.classList.add("invalid");
      zip.focus();
      note.textContent = "Enter a 5-digit ZIP code so we can check availability in your area.";
      return;
    }
    note.textContent = "Thanks — this is a demo page, so there's no checkout. In the real thing, you'd see your exact price for " + zip.value + " next.";
  });

  /* ---------- Belongings tally ---------- */
  const ITEMS = [
    ["Sofa", 1200], ["Bed & mattress", 1500], ["Dresser & nightstands", 800],
    ["Dining table & chairs", 700], ["TV", 650], ["Laptop", 1400],
    ["Phone", 900], ["Clothes & shoes", 4000], ["Kitchen stuff", 1500],
    ["Bike", 900], ["Desk & office chair", 600], ["Rugs & lamps", 700],
    ["Bedding & towels", 600], ["Books & records", 800], ["Game console", 550],
    ["Camera gear", 1800], ["Musical instrument", 1200], ["Jewelry & watches", 1500],
  ];
  const DEFAULTS = new Set(["Sofa", "Bed & mattress", "Laptop", "Phone", "Clothes & shoes", "Kitchen stuff", "Bedding & towels"]);

  const list = $("#tallyList");
  ITEMS.forEach(([name, price], i) => {
    const label = document.createElement("label");
    label.className = "item";
    label.innerHTML =
      '<input type="checkbox" data-i="' + i + '"' + (DEFAULTS.has(name) ? " checked" : "") + ">" +
      "<span>" + name + "<em>" + money(price) + "</em></span>";
    list.appendChild(label);
  });

  const lines = $("#receiptLines");
  let suggested = 10000;

  function tally() {
    const picked = [...list.querySelectorAll("input:checked")].map((el) => ITEMS[el.dataset.i]);
    const total = picked.reduce((s, [, p]) => s + p, 0);

    lines.innerHTML = picked.length
      ? picked.map(([n, p]) => "<li><span>" + n + "</span><span>" + money(p) + "</span></li>").join("")
      : '<li class="empty">Nothing ticked yet</li>';

    // Round up to the next slider step, with a 10% cushion for the small stuff you forgot.
    suggested = Math.min(100000, Math.max(10000, Math.ceil((total * 1.1) / 5000) * 5000));
    $("#tallyTotal").textContent = money(total);
    $("#tallySuggest").textContent = money(suggested);
  }

  list.addEventListener("change", tally);
  $("#useTally").addEventListener("click", () => {
    property.value = suggested;
    estimate();
    $("#quote").scrollIntoView({ behavior: "smooth", block: "center" });
  });

  tally();
  estimate();
})();
