// Deterministic sample data so the dashboard looks the same on every load.
(function () {
  let seed = 42;
  const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];

  const customers = [
    "Harbor & Pike Ltd", "Northfield Dental", "Okafor Engineering", "Bluestem Farms",
    "Calder Street Bakery", "Meridian Freight", "Lindqvist Architects", "Two Rivers Clinic",
    "Patel Hardware", "Saltmarsh Brewing", "Greywell School", "Juniper Legal",
    "Ostrander Print", "Fairmount Vets", "Kestrel Logistics", "Moreno & Daughters",
  ];
  const items = [
    ["Monthly bookkeeping", 450], ["Payroll run", 120], ["Quarterly VAT return", 380],
    ["Year-end accounts", 1650], ["Advisory hour", 140], ["Software licence", 60],
    ["Audit support", 900], ["Cash-flow forecast", 520],
  ];
  const terms = [14, 30, 30, 30, 45];

  const today = new Date(2026, 11, 6); // fixed "today" to match the data
  const DAY = 86400000;
  const invoices = [];
  let n = 1001;

  for (let back = 365; back >= 0; back -= 1) {
    const perDay = rand() < 0.55 ? 1 : 0;
    for (let k = 0; k < perDay; k++) {
      const issued = new Date(today.getTime() - back * DAY);
      const term = pick(terms);
      const due = new Date(issued.getTime() + term * DAY);
      const lines = [];
      const count = 1 + Math.floor(rand() * 3);
      for (let i = 0; i < count; i++) {
        const [desc, price] = pick(items);
        const qty = desc === "Advisory hour" ? 1 + Math.floor(rand() * 8) : 1;
        lines.push({ desc, qty, price });
      }
      const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
      const tax = Math.round(subtotal * 0.2 * 100) / 100;
      const amount = subtotal + tax;

      let status, paidOn = null, balance = amount;
      const age = back;
      if (age < 3 && rand() < 0.6) {
        status = "draft";
      } else {
        // Older invoices are more likely to be paid; some pay late.
        const payChance = age > 90 ? 0.96 : age > 45 ? 0.85 : age > 20 ? 0.6 : 0.25;
        if (rand() < payChance) {
          const lag = Math.max(1, Math.round(term * (0.4 + rand() * 1.1)));
          const p = new Date(issued.getTime() + lag * DAY);
          if (p <= today) { status = "paid"; paidOn = p; balance = 0; }
        }
        if (!status) {
          status = due < today ? "overdue" : "sent";
          if (status === "overdue" && rand() < 0.25) balance = Math.round(amount * 0.5 * 100) / 100;
        }
      }

      invoices.push({
        number: "INV-" + n++,
        customer: pick(customers),
        issued, due, paidOn, term, lines, subtotal, tax, amount, balance, status,
      });
    }
  }

  window.DATA = { invoices, today };
})();
