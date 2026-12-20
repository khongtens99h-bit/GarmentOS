(() => {
  const rate = document.querySelector('#cmp-rate');
  if (!rate) return;
  const get = name => document.getElementById('cmp-' + name);
  const panel = document.querySelector('#compare .cmp-stats');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Illustrative minutes for the four stages of one team order.
  const stages = [20,40,40,20];
  const baseline = stages.reduce((a,b)=>a+b,0), shift = 480, before = shift / baseline;
  const rows = document.querySelectorAll('#compare tbody tr:not(.cmp-cost)');
  const times = stages.map((minutes,i) => {
    const labels = [1,2].map(column => {
      const label = document.createElement('strong');
      label.className = 'cmp-minutes';
      rows[i].cells[column].prepend(label);
      return label;
    });
    labels[0].textContent = minutes + ' phút';
    return labels[1];
  });
  if (window.SITE_CONFIG?.prices) {
    const price = term => window.SITE_CONFIG.prices[term].studio.toLocaleString('vi-VN') + ' ₫';
    get('year').textContent = price('yearly');
    get('month').textContent = price('monthly');
    get('life').textContent = price('lifetime') + '/máy';
    const { yearly, lifetime } = window.SITE_CONFIG.prices;
    const money = n => n.toLocaleString('vi-VN') + ' ₫';
    const adobeAnnual = Math.round(9.19 * 2 * 12 * 26000);
    get('once').textContent = money(lifetime.studio);
    for (const years of [3,5]) {
      const annualTotal = yearly.studio * years;
      const saved = annualTotal - lifetime.studio;
      const card = document.createElement('div');
      card.innerHTML = `<h4>Sau ${years} năm</h4>
        <dl>
          <div><dt>Illustrator + Photoshop</dt><dd>≈ ${money(adobeAnnual * years)}</dd></div>
          <div><dt>Garment OS gói năm</dt><dd>${money(annualTotal)}</dd></div>
          <div><dt>Garment OS trọn đời</dt><dd>${money(lifetime.studio)}</dd></div>
        </dl>
        <div class="cmp-saving"><span>Tiết kiệm ${Math.round(saved / annualTotal * 100)}%</span><strong>${money(saved)}</strong></div>`;
      get('years').append(card);
    }
    document.querySelector('.cmp-invest').hidden = false;
  }
  let current = [0,0,0,0], frame, visible = false;
  function render(values) {
    current = values;
    const [manual, minutes, saved, extra] = values;
    get('manual').style.transform = 'scaleX(' + manual / baseline + ')';
    get('fill').style.transform = 'scaleX(' + minutes / baseline + ')';
    get('base').textContent = Math.round(manual) + ' phút/đơn';
    get('time').textContent = Math.round(minutes) + ' phút/đơn';
    get('saved').textContent = 'Tiết kiệm ' + Math.round(saved) + ' phút mỗi đơn';
    get('extra').textContent = '+' + Math.round(extra) + ' đơn';
  }
  function update(entering = false) {
    cancelAnimationFrame(frame);
    const minutes = stages.reduce((sum,original,i) => {
      const time = Math.round(original * (1 - Number(rate.value) / 100));
      times[i].textContent = time + ' phút';
      return sum + time;
    },0);
    get('total').textContent = minutes + ' phút/đơn';
    const orders = Math.floor(shift / minutes);
    const target = [baseline, minutes, baseline - minutes, orders - before];
    const from = entering ? [0,0,0,0] : current;
    const start = performance.now();
    const duration = entering ? 900 : 450;
    const delays = entering ? [0,0,0,400] : [0,0,0,0];
    get('count').textContent = 'Từ ' + before + ' lên ' + orders + ' đơn trong 8 giờ';
    function tick(now) {
      const elapsed = now - start;
      if (!visible || reduced.matches || elapsed >= duration + delays[3]) {
        render(target);
        return;
      }
      render(target.map((value,i) => {
        const t = Math.min(1, Math.max(0, (elapsed - delays[i]) / duration));
        return from[i] + (value - from[i]) * (1 - (1 - t) ** 2);
      }));
      frame = requestAnimationFrame(tick);
    }
    tick(start);
  }
  rate.addEventListener('change', () => update());
  if (!('IntersectionObserver' in window) || reduced.matches) return update();
  update();
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      visible = false;
      cancelAnimationFrame(frame);
      update();
    } else if (!visible) {
      visible = true;
      update(true);
    }
  }, {threshold:0});
  observer.observe(panel);
})();
