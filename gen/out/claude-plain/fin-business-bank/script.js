(function () {
  // Sticky nav border on scroll
  var nav = document.querySelector('.nav');
  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Apply form
  var form = document.getElementById('apply');
  var email = document.getElementById('email');
  var msg = document.querySelector('.apply__msg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = email.value.trim();
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    email.classList.toggle('is-invalid', !ok);
    msg.className = 'apply__msg ' + (ok ? 'is-ok' : 'is-error');
    if (!ok) {
      msg.textContent = 'Enter a valid work email to start your application.';
      email.focus();
      return;
    }
    msg.textContent = 'Check ' + v + ' — we’ve sent a link to continue your application.';
    form.reset();
  });

  // Runway calculator
  var APY = 0.0381;
  var monthlyRate = Math.pow(1 + APY, 1 / 12) - 1;
  var FLOOR_MONTHS = 2;

  var cash = document.getElementById('cash');
  var burn = document.getElementById('burn');
  var out = {
    cash: document.getElementById('cashOut'),
    burn: document.getElementById('burnOut'),
    runway: document.getElementById('runwayOut'),
    yld: document.getElementById('yieldOut'),
    extra: document.getElementById('extraOut')
  };

  var usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  function simulate(c, b, withYield) {
    var balance = c, months = 0, earned = 0;
    while (balance > 0 && months < 600) {
      if (withYield) {
        var invested = Math.max(0, balance - b * FLOOR_MONTHS);
        var interest = invested * monthlyRate;
        earned += interest;
        balance += interest;
      }
      if (balance >= b) { balance -= b; months += 1; }
      else { months += balance / b; balance = 0; }
    }
    return { months: months, earned: earned };
  }

  function setFill(input) {
    var pct = (input.value - input.min) / (input.max - input.min) * 100;
    input.style.setProperty('--pct', pct + '%');
  }

  function fmtMonths(m) {
    if (m >= 600) return '50+ yr';
    if (m >= 36) return (m / 12).toFixed(1) + ' yr';
    return m.toFixed(1) + ' mo';
  }

  function update() {
    var c = +cash.value, b = +burn.value;
    var base = simulate(c, b, false);
    var keel = simulate(c, b, true);
    out.cash.textContent = usd.format(c);
    out.burn.textContent = usd.format(b);
    out.runway.textContent = fmtMonths(base.months);
    out.yld.textContent = usd.format(keel.earned);
    var extra = keel.months - base.months;
    if (keel.months >= 600) {
      out.extra.textContent = base.months >= 600 ? 'n/a' : 'Indefinite';
    } else {
      out.extra.textContent = '+' + (extra >= 12 ? (extra / 12).toFixed(1) + ' yr' : extra.toFixed(1) + ' mo');
    }
    setFill(cash); setFill(burn);
  }

  cash.addEventListener('input', update);
  burn.addEventListener('input', update);
  document.getElementById('calc').addEventListener('submit', function (e) { e.preventDefault(); });
  update();
})();
