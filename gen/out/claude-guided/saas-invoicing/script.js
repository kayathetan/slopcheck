(function () {
  const form = document.getElementById('invoice');
  const rows = Array.from(form.querySelectorAll('tbody tr'));
  const totalEl = document.getElementById('total');
  const dueEl = document.getElementById('due-date');
  const steps = Array.from(document.querySelectorAll('#status li'));
  const stamp = document.getElementById('stamp');
  const stampDate = document.getElementById('stamp-date');
  const btn = document.getElementById('send-btn');

  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const short = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const today = new Date();
  const addDays = (n) => { const d = new Date(today); d.setDate(d.getDate() + n); return d; };
  // Sent today, opened next day, reminder on day 5, paid on day 6: inside Net 7.
  const offsets = { sent: 0, opened: 1, nudged: 5, paid: 6 };

  dueEl.textContent = 'by ' + short.format(addDays(7));

  function recalc() {
    let total = 0;
    rows.forEach((row) => {
      const [hours, rate] = row.querySelectorAll('input');
      const amount = Math.max(0, parseFloat(hours.value) || 0) * Math.max(0, parseFloat(rate.value) || 0);
      row.querySelector('.amt').textContent = money.format(amount);
      total += amount;
    });
    totalEl.textContent = money.format(total);
    return total;
  }

  form.addEventListener('input', recalc);
  recalc();

  let timers = [];
  let state = 'draft';

  function reset() {
    timers.forEach(clearTimeout);
    timers = [];
    steps.forEach((li) => { li.classList.remove('on'); li.querySelector('time').textContent = ''; });
    stamp.classList.remove('down');
    form.classList.remove('is-sent');
    form.querySelectorAll('input').forEach((i) => { i.readOnly = false; });
    btn.textContent = 'Send invoice';
    btn.disabled = false;
    state = 'draft';
  }

  function send() {
    if (recalc() <= 0) {
      btn.textContent = 'Add hours before sending';
      timers.push(setTimeout(() => { if (state === 'draft') btn.textContent = 'Send invoice'; }, 1800));
      return;
    }
    state = 'sending';
    form.classList.add('is-sent');
    form.querySelectorAll('input').forEach((i) => { i.readOnly = true; });
    btn.disabled = true;
    btn.textContent = 'Sending';

    const gap = reduced ? 60 : 650;
    steps.forEach((li, i) => {
      timers.push(setTimeout(() => {
        li.querySelector('time').textContent = short.format(addDays(offsets[li.dataset.step]));
        li.classList.add('on');
        if (li.dataset.step === 'sent') btn.textContent = 'Waiting for payment';
      }, gap * (i + 1)));
    });

    timers.push(setTimeout(() => {
      stampDate.textContent = short.format(addDays(offsets.paid));
      stamp.classList.add('down');
      btn.textContent = 'Start over';
      btn.disabled = false;
      state = 'paid';
    }, gap * (steps.length + 1)));
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (state === 'paid') reset();
    else if (state === 'draft') send();
  });
})();
