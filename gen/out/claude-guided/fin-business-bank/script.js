(function () {
  var SCALE = 36;          // months shown on the strip
  var RAISE_LEAD = 6;      // months a raise typically takes
  var APY = 0.0412;
  var monthlyRate = Math.pow(1 + APY, 1 / 12) - 1;

  var balance = document.getElementById('balance');
  var burn = document.getElementById('burn');
  var yieldBox = document.getElementById('yield');
  var balanceOut = document.getElementById('balance-out');
  var burnOut = document.getElementById('burn-out');
  var monthsEl = document.getElementById('months');
  var zeroDate = document.getElementById('zero-date');
  var raiseDate = document.getElementById('raise-date');
  var detail = document.getElementById('readout-detail');
  var dashesEl = document.getElementById('dashes');
  var axis = document.getElementById('axis');
  var runway = document.getElementById('runway');

  var money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  var monthFmt = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

  // Build the dashes once
  var dashes = [];
  for (var i = 0; i < SCALE; i++) {
    var d = document.createElement('span');
    d.className = 'dash';
    d.appendChild(document.createElement('i'));
    dashesEl.appendChild(d);
    dashes.push(d);
  }
  var mark = document.createElement('div');
  mark.className = 'raise-mark';
  dashesEl.appendChild(mark);

  [0, 6, 12, 18, 24, 30, 36].forEach(function (m) {
    var s = document.createElement('span');
    s.style.left = (m / SCALE * 100) + '%';
    s.textContent = m === 0 ? 'Today' : m + ' mo';
    axis.appendChild(s);
  });

  function runwayMonths(bal, monthly, withYield) {
    if (!withYield) return bal / monthly;
    var m = 0;
    while (m < 120) {
      bal = bal * (1 + monthlyRate);
      if (bal <= monthly) return m + bal / monthly;
      bal -= monthly;
      m++;
    }
    return m;
  }

  function addMonths(n) {
    var d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + Math.floor(n));
    return monthFmt.format(d);
  }

  function update() {
    var b = Number(balance.value);
    var m = Number(burn.value);
    var base = runwayMonths(b, m, false);
    var total = runwayMonths(b, m, yieldBox.checked);

    balanceOut.textContent = money.format(b);
    burnOut.textContent = money.format(m);
    monthsEl.textContent = total >= 100 ? '99+' : total.toFixed(1);

    dashes.forEach(function (d, idx) {
      var fillCash = Math.max(0, Math.min(1, base - idx));
      var fillAll = Math.max(0, Math.min(1, total - idx));
      var isYield = fillCash < 1 && fillAll > 0;
      d.classList.toggle('yield', isYield);
      d.firstChild.style.transform = 'scaleX(' + (isYield ? fillAll : fillCash) + ')';
    });

    var raiseAt = total - RAISE_LEAD;
    if (raiseAt > 0 && raiseAt <= SCALE) {
      mark.hidden = false;
      mark.style.left = (raiseAt / SCALE * 100) + '%';
    } else {
      mark.hidden = true;
    }

    var gained = total - base;
    var yieldNote = yieldBox.checked && gained >= 0.1
      ? ' Treasury yield adds <strong>' + gained.toFixed(1) + ' months</strong>.'
      : '';

    if (raiseAt <= 0) {
      detail.innerHTML = 'Cash runs out in <strong>' + addMonths(total) + '</strong>. That is less than six months away, so start raising now.' + yieldNote;
    } else {
      detail.innerHTML = 'Cash runs out in <strong>' + addMonths(total) + '</strong>. Start your next raise by <strong>' + addMonths(raiseAt) + '</strong>.' + yieldNote;
    }

    runway.setAttribute('aria-label',
      total.toFixed(1) + ' months of runway' + (total > SCALE ? ', beyond the 36 months shown' : ''));
  }

  [balance, burn].forEach(function (el) { el.addEventListener('input', update); });
  yieldBox.addEventListener('change', update);
  update();

  // Application form
  var form = document.getElementById('apply-form');
  var email = document.getElementById('email');
  var msg = document.getElementById('email-msg');
  var defaultMsg = msg.textContent;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = email.value.trim();
    msg.classList.remove('is-error', 'is-done');
    if (!v) {
      email.setAttribute('aria-invalid', 'true');
      msg.classList.add('is-error');
      msg.textContent = 'Enter your work email to start your application.';
      email.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      email.setAttribute('aria-invalid', 'true');
      msg.classList.add('is-error');
      msg.textContent = 'That email is missing part of the address. Check it reads like name@company.com.';
      email.focus();
      return;
    }
    email.removeAttribute('aria-invalid');
    msg.classList.add('is-done');
    msg.textContent = 'Application started. We sent a link to ' + v + ' so you can continue.';
  });

  email.addEventListener('input', function () {
    if (email.getAttribute('aria-invalid')) {
      email.removeAttribute('aria-invalid');
      msg.classList.remove('is-error');
      msg.textContent = defaultMsg;
    }
  });
})();
