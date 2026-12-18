(() => {
  const menu = document.querySelector('#site-arc');
  const toggle = document.querySelector('#site-arc-toggle');
  if (!menu || !toggle) return;
  const links = [...menu.querySelectorAll('.site-arc-items a, .site-arc-items button')];
  const productLogos = {
    '#garment': 'assets/garment-logo.png',
    '#vectitch': 'assets/vectitch-logo.png',
    '#pixtitch': 'assets/pixtitch-logo.png'
  };
  links.forEach(link => {
    const source = productLogos[link.getAttribute('href')];
    if (!source) return;
    const icon = link.querySelector('span');
    const image = document.createElement('img');
    image.src = source;
    image.alt = '';
    image.width = 32;
    image.height = 32;
    icon.replaceChildren(image);
  });
  const theme = menu.querySelector('.site-arc-theme');
  const syncTheme = () => {
    const light = document.documentElement.classList.contains('light-theme');
    theme.setAttribute('aria-pressed', String(light));
    theme.setAttribute('aria-label', light ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng');
    theme.querySelector('span').textContent = light ? '◐' : '☀';
  };
  const setOpen = open => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Đóng menu nhanh' : 'Mở menu nhanh');
    links.forEach(link => { link.tabIndex = open ? 0 : -1; });
  };
  const toggleMenu = event => {
    event.preventDefault();
    event.stopPropagation();
    setOpen(!menu.classList.contains('is-open'));
  };
  // Use pointerup as the primary mobile gesture and keep click for keyboard/desktop.
  toggle.addEventListener('pointerup', toggleMenu);
  toggle.addEventListener('click', event => {
    if (event.detail === 0) toggleMenu(event);
  });
  links.forEach(link => {
    link.addEventListener('pointerup', event => { event.stopPropagation(); setOpen(false); });
    link.addEventListener('click', () => setOpen(false));
  });
  theme.addEventListener('click', () => { document.querySelector('#theme-toggle')?.click(); syncTheme(); });
  document.querySelector('#theme-toggle')?.addEventListener('click', syncTheme);
  syncTheme();
  document.addEventListener('pointerdown', event => {
    if (!event.composedPath().includes(menu)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') { setOpen(false); toggle.focus(); }
  });
})();
