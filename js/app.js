/* LiXia — app shell: router, page transitions, motion, interactions. */
window.App = (() => {
  const { $, $$, I } = UI;
  const html = document.documentElement;
  const reduced = UI.reduced;
  const hasGsap = !!window.gsap;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger, Flip);

  const state = { path: null, first: true, intro: html.classList.contains('pre-on'), introDone: !html.classList.contains('pre-on') };
  let ctx = null;
  let cleanups = [];
  const later = (fn) => cleanups.push(fn);

  /* =====================================================
     Boot
     ===================================================== */
  function boot() {
    $('#hdrLogo').innerHTML = LOGO.lockup();
    $('#mmenuIcon').innerHTML = LOGO.icon();
    $('#menuBtn').innerHTML = I.menu;
    $('#themeBtn').innerHTML = I.sun + I.moon;
    UI.icons();
    UI.counts();
    greet();

    if (!reduced && hasGsap && window.Lenis) {
      App.lenis = new Lenis({ lerp: 0.105, wheelMultiplier: 1, smoothWheel: true });
      App.lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => App.lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    bindGlobal();
    headerScroll();
    announce();
    UI.cursor();
    UI.magnetic($('#hdr'));
    renderBag();

    Store.on('cart', () => { UI.counts(); renderBag(); });
    Store.on('wish', () => { UI.counts(); });
    Store.on('user', greet);

    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    addEventListener('hashchange', () => navigate());
    if (state.intro && !hasGsap) { state.intro = false; state.introDone = true; html.classList.remove('pre-on'); }
    render(parse());
    state.first = false;

    if (state.intro) intro();
    else $('#pre')?.remove();
  }

  function greet() { const u = Store.user(); $('#greet').textContent = u ? 'Hi, ' + u.name.split(' ')[0] : ''; }

  /* =====================================================
     Preloader — the logo blooms, then flies into the header
     ===================================================== */
  function intro() {
    App.lenis?.stop();
    html.style.overflow = 'hidden';
    const pre = $('#pre'), logo = $('#preLogo');
    logo.innerHTML = LOGO.lockup('', {});
    // white sheen masked to the exact logo shape
    const mask = 'url("data:image/svg+xml;utf8,' + encodeURIComponent(LOGO.lockup().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')) + '")';
    const sheen = document.createElement('div');
    sheen.className = 'pre-sheen'; sheen.innerHTML = '<i></i>';
    sheen.style.webkitMaskImage = sheen.style.maskImage = mask;
    logo.appendChild(sheen);
    $('#preTag').innerHTML = [...'Trendy picks for you'].map((c) => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    const panels = $$('#prePanels i');
    const q = (s) => logo.querySelector(s);
    const letters = ['.lg-L', '.lg-i1', '.lg-i2', '.lg-a'].map(q);
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.set([q('.lg-petals'), q('.lg-spark'), q('.lg-drop'), ...letters, q('.lg-x')], { opacity: 0 })
      .fromTo(panels, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.85, ease: 'expo.inOut', stagger: 0.1 }, 0)
      .fromTo(q('.lg-petals'), { opacity: 0, scale: 0.4, y: 80, rotate: -14 }, { opacity: 1, scale: 1, y: 0, rotate: 0, duration: 1.4 }, 0.95)
      .fromTo(q('.lg-spark'), { opacity: 0, scale: 0, rotate: -260 }, { opacity: 1, scale: 1, rotate: 0, duration: 1.3, ease: 'back.out(2)' }, 1.2)
      .fromTo(q('.lg-drop'), { opacity: 0, y: -120 }, { opacity: 1, y: 0, duration: 1, ease: 'bounce.out' }, 1.35)
      .fromTo(letters, { opacity: 0, y: 300, rotate: 8 }, { opacity: 1, y: 0, rotate: 0, duration: 1.25, stagger: 0.075 }, 1.1)
      .fromTo(q('.lg-x'), { opacity: 1, clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power3.inOut' }, 1.35)
      .to('#preTag span', { opacity: 1, duration: 0.6, stagger: 0.022, ease: 'power2.out' }, 1.75)
      .to('#preSw i', { scale: 1, duration: 0.7, stagger: 0.06, ease: 'back.out(3)' }, 1.85)
      .fromTo(sheen.firstChild, { xPercent: -110 }, { xPercent: 110, duration: 1.1, ease: 'power2.inOut' }, 2.2);

    // exit: panels peel away in reverse while the logo flies into the header
    tl.add(() => {
      const a = logo.getBoundingClientRect(), b = $('#hdrLogo').getBoundingClientRect();
      const s = b.width / a.width;
      gsap.timeline()
        .to('#preTag, #preSw', { opacity: 0, y: -10, duration: 0.4, ease: 'power2.in' }, 0)
        .to(logo, { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2), scale: s, duration: 1.15, ease: 'expo.inOut' }, 0.05)
        .set(pre, { backgroundColor: 'transparent' }, 0.1)
        .to([...panels].reverse(), { scaleY: 0, transformOrigin: '50% 0%', duration: 0.95, ease: 'expo.inOut', stagger: 0.07 }, 0.12)
        .add(finishIntro, 0.55)
        .add(() => { html.classList.remove('pre-on'); pre.remove(); }, 1.25);
    }, 3.05);
    try { sessionStorage.setItem('lx_intro', '1'); } catch {}
  }
  /* light / dark — circular reveal from the toggle */
  function toggleTheme(btnEl) {
    const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      html.dataset.theme = next;
      try { localStorage.setItem('lx_theme', next); } catch {}
      const m = $('meta[name="theme-color"]'); if (m) m.content = next === 'dark' ? '#110B0E' : '#FBF5F0';
    };
    if (!document.startViewTransition || reduced) { apply(); return; }
    const r = btnEl.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    html.classList.add('vt-theme');
    const t = document.startViewTransition(apply);
    t.ready.then(() => html.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] }, { duration: 950, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    t.finished.finally(() => html.classList.remove('vt-theme'));
  }

  function finishIntro() {
    state.introDone = true;
    html.style.overflow = '';
    App.lenis?.start();
    reveal($('#app'));
  }

  /* =====================================================
     Router (hash) + View Transitions
     ===================================================== */
  function parse() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = raw.split('?');
    return { path: path || '/', q: new URLSearchParams(qs || ''), raw };
  }
  function navigate() {
    const r = parse();
    UI.close();
    // same page, only a section changed → just scroll
    if (r.path === state.path && r.path === '/' && r.q.get('s')) { scrollToSection(r.q.get('s'), true); return; }
    if (r.path === state.path && r.path === '/shop') { applyFilter(r.q.get('c') || 'all'); return; }
    const run = () => render(r);
    if (document.startViewTransition && !reduced) {
      html.classList.add('vt-page');
      const t = document.startViewTransition(run);
      t.ready.catch(() => {});
      t.finished.finally(() => { html.classList.remove('vt-page'); ScrollTrigger?.refresh(); });
    } else {
      run();
      $('#app').classList.remove('no-vt-in'); void $('#app').offsetWidth; $('#app').classList.add('no-vt-in');
    }
  }
  function go(hash) { if (location.hash === hash) navigate(); else location.hash = hash; }

  const titles = { '/': 'LiXia — Trendy picks for you', '/shop': 'Shop — LiXia', '/checkout': 'Checkout — LiXia', '/account': 'Your account — LiXia', '/wishlist': 'Wishlist — LiXia' };

  function render(r) {
    cleanups.forEach((f) => { try { f(); } catch {} }); cleanups = [];
    ctx?.revert(); ctx = null;
    const app = $('#app');
    const seg = r.path.split('/').filter(Boolean);
    let view, page = seg[0] || 'home', title = titles[r.path];
    if (r.path === '/') view = V.home();
    else if (page === 'shop') view = V.shop(r.q);
    else if (page === 'p') { const p = Store.byId(seg[1]); view = p ? V.product(p) : V.notFound(); title = p ? `${p.name} — LiXia` : 'Not found — LiXia'; }
    else if (page === 'checkout') view = V.checkout();
    else if (page === 'order') { view = V.order(Store.getOrder(seg[1])); title = 'Thank you — LiXia'; }
    else if (page === 'account') { const me = Store.user(); view = me ? V.account(me, r.q) : V.auth(r.q); }
    else if (page === 'wishlist') view = V.wishlist();
    else { view = V.notFound(); page = '404'; }
    app.innerHTML = view + (page === 'checkout' ? '' : V.footer());
    document.title = title || titles['/'];
    UI.icons(app);
    state.path = r.path;
    state.page = page;

    // nav state
    const navKey = page === 'home' ? (r.q.get('s') || 'home') : page;
    $$('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === navKey || (page === 'p' && a.dataset.nav === 'shop')));
    $('#dock').classList.toggle('away', page === 'p' || page === 'checkout');
    document.body.classList.toggle('has-buybar', page === 'p');

    window.scrollTo(0, 0);
    App.lenis?.scrollTo(0, { immediate: true, force: true });
    $('#hdr').classList.remove('hide');

    ctx = hasGsap ? gsap.context(() => {}, app) : null;
    const init = { home: initHome, shop: () => initShop(r.q), p: () => initProduct(Store.byId(seg[1])), checkout: initCheckout, order: initOrder, account: initAccount };
    (init[page] || (() => {}))();
    initFooter();
    UI.magnetic(app);

    if (state.introDone) reveal(app);
    if (r.q.get('s')) scrollToSection(r.q.get('s'), false);
    if (!state.first) app.focus({ preventScroll: true });
  }

  function scrollToSection(id, smooth) {
    const el = document.getElementById(id); if (!el) return;
    const off = -($('#hdr').offsetHeight - 1);
    if (App.lenis) App.lenis.scrollTo(el, { offset: off, immediate: !smooth, duration: 1.6, force: true });
    else el.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant' });
    $$('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === id));
  }

  /* =====================================================
     Scroll reveals
     ===================================================== */
  function reveal(root) {
    if (!hasGsap || reduced) { $$('[data-reveal],[data-img]', root).forEach((e) => { e.style.opacity = 1; e.style.transform = 'none'; e.style.clipPath = 'none'; }); $$('[data-split]', root).forEach(UI.split); $$('.wi, .ci', root).forEach((w) => (w.style.transform = 'none')); return; }
    ctx?.add(() => {
      $$('[data-split]', root).forEach((el) => {
        UI.split(el);
        const chars = el.dataset.split === 'chars';
        const st = { trigger: el, start: 'top 90%', once: true };
        if (chars) gsap.fromTo($$('.ci', el), { yPercent: 115, y: 0, rotate: 9 }, { yPercent: 0, y: 0, rotate: 0, duration: 1.15, ease: 'expo.out', stagger: 0.02, scrollTrigger: st });
        else gsap.fromTo($$('.wi', el), { yPercent: 115, y: 0 }, { yPercent: 0, y: 0, duration: 1.25, ease: 'expo.out', stagger: 0.06, scrollTrigger: st });
        const pill = el.querySelector('.pill-img');
        if (pill) gsap.fromTo(pill, { scale: 0, rotate: -14 }, { scale: 1, rotate: 0, duration: 1.3, ease: 'back.out(1.7)', delay: 0.3, scrollTrigger: st });
      });
      ScrollTrigger.batch($$('[data-reveal]', root), {
        start: 'top 92%', once: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
      });
      $$('[data-img]', root).forEach((el) => {
        const im = el.querySelector('img');
        gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0% round 16px)' }, { clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 88%', once: true }, onComplete: () => (el.style.clipPath = 'none') });
        if (im) gsap.fromTo(im, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
    });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }

  /* =====================================================
     Header behaviour + announcement
     ===================================================== */
  function headerScroll() {
    let last = 0;
    const hdr = $('#hdr');
    const on = () => {
      const y = window.scrollY;
      hdr.classList.toggle('scrolled', y > 40);
      if (Math.abs(y - last) > 6) { hdr.classList.toggle('hide', y > last && y > 420 && !UI.isOpen('mmenu')); last = y; }
    };
    addEventListener('scroll', on, { passive: true });
  }
  function announce() {
    const s = $$('#announce span'); let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      const cur = s[i]; i = (i + 1) % s.length;
      cur.classList.add('out'); cur.classList.remove('on');
      s[i].classList.remove('out'); s[i].classList.add('on');
      setTimeout(() => cur.classList.remove('out'), 900);
    }, 3800);
  }

  /* =====================================================
     HOME
     ===================================================== */
  function initHome() {
    initDeck();
    initRituals();
    initSpot();
    initFlow();
    initPill();
    initMarquee();
    if (!hasGsap || reduced) return;
    ctx.add(() => {
      gsap.to('.stage-mark', { rotate: 35, yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.fromTo('.night-media img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.night', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo('.night-media', { rotate: -3 }, { rotate: 2, ease: 'none', scrollTrigger: { trigger: '.night', start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  /* hero: the little photo capsule inside the headline cycles products */
  function initPill() {
    const pill = $('#pillImg'); if (!pill || reduced) return;
    const ims = $$('img', pill); let k = 0;
    const t = setInterval(() => {
      if (document.hidden || !state.introDone) return;
      ims[k].classList.remove('on'); k = (k + 1) % ims.length; ims[k].classList.add('on');
      if (hasGsap) gsap.fromTo(pill, { scale: 0.9 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1, .55)' });
    }, 2400);
    later(() => clearInterval(t));
  }

  /* marquee bands — direction and speed follow the scroll */
  function initMarquee() {
    const rows = [['#mq1 .mq-track', -1, 2], ['#mq2 .mq-track', 1, 3]].map(([sel, dir, reps]) => ({ el: $(sel), dir, reps, x: 0, w: 0 })).filter((r) => r.el);
    if (!rows.length || !hasGsap || reduced) return;
    const measure = () => rows.forEach((r) => { r.w = r.el.scrollWidth / r.reps; });
    measure();
    const ro = new ResizeObserver(measure); rows.forEach((r) => ro.observe(r.el));
    let vis = true, vel = 0, sign = 1;
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe($('.mq-wrap'));
    const tick = (time, dt) => {
      if (!vis) return;
      const v = App.lenis ? App.lenis.velocity : 0;
      vel += (v - vel) * 0.12;
      if (vel < -0.4) sign = -1; else if (vel > 0.4) sign = 1;
      const speed = (0.7 + Math.min(Math.abs(vel) * 0.35, 9)) * sign * Math.min(dt, 50) / 16.67;
      rows.forEach((r) => {
        r.x += r.dir * speed;
        if (r.x <= -r.w) r.x += r.w; else if (r.x > 0) r.x -= r.w;
        r.el.style.transform = `translate3d(${r.x.toFixed(2)}px,0,0)`;
      });
    };
    gsap.ticker.add(tick);
    later(() => { gsap.ticker.remove(tick); ro.disconnect(); io.disconnect(); });
  }

  /* hero card deck — auto-cycles, swipe/drag, click to open */
  function initDeck() {
    const deck = $('#deck'); if (!deck) return;
    const cards = $$('.dcard', deck);
    let order = cards.map((_, i) => i);
    const N = cards.length;
    const pose = (k) => [
      { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 },
      { xPercent: 11, y: 8, rotate: 6, scale: 0.92, opacity: 1 },
      { xPercent: -12, y: 14, rotate: -7, scale: 0.85, opacity: 1 },
      { xPercent: 2, y: 24, rotate: 2, scale: 0.8, opacity: 0 },
    ][Math.min(k, 3)];
    const lay = (anim = true) => order.forEach((ci, k) => {
      const p = { x: 0, xPercent: 0, ...pose(k), zIndex: N - k };
      hasGsap && anim ? gsap.to(cards[ci], { ...p, duration: 0.95, ease: 'expo.out', overwrite: 'auto' }) : hasGsap ? gsap.set(cards[ci], p) : Object.assign(cards[ci].style, { zIndex: N - k, opacity: k > 2 ? 0 : 1 });
    });
    const stage = $('#stage');
    const label = () => {
      $('#deckN').textContent = String(order[0] + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
      stage?.style.setProperty('--sc', cards[order[0]].dataset.tint);
    };
    lay(false); label();

    let busy = false;
    function next(dir = 1) {
      if (busy || !hasGsap) return; busy = true;
      if (dir > 0) {
        const front = cards[order[0]];
        gsap.to(front, { xPercent: -135, rotate: -16, duration: 0.55, ease: 'power3.in', onComplete: () => { order.push(order.shift()); gsap.set(front, { zIndex: 0 }); lay(); label(); busy = false; } });
        gsap.delayedCall(0.18, () => order.slice(1).forEach((ci, k) => gsap.to(cards[ci], { ...pose(k), x: 0, duration: 0.9, ease: 'expo.out' })));
      } else {
        order.unshift(order.pop());
        const c = cards[order[0]];
        gsap.set(c, { zIndex: N + 1, xPercent: -135, rotate: -16, opacity: 1, scale: 1, y: 0 });
        lay(); label(); setTimeout(() => (busy = false), 500);
      }
      restartTimer();
    }
    // autoplay with progress bar
    let tw = null, visible = true;
    function restartTimer() {
      tw?.kill();
      if (!hasGsap || reduced) return;
      tw = gsap.fromTo('#deckBar', { scaleX: 0 }, { scaleX: 1, duration: 4.6, ease: 'none', paused: !visible || hover, delay: state.introDone ? 0 : 3, onComplete: () => next(1) });
    }
    let hover = false;
    deck.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; tw?.pause(); } });
    deck.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hover = false; visible && tw?.play(); } });
    if (hasGsap) ctx.add(() => ScrollTrigger.create({ trigger: deck, start: 'top bottom', end: 'bottom top', onToggle: (s) => { visible = s.isActive; visible && !hover ? tw?.play() : tw?.pause(); } }));
    restartTimer();
    later(() => tw?.kill());

    // drag / swipe
    let sx = 0, sy = 0, dx = 0, drag = false, moved = false;
    deck.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || busy) return;
      drag = true; moved = false; sx = e.clientX; sy = e.clientY; dx = 0;
      deck.setPointerCapture?.(e.pointerId);
    });
    deck.addEventListener('pointermove', (e) => {
      if (!drag || !hasGsap) return;
      dx = e.clientX - sx;
      if (!moved && Math.abs(e.clientY - sy) > Math.abs(dx) && Math.abs(e.clientY - sy) > 8) { drag = false; return; }
      if (Math.abs(dx) > 6) moved = true;
      gsap.set(cards[order[0]], { x: dx, rotate: dx / 18 });
    });
    const end = () => {
      if (!drag) return; drag = false;
      if (dx < -70) next(1); else if (dx > 70) next(-1);
      else if (hasGsap) gsap.to(cards[order[0]], { x: 0, rotate: 0, duration: 0.8, ease: 'elastic.out(1, .6)' });
    };
    deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end);
    deck.addEventListener('click', (e) => {
      if (moved || e.target.closest('button')) return;
      go('#/p/' + cards[order[0]].dataset.id);
    });
    deck.next = next;
  }

  /* rituals — floating image follows the cursor */
  function initRituals() {
    const list = $('#rituals-list'), fl = $('#rfloat');
    if (!list || !fl || !UI.fine || !hasGsap) return;
    const xTo = gsap.quickTo(fl, 'x', { duration: 0.7, ease: 'power3' }), yTo = gsap.quickTo(fl, 'y', { duration: 0.7, ease: 'power3' });
    const rTo = gsap.quickTo(fl, 'rotate', { duration: 0.9, ease: 'power3' });
    let lx = 0;
    const move = (e) => { xTo(e.clientX + 30); yTo(e.clientY - 160); rTo(Math.max(-8, Math.min(8, (e.clientX - lx) * 0.4))); lx = e.clientX; };
    list.addEventListener('pointermove', move);
    list.addEventListener('pointerleave', () => fl.classList.remove('on'));
    $$('.ritual', list).forEach((r) => r.addEventListener('pointerenter', () => {
      fl.classList.add('on');
      $$('img', fl).forEach((i) => i.classList.toggle('on', i.dataset.k === r.dataset.kimg));
    }));
  }

  /* spotlight — chapters tint the section & swap the sticky image */
  function initSpot() {
    const spot = $('#spot'); if (!spot) return;
    const imgs = $$('#spotMedia img');
    const show = (k, cap) => { imgs.forEach((im, i) => im.classList.toggle('on', i === +k)); if (cap) $('#spotCap').textContent = cap; };
    if (hasGsap) ctx.add(() => {
      $$('.chapter', spot).forEach((ch) => ScrollTrigger.create({
        trigger: ch, start: 'top 60%', end: 'bottom 40%',
        onToggle: (s) => { if (s.isActive) { spot.style.setProperty('--tint', ch.dataset.tint); show(ch.dataset.k, ch.dataset.cap); } },
      }));
    });
    const pick = $('#spotPick');
    pick?.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', pick).forEach((x) => x.classList.toggle('on', x === b));
      const map = { Mint: [0, '#BFE6D7', 'Mint'], Lilac: [1, '#D6CBF3', 'Lilac'], Rose: [2, '#F4C6DA', 'Rose · customer photo'] }[b.dataset.variant];
      if (map) { show(map[0], map[2]); spot.style.setProperty('--tint', map[1]); }
    });
  }

  /* reviews — cover-flow of real customer photos, synced quotes */
  function initFlow() {
    const flow = $('#flow'); if (!flow) return;
    const items = REVIEWS;
    const cards = $$('.flow-card', flow);
    let a = 0, qi = 0;
    const N = cards.length;
    const place = () => cards.forEach((c, i) => {
      let d = i - a; if (d > N / 2) d -= N; if (d < -N / 2) d += N;
      const ad = Math.abs(d);
      c.style.transform = `translate(-50%,-50%) translateX(${d * 44}%) translateZ(${-ad * 140}px) rotateY(${-d * 16}deg) scale(${1 - ad * 0.12})`;
      c.style.opacity = ad > 1 ? 0 : 1 - ad * 0.3;
      c.style.pointerEvents = ad > 1 ? 'none' : '';
      c.style.zIndex = 10 - ad;
      c.style.filter = ad ? 'saturate(.7)' : 'none';
    });
    const swap = $('#rvSwap');
    const quoteHTML = (r) => `<p class="rv-q ${r.lang === 'bn' ? 'bn' : 'en-q'}" ${r.lang === 'bn' ? 'lang="bn"' : ''}>${UI.esc(r.quote)}</p>${r.en ? `<p class="rv-en">“${UI.esc(r.en)}”</p>` : ''}
      <div class="rv-who"><span class="av">${LOGO.icon()}</span><span><b>${UI.esc(r.name)}</b><span>${UI.esc(r.via)}${r.product ? ' · ' + UI.esc(Store.byId(r.product).short) : ''}</span></span></div>`;
    const capHTML = (r) => `<p class="rv-q en-q">${UI.esc(r.caption)}.</p><p class="rv-en">A photo a customer sent us after unboxing.</p>
      <div class="rv-who"><span class="av">${LOGO.icon()}</span><span><b>${UI.esc(r.name)}</b><span>${UI.esc(r.via)} · ${UI.esc(Store.byId(r.product).short)}</span></span></div>`;
    const setQuote = (r, instant) => {
      const html = r.photoOnly ? capHTML(r) : quoteHTML(r);
      $('#rvCt').textContent = String(a + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
      if (instant) { swap.innerHTML = html; return; }
      swap.classList.add('out');
      clearTimeout(swap._t);
      swap._t = setTimeout(() => { swap.innerHTML = html; swap.classList.remove('out'); }, 380);
    };
    const toCard = (i, instant) => { a = (i + N) % N; place(); setQuote(items[a], instant); };
    toCard(0, true);
    let swiped = false;
    flow.addEventListener('click', (e) => {
      if (swiped) { swiped = false; return; }
      const c = e.target.closest('.flow-card'); if (!c) return;
      if (+c.dataset.i === a) { items[a].img && UI.lightbox(items[a].img); } else toCard(+c.dataset.i);
      restart();
    });
    flow.next = () => { toCard(a + 1); restart(); };
    flow.prev = () => { toCard(a - 1); restart(); };
    // swipe
    let sx = null;
    flow.addEventListener('pointerdown', (e) => { sx = e.clientX; swiped = false; });
    flow.addEventListener('pointerup', (e) => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 50) { swiped = true; d < 0 ? flow.next() : flow.prev(); } });
    // autoplay while visible
    let t = null, vis = false;
    const restart = () => { clearInterval(t); if (!reduced) t = setInterval(() => vis && !document.hidden && toCard(a + 1), 6500); };
    if (hasGsap) ctx.add(() => ScrollTrigger.create({ trigger: flow, start: 'top bottom', end: 'bottom top', onToggle: (s) => (vis = s.isActive) }));
    restart();
    later(() => clearInterval(t));
  }

  function initFooter() {
    const w = $('#footWord');
    if (!w || !hasGsap || reduced) return;
    ctx.add(() => gsap.fromTo(w, { yPercent: 35, opacity: 0.2 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom bottom', scrub: true } }));
  }

  /* =====================================================
     SHOP — filters with FLIP
     ===================================================== */
  function initShop(q) {
    const c = q.get('c') || 'all';
    const chips = $('#chips');
    requestAnimationFrame(() => { UI.slide(chips, '.chip', '.chip-bg'); applyFilter(c, true); });
    const ro = new ResizeObserver(() => UI.slide(chips, '.chip', '.chip-bg')); ro.observe(chips); later(() => ro.disconnect());
    $('#sort').addEventListener('change', (e) => {
      const grid = $('#shopGrid');
      const st = hasGsap ? Flip.getState($$('.pcard', grid)) : null;
      const arr = $$('.pcard', grid);
      const idx = (el) => PRODUCTS.findIndex((p) => p.id === el.dataset.id);
      const pr = (el) => Store.byId(el.dataset.id).price;
      arr.sort((a, b) => (e.target.value === 'lo' ? pr(a) - pr(b) : e.target.value === 'hi' ? pr(b) - pr(a) : idx(a) - idx(b))).forEach((el) => grid.appendChild(el));
      if (st) Flip.from(st, { duration: 0.8, ease: 'expo.inOut', stagger: 0.02 });
    });
  }
  function applyFilter(c, instant) {
    const chips = $('#chips'); if (!chips) return;
    $$('.chip', chips).forEach((b) => b.classList.toggle('on', b.dataset.c === c));
    UI.slide(chips, '.chip', '.chip-bg');
    const cat = CATEGORIES.find((x) => x.id === c);
    const grid = $('#shopGrid');
    const cards = $$('.pcard', grid);
    const st = hasGsap && !instant ? Flip.getState(cards) : null;
    cards.forEach((el) => { el.style.display = c === 'all' || Store.byId(el.dataset.id).cat === c ? '' : 'none'; });
    if (st) Flip.from(st, { duration: 0.75, ease: 'expo.inOut', absolute: true, scale: true, onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.25 }), onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.4 }) });
    if (!instant) {
      cards.forEach((el) => { if (el.style.display !== 'none') { el.style.opacity = 1; } });
      const h = $('.page-head h1'), e = $('.page-head .eyebrow');
      if (h) h.innerHTML = cat ? `<span class="w"><span class="wi accent">${cat.name}</span></span>` : '<span class="w"><span class="wi">All</span></span> <span class="w"><span class="wi accent">picks</span></span>';
      if (e) e.textContent = cat ? cat.blurb : 'Shop';
      if (hasGsap) gsap.fromTo('.page-head h1 .wi', { yPercent: 115, y: 0 }, { yPercent: 0, y: 0, duration: 1, ease: 'expo.out' });
      history.replaceState(null, '', '#/shop' + (c === 'all' ? '' : '?c=' + c));
      state.path = '/shop';
    }
  }

  /* =====================================================
     PRODUCT
     ===================================================== */
  function initProduct(p) {
    if (!p) return;
    const main = $('#galMain');
    const imgs = $$('img', main);
    let cur = 0, qty = 1, variant = p.option?.values[0].name || '';
    const optImg = { Lilac: 'inhaler-lilac', Rose: 'review-inhaler-pink', Mint: 'inhaler-trio', 'Hair & Body Mist · 75 ml': 'wpm-mist', 'Body Lotion · 75 ml': 'wpm-set', 'Whipped Body Scrub · 100 g': 'wpm-set', 'The full set': 'wpm-set' };
    const mobile = () => matchMedia('(max-width: 900px)').matches;
    function show(i) {
      cur = i;
      if (mobile()) { main.scrollTo({ left: main.clientWidth * i, behavior: 'smooth' }); }
      else imgs.forEach((im, k) => im.classList.toggle('leave', k !== i));
      $$('.gal-thumbs button').forEach((b, k) => b.classList.toggle('on', k === i));
      $$('#galDots i').forEach((d, k) => d.classList.toggle('on', k === i));
      $('#custTag').hidden = !imgs[i].dataset.cust;
    }
    main.addEventListener('scroll', () => { if (!mobile()) return; const i = Math.round(main.scrollLeft / main.clientWidth); $$('#galDots i').forEach((d, k) => d.classList.toggle('on', k === i)); cur = i; }, { passive: true });
    main.addEventListener('click', () => { if (!mobile()) UI.lightbox(imgs[cur].dataset.src, p.name); });
    App.pdp = {
      gal: (i) => show(i),
      opt(v) {
        variant = v;
        $$('#opts .opt').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
        $('#optName').textContent = v;
        const pr = UI.money(Store.priceOf(p, v));
        $('#pdpPrice').innerHTML = pr; $('#bbPrice').innerHTML = pr;
        if (hasGsap) gsap.fromTo('#pdpPrice .price', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' });
        const k = imgs.findIndex((im) => im.dataset.src === optImg[v]);
        if (k >= 0 && k !== cur) show(k);
      },
      qty(d) { qty = Math.max(1, Math.min(20, qty + d)); $('#pqn').textContent = qty; },
      get: () => ({ variant, qty, from: imgs[cur] }),
    };
    // sticky buy bar on mobile when main button leaves view
    const addBtn = $('.buy-row .btn');
    const io = new IntersectionObserver(([e]) => $('#buybar').classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(addBtn); later(() => io.disconnect());
    bindReviewForm($('#rform'), p.id, () => { $('#prvList').innerHTML = V.reviewCards(REVIEWS.filter((r) => r.product === p.id && !r.photoOnly), Store.userReviews(p.id)); UI.icons($('#prvList')); $$('#prvList [data-reveal]').forEach((e) => { e.style.opacity = 1; e.style.transform = 'none'; }); });
  }

  function bindReviewForm(form, pid, done) {
    if (!form) return;
    let rating = 0;
    const stars = $$('#rate button', form);
    const paint = (n) => stars.forEach((s, i) => s.classList.toggle('on', i < n));
    stars.forEach((s) => {
      s.addEventListener('click', () => { rating = +s.dataset.n; paint(rating); });
      s.addEventListener('pointerenter', () => paint(+s.dataset.n));
      s.addEventListener('pointerleave', () => paint(rating));
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const n = $('#rn', form), t = $('#rt', form);
      let ok = true;
      [[n, n.value.trim().length >= 2], [t, t.value.trim().length >= 3]].forEach(([el, good]) => { el.parentElement.classList.toggle('err', !good); if (!good) ok = false; });
      if (!rating) { $('#rate', form).classList.remove('shake'); void form.offsetWidth; $('#rate', form).classList.add('shake'); ok = false; }
      if (!ok) return;
      const id = pid || $('#rmP', form).value;
      Store.addReview({ product: id, name: n.value.trim(), text: t.value.trim(), rating });
      form.reset(); rating = 0; paint(0);
      UI.toast('Thank you, your review is live');
      done?.(id);
    });
  }

  /* =====================================================
     CHECKOUT
     ===================================================== */
  function initCheckout() {
    const form = $('#coForm'); if (!form) return;
    const g = Store.user() || Store.guestDetails() || {};
    let area = g.area || 'inside', pay = 'cod';
    const seg = $('#areaSeg');
    const totals = () => {
      const fee = STORE.delivery[area].fee, tot = Store.subtotal() + fee;
      $('#coFee').innerHTML = UI.money(fee); $('#coTotal').innerHTML = UI.money(tot);
      $('#bkAmt').textContent = '৳' + tot.toLocaleString('en-IN');
    };
    requestAnimationFrame(() => UI.slide(seg, 'button', '.seg-bg'));
    totals();
    App.co = {
      area(a) { area = a; $$('button', seg).forEach((b) => b.classList.toggle('on', b.dataset.a === a)); UI.slide(seg, 'button', '.seg-bg'); totals(); if (hasGsap) gsap.fromTo('#coTotal .price', { yPercent: 50, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }); },
      pay(p) { pay = p; $$('[data-pay]').forEach((c) => c.classList.toggle('on', c.dataset.pay === p)); },
      async place(btnEl) {
        const v = (id) => $('#' + id).value.trim();
        const phone = (s) => s.replace(/[^\d]/g, '').replace(/^88/, '');
        const checks = [
          ['cn', v('cn').length >= 2],
          ['cp', /^01[3-9]\d{8}$/.test(phone(v('cp')))],
          ['ce', Store.user() ? true : !v('ce') || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('ce'))],
          ['cc', v('cc').length >= 2],
          ['ca', v('ca').length >= 6],
        ];
        if (pay === 'bkash') checks.push(['bn', /^01[3-9]\d{8}$/.test(phone(v('bn')))], ['bt', /^[A-Z0-9]{8,12}$/i.test(v('bt'))]);
        let first = null;
        checks.forEach(([id, ok]) => { const f = $('#' + id).parentElement; f.classList.toggle('err', !ok); if (!ok && !first) first = f; });
        if (first) {
          first.classList.remove('shake'); void first.offsetWidth; first.classList.add('shake');
          App.lenis ? App.lenis.scrollTo(first, { offset: -120, duration: 1 }) : first.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        btnEl.classList.add('loading');
        await new Promise((r) => setTimeout(r, 1100));
        const o = Store.placeOrder({
          customer: { name: v('cn'), phone: phone(v('cp')), email: Store.user()?.email || v('ce'), city: v('cc'), address: v('ca'), note: v('cnote') },
          area,
          payment: pay === 'bkash' ? { method: 'bkash', from: phone(v('bn')), trx: v('bt').toUpperCase() } : { method: 'cod' },
        });
        go('#/order/' + o.id);
      },
    };
    $$('.field input, .field textarea', form).forEach((el) => el.addEventListener('input', () => el.parentElement.classList.remove('err')));
  }

  function initOrder() {
    const b = $('#doneBadge');
    if (!b || !hasGsap || reduced) return;
    ctx.add(() => {
      gsap.fromTo(b, { scale: 0.6, rotate: -25, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 1.6, ease: 'expo.out', delay: 0.3 });
      gsap.to(b.querySelector('svg'), { rotate: 360, duration: 40, ease: 'none', repeat: -1 });
    });
  }

  /* =====================================================
     ACCOUNT
     ===================================================== */
  function initAccount() {
    const seg = $('#authSeg') || $('#acctSeg');
    if (seg) requestAnimationFrame(() => UI.slide(seg, seg.id === 'acctSeg' ? 'a' : 'button', '.seg-bg'));
    const form = $('#authForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const up = form.dataset.mode === 'up';
        const n = $('#an').value.trim(), em = $('#ae').value.trim(), pw = $('#ap').value;
        const checks = [['ae', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)], ['ap', pw.length >= 6]];
        if (up) checks.unshift(['an', n.length >= 2]);
        let bad = false;
        checks.forEach(([id, ok]) => { $('#' + id).parentElement.classList.toggle('err', !ok); if (!ok) bad = true; });
        const err = $('#authErr'); err.classList.remove('on');
        if (bad) return;
        const b = $('#authBtn'); b.classList.add('loading');
        try {
          await new Promise((r) => setTimeout(r, 700));
          const u = up ? await Store.signUp({ name: n, email: em, password: pw }) : await Store.signIn({ email: em, password: pw });
          UI.toast(up ? `Welcome to LiXia, ${UI.esc(u.name.split(' ')[0])}` : `Welcome back, ${UI.esc(u.name.split(' ')[0])}`);
          const next = parse().q.get('next');
          go(next === 'checkout' ? '#/checkout' : '#/account');
        } catch (ex) {
          b.classList.remove('loading');
          err.textContent = ex.message; err.classList.add('on');
          form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
        }
      });
      $$('.field input', form).forEach((el) => el.addEventListener('input', () => el.parentElement.classList.remove('err')));
    }
    const det = $('#detForm');
    det?.addEventListener('submit', (e) => {
      e.preventDefault();
      Store.updateUser({ name: $('#dn').value.trim() || Store.user().name, phone: $('#dp').value.trim(), city: $('#dc').value.trim(), address: $('#da').value.trim() });
      UI.toast('Details saved');
    });
  }
  function authTab(t) {
    const form = $('#authForm'); if (!form) return;
    form.dataset.mode = t;
    $$('#authSeg button').forEach((b) => b.classList.toggle('on', b.dataset.t === t));
    UI.slide($('#authSeg'), 'button', '.seg-bg');
    $('#fName').hidden = t !== 'up';
    $('#authBtn .b-t').textContent = t === 'up' ? 'Create account' : 'Sign in';
    $('#ap').autocomplete = t === 'up' ? 'new-password' : 'current-password';
    $('#authErr').classList.remove('on');
    const h = $('#authTitle');
    h.innerHTML = t === 'up' ? 'Create your <span class="accent">account</span>' : 'Welcome <span class="accent">back</span>';
    delete h.dataset.splitDone; UI.split(h);
    if (hasGsap) gsap.fromTo($$('.wi', h), { yPercent: 115, y: 0 }, { yPercent: 0, y: 0, duration: 1, ease: 'expo.out', stagger: 0.05 });
  }

  /* =====================================================
     Bag drawer
     ===================================================== */
  function renderBag() {
    $('#bagBody').innerHTML = V.bagBody();
    $('#bagFoot').innerHTML = V.bagFoot();
    UI.icons($('#bag'));
    UI.counts();
    UI.magnetic($('#bag'));
  }

  /* =====================================================
     Search
     ===================================================== */
  function search(qs) {
    const q = qs.trim().toLowerCase();
    const res = q ? PRODUCTS.filter((p) => [p.name, p.brand, p.cat, p.desc, ...(p.option?.values.map((v) => v.name) || [])].join(' ').toLowerCase().includes(q)) : [];
    $('#sres').innerHTML = q
      ? res.length ? res.map((p, i) => `<a class="sres" href="#/p/${p.id}" style="animation-delay:${i * 0.04}s">${UI.img(p.images[0], '', '', '64px')}<div><h4>${UI.esc(p.name)}</h4><p>${UI.esc(p.brand)}</p></div>${UI.money(p.price)}</a>`).join('')
        : `<p class="small" style="padding:24px 0">Nothing for “${UI.esc(qs)}” yet. Try “inhaler” or “vanilla”.</p>`
      : '';
  }

  /* =====================================================
     Global event delegation
     ===================================================== */
  function addProduct(id, variant, qty, fromEl) {
    const p = Store.byId(id);
    Store.addToCart(id, variant, qty);
    UI.flyToBag(fromEl, p.images[0]);
    const v = variant || p.option?.values[0]?.name;
    UI.toast(`<b style="font-weight:600">${UI.esc(p.short)}</b>${v ? ` · ${UI.esc(v)}` : ''} added`, { thumb: p.images[0], link: ['View bag', '#bag'] });
  }

  function bindGlobal() {
    document.addEventListener('click', async (e) => {
      const t = e.target.closest('[data-act]');
      // links inside overlays close them; "#bag" opens the drawer
      const a = e.target.closest('a[href]');
      if (a && a.getAttribute('href') === '#bag') { e.preventDefault(); UI.open('bag'); return; }
      if (a && a.getAttribute('href').startsWith('#/') && !t) { if (a.getAttribute('href') === location.hash) { e.preventDefault(); UI.close(); App.lenis ? App.lenis.scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' }); } return; }
      if (!t) return;
      const act = t.dataset.act, id = t.dataset.id;
      switch (act) {
        case 'add': {
          e.preventDefault();
          const card = t.closest('.pcard, .dcard');
          addProduct(id, null, 1, card?.querySelector('img') || t);
          break;
        }
        case 'add-spot': addProduct(id, $('#spotPick .on')?.dataset.variant, 1, $('#spotMedia img.on')); break;
        case 'add-pdp': { const s = App.pdp.get(); addProduct(id, s.variant, s.qty, s.from); break; }
        case 'buy-now': { const s = App.pdp.get(); Store.addToCart(id, s.variant, s.qty); go('#/checkout'); break; }
        case 'wish': {
          e.preventDefault();
          const on = Store.toggleWish(id);
          $$(`[data-act="wish"][data-id="${id}"]`).forEach((b) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
          if (on) { UI.burst(t); UI.bump('wish'); UI.toast('Saved to your wishlist', { thumb: Store.byId(id).images[0], link: ['View', '#/wishlist'] }); }
          else if (state.page === 'wishlist') { const c = t.closest('.pcard'); if (hasGsap) gsap.to(c, { opacity: 0, scale: 0.92, duration: 0.45, onComplete: () => navigate() }); }
          break;
        }
        case 'bag': UI.isOpen('bag') ? UI.close() : UI.open('bag'); break;
        case 'search': UI.open('search'); break;
        case 'theme': toggleTheme(t); break;
        case 'close': case 'close-link': UI.close(); break;
        case 'qty': { const l = Store.cartLines().find((x) => x.key === t.dataset.key); if (l) Store.setQty(l.key, l.qty + +t.dataset.d); break; }
        case 'rm': {
          const row = t.closest('.line-item');
          const key = t.dataset.key;
          if (hasGsap) gsap.to(row, { opacity: 0, x: 30, height: 0, paddingTop: 0, paddingBottom: 0, duration: 0.5, ease: 'expo.inOut', onComplete: () => Store.setQty(key, 0) });
          else Store.setQty(key, 0);
          break;
        }
        case 'deck-next': $('#deck')?.next(1); break;
        case 'deck-prev': $('#deck')?.next(-1); break;
        case 'rv-next': $('#flow')?.next(); break;
        case 'rv-prev': $('#flow')?.prev(); break;
        case 'review-any': UI.modal(V.reviewModal()); bindReviewForm($('#rmForm'), null, (pid) => { UI.close(); UI.toast('Thank you, your review is live', { link: ['See it', '#/p/' + pid] }); }); break;
        case 'filter': applyFilter(t.dataset.c); break;
        case 'gal': App.pdp.gal(+t.dataset.i); break;
        case 'opt': App.pdp.opt(t.dataset.v); break;
        case 'pq': App.pdp.qty(+t.dataset.d); break;
        case 'zoom': UI.lightbox(t.dataset.src); break;
        case 'area': App.co.area(t.dataset.a); break;
        case 'pay': App.co.pay(t.dataset.p); break;
        case 'place': App.co.place(t); break;
        case 'copy': try { await navigator.clipboard.writeText(t.dataset.v); UI.toast('bKash number copied'); } catch { UI.toast(t.dataset.v); } break;
        case 'authtab': authTab(t.dataset.t); break;
        case 'eye': { const p = $('#ap'); p.type = p.type === 'password' ? 'text' : 'password'; break; }
        case 'signout': Store.signOut(); UI.toast('Signed out. See you soon'); go('#/'); break;
      }
    });

    $('#menuBtn').addEventListener('click', () => {
      if (UI.isOpen('mmenu')) { UI.close(); return; }
      UI.open('mmenu'); $('#menuBtn').innerHTML = I.x; $('#menuBtn').setAttribute('aria-expanded', 'true');
    });
    $('#scrim').addEventListener('click', () => UI.close());
    $('#q').addEventListener('input', (e) => search(e.target.value));
    $('#sugg').innerHTML = ['Inhaler', 'Mist', 'Vanilla', 'Lotion', 'Sleep'].map((s) => `<button class="chip" data-s="${s}">${s}</button>`).join('');
    $('#sugg').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) { $('#q').value = b.dataset.s; search(b.dataset.s); } });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') UI.close();
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName))) { e.preventDefault(); UI.open('search'); }
    });
    document.addEventListener('submit', (e) => {
      if (e.target.id === 'news') { e.preventDefault(); const i = e.target.querySelector('input'); if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.value)) { i.value = ''; UI.toast('You’re on the restock list'); } else { e.target.classList.remove('shake'); void e.target.offsetWidth; e.target.classList.add('shake'); } }
    });
    addEventListener('resize', () => { const c = $('#chips'); if (c) UI.slide(c, '.chip', '.chip-bg'); }, { passive: true });
  }

  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
  return { lenis: null, go };
})();
