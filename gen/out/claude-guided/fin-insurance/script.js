(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll('.item'));
  var worthEl = document.getElementById('worth');
  var coverageEl = document.getElementById('coverage');
  var priceEl = document.getElementById('price');
  var hint = document.getElementById('plan-hint');
  var money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  // Matches the price table: $15k → $9, $30k → $15, $50k → $22 (studio/1-bed, $500 deductible).
  function monthly(coverage) {
    return Math.round(3 + coverage * 0.000385);
  }

  function setText(el, text) {
    if (el.textContent === text) return;
    el.textContent = text;
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
  }

  function update() {
    var total = 0, count = 0;
    items.forEach(function (b) {
      if (b.getAttribute('aria-pressed') === 'true') {
        total += Number(b.dataset.value);
        count++;
      }
    });
    // Most people forget the small stuff; pad 40% for everything not listed.
    var estimate = Math.round(total * 1.4 / 100) * 100;
    var coverage = Math.max(15000, Math.ceil(estimate / 5000) * 5000);
    setText(worthEl, money.format(estimate));
    setText(coverageEl, money.format(coverage));
    setText(priceEl, '$' + monthly(coverage));
    hint.textContent = count === 0
      ? "Tap what's in your place"
      : count + (count === 1 ? ' thing' : ' things') + ' tapped, plus the small stuff';
  }

  items.forEach(function (b) {
    b.addEventListener('click', function () {
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      update();
    });
  });
  update();

  var form = document.getElementById('quote-form');
  var zip = document.getElementById('zip');
  var msg = document.getElementById('zip-msg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = zip.value.trim();
    if (!/^\d{5}$/.test(v)) {
      msg.className = 'form-msg error';
      msg.textContent = 'Enter a 5-digit ZIP code, like 11216.';
      zip.setAttribute('aria-invalid', 'true');
      zip.focus();
      return;
    }
    zip.removeAttribute('aria-invalid');
    msg.className = 'form-msg';
    msg.textContent = 'Coverage is available in ' + v + '. Next, we’ll ask about your apartment.';
  });
})();
