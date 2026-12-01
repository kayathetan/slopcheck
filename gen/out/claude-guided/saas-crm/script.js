// Card file tabs: click or arrow keys to pull a client card to the front.
(function () {
  const tabs = Array.from(document.querySelectorAll('.tabs [role="tab"]'));
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));

  function select(i, focus) {
    tabs.forEach((t, j) => {
      const on = j === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panels[j].hidden = !on;
    });
    const p = panels[i];
    p.classList.remove('is-entering');
    void p.offsetWidth; // restart animation
    p.classList.add('is-entering');
    if (focus) tabs[i].focus();
  }

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i, false));
    t.addEventListener('keydown', (e) => {
      const n = tabs.length;
      let next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + n) % n;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = n - 1;
      if (next !== null) { e.preventDefault(); select(next, true); }
    });
  });
})();

// Signup form: local validation only, no network.
(function () {
  const form = document.querySelector('.signup');
  if (!form) return;
  const input = form.querySelector('input');
  const msg = form.querySelector('.form-msg');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value.trim();
    msg.className = 'form-msg';
    if (!v) {
      input.setAttribute('aria-invalid', 'true');
      msg.classList.add('is-error');
      msg.textContent = 'Enter your work email to start.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      input.setAttribute('aria-invalid', 'true');
      msg.classList.add('is-error');
      msg.textContent = 'That email is missing something. Check for an @ and a domain, like you@agency.com.';
    } else {
      input.removeAttribute('aria-invalid');
      msg.classList.add('is-ok');
      msg.textContent = 'Started. Check ' + v + ' for a link to your new file.';
      form.reset();
    }
    input.focus();
  });
})();
