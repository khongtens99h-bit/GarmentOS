(() => {
  const rate = document.querySelector('#cmp-rate');
  if (!rate) return;
  function update() {
    const minutes = Math.round(120 * (1 - Number(rate.value) / 100));
    const orders = Math.floor(480 / minutes);
    document.querySelector('#cmp-fill').style.width = minutes / 120 * 100 + '%';
    document.querySelector('#cmp-time').textContent = minutes + ' phút';
    document.querySelector('#cmp-extra').textContent = '+' + (orders - 4) + ' đơn';
    document.querySelector('#cmp-count').textContent = 'Từ 4 lên ' + orders + ' đơn trong 8 giờ';
  }
  rate.addEventListener('change', update);
  update();
})();
