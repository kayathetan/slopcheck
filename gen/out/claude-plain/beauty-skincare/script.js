(function () {
  var qtyEl = document.getElementById('qty');
  var totalEl = document.getElementById('total');
  var toast = document.getElementById('toast');
  var qty = 1;

  function price() {
    var checked = document.querySelector('input[name="plan"]:checked');
    return parseFloat(checked.dataset.price);
  }

  function render() {
    qtyEl.textContent = qty;
    totalEl.textContent = '$' + (price() * qty).toFixed(2).replace(/\.00$/, '');
  }

  document.querySelectorAll('.qty button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      qty = Math.min(9, Math.max(1, qty + Number(btn.dataset.step)));
      render();
    });
  });

  document.querySelectorAll('input[name="plan"]').forEach(function (r) {
    r.addEventListener('change', render);
  });

  document.getElementById('add').addEventListener('click', function () {
    var sub = document.querySelector('input[name="plan"]:checked').value === 'sub';
    toast.textContent = 'Added ' + qty + ' × Daybreak Serum' + (sub ? ' (refill plan)' : '') + ' to your bag.';
  });

  render();
})();
