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
    startDecisions();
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
  // Split headings into words that rise in
  const splitWords = (el) => {
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.textContent = t; w.appendChild(i); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR' && !n.classList.contains('w')) {
        const w = document.createElement('span'); w.className = 'w'; n.replaceWith(w);
        const i = document.createElement('span'); i.appendChild(n); w.appendChild(i);
      }
    });
    walk(el); el.classList.add('split');
    $$('.w>span', el).forEach((s, k) => { s.style.transitionDelay = `${k * 55}ms`; });
  };
  $$('.h2, .cta h2, .co .big').forEach(splitWords);
  const word = $('.foot .word');
  if (word) { word.innerHTML = [...word.textContent].map((c, k) => c === ' ' ? ' ' : `<span class="ch" style="transition-delay:${k * 28}ms">${c}</span>`).join(''); }
  $$('.rv, .tile, .flow, .split, .foot .word').forEach((el) => io.observe(el));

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

  // Live decisions in the hero (sample people, cycled)
  const D = [
    { who: 'Amaka Obi', ask: 'Salary advance · ₦250,000', sig: 'KRK-784-R1-D1-T4', score: 784, rec: ['Approve', ''],
      why: ['Salary lands every month, 14 months running', 'No facility past due on any bureau', 'Debt service 22% of income'],
      toast: ['Loan disbursed', '₦250,000 to Amaka O. · 38 sec', ''], d: -250000 },
    { who: 'Adire Studio Ltd', ask: 'Working capital · ₦8,000,000', sig: 'KRK-B-741-R2-D1-T3', score: 741, rec: ['Approve', ''],
      why: ['Card and POS inflows up 18% in six months', 'Both directors clean on every bureau', 'Cash buffer covers 2.4 repayments'],
      toast: ['Offer accepted', 'Adire Studio Ltd · ₦8,000,000 over 12 months', 'in'], d: -8000000 },
    { who: 'Tobi Lawal', ask: 'Personal loan · ₦1,500,000', sig: 'KRK-662-R3-D2-T3', score: 662, rec: ['Refer', 'rf'],
      why: ['Steady income, two months short of history', 'One facility 30 days late last year', '₦900,000 fits what he can carry'],
      toast: ['Sent for review', 'Tobi L. · analyst assigned · 2 min', 'rf'], d: 0 },
    { who: 'Musa Bello', ask: 'Electric tricycle · kranefinance', sig: 'KRK-708-R1-D1-T2', score: 708, rec: ['Approve', ''],
      why: ['Ride earnings ₦61,750 a week, 9 months', 'Battery swaps logged every day', 'Thin bureau file, strong cash flow'],
      toast: ['Repayment received', '₦9,500 from Musa B. · on time', ''], d: 9500 },
  ];
  const dec = $('#dec'), dScore = $('#dScore'), dBar = $('#dBar'), dRec = $('#dRec'), dWhy = $('#dWhy'), dSig = $('#dSig');
  const dots = $$('#dDots i'), toast = $('#toast'), wBal = $('#wBal'), wDelta = $('#wDelta');
  let bal = 103830750, cur = 0, curScore = 0;
  const naira = (n) => '₦' + Math.round(n).toLocaleString('en-NG');
  const tween = (from, to, dur, fn) => {
    if (reduce) { fn(to); return; }
    const t0 = performance.now(), e = (t) => 1 - Math.pow(1 - t, 4);
    const tick = (now) => { const t = Math.min(1, (now - t0) / dur); fn(from + (to - from) * e(t)); if (t < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const scramble = (el, text) => {
    if (reduce) { el.textContent = text; return; }
    const pool = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'; let f = 0;
    const id = setInterval(() => {
      f++;
      el.textContent = [...text].map((c, k) => (c === '-' || k < f * 1.4) ? c : pool[(Math.random() * pool.length) | 0]).join('');
      if (f * 1.4 >= text.length) { clearInterval(id); el.textContent = text; }
    }, 34);
  };
  function show(i, first) {
    const x = D[i];
    dots.forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('done', k < i); d.style.setProperty('--dur', '4.6s'); });
    if (dots[i]) { dots[i].classList.remove('on'); void dots[i].offsetWidth; dots[i].classList.add('on'); }
    dec.classList.add('swap'); dWhy.classList.add('swap');
    setTimeout(() => {
      $('#dWho').textContent = x.who; $('#dAsk').textContent = x.ask;
      dec.classList.remove('swap');
      scramble(dSig, x.sig);
      tween(curScore, x.score, first ? 1600 : 1100, (v) => { dScore.textContent = Math.round(v); }); curScore = x.score;
      dBar.style.width = (x.score / 900 * 100).toFixed(1) + '%';
      dRec.className = 'pill ' + x.rec[1]; dRec.textContent = '● ' + x.rec[0];
      dWhy.innerHTML = x.why.map((w, k) => `<div style="transition-delay:${k * 90}ms"><span>0${k + 1}</span>${w}</div>`).join('');
      void dWhy.offsetWidth; dWhy.classList.remove('swap');
    }, first ? 0 : 380);
    // toast and wallet follow the decision
    setTimeout(() => {
      toast.classList.add('out');
      setTimeout(() => {
        $('#tT').textContent = x.toast[0]; $('#tS').textContent = x.toast[1];
        $('#tIc').className = 'dot ' + x.toast[2];
        toast.classList.remove('out');
        if (x.d) {
          const from = bal; bal += x.d;
          wDelta.textContent = (x.d > 0 ? '+' : '−') + naira(Math.abs(x.d));
          wDelta.className = 'delta show ' + (x.d > 0 ? 'up' : 'dn');
          tween(from, bal, 1400, (v) => { wBal.innerHTML = naira(v) + '<span>.00</span>'; });
          setTimeout(() => wDelta.classList.remove('show'), 2600);
        }
      }, 420);
    }, first ? 2200 : 700);
  }
  function startDecisions() {
    if (!dec) return;
    show(0, true);
    if (reduce) return;
    setInterval(() => {
      if (document.hidden) return;
      cur = (cur + 1) % D.length; show(cur, false);
    }, 4600);
  }

  // Sample activity counters in the hero foot
  let n = 1284, m = 412.6;
  if (!reduce) setInterval(() => {
    if (document.hidden) return;
    n += 1 + ((Math.random() * 3) | 0); m += Math.random() * 1.8;
    $('#liveN').textContent = n.toLocaleString('en-NG'); $('#liveM').textContent = '₦' + m.toFixed(1) + 'm';
  }, 2200);

  // Scroll progress and hero scroll depth
  const prog = $('#prog'), hero = $('#hero');
  const onS = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    if (!reduce && innerWidth > 1080) hero.style.setProperty('--sp', Math.min(1, scrollY / innerHeight).toFixed(3));
  };
  addEventListener('scroll', onS, { passive: true }); onS();

  if (!reduce && matchMedia('(pointer:fine)').matches) {
    // Cursor spotlight on the hero grid
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', `${e.clientX - r.left}px`); hero.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
    // Spotlight on tiles and principle cards
    $$('.tile, .pr').forEach((t) => t.addEventListener('pointermove', (e) => {
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', `${e.clientX - r.left}px`); t.style.setProperty('--my', `${e.clientY - r.top}px`);
    }));
    // Magnetic buttons
    $$('[data-mag]').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }

  // kranekredit tile: new decisions keep arriving
  const feed = $('#tKredit .feed');
  if (feed && !reduce) {
    const pool = [
      ['IO', 'Ifeoma Okafor', 'Salary advance · ₦180,000', 'KRK-802', 'Approve', 'ok'],
      ['BK', 'Bayo Kareem', 'Asset finance · ₦3,200,000', 'KRK-689', 'Refer', 'rf'],
      ['NS', 'Nkem Stores', 'Inventory loan · ₦2,500,000', 'KRK-B-756', 'Approve', 'ok'],
      ['CU', 'Chidi Umeh', 'Personal loan · ₦750,000', 'KRK-731', 'Approve', 'ok'],
      ['HA', 'Hauwa Abdullahi', 'Salary advance · ₦300,000', 'KRK-517', 'Decline', 'no'],
      ['ZL', 'Zenpack Logistics', 'Working capital · ₦12,000,000', 'KRK-B-712', 'Approve', 'ok'],
    ];
    let pi = 0;
    const row = ([av, nm, ask, sg, rec, cl]) => `<div class="r enter"><span class="av">${av}</span><div>${nm}<small>${ask}</small></div><span class="s ${cl}">${sg}<em>${rec}</em></span></div>`;
    new IntersectionObserver((e, o) => {
      if (!e[0].isIntersecting) return; o.disconnect();
      setTimeout(() => setInterval(() => {
        if (document.hidden) return;
        const rows = $$('.r', feed); const last = rows[rows.length - 1];
        last.classList.add('leave');
        setTimeout(() => { last.remove(); feed.insertAdjacentHTML('afterbegin', row(pool[pi])); pi = (pi + 1) % pool.length; }, 450);
      }, 3200), 2400);
    }, { threshold: 0.3 }).observe(feed);
  }

  // Light and dark mode: follows the device until the visitor chooses, then remembers the choice
  const root = document.documentElement, tb = $('#themeBtn'), mq = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : mq.matches;
  const label = () => { tb.setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode'); };
  label(); mq.addEventListener('change', label);
  tb.addEventListener('click', (e) => {
    const next = isDark() ? 'light' : 'dark';
    const apply = () => { root.dataset.theme = next; try { localStorage.setItem('kk-theme', next); } catch {} label(); };
    if (reduce || !document.startViewTransition) {
      root.classList.add('theming'); apply(); setTimeout(() => root.classList.remove('theming'), 450); return;
    }
    const r = tb.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('vt-theme');
    const vt = document.startViewTransition(apply);
    vt.finished.finally(() => root.classList.remove('vt-theme'));
    vt.ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::view-transition-new(root)' });
    });
  });
})();
