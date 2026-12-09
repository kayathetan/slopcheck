(() => {
  'use strict';

  const HOUR = 3600e3;
  const DAYS = 14;
  const GOAL_WATER = 8;
  const GOAL_SLEEP = 7.5;
  const MOODS = ['Low', 'Flat', 'Okay', 'Good', 'Bright'];
  const MOOD_COLORS = ['#5F5C82', '#7A62A0', '#9C5A98', '#B84D80', '#B0305C'];
  const KINDS = { walk: 'Walk', run: 'Run', cycle: 'Ride', yoga: 'Yoga', strength: 'Strength' };
  const COLORS = { sleep: '#4043A0', wake: '#B3B4E0', water: '#1E98C2', move: '#2F9468', night: '#E3E1F0', rule: '#D6D4E4', ink: '#23254B' };
  const STORE = 'wellness-dashboard.v1';
  const SVGNS = 'http://www.w3.org/2000/svg';

  /* ---------- dates ---------- */
  const startOfDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const at = (day, h) => { const x = startOfDay(day); x.setMinutes(Math.round(h * 60)); return x; };
  const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const sameDay = (a, b) => key(a) === key(b);
  const fmtTime = d => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?([AP])M/i, (m, p) => p.toLowerCase() + 'm');
  const fmtDur = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`; };
  const fmtMins = h => { const m = Math.round(Math.abs(h) * 60); return m >= 60 ? fmtDur(Math.abs(h)) : `${m} minutes`; };
  const longDate = d => d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });

  /* ---------- seeded random ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const seedOf = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();

  /* ---------- state ---------- */
  const now = new Date();
  const today = startOfDay(now);

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE));
      if (s && Array.isArray(s.added)) return s;
    } catch (e) { /* ignore */ }
    return { added: [], moods: {} };
  }
  const store = load();
  if (!store.moods) store.moods = {};
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* ignore */ } };

  /* ---------- generated history ---------- */
  function generate() {
    const ev = [];
    const moods = {};
    for (let i = DAYS - 1; i >= 0; i--) {
      const D = addDays(today, -i);
      const r = rng(seedOf(D));
      const dow = D.getDay();
      const weekendMorning = dow === 0 || dow === 6;
      const bedH = -1.6 + r() * 1.4 + (weekendMorning ? 0.6 : 0);
      const len = 5.9 + r() * 2.4 + (weekendMorning ? 0.5 : 0);
      const wakeH = bedH + len;
      const s = at(D, bedH);
      let e = at(D, wakeH);
      if (s < now) {
        if (e > now) e = new Date(now);
        const wakes = [];
        if (r() < 0.55) {
          const m = bedH + len * (0.3 + r() * 0.35);
          const ws = at(D, m), we = at(D, m + (8 + r() * 20) / 60);
          if (we < e) wakes.push([ws, we]);
        }
        ev.push({ t: 'sleep', start: s, end: e, wakes });
      }

      const n = 4 + Math.floor(r() * 6);
      for (let j = 0; j < n; j++) {
        const h = wakeH + 0.4 + r() * (17.6 - wakeH - 0.4);
        const t = at(D, h);
        if (t <= now) ev.push({ t: 'water', at: t });
      }

      let moved = false;
      if (r() < 0.6) {
        const kinds = Object.keys(KINDS);
        const kind = kinds[Math.floor(r() * kinds.length)];
        const startH = r() < 0.5 ? 7 + r() * 1.5 : 11.5 + r() * 5;
        const dur = (20 + Math.round(r() * 8) * 5) / 60;
        const ms = at(D, startH), me = at(D, startH + dur);
        if (me <= now) { ev.push({ t: 'move', kind, start: ms, end: me }); moved = true; }
      }

      if (weekendMorning && r() < 0.4) {
        const ns = at(D, 14 + r() * 0.6), ne = at(D, 14.6 + r() * 0.5);
        if (ne <= now) ev.push({ t: 'sleep', start: ns, end: ne, wakes: [], nap: true });
      }

      if (i > 0) {
        const score = (len - 5.9) / 2.4 * 2.2 + (moved ? 0.9 : 0) + r() * 1.5 - 0.3;
        moods[key(D)] = Math.max(0, Math.min(4, Math.round(score)));
      }
    }
    return { ev, moods };
  }
  const generated = generate();

  function allEvents() {
    const added = store.added.map(a => a.t === 'water'
      ? { t: 'water', at: new Date(a.at), id: a.id }
      : { t: 'move', kind: a.kind, start: new Date(a.start), end: new Date(a.end), id: a.id });
    return generated.ev.concat(added);
  }
  const moodFor = d => {
    const k = key(d);
    if (k in store.moods) return store.moods[k];
    return k in generated.moods ? generated.moods[k] : null;
  };

  /* ---------- derived ---------- */
  const evStart = e => e.start || e.at;
  const mainSleepFor = (events, D) => events.find(e => e.t === 'sleep' && !e.nap && sameDay(e.end, D) && e.end.getHours() < 14);
  const sleepHours = e => {
    const awake = e.wakes.reduce((s, [a, b]) => s + (b - a), 0);
    return (e.end - e.start - awake) / HOUR;
  };
  const waterOn = (events, D) => events.filter(e => e.t === 'water' && sameDay(e.at, D)).length;
  const movesOn = (events, D) => events.filter(e => e.t === 'move' && sameDay(e.start, D)).sort((a, b) => a.start - b.start);
  const describeMove = m => `${Math.round((m.end - m.start) / 60000)}-minute ${KINDS[m.kind].toLowerCase()}`;

  /* ---------- actogram ---------- */
  const svg = document.getElementById('acto');
  const detail = document.getElementById('acto-detail');
  const W = 1000, LEFT = 92, RIGHT = 92, TOP = 30, ROW = 22, GAP = 7;
  const CW = W - LEFT - RIGHT;
  const xh = h => LEFT + (Math.max(0, Math.min(24, h)) / 24) * CW;

  function el(tag, attrs, parent) {
    const n = document.createElementNS(SVGNS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function rowsToShow() {
    const rows = [];
    for (let i = DAYS - 1; i >= 0; i--) rows.push(addDays(today, -i));
    if (now.getHours() >= 18) rows.push(addDays(today, 1));
    return rows;
  }

  function describeRow(events, D) {
    const isFuture = D > today;
    const parts = [];
    const name = sameDay(D, today) ? `Today, ${longDate(D)}` : longDate(D);
    if (isFuture) return `${name}: this row fills in from 6pm tonight. Anything you log this evening lands here.`;
    const sl = mainSleepFor(events, D);
    if (sl) {
      const ongoing = sl.end >= now && sameDay(D, today);
      parts.push(`${ongoing ? 'asleep since' : 'slept'} ${ongoing ? fmtTime(sl.start) : fmtDur(sleepHours(sl))}${ongoing ? '' : `, ${fmtTime(sl.start)} to ${fmtTime(sl.end)}`}`);
      if (sl.wakes.length) parts.push(`awake for ${Math.round((sl.wakes[0][1] - sl.wakes[0][0]) / 60000)} minutes in the night`);
    }
    const nap = events.find(e => e.nap && sameDay(e.start, D));
    if (nap) parts.push(`a ${Math.round((nap.end - nap.start) / 60000)}-minute nap`);
    const w = waterOn(events, D);
    parts.push(`${w} ${w === 1 ? 'glass' : 'glasses'} of water`);
    const mv = movesOn(events, D);
    parts.push(mv.length ? mv.map(m => 'a ' + describeMove(m)).join(' and ') : 'no workout');
    const m = moodFor(D);
    return `${name}: ${parts.join(', ')}. ${m === null ? 'Mood not logged yet.' : `Mood: ${MOODS[m].toLowerCase()}.`}`;
  }

  let activeRow = null;

  function drawActogram(opts = {}) {
    const events = allEvents();
    const rows = rowsToShow();
    const H = TOP + rows.length * (ROW + GAP) + 6;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.textContent = '';

    // night band 22:00–06:00 → hours 4..12 on the 6pm axis
    el('rect', { x: xh(4), y: TOP - 6, width: xh(12) - xh(4), height: H - TOP + 2, fill: COLORS.night, rx: 6 }, svg);

    // axis
    const ticks = [[0, '6pm'], [3, '9pm'], [6, 'midnight'], [9, '3am'], [12, '6am'], [15, '9am'], [18, 'noon'], [21, '3pm'], [24, '6pm']];
    ticks.forEach(([h, label]) => {
      el('line', { x1: xh(h), x2: xh(h), y1: TOP - 6, y2: H - 4, stroke: COLORS.rule, 'stroke-width': h % 6 === 0 ? 1 : 0.5, 'stroke-dasharray': h % 6 === 0 ? '' : '2 3' }, svg);
      const t = el('text', { x: xh(h), y: TOP - 13, 'text-anchor': h === 0 ? 'start' : h === 24 ? 'end' : 'middle', class: 'axis-label' }, svg);
      t.textContent = label;
    });
    const mh = el('text', { x: W - RIGHT + 14, y: TOP - 13, class: 'axis-label' }, svg);
    mh.textContent = 'Mood';

    rows.forEach((D, i) => {
      const y = TOP + i * (ROW + GAP);
      const win0 = at(D, -6);
      const hOf = t => (t - win0) / HOUR;
      const inRow = e => { const s = evStart(e); return s >= win0 && s < at(D, 18); };
      const isToday = sameDay(D, today);

      const g = el('g', { class: 'row', tabindex: 0, 'data-day': key(D), role: 'button', 'aria-label': describeRow(events, D) }, svg);
      el('rect', { class: 'row-hit', x: 0, y: y - GAP / 2, width: W, height: ROW + GAP, rx: 4 }, g);
      el('line', { x1: LEFT, x2: W - RIGHT, y1: y + ROW / 2, y2: y + ROW / 2, stroke: COLORS.rule, 'stroke-width': 0.75 }, g);

      const lbl = el('text', { x: 0, y: y + ROW / 2 + 4, class: 'row-label' + (isToday ? ' is-today' : '') }, g);
      lbl.textContent = isToday ? 'Today'
        : D > today ? 'Tomorrow'
        : D.toLocaleDateString([], { weekday: 'short', day: 'numeric' });

      events.filter(e => e.t === 'sleep' && inRow(e)).forEach(e => {
        const x1 = xh(hOf(e.start)), x2 = xh(hOf(e.end));
        el('rect', { class: 'sleep-bar', style: `--i:${i}`, x: x1, y: y + 2, width: Math.max(2, x2 - x1), height: ROW - 4, rx: 5, fill: COLORS.sleep }, g);
        e.wakes.forEach(([a, b]) => {
          const wa = xh(hOf(a)), wb = xh(hOf(b));
          el('rect', { x: wa, y: y + 2, width: Math.max(2.5, wb - wa), height: ROW - 4, fill: COLORS.wake }, g);
        });
      });

      events.filter(e => e.t === 'move' && inRow(e)).forEach(e => {
        const x1 = xh(hOf(e.start)), x2 = xh(hOf(e.end));
        const r = el('rect', { x: x1, y: y + ROW / 2 - 4, width: Math.max(4, x2 - x1), height: 8, rx: 4, fill: COLORS.move }, g);
        if (opts.fresh && e.id === opts.fresh) r.classList.add('fresh');
      });

      events.filter(e => e.t === 'water' && inRow(e)).forEach(e => {
        const c = el('circle', { cx: xh(hOf(e.at)), cy: y + ROW / 2, r: 4, fill: COLORS.water, stroke: '#F2F1F7', 'stroke-width': 1.5 }, g);
        if (opts.fresh && e.id === opts.fresh) c.classList.add('fresh');
      });

      if (now >= win0 && now < at(D, 18)) {
        const nx = xh(hOf(now));
        el('line', { x1: nx, x2: nx, y1: y - 3, y2: y + ROW + 3, stroke: COLORS.ink, 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
        const nt = el('text', { x: nx + 5, y: y - 2, class: 'now-label' }, g);
        nt.textContent = 'now';
      }

      // mood
      const m = D > today ? null : moodFor(D);
      const mx = W - RIGHT + 14;
      if (m !== null) {
        const chip = el('rect', { x: mx, y: y + ROW / 2 - 5, width: 10, height: 10, rx: 5, fill: MOOD_COLORS[m] }, g);
        if (opts.fresh === 'mood' && isToday) chip.classList.add('fresh');
        const mt = el('text', { x: mx + 16, y: y + ROW / 2 + 4, class: 'mood-label' }, g);
        mt.textContent = MOODS[m];
      } else if (isToday) {
        el('rect', { x: mx, y: y + ROW / 2 - 5, width: 10, height: 10, rx: 5, fill: 'none', stroke: '#9C9AB5', 'stroke-dasharray': '2 2' }, g);
        const mt = el('text', { x: mx + 16, y: y + ROW / 2 + 4, class: 'axis-label' }, g);
        mt.textContent = 'not yet';
      }

      const show = () => {
        svg.querySelectorAll('.row.is-active').forEach(r => r.classList.remove('is-active'));
        g.classList.add('is-active');
        activeRow = key(D);
        detail.textContent = describeRow(events, D);
      };
      g.addEventListener('mouseenter', show);
      g.addEventListener('focus', show);
      g.addEventListener('click', show);
      if (activeRow === key(D)) g.classList.add('is-active');
    });

    const current = rows.find(D => key(D) === activeRow) || today;
    detail.textContent = describeRow(events, current);
  }

  /* ---------- today panels ---------- */
  function avgSleep(events) {
    const vals = [];
    for (let i = 0; i < DAYS; i++) {
      const s = mainSleepFor(events, addDays(today, -i));
      if (s && s.end < now) vals.push(sleepHours(s));
    }
    return vals.reduce((a, b) => a + b, 0) / (vals.length || 1);
  }

  function lastSleep(events) {
    return events.filter(e => e.t === 'sleep' && !e.nap && e.end < now).sort((a, b) => b.end - a.end)[0];
  }

  function drawIntro(events) {
    document.getElementById('date').textContent = longDate(now);
    const ls = lastSleep(events);
    const avg = avgSleep(events);
    const w = waterOn(events, today);
    const mv = movesOn(events, today);
    let s = '';
    if (ls) {
      const hrs = sleepHours(ls);
      const diff = hrs - avg;
      s += `Last night you slept <b>${fmtDur(hrs)}</b>, `;
      s += Math.abs(diff) < 0.1 ? 'right on your two-week average. '
        : `${fmtMins(diff)} ${diff > 0 ? 'more' : 'less'} than your two-week average. `;
    }
    s += w === 0 ? 'No water logged yet today' : `You’ve had <b>${w} of ${GOAL_WATER}</b> glasses of water`;
    s += mv.length ? `, and a ${describeMove(mv[mv.length - 1])} is done.` : ', and no workout yet.';
    document.getElementById('lede').innerHTML = s;
  }

  function drawSleep(events) {
    const ls = lastSleep(events);
    const fig = document.getElementById('sleep-fig');
    const note = document.getElementById('sleep-note');
    if (!ls) { fig.textContent = 'No sleep recorded'; note.textContent = ''; return; }
    const hrs = sleepHours(ls);
    fig.innerHTML = `${fmtDur(hrs)} <small>last night</small>`;
    const gap = GOAL_SLEEP - hrs;
    note.textContent = `In bed ${fmtTime(ls.start)}, up at ${fmtTime(ls.end)}. ` +
      (gap > 0.05 ? `${fmtMins(gap)} short of your ${fmtDur(GOAL_SLEEP)} goal.` : `Your ${fmtDur(GOAL_SLEEP)} goal is met.`);
  }

  function glassSVG(full) {
    return `<svg viewBox="0 0 20 26"><path d="M2 2h16l-2.2 21.2a1.8 1.8 0 0 1-1.8 1.6H6a1.8 1.8 0 0 1-1.8-1.6Z" fill="${full ? COLORS.water : 'none'}" stroke="${full ? COLORS.water : '#9C9AB5'}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  }

  function drawWater(events) {
    const w = waterOn(events, today);
    const left = GOAL_WATER - w;
    document.getElementById('water-fig').innerHTML = `${w} <small>of ${GOAL_WATER} glasses</small>`;
    const n = Math.max(GOAL_WATER, w);
    let html = '';
    for (let i = 0; i < n; i++) html += glassSVG(i < w);
    document.getElementById('glasses').innerHTML = html;
    document.getElementById('add-water').setAttribute('aria-label', `Add a glass. ${w} logged today, ${left > 0 ? left + ' to go' : 'goal met'}.`);
    const mine = store.added.filter(a => a.t === 'water' && sameDay(new Date(a.at), today));
    document.getElementById('undo-water').disabled = mine.length === 0;
  }

  function drawMoves(events) {
    const list = document.getElementById('sessions');
    const mv = movesOn(events, today);
    list.innerHTML = mv.length
      ? mv.map(m => `<li><span>${KINDS[m.kind]}, ${Math.round((m.end - m.start) / 60000)} min</span><span>${fmtTime(m.start)}</span></li>`).join('')
      : '<li class="empty">Nothing logged today. Add a session below when you finish one.</li>';
  }

  function drawMood() {
    const wrap = document.getElementById('moods');
    const m = moodFor(today);
    wrap.innerHTML = MOODS.map((name, i) =>
      `<button type="button" class="mood" style="--c:${MOOD_COLORS[i]}" data-v="${i}" aria-pressed="${m === i}"><i></i>${name}</button>`).join('');
    const yesterday = moodFor(addDays(today, -1));
    document.getElementById('mood-note').textContent = m === null
      ? (yesterday !== null ? `Yesterday you picked ${MOODS[yesterday].toLowerCase()}.` : '')
      : `Saved as ${MOODS[m].toLowerCase()}. Tap another to change it.`;
  }

  /* ---------- patterns ---------- */
  function drawPatterns(events) {
    const out = [];
    const days = [];
    for (let i = DAYS - 1; i >= 1; i--) days.push(addDays(today, -i));

    const sleeps = [];
    for (let i = DAYS - 1; i >= 0; i--) {
      const s = mainSleepFor(events, addDays(today, -i));
      if (s && s.end < now) sleeps.push(s);
    }
    const avg = avgSleep(events);
    const short = sleeps.filter(s => sleepHours(s) < GOAL_SLEEP).length;
    out.push([COLORS.sleep, `You averaged ${fmtDur(avg)} of sleep a night, under your ${fmtDur(GOAL_SLEEP)} goal on ${short} of ${sleeps.length} nights.`]);

    const bedH = s => { const h = s.start.getHours() + s.start.getMinutes() / 60; return h < 12 ? h + 24 : h; };
    const early = sleeps.reduce((a, b) => bedH(a) <= bedH(b) ? a : b);
    const late = sleeps.reduce((a, b) => bedH(a) >= bedH(b) ? a : b);
    out.push([COLORS.sleep, `Bedtimes ranged from ${fmtTime(early.start)} to ${fmtTime(late.start)}, latest on ${late.start.toLocaleDateString([], { weekday: 'long' })}.`]);

    const avgMood = arr => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
    const long = [], shortM = [], withMove = [], without = [];
    days.forEach(D => {
      const m = moodFor(D);
      if (m === null) return;
      const s = mainSleepFor(events, D);
      if (s) (sleepHours(s) >= 7 ? long : shortM).push(m);
      (movesOn(events, D).length ? withMove : without).push(m);
    });
    const a = avgMood(long), b = avgMood(shortM);
    if (a !== null && b !== null) {
      out.push(['#B84D80', Math.round(a) === Math.round(b)
        ? `Your mood looked about the same after long and short nights, ${MOODS[Math.round(a)].toLowerCase()} on average.`
        : `After 7 hours or more of sleep, your mood averaged ${MOODS[Math.round(a)].toLowerCase()}. After shorter nights it averaged ${MOODS[Math.round(b)].toLowerCase()}.`]);
    }
    const c = avgMood(withMove), d = avgMood(without);
    const mvAll = events.filter(e => e.t === 'move' && e.start >= addDays(today, -(DAYS - 1)));
    const mins = mvAll.reduce((s, e) => s + (e.end - e.start) / 60000, 0);
    let moveLine = `${mvAll.length} workouts, ${fmtDur(mins / 60)} in total.`;
    if (c !== null && d !== null) {
      moveLine += Math.round(c) === Math.round(d)
        ? ' Workout days and rest days felt about the same.'
        : ` Days with a workout averaged ${MOODS[Math.round(c)].toLowerCase()}; rest days, ${MOODS[Math.round(d)].toLowerCase()}.`;
    }
    out.push([COLORS.move, moveLine]);

    const counts = days.map(D => waterOn(events, D));
    const hit = counts.filter(n => n >= GOAL_WATER).length;
    const avgW = counts.reduce((x, y) => x + y, 0) / counts.length;
    out.push([COLORS.water, `You drank ${avgW.toFixed(1)} glasses a day and reached ${GOAL_WATER} on ${hit} of ${counts.length} days.`]);

    document.getElementById('patterns').innerHTML = out.map(([c, t]) => `<li><i style="--c:${c}"></i><span>${t}</span></li>`).join('');
  }

  /* ---------- render + actions ---------- */
  function render(opts) {
    const events = allEvents();
    drawActogram(opts);
    drawIntro(events);
    drawSleep(events);
    drawWater(events);
    drawMoves(events);
    drawMood();
    drawPatterns(events);
  }

  const uid = () => Math.random().toString(36).slice(2, 10);

  document.getElementById('add-water').addEventListener('click', () => {
    const id = uid();
    store.added.push({ t: 'water', at: new Date().toISOString(), id });
    save();
    render({ fresh: id });
  });

  document.getElementById('undo-water').addEventListener('click', () => {
    for (let i = store.added.length - 1; i >= 0; i--) {
      const a = store.added[i];
      if (a.t === 'water' && sameDay(new Date(a.at), today)) { store.added.splice(i, 1); break; }
    }
    save();
    render();
  });

  document.getElementById('move-form').addEventListener('submit', ev => {
    ev.preventDefault();
    const mins = Math.max(5, Math.min(240, parseInt(document.getElementById('move-min').value, 10) || 30));
    const end = new Date();
    const start = new Date(end - mins * 60000);
    const id = uid();
    store.added.push({ t: 'move', kind: document.getElementById('move-kind').value, start: start.toISOString(), end: end.toISOString(), id });
    save();
    render({ fresh: id });
  });

  document.getElementById('moods').addEventListener('click', ev => {
    const b = ev.target.closest('.mood');
    if (!b) return;
    store.moods[key(today)] = Number(b.dataset.v);
    save();
    render({ fresh: 'mood' });
    document.querySelector(`.mood[data-v="${b.dataset.v}"]`).focus();
  });

  document.documentElement.classList.add('js-intro');
  render();
  setTimeout(() => document.documentElement.classList.remove('js-intro'), 1800);
})();
