(() => {
  "use strict";

  const DAY_START = 6;   // 06:00
  const DAY_END = 21;    // 21:00
  const HOURS = DAY_END - DAY_START;

  // Deterministic pseudo-random so the demo data is stable between reloads.
  let seed = 20261207;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const rooms = [
    { id: "upper", name: "Upper room", note: "24 mats, heated" },
    { id: "garden", name: "Garden room", note: "14 mats" },
  ];

  const teachers = ["Priya Raman", "Tomás Ibarra", "Wren Holloway", "Aiko Tanabe", "Sol Okafor", "Marguerite Lind"];

  const firstNames = ["Ada", "Ben", "Chiara", "Dev", "Elif", "Finn", "Grace", "Hana", "Ines", "Jonah", "Kemi", "Luca",
    "Maya", "Noor", "Owen", "Petra", "Quinn", "Rosa", "Sami", "Tess", "Uma", "Viktor", "Willa", "Yusuf", "Zara",
    "Arlo", "Bea", "Cyrus", "Dina", "Emil", "Freya", "Gus", "Hugo", "Isla", "Jude", "Kit", "Lena", "Mo", "Nia", "Otto"];
  const lastInitials = "ABCDEFGHJKLMNOPRSTVWY";
  const plans = ["Unlimited monthly", "10-class pack", "Drop-in", "Unlimited monthly", "Intro month", "5-class pack"];

  const schedule = [
    { name: "Sunrise vinyasa", room: "upper", start: "06:30", dur: 60, teacher: 0, cap: 24, booked: 19 },
    { name: "Gentle hatha", room: "garden", start: "07:00", dur: 60, teacher: 3, cap: 14, booked: 9 },
    { name: "Lunchtime flow", room: "upper", start: "12:15", dur: 45, teacher: 1, cap: 24, booked: 24, wait: 3 },
    { name: "Mat pilates", room: "garden", start: "09:30", dur: 60, teacher: 5, cap: 14, booked: 11 },
    { name: "Ashtanga led primary", room: "upper", start: "09:00", dur: 90, teacher: 2, cap: 24, booked: 16 },
    { name: "Pregnancy yoga", room: "garden", start: "11:00", dur: 75, teacher: 3, cap: 14, booked: 7 },
    { name: "Yin", room: "garden", start: "14:00", dur: 75, teacher: 4, cap: 14, booked: 5 },
    { name: "Power vinyasa", room: "upper", start: "17:30", dur: 60, teacher: 1, cap: 24, booked: 24, wait: 6 },
    { name: "Beginners' course, week 3", room: "garden", start: "17:45", dur: 75, teacher: 0, cap: 14, booked: 12 },
    { name: "Hot flow", room: "upper", start: "19:00", dur: 60, teacher: 2, cap: 24, booked: 21 },
    { name: "Restorative", room: "garden", start: "19:30", dur: 75, teacher: 4, cap: 14, booked: 14, wait: 2 },
  ];

  const toMin = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  };
  const fmt = (mins) => `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  let personId = 0;
  const makePerson = () => {
    const name = `${firstNames[Math.floor(rand() * firstNames.length)]} ${lastInitials[Math.floor(rand() * lastInitials.length)]}.`;
    const plan = plans[Math.floor(rand() * plans.length)];
    const visits = Math.floor(rand() * 80);
    return { id: ++personId, name, plan, first: visits === 0 || rand() < 0.06, checkedIn: false };
  };

  const classes = schedule
    .map((c, i) => {
      const start = toMin(c.start);
      const end = start + c.dur;
      const status = nowMin >= end ? "past" : nowMin >= start ? "live" : "upcoming";
      const roster = Array.from({ length: c.booked }, makePerson);
      if (status === "past") roster.forEach((p) => { p.checkedIn = rand() > 0.1; });
      if (status === "live") roster.forEach((p) => { p.checkedIn = rand() > 0.04; });
      if (status === "upcoming" && start - nowMin < 45) roster.forEach((p) => { p.checkedIn = rand() < 0.4; });
      return {
        id: i,
        ...c,
        startMin: start,
        endMin: end,
        status,
        roster,
        waitlist: Array.from({ length: c.wait || 0 }, makePerson),
      };
    })
    .sort((a, b) => a.startMin - b.startMin);

  const covers = [
    { id: 1, who: "Wren Holloway", cls: "Hot flow", when: "Thu 19:00", why: "Off sick until Friday", teacher: 2 },
    { id: 2, who: "Sol Okafor", cls: "Yin", when: "Sat 14:00", why: "Travelling for a training", teacher: 4 },
  ];

  const renewals = [
    { id: 1, name: "Maya Ferreira", plan: "Unlimited monthly", ends: "Ends tomorrow", visits: "14 classes last month" },
    { id: 2, name: "Jonah Whitlock", plan: "10-class pack", ends: "1 class left", visits: "Last visit Sunday" },
    { id: 3, name: "Elif Demir", plan: "Intro month", ends: "Ends Friday", visits: "9 classes since joining" },
    { id: 4, name: "Kit Abernathy", plan: "Unlimited monthly", ends: "Ends 15 Dec", visits: "3 classes last month" },
  ];

  const week = {
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    last: [148, 171, 159, 166, 132, 204, 181],
    thisWeek: [156, null, null, null, null, null, null],
  };

  let selectedId = (classes.find((c) => c.status === "live") || classes.find((c) => c.status === "upcoming") || classes[0]).id;

  /* ---------- Helpers ---------- */
  const el = (tag, attrs = {}, children = []) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
    }
    for (const c of [].concat(children)) if (c != null) n.append(c);
    return n;
  };
  const checkedCount = (c) => c.roster.filter((p) => p.checkedIn).length;
  const isFull = (c) => c.roster.length >= c.cap;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  /* ---------- Masthead ---------- */
  function renderMasthead() {
    document.getElementById("today-heading").textContent =
      now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

    const booked = classes.reduce((s, c) => s + c.roster.length, 0);
    const cap = classes.reduce((s, c) => s + c.cap, 0);
    const full = classes.filter(isFull).length;
    const waiting = classes.reduce((s, c) => s + c.waitlist.length, 0);
    const left = classes.filter((c) => c.status !== "past").length;

    const parts = [
      `${plural(classes.length, "class", "classes")} across two rooms, ${booked} of ${cap} mats booked.`,
      full ? `${plural(full, "class is", "classes are")} full with ${waiting} people waiting.` : "",
      left === 0 ? "Every class has finished for today." : left === classes.length ? "" : `${plural(left, "class", "classes")} still to come.`,
    ];
    document.getElementById("summary").textContent = parts.filter(Boolean).join(" ");
  }

  /* ---------- Timeline ---------- */
  function renderTimeline() {
    const hours = document.getElementById("hours");
    hours.replaceChildren();
    for (let h = DAY_START; h <= DAY_END; h++) {
      const s = el("span", { text: h <= 12 ? `${h}${h === 12 ? "pm" : "am"}` : `${h - 12}pm` });
      s.style.left = `calc(var(--hour-w) * ${h - DAY_START})`;
      hours.append(s);
    }

    const lanes = document.getElementById("lanes");
    lanes.replaceChildren();
    for (const room of rooms) {
      const lane = el("div", { class: "lane", role: "group", "aria-label": room.name }, [
        el("div", { class: "lane-name" }, [room.name, el("small", { text: room.note })]),
      ]);
      for (const c of classes.filter((x) => x.room === room.id)) lane.append(classBlock(c));
      lanes.append(lane);
    }
    positionNow();
  }

  function classBlock(c) {
    const ratio = Math.min(1, c.roster.length / c.cap);
    const full = isFull(c);
    const btn = el("button", {
      class: ["class", `is-${c.status}`, full && "is-full", ratio < 0.4 && "is-low", c.id === selectedId && "is-selected"].filter(Boolean).join(" "),
      type: "button",
      "aria-pressed": String(c.id === selectedId),
      "aria-label": `${c.name}, ${fmt(c.startMin)} to ${fmt(c.endMin)}, ${teachers[c.teacher]}. ${c.roster.length} of ${c.cap} booked${c.waitlist.length ? `, ${c.waitlist.length} waiting` : ""}.`,
      onclick: () => select(c.id),
    }, [
      el("span", { class: "gauge" }, el("span", { class: "fill" })),
      el("span", { class: "label" }, [el("strong", { text: c.name }), `${fmt(c.startMin)}, ${teachers[c.teacher].split(" ")[0]}`]),
      el("span", { class: "count", text: full && c.waitlist.length ? `Full +${c.waitlist.length}` : `${c.roster.length}/${c.cap}` }),
    ]);
    btn.querySelector(".fill").style.height = `${ratio * 100}%`;
    btn.style.left = `calc(var(--hour-w) * ${(c.startMin - DAY_START * 60) / 60} + 2px)`;
    btn.style.width = `calc(var(--hour-w) * ${c.dur / 60} - 4px)`;
    return btn;
  }

  function positionNow() {
    const line = document.getElementById("now");
    if (nowMin < DAY_START * 60 || nowMin > DAY_END * 60) { line.style.display = "none"; return; }
    line.style.display = "block";
    line.style.left = `calc(120px + var(--hour-w) * ${(nowMin - DAY_START * 60) / 60})`;
    document.getElementById("now-label").textContent = `Now ${fmt(nowMin)}`;
  }

  function select(id) {
    selectedId = id;
    renderTimeline();
    renderDetail();
  }

  /* ---------- Class detail ---------- */
  function renderDetail() {
    const c = classes.find((x) => x.id === selectedId);
    const box = document.getElementById("detail");
    const inCount = checkedCount(c);
    const booked = c.roster.length;
    const full = isFull(c);
    const open = c.cap - booked;

    const statusText = {
      past: "Finished",
      live: `In progress, ends ${fmt(c.endMin)}`,
      upcoming: c.startMin - nowMin < 60 ? `Starts in ${c.startMin - nowMin} min` : `Starts at ${fmt(c.startMin)}`,
    }[c.status];

    const bar = el("div", { class: `fillbar${full ? " is-full" : ""}`, "aria-hidden": "true" }, [
      el("span", { class: "in" }),
      el("span", { class: "booked" }),
    ]);
    bar.children[0].style.width = `${(inCount / c.cap) * 100}%`;
    bar.children[1].style.width = `${((booked - inCount) / c.cap) * 100}%`;

    const caption = el("p", { class: "fillbar-caption" });
    caption.innerHTML = `<b>${inCount}</b> checked in, <b>${booked - inCount}</b> still to arrive, ` +
      (open > 0 ? `<b>${open}</b> ${open === 1 ? "mat" : "mats"} free` : `no mats free`);

    const remaining = c.roster.filter((p) => !p.checkedIn).length;
    const roster = el("ul", { class: "roster" }, c.roster.map((p, i) =>
      el("li", {}, [
        el("span", { class: "person" }, [p.name, el("small", { text: p.first ? `${p.plan}, first class` : p.plan })]),
        c.status !== "past" && !p.checkedIn
          ? el("button", {
              class: "text-btn quiet",
              type: "button",
              text: "Cancel booking",
              "aria-label": `Cancel ${p.name}'s booking`,
              onclick: () => { c.roster.splice(i, 1); renderAll(); },
            })
          : null,
        el("button", {
          class: "checkin",
          type: "button",
          "aria-pressed": String(p.checkedIn),
          text: p.checkedIn ? "Checked in" : "Check in",
          onclick: () => { p.checkedIn = !p.checkedIn; renderDetail(); },
        }),
      ])
    ));

    const parts = [
      el("h2", { id: "detail-title", text: c.name }),
      el("p", { class: "detail-meta", text: `${fmt(c.startMin)} to ${fmt(c.endMin)} in the ${rooms.find((r) => r.id === c.room).name.toLowerCase()} with ${teachers[c.teacher]}. ${statusText}.` }),
      bar,
      caption,
      el("div", { class: "roster-head" }, [
        el("h3", { text: `Booked (${booked})` }),
        el("button", {
          class: "text-btn",
          type: "button",
          disabled: remaining === 0,
          text: remaining === 0 ? "Everyone checked in" : `Check in all ${remaining}`,
          onclick: () => { c.roster.forEach((p) => { p.checkedIn = true; }); renderDetail(); },
        }),
      ]),
      booked ? roster : el("p", { class: "empty-note", text: "No bookings yet. Share the class link to fill it." }),
    ];

    if (c.waitlist.length) {
      parts.push(
        el("div", { class: "roster-head" }, [el("h3", { text: `Waitlist (${c.waitlist.length})` })]),
        el("ul", { class: "waitlist" }, c.waitlist.map((p, i) =>
          el("li", {}, [
            el("span", { class: "person" }, [`${i + 1}. ${p.name}`, el("small", { text: p.plan })]),
            el("button", {
              class: "move",
              type: "button",
              disabled: open <= 0,
              title: open <= 0 ? "Free a mat first: cancel a booking or raise the room limit" : null,
              text: "Add to class",
              onclick: () => {
                c.waitlist.splice(i, 1);
                c.roster.push(p);
                renderAll();
              },
            }),
          ])
        )),
      );
      if (open <= 0) parts.push(el("p", { class: "empty-note", text: "The class is full. Waitlisted people move in when someone cancels." }));
    }

    box.replaceChildren(...parts);
  }

  /* ---------- Weekly chart ---------- */
  function renderChart() {
    const todayIdx = (now.getDay() + 6) % 7; // Monday = 0
    const todaySoFar = classes.reduce((s, c) => s + checkedCount(c), 0);
    const tw = week.thisWeek.slice();
    // Fill earlier days with stable sample data, today with live check-ins.
    const sample = [156, 168, 151, 172, 140, 198, 176];
    for (let i = 0; i < 7; i++) tw[i] = i < todayIdx ? sample[i] : i === todayIdx ? todaySoFar : null;

    const W = 420, H = 180, padB = 22, padT = 18;
    const max = Math.max(...week.last, ...tw.filter((v) => v != null)) * 1.08;
    const slot = W / 7;
    const bw = 15;
    const y = (v) => H - padB - (v / max) * (H - padB - padT);

    let svg = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">`;
    svg += `<line x1="0" x2="${W}" y1="${H - padB}" y2="${H - padB}" stroke="#C9CEC8"/>`;
    week.days.forEach((d, i) => {
      const cx = slot * i + slot / 2;
      const lv = week.last[i];
      svg += `<rect x="${cx - bw - 1}" y="${y(lv)}" width="${bw}" height="${H - padB - y(lv)}" rx="3" fill="#D6D7EC"/>`;
      const v = tw[i];
      if (v != null) {
        const color = i === todayIdx ? "#E3A13B" : "#3D3F8C";
        svg += `<rect x="${cx + 1}" y="${y(v)}" width="${bw}" height="${H - padB - y(v)}" rx="3" fill="${color}"/>`;
        svg += `<text class="val" x="${cx + 1 + bw / 2}" y="${y(v) - 5}" text-anchor="middle">${v}</text>`;
      }
      svg += `<text x="${cx}" y="${H - 5}" text-anchor="middle"${i === todayIdx ? ' class="val"' : ""}>${i === todayIdx ? "Today" : d}</text>`;
    });
    svg += `</svg>`;

    const chart = document.getElementById("chart");
    chart.innerHTML = svg;

    const soFar = tw.reduce((s, v) => s + (v || 0), 0);
    const lastSame = week.last.slice(0, todayIdx).reduce((s, v) => s + v, 0);
    const thisSame = tw.slice(0, todayIdx).reduce((s, v) => s + v, 0);
    const diff = thisSame - lastSame;
    const note = todayIdx === 0
      ? `${soFar} so far today. Pale bars show last week.`
      : `${soFar} so far. Before today you were ${Math.abs(diff)} ${diff >= 0 ? "ahead of" : "behind"} last week, shown in the pale bars.`;
    document.getElementById("week-note").textContent = note;
    chart.setAttribute("aria-label", `Check-ins by day. This week: ${tw.map((v, i) => v == null ? null : `${week.days[i]} ${v}`).filter(Boolean).join(", ")}. Last week: ${week.last.map((v, i) => `${week.days[i]} ${v}`).join(", ")}.`);
  }

  /* ---------- Cover ---------- */
  function renderCover() {
    const list = document.getElementById("cover-list");
    if (!covers.length) {
      list.replaceChildren(el("li", { class: "empty-note", text: "Every class this week has a teacher." }));
      return;
    }
    list.replaceChildren(...covers.map((cv) => {
      const line = el("div", { class: "task-line" }, [
        el("span", {}, [el("strong", { text: cv.cls }), ` for ${cv.who.split(" ")[0]}`]),
        el("span", { class: "when", text: cv.when }),
      ]);
      const why = el("p", { class: "task-why", text: cv.why });
      if (cv.coveredBy) return el("li", {}, [line, el("p", { class: "done", text: `Covered by ${cv.coveredBy}` })]);

      const id = `cover-${cv.id}`;
      const sel = el("select", { id, "aria-label": `Teacher to cover ${cv.cls} on ${cv.when}` }, [
        el("option", { value: "", text: "Choose a teacher" }),
        ...teachers.filter((_, i) => i !== cv.teacher).map((t) => el("option", { value: t, text: t })),
      ]);
      const btn = el("button", {
        class: "move", type: "button", text: "Assign cover", disabled: true,
        onclick: () => { cv.coveredBy = sel.value; renderCover(); },
      });
      sel.addEventListener("change", () => { btn.disabled = !sel.value; });
      return el("li", {}, [line, why, el("div", { class: "cover-form" }, [sel, btn])]);
    }));
  }

  /* ---------- Renewals ---------- */
  function renderRenewals() {
    const list = document.getElementById("renew-list");
    list.replaceChildren(...renewals.map((r) =>
      el("li", {}, [
        el("div", { class: "task-line" }, [
          el("span", {}, [el("strong", { text: r.name }), el("span", { class: "task-why", text: ` ${r.plan}` })]),
          r.sent
            ? el("span", { class: "done", text: "Reminder sent" })
            : el("button", {
                class: "text-btn", type: "button", text: "Send reminder",
                "aria-label": `Send renewal reminder to ${r.name}`,
                onclick: () => { r.sent = true; renderRenewals(); },
              }),
        ]),
        el("p", { class: "task-why", text: `${r.ends}. ${r.visits}.` }),
      ])
    ));
  }

  function renderAll() {
    renderMasthead();
    renderTimeline();
    renderDetail();
    renderChart();
  }

  renderAll();
  renderCover();
  renderRenewals();

  // Keep the chart's "today" figure in step with check-ins made on this page.
  document.getElementById("detail").addEventListener("click", (e) => {
    if (e.target.closest(".checkin, .text-btn")) renderChart();
  });

  // Bring the current time into view on narrow screens.
  const scroller = document.querySelector(".timeline-scroll");
  if (scroller.scrollWidth > scroller.clientWidth && nowMin > DAY_START * 60) {
    scroller.scrollLeft = Math.max(0, (nowMin - DAY_START * 60) / 60 * 84 - scroller.clientWidth / 3);
  }
})();
