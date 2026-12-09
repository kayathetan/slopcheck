// Seeded sample data. The same seed always yields the same tickets,
// positioned relative to the current time so the dashboard reads as live.
(function () {
  const MIN = 60e3, HOUR = 3600e3, DAY = 86400e3;

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rand = mulberry32(48211);
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const gauss = () => {
    let u = 0, v = 0;
    while (!u) u = rand();
    while (!v) v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const weighted = (entries) => {
    let r = rand(), acc = 0;
    for (const [k, w] of entries) { acc += w; if (r < acc) return k; }
    return entries[entries.length - 1][0];
  };

  // Anchor to the current minute so reloads within a minute match exactly.
  const now = Math.floor(Date.now() / MIN) * MIN;

  const AGENTS = [
    { id: "a1", name: "Priya Raman", speed: 0.8 },
    { id: "a2", name: "Marcus Bell", speed: 1.0 },
    { id: "a3", name: "Lena Hoffmann", speed: 0.9 },
    { id: "a4", name: "Tomás Ortega", speed: 1.3 },
    { id: "a5", name: "Aiko Sato", speed: 0.85 },
    { id: "a6", name: "Dev Okafor", speed: 1.15 },
  ];

  const PRIORITIES = ["urgent", "high", "normal", "low"];
  // First-response targets, in minutes.
  const SLA_MIN = { urgent: 60, high: 240, normal: 480, low: 1440 };

  const CHANNELS = [["Email", 0.44], ["Chat", 0.31], ["Web form", 0.16], ["Phone", 0.09]];

  const CATEGORIES = {
    Billing: {
      w: 0.24, resolveH: 6,
      subjects: [
        "Charged twice for the March invoice",
        "Need our VAT number on receipts",
        "Refund for unused seats after downgrade",
        "Card declined on annual renewal",
        "Invoice shows the wrong billing address",
        "Switch from monthly to annual billing",
      ],
    },
    Account: {
      w: 0.2, resolveH: 4,
      subjects: [
        "Password reset email never arrives",
        "SSO login loops back to the sign-in page",
        "Transfer workspace ownership to a new admin",
        "Lost the phone with my 2FA codes",
        "Remove a former employee's access",
        "Merge two accounts under one email",
      ],
    },
    Bug: {
      w: 0.22, resolveH: 38,
      subjects: [
        "CSV export drops the last row",
        "Dashboard stays blank in Safari 18",
        "Webhook retries fire twice",
        "Scheduled report uses the wrong timezone",
        "Attachments over 10 MB fail silently",
        "Search returns archived projects",
      ],
    },
    "How-to": {
      w: 0.24, resolveH: 3,
      subjects: [
        "How do I bulk-import contacts?",
        "Setting up a custom domain",
        "Limit guest access to one project",
        "API rate limits for nightly batch jobs",
        "Where do I find the audit log?",
        "Connect the Slack integration to a private channel",
      ],
    },
    "Feature request": {
      w: 0.1, resolveH: 20,
      subjects: [
        "More than five custom fields per record",
        "Per-project Slack notifications",
        "Dark mode in the mobile app",
        "Export reports as PDF",
        "Recurring tasks with custom intervals",
      ],
    },
  };

  const FIRST = ["Ana", "Ben", "Chloe", "Daniel", "Elif", "Farah", "Greg", "Hana", "Ivan", "Jules", "Kofi",
    "Laura", "Mateo", "Nina", "Owen", "Paula", "Quinn", "Rosa", "Sami", "Tara", "Uma", "Victor", "Wen", "Yusuf", "Zoe"];
  const LAST = ["Alvarez", "Brooks", "Chen", "Dubois", "Eriksen", "Fischer", "Garcia", "Haddad", "Ito", "Jensen",
    "Kowalski", "Lindqvist", "Moreau", "Nakamura", "O'Neill", "Patel", "Rossi", "Schmidt", "Tanaka", "Walsh"];
  const COMPANIES = ["Northwind Labs", "Brightline Dental", "Kestrel Freight", "Oak & Ivy", "Parcel Nine",
    "Halden Studio", "Mosaic Health", "Tidewater Co-op", "Lumen Analytics", "Fieldnote", "Copperleaf",
    "Riverbend Schools", "Atlas Rentals", "Quarry Coffee", "Sable Legal"];

  const tickets = [];
  let nextId = 48210;
  const startToday = new Date(now); startToday.setHours(0, 0, 0, 0);
  const DAYS = 200;

  for (let d = DAYS; d >= 0; d--) {
    const dayStart = startToday.getTime() - d * DAY;
    const dow = new Date(dayStart).getDay();
    const weekend = dow === 0 || dow === 6;
    const growth = 1 + ((DAYS - d) / DAYS) * 0.3;
    const n = Math.max(0, Math.round((weekend ? 7 : 19) * growth + gauss() * 3.5));

    const times = [];
    for (let i = 0; i < n; i++) {
      const h = rand() < 0.75 ? 8 + rand() * 10 : rand() * 24;
      times.push(dayStart + h * HOUR);
    }
    times.sort((a, b) => a - b);

    for (const created of times) {
      if (created > now) continue;
      const priority = weighted([["urgent", 0.06], ["high", 0.2], ["normal", 0.56], ["low", 0.18]]);
      const channel = weighted(CHANNELS);
      const category = weighted(Object.entries(CATEGORIES).map(([k, v]) => [k, v.w]));
      const agent = pick(AGENTS);

      let frMin = SLA_MIN[priority] * 0.42 * Math.exp(gauss() * 0.75) * agent.speed;
      if (channel === "Chat" || channel === "Phone") frMin *= 0.35;
      frMin = Math.max(1, Math.round(frMin));
      let respondedAt = created + frMin * MIN;
      if (respondedAt > now) respondedAt = null;

      let resolvedAt = null;
      if (respondedAt) {
        const h = CATEGORIES[category].resolveH * Math.exp(gauss() * 0.85);
        resolvedAt = respondedAt + h * HOUR;
        if (resolvedAt > now) resolvedAt = null;
      }

      const status = resolvedAt ? "solved" : respondedAt ? (rand() < 0.45 ? "pending" : "open") : "open";
      const assignee = !respondedAt && rand() < 0.6 ? null : agent.id;
      const slaDue = created + SLA_MIN[priority] * MIN;

      let csat = null;
      if (resolvedAt && rand() < 0.38) {
        const breached = respondedAt > slaDue;
        const good = breached ? 0.58 : 0.89;
        csat = rand() < good ? (rand() < 0.72 ? 5 : 4) : pick([1, 2, 2, 3, 3, 3]);
      }

      const first = pick(FIRST), last = pick(LAST);
      tickets.push({
        id: nextId++,
        subject: pick(CATEGORIES[category].subjects),
        customer: first + " " + last,
        company: pick(COMPANIES),
        channel, category, priority, status, assignee,
        created, slaDue, respondedAt, resolvedAt, csat,
        replies: [],
      });
    }
  }

  window.SupportData = {
    now, tickets, AGENTS, PRIORITIES, SLA_MIN,
    CHANNELS: CHANNELS.map((c) => c[0]),
    CATEGORIES: Object.keys(CATEGORIES),
    MIN, HOUR, DAY,
  };
})();
