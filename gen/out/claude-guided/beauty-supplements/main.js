// Lowlight: move the nav's dimmer as each darker section comes into view,
// and confirm "Add to bag" in place.
(function () {
  var nav = document.querySelector('.nav');
  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-level]'));
  var root = document.documentElement;

  function update() {
    var probe = nav.offsetHeight + 4;
    var current = sections[0];
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= probe) current = sections[i];
    }
    var level = Number(current.getAttribute('data-level'));
    root.style.setProperty('--level', (level / 5).toFixed(2));
    nav.classList.toggle('is-dark', level >= 3 || window.innerHeight + window.scrollY >= document.body.scrollHeight - 2);
    nav.classList.toggle('is-scrolled', window.scrollY > 10);
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  var form = document.querySelector('.plans');
  var status = document.querySelector('.added');
  var buy = document.getElementById('buy');
  form.addEventListener('submit', function () {
    var plan = form.querySelector('input[name="plan"]:checked').value;
    status.textContent = plan === 'monthly'
      ? 'Added 30 nights, every month, to your bag. First box ships tomorrow.'
      : 'Added 30 nights, one box, to your bag.';
    buy.textContent = 'Added to bag';
  });
  form.addEventListener('change', function () {
    buy.textContent = 'Add 30 nights to bag';
    status.textContent = '';
  });
})();
