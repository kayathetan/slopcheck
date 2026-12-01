(function () {
  "use strict";

  // ---------- Applicant field ----------
  // 340 applicants. Stage each one drops out at:
  // 1 = didn't finish the sample (128), 2 = below rubric bar (171),
  // 3 = not recommended by panel (33), 0 = shortlisted (8).
  var TOTAL = 340;
  var shortlist = [
    { name: "Amara Okafor", score: 15, why: "Traced the latency spike to a lock held by the nightly reconciliation job, not to traffic." },
    { name: "Tomasz Wiśniewski", score: 14, why: "Proposed an idempotency key on retries and wrote the test that proves duplicate payments can't happen." },
    { name: "Lin Yifei", score: 14, why: "Clearest write-up of the batch. Put the conclusion first and backed every claim with a query plan." },
    { name: "Daniel Reyes", score: 13, why: "Spotted the timezone bug in settlement dates that the task didn't mention." },
    { name: "Hana Sato", score: 13, why: "Chose the smaller fix on purpose and listed what she'd do with another day." },
    { name: "Kwame Mensah", score: 13, why: "Turned the N+1 query into a single join and measured the change before and after." },
    { name: "Sofia Lindqvist", score: 12, why: "Strong reasoning about failure modes. Her code needed one more pass for naming." },
    { name: "Ravi Iyer", score: 12, why: "Found the race condition in the queue consumer and explained it in three sentences." }
  ];

  // Seeded PRNG so the field looks the same on every load.
  var seed = 7;
  function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  var stages = [];
  var counts = { 1: 128, 2: 171, 3: 33, 0: 8 };
  Object.keys(counts).forEach(function (k) {
    for (var i = 0; i < counts[k]; i++) stages.push(Number(k));
  });
  for (var i = stages.length - 1; i > 0; i--) {
    var j = Math.floor(rand() * (i + 1));
    var t = stages[i]; stages[i] = stages[j]; stages[j] = t;
  }

  var field = document.getElementById("field");
  var pick = document.getElementById("pick");
  var replay = document.querySelector(".replay");
  var funnel = document.querySelectorAll(".funnel li");
  var dots = [];
  var kept = [];
  var k = 0;

  stages.forEach(function (stage) {
    var el;
    if (stage === 0) {
      el = document.createElement("button");
      el.type = "button";
      el.tabIndex = -1;
      el.setAttribute("aria-pressed", "false");
      var c = shortlist[k++];
      el.setAttribute("aria-label", c.name + ", " + c.score + " out of 16");
      el.dataset.idx = String(k - 1);
      el.disabled = true;
      kept.push(el);
    } else {
      el = document.createElement("span");
      el.setAttribute("aria-hidden", "true");
    }
    el.className = "dot";
    el.dataset.stage = String(stage);
    field.appendChild(el);
    dots.push(el);
  });

  function setFunnel(stage) {
    funnel.forEach(function (li) {
      var s = Number(li.dataset.stage);
      li.classList.toggle("on", s <= stage);
      li.classList.toggle("now", s === stage);
    });
  }

  function select(btn) {
    kept.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
    var c = shortlist[Number(btn.dataset.idx)];
    pick.innerHTML = "";
    var n = document.createElement("p");
    n.className = "pick-name";
    n.textContent = c.name;
    var s = document.createElement("span");
    s.className = "pick-score";
    s.textContent = c.score + " of 16";
    n.appendChild(s);
    var w = document.createElement("p");
    w.className = "pick-why";
    w.textContent = c.why;
    pick.appendChild(n);
    pick.appendChild(w);
  }

  kept.forEach(function (b) {
    b.addEventListener("click", function () { select(b); });
  });

  function finish() {
    kept.forEach(function (b) {
      b.classList.add("kept");
      b.disabled = false;
      b.tabIndex = 0;
    });
    setFunnel(3);
    replay.hidden = false;
  }

  function showAll() {
    dots.forEach(function (d) {
      if (d.dataset.stage !== "0") d.classList.add("out");
    });
    finish();
  }

  var timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function run() {
    timers.forEach(clearTimeout);
    timers = [];
    dots.forEach(function (d) { d.classList.remove("out", "kept"); });
    kept.forEach(function (b) {
      b.disabled = true; b.tabIndex = -1; b.setAttribute("aria-pressed", "false");
    });
    pick.innerHTML = '<p class="pick-empty">Select a blue dot to see why that candidate made the list.</p>';
    replay.hidden = true;
    setFunnel(0);

    var start = 700, gap = 1500, spread = 700;
    [1, 2, 3].forEach(function (stage, n) {
      var at = start + n * gap;
      later(function () { setFunnel(stage); }, at);
      dots.forEach(function (d) {
        if (Number(d.dataset.stage) === stage) {
          later(function () { d.classList.add("out"); }, at + rand() * spread);
        }
      });
    });
    later(finish, start + 3 * gap);
  }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) { showAll(); } else { run(); }
  replay.addEventListener("click", function () {
    if (reduce) return;
    run();
  });

  // ---------- Blind name reveal ----------
  var reveal = document.getElementById("reveal");
  var nameEl = document.getElementById("cand-name");
  reveal.addEventListener("click", function () {
    var on = reveal.getAttribute("aria-pressed") !== "true";
    reveal.setAttribute("aria-pressed", String(on));
    nameEl.textContent = on ? nameEl.dataset.name : nameEl.dataset.blind;
    reveal.textContent = on ? "Hide name" : "Show name";
    nameEl.classList.remove("revealed");
    void nameEl.offsetWidth;
    nameEl.classList.add("revealed");
  });

  // ---------- Signup ----------
  var form = document.querySelector(".signup");
  var email = document.getElementById("email");
  var msg = document.getElementById("form-msg");
  form.addEventListener("submit", function () {
    var v = email.value.trim();
    if (!v || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      msg.textContent = "Enter a work email, like you@company.com.";
      email.setAttribute("aria-invalid", "true");
      email.focus();
      return;
    }
    email.removeAttribute("aria-invalid");
    msg.textContent = "Screen started. We've sent setup instructions to " + v + ".";
  });
})();
