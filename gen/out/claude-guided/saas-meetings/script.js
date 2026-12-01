// Time-zone band: move the meeting, see who joins and who reads the notes.
(function () {
  const people = [
    { name: "Sam", city: "Denver", off: -7 },
    { name: "Inês", city: "Lisbon", off: 0 },
    { name: "Tunde", city: "Lagos", off: 1 },
    { name: "Priya", city: "Bengaluru", off: 5.5 },
    { name: "Marco", city: "Manila", off: 8 },
  ];
  const MEETING_LEN = 0.75; // hours
  const WORK = [9, 18];
  const NOTES_AT = 8;

  const slider = document.getElementById("meet");
  const out = document.getElementById("meet-out");
  const list = document.getElementById("tz-rows");
  const summary = document.getElementById("tz-summary");
  if (!slider) return;

  const mod = (n, m) => ((n % m) + m) % m;
  const fmt = (h) => {
    h = mod(h, 24);
    const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    return String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
  };
  const pct = (utc) => (mod(utc, 24) / 24) * 100;

  // Build rows once
  const rows = people.map((p) => {
    const li = document.createElement("li");
    li.className = "tz__row";
    li.innerHTML = `
      <div class="tz__who"><b>${p.name}</b><span>${p.city}</span></div>
      <div class="track" aria-hidden="true">
        <span class="track__work"></span><span class="track__work"></span>
        <span class="track__meet"></span>
        <span class="track__notes"></span>
      </div>
      <p class="tz__status"></p>`;
    list.appendChild(li);

    // Working hours in UTC, possibly wrapping past midnight
    const [w1, w2] = li.querySelectorAll(".track__work");
    const start = mod(WORK[0] - p.off, 24);
    const end = start + (WORK[1] - WORK[0]);
    w1.style.left = (start / 24) * 100 + "%";
    w1.style.width = ((Math.min(end, 24) - start) / 24) * 100 + "%";
    if (end > 24) {
      w2.style.left = "0%";
      w2.style.width = ((end - 24) / 24) * 100 + "%";
    } else {
      w2.remove();
    }
    return { p, li, meet: li.querySelector(".track__meet"), notes: li.querySelector(".track__notes"), status: li.querySelector(".tz__status") };
  });

  function update() {
    const utc = parseFloat(slider.value);
    out.textContent = fmt(utc) + " UTC";
    slider.setAttribute("aria-valuetext", fmt(utc) + " UTC");

    const joined = [], reading = [];
    rows.forEach((r) => {
      const local = mod(utc + r.p.off, 24);
      const onCall = local >= WORK[0] && local + MEETING_LEN <= WORK[1];

      r.meet.style.left = pct(utc) + "%";
      r.meet.style.width = (MEETING_LEN / 24) * 100 + "%";

      if (onCall) {
        joined.push(r.p.name);
        r.notes.style.display = "none";
        r.status.textContent = `On the call at ${fmt(local)}`;
        r.status.classList.add("is-on");
      } else {
        reading.push(r.p.name);
        const notesUtc = NOTES_AT - r.p.off;
        let wait = mod(notesUtc - (utc + MEETING_LEN), 24);
        r.notes.style.display = "";
        r.notes.style.left = pct(notesUtc) + "%";
        r.status.classList.remove("is-on");
        r.status.textContent = `${fmt(local)} for ${r.p.name}. Notes at 08:00, ${Math.round(wait)}h later`;
      }
    });

    const list = (a) => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
    if (!joined.length) {
      summary.textContent = "Nobody is working at this hour. Try somewhere between 15:00 and 17:00 UTC.";
    } else if (!reading.length) {
      summary.textContent = `Everyone can join: ${list(joined)}.`;
    } else {
      summary.textContent = `${list(joined)} ${joined.length > 1 ? "join" : "joins"} the call. ${list(reading)} ${reading.length > 1 ? "read" : "reads"} the notes at the start of their day.`;
    }
  }

  slider.addEventListener("input", update);
  update();
})();

// Notes anatomy: show where each note came from in the transcript.
(function () {
  const transcript = document.querySelector(".transcript");
  const notes = document.querySelectorAll(".note");
  if (!transcript) return;
  let pinned = null;

  function show(key) {
    transcript.classList.toggle("is-active", !!key);
    transcript.querySelectorAll(".t").forEach((t) => t.classList.toggle("is-src", !!key && t.dataset.src === key));
    notes.forEach((n) => {
      n.classList.toggle("is-on", n.dataset.for === key);
      n.setAttribute("aria-pressed", n.dataset.for === pinned ? "true" : "false");
    });
  }

  notes.forEach((n) => {
    n.setAttribute("aria-pressed", "false");
    n.addEventListener("mouseenter", () => show(n.dataset.for));
    n.addEventListener("mouseleave", () => show(pinned));
    n.addEventListener("focus", () => show(n.dataset.for));
    n.addEventListener("blur", () => show(pinned));
    n.addEventListener("click", () => {
      pinned = pinned === n.dataset.for ? null : n.dataset.for;
      show(pinned || n.dataset.for);
    });
  });
})();
