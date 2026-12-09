(function () {
  'use strict';

  /* ---------- Seeded data ---------- */

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rng = mulberry32(20261207);
  function ri(a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(rng() * arr.length)]; }
  function pickWeighted(list) {
    var total = list.reduce(function (s, x) { return s + x.w; }, 0);
    var r = rng() * total;
    for (var i = 0; i < list.length; i++) { r -= list[i].w; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }

  var FIRST = ['Maya', 'Owen', 'Grace', 'Idris', 'Leah', 'Kofi', 'Ruth', 'Mateo', 'Sian', 'Arjun', 'Nell', 'Tomasz', 'Freya', 'Yusuf', 'Ivy', 'Callum', 'Noor', 'Bea', 'Elias', 'Martha', 'Dev', 'Rosa', 'Finn', 'Aisha', 'Harold', 'June', 'Luca', 'Esme', 'Rhys', 'Mei', 'Agnes', 'Kwame', 'Lena', 'Patrick', 'Zara'];
  var LAST = ['Ellis', 'Brennan', 'Achebe', 'Holt', 'Nakamura', 'Fischer', 'Doyle', 'Kaur', 'Moreau', 'Quinn', 'Oyelaran', 'Price', 'Novak', 'Hughes', 'Barker', 'Sato', 'Campbell', 'Ahmed', 'Lowe', 'Vance', 'Pryce', 'Okoro', 'Dunn', 'Silva', 'Marsh', 'Lindgren', 'Byrne', 'Osei'];

  var GP_TYPES = [
    { name: 'Routine appointment', dur: 10, w: 64 },
    { name: 'Follow-up', dur: 10, w: 16 },
    { name: 'Long appointment', dur: 20, w: 10 },
    { name: 'Medication review', dur: 20, w: 7 }
  ];
  var NURSE_TYPES = [
    { name: 'Asthma review', dur: 20, w: 14 },
    { name: 'Wound dressing', dur: 15, w: 18 },
    { name: 'Smear test', dur: 15, w: 16 },
    { name: 'Vaccination', dur: 10, w: 22 },
    { name: 'Diabetes check', dur: 20, w: 12 },
    { name: 'B12 injection', dur: 10, w: 12 }
  ];
  var HCA_TYPES = [
    { name: 'Blood test', dur: 10, w: 60 },
    { name: 'Blood pressure check', dur: 10, w: 25 },
    { name: 'ECG', dur: 20, w: 15 }
  ];

  var clinicians = [
    { id: 'okafor', name: 'Dr Amara Okafor', short: 'Dr Okafor', role: 'GP', room: 'Room 1', pace: 1.0, types: GP_TYPES, phone: true, sessions: [[510, 720], [840, 1050]] },
    { id: 'lindqvist', name: 'Dr Tomas Lindqvist', short: 'Dr Lindqvist', role: 'GP', room: 'Room 2', pace: 1.22, types: GP_TYPES, phone: true, sessions: [[510, 720], [840, 1050]] },
    { id: 'reyes', name: 'Dr Hana Reyes', short: 'Dr Reyes', role: 'GP registrar', room: 'Room 3', pace: 1.1, types: GP_TYPES, phone: true, sessions: [[510, 710], [840, 1030]] },
    { id: 'patel', name: 'Priya Patel', short: 'Nurse Patel', role: 'Practice nurse', room: 'Room 4', pace: 0.98, types: NURSE_TYPES, phone: false, sessions: [[510, 750], [840, 1020]] },
    { id: 'mercer', name: 'Joel Mercer', short: 'Joel Mercer', role: 'Healthcare assistant', room: 'Treatment room', pace: 0.94, types: HCA_TYPES, phone: false, sessions: [[480, 660], [840, 960]] }
  ];

  var uid = 0;
  clinicians.forEach(function (c) {
    c.appts = [];
    c.sessions.forEach(function (s, si) {
      var t = s[0];
      var phoneFrom = s[1] - 30;
      while (t < s[1]) {
        var isPhone = c.phone && si === 0 && t >= phoneFrom;
        var type = isPhone ? { name: 'Telephone appointment', dur: 10 } : pickWeighted(c.types);
        if (t + type.dur > s[1]) break;
        if (!isPhone && rng() < 0.09) { t += 10; continue; } // unbooked slot
        c.appts.push({
          id: 'a' + (uid++),
          clin: c,
          session: si,
          sched: t,
          planned: type.dur,
          type: type.name,
          phone: isPhone,
          patient: pick(FIRST) + ' ' + pick(LAST),
          age: ri(3, 91)
        });
        t += type.dur;
      }
    });

    // Simulate how the day actually unfolds.
    var free = 0;
    c.sessions.forEach(function (s, si) {
      free = Math.max(free, s[0] + ri(0, 4));
      c.appts.filter(function (a) { return a.session === si; }).forEach(function (a) {
        a.dna = !a.phone && rng() < 0.055;
        if (a.dna) return;
        a.arrive = a.phone ? a.sched : a.sched + (rng() < 0.07 ? ri(7, 16) : ri(-15, 2));
        a.start = Math.max(free, a.sched, a.arrive);
        var d = a.planned * c.pace * (0.62 + rng() * 0.6);
        if (rng() < 0.08) d += ri(7, 16);
        a.dur = Math.max(4, Math.round(d));
        a.end = a.start + a.dur;
        free = a.end + (rng() < 0.5 ? 1 : 0);
      });
    });
  });

  var allAppts = [];
  clinicians.forEach(function (c) { allAppts = allAppts.concat(c.appts); });

  /* ---------- Helpers ---------- */

  function pad(n) { return String(n).padStart(2, '0'); }
  function fmt(m) { m = Math.round(m); return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function mins(n) { return plural(n, 'minute'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }
  function lateClass(d) { return d <= 5 ? 'ok' : d <= 15 ? 'late' : 'very'; }
  function surname(p) { return p.split(' ').slice(1).join(' '); }

  /* ---------- State at a given minute ---------- */

  var updated = {};   // appt id -> minute marked
  var texted = {};    // appt id -> true

  function stateAt(a, now) {
    if (a.dna) return a.sched + 10 <= now ? 'dna' : 'booked';
    if (a.end <= now) return 'done';
    if (a.start <= now) return 'in';
    if (a.arrive <= now) return a.phone ? 'booked' : 'waiting';
    return 'booked';
  }

  function compute(now) {
    clinicians.forEach(function (c) {
      var cursor = now;
      c.current = null;
      c.appts.forEach(function (a) {
        a.st = stateAt(a, now);
        if (a.st === 'in') {
          c.current = a;
          a.expEnd = Math.max(now + 2, a.start + a.planned);
          cursor = a.expEnd;
        }
      });
      c.next = null;
      c.remaining = 0;
      c.waitingCount = 0;
      c.appts.forEach(function (a) {
        if (a.st === 'waiting' || a.st === 'booked') {
          a.ps = Math.max(cursor, a.sched);
          a.pe = a.ps + a.planned;
          cursor = a.pe;
          if (!c.next) c.next = a;
          c.remaining++;
          if (a.st === 'waiting') c.waitingCount++;
        }
      });
      var first = c.appts[0];
      c.notStarted = first && now < Math.min(first.sched, first.start || Infinity);
      c.delay = c.next ? Math.max(0, c.next.ps - c.next.sched) : null;
      // Between sessions the next delay reads 0; that's honest.
    });
  }

  /* ---------- Rendering ---------- */

  var $ = function (id) { return document.getElementById(id); };
  var NOW = 642;

  function renderStatus(now) {
    var h = $('headline'), sub = $('subline');
    var firstStart = Math.min.apply(null, clinicians.map(function (c) { return c.sessions[0][0]; }));
    var active = clinicians.filter(function (c) { return c.next && !c.notStarted && c.next.sched - now < 60; });
    var anyLeft = clinicians.some(function (c) { return c.remaining > 0 || c.current; });
    var session = now < 780 ? 'Morning clinic' : 'Afternoon clinic';
    var waitingTotal = allAppts.filter(function (a) { return a.st === 'waiting'; }).length;

    if (now < firstStart) {
      h.textContent = 'Clinic opens at ' + fmt(firstStart) + '.';
      sub.textContent = 'Joel Mercer starts blood tests first. GP lists open at 08:30.';
    } else if (!anyLeft) {
      h.textContent = 'All sessions have finished for today.';
      sub.textContent = 'Every booked patient has been seen or marked as did not attend.';
    } else if (!active.length && !clinicians.some(function (c) { return c.current; })) {
      var nextUp = Math.min.apply(null, clinicians.filter(function (c) { return c.next; }).map(function (c) { return c.next.sched; }));
      h.textContent = 'Lunch break. Afternoon clinic starts at ' + fmt(nextUp) + '.';
      sub.textContent = waitingTotal ? plural(waitingTotal, 'patient is', 'patients are') + ' already waiting.' : 'Nobody is waiting yet.';
    } else {
      var pool = active.length ? active : clinicians.filter(function (c) { return c.current; });
      var avg = Math.round(pool.reduce(function (s, c) { return s + (c.delay || 0); }, 0) / pool.length);
      var worst = pool.slice().sort(function (a, b) { return (b.delay || 0) - (a.delay || 0); })[0];
      h.textContent = avg <= 3
        ? session + ' is running on time.'
        : session + ' is running ' + mins(avg) + ' behind.';
      if ((worst.delay || 0) > 5) {
        sub.textContent = worst.short + ' is furthest behind, at ' + mins(worst.delay) + '. ' +
          (worst.waitingCount ? plural(worst.waitingCount, 'patient is', 'patients are') + ' waiting to see them.' : 'Nobody is waiting for them yet.');
      } else {
        sub.textContent = 'Every clinician is within 5 minutes of their list.';
      }
    }

    var seen = allAppts.filter(function (a) { return a.st === 'done'; }).length;
    var inRoom = allAppts.filter(function (a) { return a.st === 'in'; }).length;
    var dna = allAppts.filter(function (a) { return a.st === 'dna'; }).length;
    var started = allAppts.filter(function (a) { return !a.phone && (a.st === 'done' || a.st === 'in'); });
    var avgWait = started.length ? Math.round(started.reduce(function (s, a) { return s + Math.max(0, a.start - a.sched); }, 0) / started.length) : 0;
    var facts = [
      ['Seen so far', seen],
      ['With a clinician', inRoom],
      ['In the waiting room', waitingTotal],
      ['Average wait past booked time', avgWait + ' min'],
      ['Did not attend', dna]
    ];
    $('facts').innerHTML = facts.map(function (f) {
      return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>';
    }).join('');
  }

  function renderLanes(now) {
    var w0 = now - 75, w1 = now + 165, span = w1 - w0;
    function x(m) { return ((m - w0) / span) * 100; }
    function inWin(a, b) { return b > w0 && a < w1; }

    var ticks = '';
    for (var m = Math.ceil(w0 / 15) * 15; m <= w1; m += 15) {
      var major = m % 60 === 0, half = m % 30 === 0;
      ticks += '<span class="tick' + (major ? ' major' : '') + '" style="left:' + x(m) + '%">' +
        (half ? '<b>' + fmt(m) + '</b>' : '') + '</span>';
    }

    var html = '<div class="lane lane-axis"><div class="lane-who"></div><div class="track axis">' + ticks + '</div></div>';

    clinicians.forEach(function (c) {
      var chip;
      if (c.delay === null && !c.current) chip = '<span class="chip done">Finished for the day</span>';
      else if (c.notStarted) chip = '<span class="chip idle">Starts ' + fmt(c.appts[0].sched) + '</span>';
      else {
        var d = c.delay || 0;
        chip = '<span class="chip ' + lateClass(d) + '">' + (d <= 2 ? 'On time' : d + ' min behind') + '</span>';
      }
      var who = '<div class="lane-who"><p class="who-name">' + esc(c.short) + '</p>' +
        '<p class="who-meta">' + esc(c.role) + ', ' + esc(c.room) + '</p>' + chip + '</div>';

      var gridlines = '';
      for (var g = Math.ceil(w0 / 15) * 15; g <= w1; g += 15) {
        gridlines += '<span class="grid' + (g % 60 === 0 ? ' major' : '') + '" style="left:' + x(g) + '%"></span>';
      }

      // Break between sessions
      var brk = '';
      if (c.sessions[1]) {
        var bs = c.sessions[0][1], be = c.sessions[1][0];
        if (inWin(bs, be)) {
          var l = Math.max(0, x(bs)), r = Math.min(100, x(be));
          brk = '<div class="break" style="left:' + l + '%;width:' + (r - l) + '%"><span>Break</span></div>';
        }
      }

      var booked = '', actual = '', lines = '';
      c.appts.forEach(function (a) {
        var bA = a.sched, bB = a.sched + a.planned;
        var aA, aB, kind = a.st;
        if (a.st === 'done') { aA = a.start; aB = a.end; }
        else if (a.st === 'in') { aA = a.start; aB = a.expEnd; }
        else if (a.st === 'waiting' || a.st === 'booked') { aA = a.ps; aB = a.pe; }
        var visible = inWin(bA, bB) || (aA != null && inWin(aA, aB));
        if (!visible) return;

        var label = esc(surname(a.patient));
        var aria = esc(a.patient + ', ' + a.type + ', booked ' + fmt(a.sched));

        booked += '<span class="slot ' + (a.st === 'dna' ? 'slot-dna' : '') + (a.phone ? ' slot-phone' : '') +
          '" style="left:' + x(bA) + '%;width:' + (x(bB) - x(bA)) + '%"></span>';

        if (aA != null) {
          var delay = Math.max(0, aA - a.sched);
          var lc = lateClass(delay);
          var inner = '';
          if (a.st === 'in') {
            var done = ((now - aA) / (aB - aA)) * 100;
            inner = '<i class="progress" style="width:' + Math.min(100, done) + '%"></i>';
          }
          actual += '<button type="button" class="appt appt-' + kind + ' d-' + lc + (a.phone ? ' is-phone' : '') +
            '" data-id="' + a.id + '" style="left:' + x(aA) + '%;width:' + (x(aB) - x(aA)) + '%" aria-label="' + aria + '">' +
            inner + '<span>' + label + '</span></button>';
          if (Math.abs(aA - a.sched) >= 1) {
            lines += '<line class="drift d-' + lc + (kind === 'booked' || kind === 'waiting' ? ' future' : '') +
              '" x1="' + x(a.sched) * 10 + '" y1="22" x2="' + x(aA) * 10 + '" y2="32"/>';
          }
        } else if (a.st === 'dna') {
          actual += '<button type="button" class="appt appt-dna" data-id="' + a.id + '" style="left:' + x(bA) + '%;width:' + (x(bB) - x(bA)) + '%" aria-label="' + aria + ', did not attend"><span>Did not attend</span></button>';
        }
      });

      html += '<div class="lane">' + who +
        '<div class="track">' + gridlines + brk +
        '<svg class="drift-layer" viewBox="0 0 1000 72" preserveAspectRatio="none" aria-hidden="true">' + lines + '</svg>' +
        '<div class="row-booked">' + booked + '</div>' +
        '<div class="row-actual">' + actual + '</div>' +
        '</div></div>';
    });

    html += '<div class="now-line" style="--now:' + x(now) + '"><span>' + fmt(now) + '</span></div>';
    $('lanes').innerHTML = html;
  }

  function renderWaiting(now) {
    var list = allAppts.filter(function (a) { return a.st === 'waiting'; })
      .sort(function (a, b) { return a.arrive - b.arrive; });
    if (!list.length) {
      $('wait-list').innerHTML = '<li class="empty">No one is in the waiting room.</li>';
      return;
    }
    $('wait-list').innerHTML = list.map(function (a) {
      var waited = now - a.arrive;
      var pastBooking = now - a.sched;
      var expect = Math.max(0, Math.round(a.ps - now));
      var lc = lateClass(Math.max(0, pastBooking));
      var action = '';
      if (updated[a.id] != null) {
        action = '<span class="updated">Updated at ' + fmt(updated[a.id]) + '</span>';
      } else if (pastBooking > 10) {
        action = '<button type="button" class="btn btn-small" data-update="' + a.id + '">Mark as updated</button>';
      }
      return '<li class="wait-row">' +
        '<div class="wait-who"><button type="button" class="linkish" data-id="' + a.id + '">' + esc(a.patient) + '</button>' +
        '<span class="wait-meta">' + esc(a.clin.short) + ', booked ' + fmt(a.sched) + '</span></div>' +
        '<div class="wait-bar" aria-hidden="true"><i class="d-' + lc + '" style="width:' + Math.min(100, waited / 50 * 100) + '%"></i></div>' +
        '<div class="wait-num"><strong>' + waited + ' min</strong><span>' +
        (expect <= 1 ? 'Being called now' : 'Seen in about ' + expect + ' min') + '</span></div>' +
        '<div class="wait-act">' + action + '</div>' +
        '</li>';
    }).join('');
  }

  function renderMissed() {
    var list = allAppts.filter(function (a) { return a.st === 'dna'; }).sort(function (a, b) { return b.sched - a.sched; });
    if (!list.length) {
      $('missed-list').innerHTML = '<li class="empty">Nobody has missed an appointment yet today.</li>';
      return;
    }
    $('missed-list').innerHTML = list.map(function (a) {
      var act = texted[a.id]
        ? '<span class="updated">Rebooking text sent</span>'
        : '<button type="button" class="btn btn-small" data-text="' + a.id + '">Send rebooking text</button>';
      return '<li class="missed-row"><div><button type="button" class="linkish" data-id="' + a.id + '">' + esc(a.patient) + '</button>' +
        '<span class="wait-meta">' + fmt(a.sched) + ' with ' + esc(a.clin.short) + ', ' + esc(a.type.toLowerCase()) + '</span></div>' + act + '</li>';
    }).join('');
  }

  function render() {
    compute(NOW);
    $('time-out').textContent = fmt(NOW);
    renderStatus(NOW);
    renderLanes(NOW);
    renderWaiting(NOW);
    renderMissed();
    if (openId) renderDetail(openId);
  }

  /* ---------- Detail panel ---------- */

  var openId = null, returnFocus = null;
  function byId(id) { for (var i = 0; i < allAppts.length; i++) if (allAppts[i].id === id) return allAppts[i]; }

  function renderDetail(id) {
    var a = byId(id), now = NOW;
    var rows = [['Booked', fmt(a.sched) + ' for ' + a.planned + ' min']];
    var status;
    switch (a.st) {
      case 'done':
        status = 'Seen';
        if (!a.phone) rows.push(['Arrived', fmt(a.arrive)]);
        rows.push(['Started', fmt(a.start) + (a.start > a.sched ? ', ' + (a.start - a.sched) + ' min after booking' : '')]);
        rows.push(['Finished', fmt(a.end) + ', took ' + a.dur + ' min']);
        break;
      case 'in':
        status = 'With ' + a.clin.short;
        if (!a.phone) rows.push(['Arrived', fmt(a.arrive)]);
        rows.push(['Started', fmt(a.start) + (a.start > a.sched ? ', ' + (a.start - a.sched) + ' min after booking' : '')]);
        rows.push(['Expected to finish', fmt(a.expEnd)]);
        break;
      case 'waiting':
        status = 'In the waiting room';
        rows.push(['Arrived', fmt(a.arrive) + ', waiting ' + (now - a.arrive) + ' min']);
        rows.push(['Expected start', fmt(a.ps)]);
        break;
      case 'dna':
        status = 'Did not attend';
        rows.push(['Checked in', 'No']);
        break;
      default:
        status = a.phone ? 'Waiting for a call' : 'Not arrived yet';
        rows.push(['Expected start', fmt(a.ps)]);
    }
    $('detail-body').innerHTML =
      '<p class="detail-status">' + esc(status) + '</p>' +
      '<h2 id="detail-title">' + esc(a.patient) + '</h2>' +
      '<p class="detail-sub">' + esc(a.type) + ' with ' + esc(a.clin.name) + ', ' + esc(a.clin.room) + '. Age ' + a.age + '.</p>' +
      '<dl class="detail-rows">' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>';
  }

  function openDetail(id, trigger) {
    openId = id;
    returnFocus = trigger;
    renderDetail(id);
    var d = $('detail');
    d.hidden = false;
    requestAnimationFrame(function () { d.classList.add('open'); d.focus(); });
  }
  function closeDetail() {
    var d = $('detail');
    openId = null;
    d.classList.remove('open');
    d.hidden = true;
    if (returnFocus && document.body.contains(returnFocus)) returnFocus.focus();
  }

  /* ---------- Toast ---------- */

  var toastTimer;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2800);
  }

  /* ---------- Events ---------- */

  var slider = $('time');
  slider.addEventListener('input', function () { NOW = +slider.value; render(); });

  var playing = null;
  var playBtn = $('play');
  function stop() {
    clearInterval(playing); playing = null;
    playBtn.textContent = 'Play the day'; playBtn.setAttribute('aria-pressed', 'false');
  }
  playBtn.addEventListener('click', function () {
    if (playing) return stop();
    if (NOW >= +slider.max) NOW = +slider.min;
    playBtn.textContent = 'Pause'; playBtn.setAttribute('aria-pressed', 'true');
    playing = setInterval(function () {
      NOW += 1; slider.value = NOW; render();
      if (NOW >= +slider.max) stop();
    }, 90);
  });

  function refocus(id) {
    var el = document.querySelector('.linkish[data-id="' + id + '"]');
    if (el) el.focus();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-id],[data-update],[data-text]');
    if (!t) return;
    if (t.dataset.update) {
      var a = byId(t.dataset.update);
      updated[a.id] = NOW;
      render();
      refocus(a.id);
      toast('Marked ' + a.patient + ' as updated at ' + fmt(NOW) + '.');
    } else if (t.dataset.text) {
      var b = byId(t.dataset.text);
      texted[b.id] = true;
      render();
      refocus(b.id);
      toast('Rebooking text sent to ' + b.patient + '.');
    } else {
      openDetail(t.dataset.id, t);
    }
  });
  $('detail-close').addEventListener('click', closeDetail);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openId) closeDetail();
  });

  render();
})();
