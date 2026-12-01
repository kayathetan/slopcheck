(function () {
  'use strict';

  // Nav border once the page scrolls
  var nav = document.querySelector('.nav');
  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Formula toggle (ingredients section) ----------
  var tabs = document.querySelectorAll('.formula-toggle [role="tab"]');
  var melatonin = document.querySelector('[data-melatonin]');
  var swap = document.querySelector('[data-swap]');
  var note = document.getElementById('formula-note');
  var notes = {
    original: 'Original: for nights when your body clock needs a nudge — late flights, shift changes, Sunday-night-itis.',
    free: 'Melatonin-free: for when you can fall asleep, but your mind won’t let you. Same calm, no clock-shifting.'
  };

  function setFormula(formula) {
    tabs.forEach(function (t) {
      var on = t.dataset.formula === formula;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    var show = formula === 'free' ? swap : melatonin;
    var hide = formula === 'free' ? melatonin : swap;
    hide.hidden = true;
    show.hidden = false;
    show.classList.remove('is-entering');
    void show.offsetWidth; // restart animation
    show.classList.add('is-entering');
    note.textContent = notes[formula];

    // keep the shop form in sync
    var radio = document.querySelector('input[name="formula"][value="' + formula + '"]');
    if (radio) radio.checked = true;
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { setFormula(tab.dataset.formula); });
    tab.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      setFormula(next.dataset.formula);
    });
  });

  // ---------- Buy form ----------
  var form = document.getElementById('buy');
  var total = document.getElementById('total');
  var status = form.querySelector('.buy__status');
  var cart = document.querySelector('.cart');
  var count = cart.querySelector('.cart__count');
  var prices = { sub: 28, once: 35 };
  var items = 0;

  function update() {
    total.textContent = '$' + prices[form.plan.value];
  }

  form.addEventListener('change', function (e) {
    if (e.target.name === 'formula') setFormula(e.target.value);
    update();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    items += 1;
    count.textContent = items;
    cart.setAttribute('aria-label', 'Cart, ' + items + (items === 1 ? ' item' : ' items'));
    cart.classList.remove('bump');
    void cart.offsetWidth;
    cart.classList.add('bump');

    var formula = form.formula.value === 'free' ? 'Melatonin-free' : 'Original';
    var plan = form.plan.value === 'sub' ? 'every 30 nights' : 'one bottle';
    status.textContent = 'Added: Wind-Down ' + formula + ', ' + plan + '.';
  });

  update();

  // ---------- Newsletter ----------
  var signup = document.querySelector('.signup');
  signup.addEventListener('submit', function () {
    var input = signup.querySelector('input');
    if (!input.checkValidity()) return;
    signup.querySelector('label').textContent = 'Thanks — see you at dusk.';
    input.value = '';
  });
})();
