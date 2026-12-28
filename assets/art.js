/* Illustration reveals, gentle parallax and the people carousel. Shared by every krane page. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  if (!reduce) root.classList.add('kxa');

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('.fchip', e.target.parentElement).forEach((c) => c.classList.add('in'));
    io.unobserve(e.target);
  }), { threshold: 0.2 });
  $$('.art, .pc').forEach((el, k) => { if (el.classList.contains('pc')) el.style.transitionDelay = `${(k % 6) * 80}ms`; io.observe(el); });

  // parallax: images drift a little against the scroll
  const par = $$('.art img');
  if (!reduce && par.length) {
    let raf = 0;
    const tick = () => {
      raf = 0; const vh = innerHeight;
      par.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const d = (r.top + r.height / 2 - vh / 2) / vh;
        img.style.setProperty('--py', `${(d * -28).toFixed(1)}px`);
      });
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
    tick();
  }

  // carousel: buttons, drag to scroll
  $$('.people-car').forEach((car) => {
    const tr = car.querySelector('.pc-track'); if (!tr) return;
    const step = () => (tr.querySelector('.pc')?.offsetWidth || 300) + 18;
    car.querySelector('[data-prev]')?.addEventListener('click', () => tr.scrollBy({ left: -step(), behavior: 'smooth' }));
    car.querySelector('[data-next]')?.addEventListener('click', () => tr.scrollBy({ left: step(), behavior: 'smooth' }));
    let down = false, x0 = 0, s0 = 0, moved = false;
    tr.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = tr.scrollLeft; tr.classList.add('drag'); });
    addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) moved = true; tr.scrollLeft = s0 - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; tr.classList.remove('drag'); });
    tr.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  });
})();
