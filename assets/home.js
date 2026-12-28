// krane.finance home: reveals, counters, the rotating word, the signals marquee, the typed API
// terminal, the products menu and the header. Everything respects prefers-reduced-motion.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cfg = window.KK_CONFIG || {};

  // Log in buttons follow config.js
  if (cfg.platformLoginUrl) $$('[data-login]').forEach((a) => { a.href = cfg.platformLoginUrl; });

  // Intro: hero words rise, product composite settles in
  requestAnimationFrame(() => setTimeout(() => {
    document.body.classList.remove('pre');
    document.body.classList.add('ready');
    $$('#heroTitle .w>span').forEach((s, i) => { s.style.transitionDelay = `${120 + i * 90}ms`; });
    $$('.stage>*').forEach((el, i) => { el.style.transitionDelay = `${350 + i * 140}ms`; });
    $$('.stage [data-count]').forEach((el) => count(el, 1600, 500));
  }, 60));

  // Header: glass after scrolling
  const hdr = $('#hdr');
  const onScroll = () => hdr.classList.toggle('scrolled', scrollY > 12);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Products menu
  const btn = $('#prodBtn'), mega = $('#mega');
  const setMega = (on) => { mega.classList.toggle('open', on); btn.setAttribute('aria-expanded', String(on)); };
  btn.addEventListener('click', (e) => { e.stopPropagation(); setMega(!mega.classList.contains('open')); });
  document.addEventListener('click', (e) => { if (!mega.contains(e.target)) setMega(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setMega(false); mobile.hidden = true; } });
  const mb = $('#menuBtn'), mobile = $('#mobileNav');
  mb.addEventListener('click', () => { mobile.hidden = !mobile.hidden; mb.setAttribute('aria-expanded', String(!mobile.hidden)); });
  $$('a', mobile).forEach((a) => a.addEventListener('click', () => { mobile.hidden = true; }));

  // Counters
  function count(el, dur = 1400, delay = 0) {
    const to = Number(el.dataset.count), pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = pre + to.toLocaleString('en-NG') + suf; return; }
    const t0 = performance.now() + delay;
    const ease = (t) => 1 - Math.pow(1 - t, 4);
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - t0) / dur));
      el.textContent = pre + Math.round(to * ease(t)).toLocaleString('en-NG') + suf;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      $$('[data-count]', en.target).forEach((c) => { if (!c.closest('.stage')) count(c); });
      if (en.target.dataset.count) count(en.target);
      io.unobserve(en.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  $$('.rv, .tile, .flow').forEach((el) => io.observe(el));

  // Rotating word
  const words = $$('#rot b'); let wi = 0;
  if (!reduce && words.length) setInterval(() => {
    const cur = words[wi]; wi = (wi + 1) % words.length; const nxt = words[wi];
    cur.classList.remove('on'); cur.classList.add('out');
    nxt.classList.remove('out'); nxt.classList.add('on');
    setTimeout(() => cur.classList.remove('out'), 650);
  }, 2400);

  // Signals marquee (sample narrations)
  const S = [
    ['POS', '#1F9D63', 'POS settlement · Ikeja', '+₦48,200', 1], ['RD', '#9747FF', 'Ride earnings · weekly payout', '+₦61,750', 1],
    ['SL', '#5806C3', 'Salary credit · Zenith', '+₦420,000', 1], ['LN', '#E97000', 'Loan repayment · Carbon', '−₦35,000', 0],
    ['MK', '#1F9D63', 'Market sales · Balogun', '+₦132,400', 1], ['BT', '#E1BF41', 'Betting · Bet9ja', '−₦5,000', 0],
    ['TR', '#5806C3', 'Transfer in · Ada Fabrics', '+₦210,000', 1], ['UT', '#8C8B91', 'Electricity · IKEDC', '−₦18,500', 0],
    ['SW', '#9747FF', 'Battery swap · Yaba station', '−₦2,400', 0], ['AJ', '#1F9D63', 'Ajo contribution · weekly', '−₦10,000', 0],
    ['SC', '#5806C3', 'School fees · term 2', '−₦185,000', 0], ['MM', '#E97000', 'Mobile money in · OPay', '+₦27,300', 1],
  ];
  const sig = ([ic, col, t, amt, cr]) => `<span class="sg"><span class="ic" style="background:${col}26;color:${col}">${ic}</span>${t}<span class="amt ${cr ? 'c' : 'd'}">${amt}</span></span>`;
  const rows = [S.slice(0, 6), S.slice(6), [...S.slice(3, 9)]];
  $('#marq').innerHTML = rows.map((r, i) => { const h = r.map(sig).join(''); return `<div class="row ${i === 1 ? 'rev' : i === 2 ? 'slow' : ''}">${h}${h}${h}${h}</div>`; }).join('');

  // Typed API terminal
  const out = $('#termOut');
  const L = [
    ['p', '$ '], ['', 'curl https://api.krane.finance/v1/checks \\\n'], ['m', '  -H "Authorization: Bearer kk_sk_test_••••" \\\n'],
    ['m', '  -H "Idempotency-Key: app-2026-0419" \\\n'], ['', '  -d \'{ "check_mode": "auto", "full_name": "Amaka Obi",\n        "bvn": "222••••4756", "requested_amount": 250000 }\'\n\n'],
    ['', '{ "id": '], ['s', '"chk_01KQ7Z3M"'], ['', ', "status": '], ['s', '"awaiting_consent"'], ['', ',\n  "consent": { "sent_to": '], ['s', '"080••••4567"'], ['', ' } }\n'],
    ['g', '● Consent link sent · customer chooses what to share\n\n'],
    ['m', '○ Waiting for webhook…\n'],
    ['k', '← POST https://your-app.com/webhooks  check.scored\n'],
    ['', '{ "krk_signal": '], ['s', '"KRK-784-R1-D1-T4"'], ['', ', "score": '], ['k', '784'], ['', ',\n  "recommendation": '], ['s', '"APPROVE"'], ['', ',\n  "reasons": [ '], ['s', '"Salary lands every month"'], ['', ',\n               '], ['s', '"No facility past due"'], ['', ' ],\n  "best_product": { "name": '], ['s', '"Salary advance"'], ['', ', "max": '], ['k', '310000'], ['', ' } }\n'],
    ['g', '● Decision ready · 41 seconds from consent\n'],
  ];
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const full = L.map(([c, t]) => (c ? `<span class="${c}">${esc(t)}</span>` : esc(t))).join('');
  let started = false;
  function type() {
    if (started) return; started = true;
    if (reduce) { out.innerHTML = full; return; }
    let li = 0, ci = 0, html = '';
    const step = () => {
      if (li >= L.length) { out.innerHTML = html + '<span class="cur"></span>'; setTimeout(() => { html = ''; li = 0; ci = 0; step(); }, 5200); return; }
      const [c, t] = L[li];
      const n = Math.min(t.length, ci + (t.length > 40 ? 3 : 2));
      const part = esc(t.slice(0, n));
      out.innerHTML = html + (c ? `<span class="${c}">${part}</span>` : part) + '<span class="cur"></span>';
      ci = n;
      if (ci >= t.length) { html += c ? `<span class="${c}">${esc(t)}</span>` : esc(t); li++; ci = 0; }
      const pause = t.startsWith('○') && ci === 0 ? 1200 : t.endsWith('\n') && ci === 0 ? 120 : 16;
      setTimeout(step, pause);
    };
    step();
  }
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { type(); o.disconnect(); } }, { threshold: 0.3 }).observe($('#term'));

  // Copy email
  $('#copyMail').addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText('founders@krane.finance'); e.target.textContent = 'Copied'; }
    catch { const r = document.createRange(); r.selectNodeContents($('#mailAddr')); getSelection().removeAllRanges(); getSelection().addRange(r); }
    setTimeout(() => { e.target.textContent = 'Copy'; }, 1600);
  });

  // Gentle parallax on the hero composite
  const stage = $('.stage');
  if (!reduce && stage && matchMedia('(pointer:fine)').matches) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      stage.style.transform = `rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    });
    stage.addEventListener('pointerleave', () => { stage.style.transform = ''; });
    stage.style.transition = 'transform .8s cubic-bezier(.16,1,.3,1)';
    stage.style.transformStyle = 'preserve-3d';
  }
})();
