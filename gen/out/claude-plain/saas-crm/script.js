// Mobile menu
const toggle = document.querySelector('.menu-toggle');
const menu = document.getElementById('mobile-menu');
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!open));
  menu.hidden = open;
});
menu.addEventListener('click', (e) => {
  if (e.target.tagName === 'A') {
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }
});

// Billing period toggle
const periodButtons = document.querySelectorAll('.billing-toggle button');
const prices = document.querySelectorAll('.price [data-monthly]');
periodButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const period = btn.dataset.period;
    periodButtons.forEach((b) => {
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    prices.forEach((p) => {
      p.textContent = '£' + p.dataset[period];
    });
  });
});
