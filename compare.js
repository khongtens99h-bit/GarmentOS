(() => {
  const rate = document.querySelector('#cmp-rate');
  if (!rate) return;
  const get = name => document.getElementById('cmp-' + name);
  const panel = document.querySelector('#compare .cmp-stats');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const baseline = 120, shift = 480, before = shift / baseline;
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
    const minutes = Math.round(baseline * (1 - Number(rate.value) / 100));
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
