/* Counts every figure up and pops every qualifier (tags, statuses, badges) in as it scrolls into view.
   Shared by krane.finance and /kredit. Live areas that already animate are left alone. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const SKIP = 'script,style,pre,code,svg,input,textarea,select,option,button.ctab,.modal,.sheet,.ticker,.marq,.stage,.hero-foot,#termOut,.feed,.days,.dcard,.foot .word,.foot .legal,.consent-id,.source,.mail,.kx-num,[data-count],[data-nonum],.step__n,.tier__code,.api li .mono,.prog,.kx-prog';
  const scope = document.querySelector('main') || document.body;
  // a figure: optional digits with thousands commas and decimals, not glued to letters, hyphens or underscores
  const RX = /(^|[^A-Za-z0-9_\-.])(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)(?![A-Za-z_\d])|(^|[^A-Za-z0-9_\-.])(\d+(?:\.\d+)?)(?=[MmKkbs%])/g;

  const wrap = (node) => {
    const t = node.nodeValue;
    if (!/\d/.test(t)) return;
    let out = '', last = 0, hit = false, m;
    RX.lastIndex = 0;
    while ((m = RX.exec(t))) {
      const lead = m[1] ?? m[3] ?? '', num = m[2] ?? m[4];
      const start = m.index + lead.length;
      const plain = num.replace(/,/g, '');
      const v = parseFloat(plain);
      if (!isFinite(v) || v === 0) continue;
      if (/^0\d/.test(plain)) continue;                       // labels like 01, 09:14
      if (/^(19|20)\d{2}$/.test(plain) && !num.includes(',')) continue; // years
      if (t[start + num.length] === ':' || t[start - 1] === ':') continue; // times
      out += esc(t.slice(last, start)) + `<span class="kx-num" data-v="${plain}" data-c="${num.includes(',') ? 1 : 0}" data-d="${(plain.split('.')[1] || '').length}">${num}</span>`;
      last = start + num.length; hit = true;
    }
    if (!hit) return;
    out += esc(t.slice(last));
    const span = document.createElement('span'); span.innerHTML = out;
    node.replaceWith(...span.childNodes);
  };
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement && !n.parentElement.closest(SKIP) && /\d/.test(n.nodeValue)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
  });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(wrap);

  const fmt = (v, d, c) => {
    const s = v.toFixed(d);
    if (!c) return s;
    const [i, f] = s.split('.');
    return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f ? '.' + f : '');
  };
  const run = (el, delay) => {
    const to = parseFloat(el.dataset.v), d = +el.dataset.d, c = el.dataset.c === '1';
    const final = el.textContent, dur = 1100 + Math.min(900, Math.log10(to + 1) * 220);
    el.style.minWidth = el.offsetWidth + 'px';
    el.textContent = fmt(0, d, c);
    setTimeout(() => {
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
        el.textContent = p < 1 ? fmt(to * e, d, c) : final;
        if (p < 1) requestAnimationFrame(tick); else { el.style.minWidth = ''; el.classList.add('kx-landed'); }
      };
      requestAnimationFrame(tick);
    }, delay);
  };

  // qualifiers: chips, tags, statuses and badges pop in
  const Q = '.tag,.status,.sample,.chip,.pill,.tier__name,.dcard__tier,.feed .s em,.sg .amt,.co .tile .tag,.phone .chips span,.stat span,.facts span';
  const quals = $$(Q, scope).filter((q) => !q.closest('.modal,.sheet,.ticker,.marq,.stage,.hero-foot,.feed,.dcard,.hero'));
  quals.forEach((q) => q.classList.add('kx-q'));

  const nums = $$('.kx-num', scope);
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const el = en.target;
    if (el.classList.contains('kx-num')) {
      // stagger figures that share a row or card
      const box = el.closest('tr,.row,.stat,.tier,.kv>*,.bars div,li,.facts div,.ad-stats,.step__inputs,p,div') || el.parentElement;
      const sibs = $$('.kx-num', box); run(el, Math.max(0, sibs.indexOf(el)) * 120 + 150);
    } else {
      const box = el.closest('tbody,.rows,.tiers,.chips,.panel__body,.sec-head,section') || el.parentElement;
      const sibs = $$('.kx-q', box); const k = Math.max(0, sibs.indexOf(el));
      el.style.animationDelay = Math.min(k, 12) * 70 + 200 + 'ms'; el.classList.add('kx-pop');
    }
  }), { threshold: 0.4 });
  nums.forEach((n) => io.observe(n));
  quals.forEach((q) => io.observe(q));
})();
