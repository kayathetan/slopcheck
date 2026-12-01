(function () {
  // Tester strip: each note fades as time on skin passes its lifetime.
  var range = document.getElementById('hours');
  var out = document.getElementById('hours-out');
  var present = document.getElementById('present');
  var strip = document.getElementById('strip');
  var notes = Array.prototype.slice.call(strip.querySelectorAll('.note'));

  function label(h) {
    if (h === 0) return 'Just sprayed';
    if (h < 1) return Math.round(h * 60) + ' minutes';
    var whole = Math.floor(h), mins = Math.round((h - whole) * 60);
    var s = whole + (whole === 1 ? ' hour' : ' hours');
    return mins ? s + ' ' + mins + ' min' : s;
  }

  function update() {
    var h = parseFloat(range.value);
    var strong = [], faint = [];
    notes.forEach(function (n) {
      var life = parseFloat(n.dataset.life);
      // Smooth falloff: full strength until 40% of life, gone at 100%.
      var t = (h - life * 0.4) / (life * 0.6);
      var o = Math.max(0, Math.min(1, 1 - t));
      n.style.setProperty('--o', Math.max(o, 0.06).toFixed(3));
      if (o > 0.6) strong.push(n.textContent);
      else if (o > 0.1) faint.push(n.textContent);
    });
    strip.style.setProperty('--wet', Math.max(0, 1 - h / 1.5).toFixed(3));
    out.textContent = label(h);
    range.setAttribute('aria-valuetext', label(h));

    var text = strong.length ? strong.join(', ') : 'almost nothing, just a trace on fabric';
    if (faint.length) text += ', with a little ' + faint.join(' and ') + ' fading';
    present.textContent = text;
  }

  range.addEventListener('input', update);
  update();

  // Sample order form (static demo: validates and confirms locally).
  var form = document.getElementById('order');
  var email = document.getElementById('email');
  var msg = document.getElementById('form-msg');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!email.value.trim()) {
      showErr('Enter your email so we can send the order confirmation.');
    } else if (!email.checkValidity()) {
      showErr('That email is missing something. Check it looks like name@example.com.');
    } else {
      email.removeAttribute('aria-invalid');
      msg.className = 'form-msg ok';
      msg.textContent = 'Sample set ordered. Confirmation sent to ' + email.value.trim() + '.';
      form.querySelector('button').disabled = true;
    }
  });

  function showErr(text) {
    email.setAttribute('aria-invalid', 'true');
    msg.className = 'form-msg err';
    msg.textContent = text;
    email.focus();
  }
})();
