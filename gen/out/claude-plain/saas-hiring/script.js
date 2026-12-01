// Mobile nav
const toggle = document.querySelector('.nav__toggle');
const links = document.getElementById('nav-links');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Close' : 'Menu';
});
links.addEventListener('click', (e) => {
  if (e.target.closest('a') && links.classList.contains('is-open')) toggle.click();
});

// Hero demo button
const advance = document.querySelector('[data-advance]');
advance.addEventListener('click', () => {
  const done = advance.classList.toggle('is-done');
  advance.textContent = done ? 'Advanced ✓' : 'Advance to interview';
});

// Billing toggle
const billingButtons = document.querySelectorAll('[data-billing]');
billingButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const period = btn.dataset.billing;
    billingButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('[data-monthly]').forEach((el) => {
      el.textContent = el.dataset[period];
    });
  });
});

// Demo form (static — no backend)
const form = document.querySelector('.cta__form');
const msg = form.querySelector('.cta__msg');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = form.email.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    msg.textContent = 'Please enter a valid work email.';
    form.email.focus();
    return;
  }
  msg.textContent = `Thanks — we'll email ${email} within one business day to schedule.`;
  form.reset();
});
