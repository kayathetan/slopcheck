(function () {
  // Balance privacy toggle
  var eye = document.getElementById('toggleBalance');
  var balance = document.getElementById('balance');
  var vals = document.querySelectorAll('.a-val');
  eye.addEventListener('click', function () {
    var hidden = eye.getAttribute('aria-pressed') !== 'true';
    eye.setAttribute('aria-pressed', String(hidden));
    eye.setAttribute('aria-label', hidden ? 'Show balance' : 'Hide balance');
    balance.textContent = hidden ? '••••••' : balance.dataset.value;
    vals.forEach(function (el) { el.textContent = hidden ? '•••' : el.dataset.v; });
  });

  // Split-recovery demo: any 2 of 3
  var shares = Array.prototype.slice.call(document.querySelectorAll('.share'));
  var status = document.getElementById('shareStatus');
  shares.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var on = btn.getAttribute('aria-pressed') === 'true';
      var count = shares.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).length;
      if (!on && count >= 2) return;
      btn.setAttribute('aria-pressed', String(!on));
      count += on ? -1 : 1;
      if (count >= 2) {
        status.textContent = '2 of 2 shares — wallet restored ✓';
        status.classList.add('ok');
      } else {
        status.textContent = count + ' of 2 shares — ' + (count === 1 ? 'one share alone reveals nothing' : 'wallet locked');
        status.classList.remove('ok');
      }
    });
  });

  // Swap fee calculator
  var amount = document.getElementById('swapAmount');
  var range = document.getElementById('swapRange');
  var keelFee = document.getElementById('keelFee');
  var otherFee = document.getElementById('otherFee');
  var saved = document.getElementById('saved');
  var fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  function update(v) {
    var n = Math.max(0, parseFloat(v) || 0);
    var k = n * 0.0035, o = n * 0.00875;
    keelFee.textContent = fmt.format(k);
    otherFee.textContent = fmt.format(o);
    saved.textContent = fmt.format(o - k);
  }
  amount.addEventListener('input', function () {
    range.value = Math.min(parseFloat(amount.value) || 0, range.max);
    update(amount.value);
  });
  range.addEventListener('input', function () {
    amount.value = range.value;
    update(range.value);
  });
  update(amount.value);

  // Platform tabs
  var platforms = {
    ios: ['Download on the App Store', 'Requires iOS 16 or later.'],
    android: ['Get it on Google Play', 'Requires Android 10 or later. APK and F-Droid builds also available.'],
    desktop: ['Download for macOS, Windows or Linux', 'Signed builds. Checksums published with every release.']
  };
  var tabs = document.querySelectorAll('.platforms button');
  var link = document.getElementById('platformLink');
  var note = document.getElementById('platformNote');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) { t.setAttribute('aria-selected', 'false'); });
      tab.setAttribute('aria-selected', 'true');
      var p = platforms[tab.dataset.platform];
      link.textContent = p[0];
      note.textContent = p[1];
    });
  });
})();
