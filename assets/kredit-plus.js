/* kranekredit page motion layer. Runs after site.js and leaves its forms, modals and tabs in charge;
   it only adds animation around them. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer:fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  if (reduce) { root.classList.remove('kx'); root.classList.add('no-kx'); }

  /* ---------- Split headings into rising words ---------- */
  const split = (el) => {
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(t)); return; }
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.textContent = t; w.appendChild(i); f.appendChild(w);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
    walk(el); el.classList.add('kx-split');
    $$('.w>span', el).forEach((s, k) => { s.style.transitionDelay = `${k * 60}ms`; });
  };
  if (!reduce) { $$('.hero h1, .sec-head h2, .final__panel h2, .faq h2, .bridge').forEach(split); }

  /* ---------- Hero backdrop and intro ---------- */
  const hero = $('.hero');
  if (hero && !$('.kx-bg', hero)) hero.insertAdjacentHTML('afterbegin', '<div class="kx-bg" aria-hidden="true"><div class="au"><i></i><i></i><i></i></div><div class="grid"></div><div class="spot"></div></div>');
  document.body.insertAdjacentHTML('afterbegin', '<div class="kx-prog" aria-hidden="true"><i></i></div>');
  requestAnimationFrame(() => setTimeout(() => {
    root.classList.add('go');
    const h1 = $('.hero h1'); if (h1) h1.classList.add('in');
  }, 60));

  /* ---------- Reveal on scroll ---------- */
  const groups = [
    '.sec-head .eyebrow', '.sec-head .lead', '.stat', '.source', '.prob', '.tbl-cap', '.footnote', '.step', '.stab',
    '.suite__panels, .suite > div:last-child', '.built > div', '.people li', '.dev__copy > *', '.code', '.sec4 > div',
    '.faq__list details', '.faq > div:first-child', '.final__panel', '.foot .wrap > *', '.xsell',
  ];
  groups.forEach((sel) => {
    const els = $$(sel);
    const byParent = new Map();
    els.forEach((el) => { const p = el.parentElement; byParent.set(p, (byParent.get(p) ?? -1) + 1); el.style.setProperty('--k', byParent.get(p)); el.dataset.kx = ''; });
  });
  $$('.tier').forEach((t, k) => t.style.setProperty('--k', k));

  const counted = new WeakSet();
  const countUp = (el) => {
    if (counted.has(el)) return; counted.add(el);
    const txt = el.textContent, m = txt.match(/(\d+(?:\.\d+)?)/); if (!m || reduce) return;
    const to = parseFloat(m[1]), pre = txt.slice(0, m.index), suf = txt.slice(m.index + m[1].length);
    const hold = el.innerHTML, t0 = performance.now(), dur = 1500;
    const inner = el.querySelector('em');
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4), v = Math.round(to * e);
      if (inner) inner.textContent = pre + v + suf; else el.textContent = pre + v + suf;
      if (p < 1) requestAnimationFrame(tick); else el.innerHTML = hold;
    };
    requestAnimationFrame(tick);
  };

  const scramble = (el, text, dur = 700) => {
    if (reduce) { el.textContent = text; return; }
    const pool = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/*'; const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur), n = Math.floor(text.length * p);
      el.textContent = text.slice(0, n) + [...text.slice(n)].map((c) => (c === ' ' ? ' ' : pool[(Math.random() * pool.length) | 0])).join('');
      if (p < 1) requestAnimationFrame(tick); else el.textContent = text;
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const t = en.target; t.classList.add('in'); io.unobserve(t);
    if (t.classList.contains('stat')) countUp($('.stat__n', t));
    if (t.classList.contains('tablewrap') && !t.closest('.panel')) {
      $$('tbody tr', t).forEach((tr, k) => {
        tr.style.transitionDelay = `${k * 110}ms`;
        const tag = $('.tag', tr); if (tag) tag.style.transitionDelay = `${k * 110 + 420}ms`;
        const d = tr.children[1]; if (!d) return;
        const final = d.textContent, raw = tr.children[0].textContent;
        d.textContent = raw; d.classList.add('kx-dec');
        setTimeout(() => { scramble(d, final, 650); setTimeout(() => d.classList.remove('kx-dec'), 700); }, k * 110 + 300);
      });
    }
  }), { threshold: 0.16, rootMargin: '0px 0px -6% 0px' });
  $$('[data-kx], .kx-split, .stats, .tiers, .step').forEach((el) => { if (!el.closest('.hero')) io.observe(el); });
  const tbl = $('#product .tablewrap'); if (tbl) io.observe(tbl);

  /* ---------- Live decision card ---------- */
  const card = $('.dcard');
  if (card) {
    card.insertAdjacentHTML('afterbegin', '<i class="kx-sheen" aria-hidden="true"></i>');
    const vis = card.parentElement; if (!reduce) vis.classList.add('kx-float');
    const top = $('.dcard__top span:first-child', card);
    top.innerHTML = '<i class="kx-live"></i>' + top.textContent;
    card.insertAdjacentHTML('beforeend', '<div class="kx-dots" aria-hidden="true"><i class="on"></i><i></i><i></i><i></i></div>');
    const TIERS = [[300, 449, 'T0', 'Restricted'], [450, 549, 'T1', 'Krane Basic'], [550, 649, 'T2', 'Krane Standard'], [650, 719, 'T3', 'Krane Plus'], [720, 779, 'T4', 'Krane Prime'], [780, 900, 'T5', 'Krane Platinum']];
    const A = [
      { who: 'Adaeze O.', score: 742, sig: 'KRK-742-R2-D3-T4', rec: 'Approve', w: [0.9, 0.6, 0.5], p: ['45%', '30%', '25%'],
        why: ['Consistent monthly inflows, 11 of 12 months', 'Low existing obligations against income', 'No bureau conflicts, FirstCentral and CRC'] },
      { who: 'Kunle A.', score: 691, sig: 'KRK-691-R2-D2-T3', rec: 'Approve', w: [0.8, 0.45, 0.7], p: ['50%', '20%', '30%'],
        why: ['POS settlements every weekday, 9 months', 'Thin bureau file, nothing past due', 'Rent paid on the same day each month'] },
      { who: 'Chiamaka E.', score: 612, sig: 'KRK-612-R3-D3-T2', rec: 'Refer', w: [0.6, 0.75, 0.4], p: ['40%', '40%', '20%'],
        why: ['BNPL facility on CRC missing from FirstCentral', 'Income steady but two months short of history', 'Smaller amount of ₦150,000 fits'] },
      { who: 'Ibrahim S.', score: 803, sig: 'KRK-803-R1-D1-T5', rec: 'Approve', w: [0.95, 0.8, 0.6], p: ['45%', '35%', '20%'],
        why: ['Salary via Remita, 26 months unbroken', 'Two facilities closed early, no lates', 'Debt service 14% of income'] },
    ];
    const num = $('#score'), vbar = $('#vbar'), tierEl = $('.dcard__tier', card), range = $('.dcard__range', card);
    const sigEl = $('.dcard__signal', card), chip = $('.chip', card), reasons = $$('.reasons li', card);
    const tracks = $$('.engine .track i', card), pcts = $$('.engine span:last-child', card), dots = $$('.kx-dots i', card);
    let cur = 0, score = 742;
    const show = (i) => {
      const a = A[i], t = TIERS.find(([lo, hi]) => a.score >= lo && a.score <= hi);
      dots.forEach((d, k) => { d.classList.toggle('dn', k < i); d.classList.remove('on'); });
      void card.offsetWidth; dots[i].classList.add('on');
      card.classList.add('swap');
      setTimeout(() => {
        top.innerHTML = '<i class="kx-live"></i>Decision · ' + a.who;
        tierEl.textContent = t[3]; range.textContent = `${t[2]} · ${t[0]} to ${t[1]}`;
        chip.lastChild.textContent = 'Recommended: ' + a.rec; chip.classList.toggle('rf', a.rec !== 'Approve');
        a.why.forEach((w, k) => { reasons[k].lastChild.textContent = w; reasons[k].style.transitionDelay = `${k * 90}ms`; });
        card.classList.remove('swap');
        scramble(sigEl, a.sig, 600);
        const from = score, t0 = performance.now(); score = a.score;
        const tick = (now) => { const p = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - p, 4); num.textContent = Math.round(from + (a.score - from) * e); if (p < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
        vbar.style.height = ((a.score - 300) / 600 * 100).toFixed(1) + '%';
        tracks.forEach((tr, k) => { tr.style.transform = `scaleX(${a.w[k]})`; pcts[k].textContent = a.p[k]; });
      }, 380);
    };
    if (!reduce) {
      setTimeout(() => setInterval(() => { if (document.hidden) return; cur = (cur + 1) % A.length; show(cur); }, 5000), 1800);
      if (fine) {
        vis.addEventListener('pointermove', (e) => {
          const r = vis.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
        });
        vis.addEventListener('pointerleave', () => { card.style.transform = ''; });
      }
    }
  }

  /* ---------- Suite tabs: sliding indicator and panel entrance ---------- */
  const tabsEl = $('.suite__tabs');
  if (tabsEl) {
    const ind = document.createElement('i'); ind.className = 'kx-ind'; tabsEl.appendChild(ind);
    const place = () => { const b = $('[aria-selected="true"]', tabsEl); if (b) { ind.style.top = b.offsetTop + 14 + 'px'; ind.style.height = b.offsetHeight - 28 + 'px'; } };
    const pin = () => {
      const b = $('[aria-selected="true"]', tabsEl); place();
      const p = b && document.getElementById(b.getAttribute('aria-controls'));
      if (p && !reduce) { p.classList.remove('kx-pin'); void p.offsetWidth; p.classList.add('kx-pin'); }
    };
    new MutationObserver(pin).observe(tabsEl, { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
    addEventListener('resize', place); setTimeout(place, 300);
  }
  const codeTabs = $('.code__tabs');
  if (codeTabs && !reduce) new MutationObserver(() => {
    const b = $('[aria-selected="true"]', codeTabs), p = b && document.getElementById(b.getAttribute('aria-controls'));
    if (p) { p.classList.remove('kx-print'); void p.offsetWidth; p.classList.add('kx-print'); }
  }).observe(codeTabs, { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
  const code = $('.code pre:not([hidden])');
  if (code && !reduce) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { code.classList.add('kx-print'); o.disconnect(); } }, { threshold: 0.4 }).observe(code);

  /* ---------- FAQ: smooth open and close ---------- */
  $$('details').forEach((d) => {
    const s = $('summary', d); if (!s) return;
    const body = document.createElement('div'); body.className = 'kx-a';
    [...d.childNodes].filter((n) => n !== s).forEach((n) => body.appendChild(n)); d.appendChild(body);
    if (reduce) return;
    s.addEventListener('click', (e) => {
      e.preventDefault();
      if (d.open) {
        body.style.height = body.scrollHeight + 'px'; requestAnimationFrame(() => { body.style.height = '0px'; body.style.opacity = '0'; });
        setTimeout(() => { d.open = false; body.style.height = ''; body.style.opacity = ''; }, 450);
      } else {
        d.open = true; const h = body.scrollHeight; body.style.height = '0px'; body.style.opacity = '0';
        requestAnimationFrame(() => { body.style.height = h + 'px'; body.style.opacity = '1'; });
        setTimeout(() => { body.style.height = ''; }, 460);
      }
    });
  });

  /* ---------- Pointer effects ---------- */
  if (!reduce && fine) {
    hero && hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); hero.style.setProperty('--mx', e.clientX - r.left + 'px'); hero.style.setProperty('--my', e.clientY - r.top + 'px'); });
    const fp = $('.final__panel');
    fp && fp.addEventListener('pointermove', (e) => { const r = fp.getBoundingClientRect(); fp.style.setProperty('--mx', e.clientX - r.left + 'px'); fp.style.setProperty('--my', e.clientY - r.top + 'px'); });
    $$('.hero__actions .btn, .final__actions .btn, .dev__actions .btn').forEach((b) => {
      b.dataset.mag = '';
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.16}px ${(e.clientY - r.top - r.height / 2) * 0.28}px`; });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }
  const hp = $('.hero__actions .btn--primary'); if (hp && !reduce) hp.classList.add('kx-shine');

  /* ---------- Scroll progress ---------- */
  const bar = $('.kx-prog i');
  const onS = () => { const h = root.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; };
  addEventListener('scroll', onS, { passive: true }); onS();

  /* ---------- Theme switch with a circular reveal ---------- */
  if (!reduce && document.startViewTransition) {
    $$('.theme-btn').forEach((btn) => btn.addEventListener('click', (e) => {
      e.stopImmediatePropagation();
      const dark = root.getAttribute('data-theme') === 'dark' || (root.getAttribute('data-theme') !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
      const next = dark ? 'light' : 'dark';
      const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.classList.add('kx-theming');
      const vt = document.startViewTransition(() => {
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('kk-theme', next); } catch (err) {}
        $$('.theme-btn').forEach((b) => b.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'));
      });
      vt.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] }, { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::view-transition-new(root)' }));
      vt.finished.finally(() => root.classList.remove('kx-theming'));
    }, true));
  }
})();
