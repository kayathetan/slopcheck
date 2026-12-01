(function () {
  // Mobile nav
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A' && nav.classList.contains('open')) toggle.click();
  });

  // Service tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { select(tab); });
    tab.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      var next = tabs[(i + d + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });

  // Opening hours — evaluated in Melbourne time regardless of visitor's timezone
  var hours = { 2: [9, 17.5], 3: [9, 17.5], 4: [10, 20], 5: [9, 18], 6: [8.5, 16] };
  function melbourneNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-AU', {
        timeZone: 'Australia/Melbourne', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false
      }).formatToParts(new Date());
      var get = function (type) { return parts.find(function (p) { return p.type === type; }).value; };
      var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { day: days[get('weekday')], time: (parseInt(get('hour'), 10) % 24) + parseInt(get('minute'), 10) / 60 };
    } catch (e) {
      var d = new Date();
      return { day: d.getDay(), time: d.getHours() + d.getMinutes() / 60 };
    }
  }
  var now = melbourneNow();
  var row = document.querySelector('.hours tr[data-day="' + now.day + '"]');
  if (row) row.classList.add('today');
  var status = document.getElementById('open-status');
  var h = hours[now.day];
  var isOpen = h && now.time >= h[0] && now.time < h[1];
  status.textContent = isOpen ? 'Open now' : 'Closed now';
  status.className = 'status ' + (isOpen ? 'open' : 'closed');

  // Footer year
  document.getElementById('year').textContent = new Date().getFullYear();

  // Booking form — date can't be in the past or on a closed day
  var form = document.getElementById('book-form');
  var msg = document.getElementById('form-msg');
  var dateInput = document.getElementById('date');
  var today = new Date();
  var iso = function (d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  dateInput.min = iso(today);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var problems = [];
    ['name', 'phone', 'service', 'date'].forEach(function (id) {
      var el = document.getElementById(id);
      var bad = !el.value.trim();
      el.setAttribute('aria-invalid', String(bad));
      if (bad) problems.push(el.labels[0].textContent.replace(/\(optional\)/, '').trim().toLowerCase());
    });

    var email = document.getElementById('email');
    if (email.value && !email.checkValidity()) {
      email.setAttribute('aria-invalid', 'true');
      problems.push('a valid email');
    } else {
      email.setAttribute('aria-invalid', 'false');
    }

    if (dateInput.value) {
      var parts = dateInput.value.split('-');
      var chosen = new Date(+parts[0], +parts[1] - 1, +parts[2]);
      var dow = chosen.getDay();
      if (dow === 0 || dow === 1) {
        dateInput.setAttribute('aria-invalid', 'true');
        msg.className = 'form-msg error';
        msg.textContent = "We're closed Sundays and Mondays — please pick Tuesday to Saturday.";
        dateInput.focus();
        return;
      }
      if (dateInput.value < iso(today)) {
        dateInput.setAttribute('aria-invalid', 'true');
        msg.className = 'form-msg error';
        msg.textContent = 'Please choose a date from today onwards.';
        dateInput.focus();
        return;
      }
    }

    if (problems.length) {
      msg.className = 'form-msg error';
      msg.textContent = 'Please add your ' + problems.join(', ') + '.';
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }

    var data = new FormData(form);
    var body = [
      'Name: ' + data.get('name'),
      'Phone: ' + data.get('phone'),
      'Email: ' + (data.get('email') || '—'),
      'Service: ' + data.get('service'),
      'Stylist: ' + data.get('stylist'),
      'Preferred date: ' + data.get('date') + ' (' + data.get('time') + ')',
      '',
      'Notes: ' + (data.get('notes') || '—')
    ].join('\n');

    window.location.href = 'mailto:hello@hollishair.com.au'
      + '?subject=' + encodeURIComponent('Appointment request — ' + data.get('name'))
      + '&body=' + encodeURIComponent(body);

    msg.className = 'form-msg ok';
    msg.textContent = "Your email app should open with the request filled in — just hit send. If it doesn't, call us on (03) 9000 0000.";
  });
})();
