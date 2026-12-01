// Recap tabs (WAI-ARIA tabs pattern with arrow-key navigation)
(function () {
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  if (!tabs.length) return;

  function select(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') next = tabs[0];
      if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); select(next); next.focus(); }
    });
  });
})();

// Monthly / yearly pricing toggle
(function () {
  const buttons = document.querySelectorAll('.billing button');
  const amounts = document.querySelectorAll('.amt[data-monthly]');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const period = btn.dataset.period;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      amounts.forEach((a) => { a.textContent = a.dataset[period]; });
    });
  });
})();

// Timestamp links in the sample are illustrative only
document.querySelectorAll('.ts').forEach((a) => {
  a.addEventListener('click', (e) => e.preventDefault());
});
