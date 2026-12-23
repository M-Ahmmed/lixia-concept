/* LiXia — app shell: router, page transitions, motion, interactions. */
window.App = (() => {
  const { $, $$, I } = UI;
  const html = document.documentElement;
  const reduced = UI.reduced;
  const hasGsap = !!window.gsap;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger, Flip);

  const state = { path: null, first: true, intro: html.classList.contains('pre-on'), introDone: !html.classList.contains('pre-on') };
  let ctx = null;
  let held = null; // tweens built behind the intro, played the moment it lifts
  const afterIntro = []; // things that should only start once the intro has lifted
  let cleanups = [];
  const later = (fn) => cleanups.push(fn);

  /* =====================================================
     Boot
     ===================================================== */
  function boot() {
    $('#hdrLogo').innerHTML = LOGO.lockup('', { mono: true });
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
     Preloader — the LiXia lotus. Brand colours sweep up, the lotus
     unfolds, the sparkle turns in, the droplet falls into place, the
     name rises and a rose-gold shimmer crosses it. Then the logo glides
     into the header while the colours peel away to the page.
     ===================================================== */
  function intro() {
    // Lenis's stopped state locks scrolling with a class; toggling inline overflow would re-flow the page mid-flight
    if (App.lenis) App.lenis.stop(); else html.style.overflow = 'hidden';
    const pre = $('#pre'), logo = $('#preLogo'), tag = $('#preTag');
    logo.innerHTML = LOGO.lockup('', { mono: true });
    // rose-gold shimmer, masked to the exact logo shape
    const shape = LOGO.lockup('', { mono: true, ink: '#000' }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    const sheen = document.createElement('div');
    sheen.className = 'pre-sheen'; sheen.innerHTML = '<i></i>';
    sheen.style.webkitMaskImage = sheen.style.maskImage = `url("data:image/svg+xml;utf8,${encodeURIComponent(shape)}")`;
    logo.appendChild(sheen);
    tag.innerHTML = [...tag.textContent.trim()].map((c) => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    tag.style.visibility = 'visible';

    const panels = $$('#prePanels i');
    const q = (sel) => logo.querySelector(sel);
    const petals = q('.lg-petals'), spark = q('.lg-spark'), drop = q('.lg-drop'), x = q('.lg-x');
    const letters = ['.lg-L', '.lg-i1', '.lg-i2', '.lg-a'].map(q);
    const L = 0.4; // logo starts while the last colours are still sweeping
    gsap.set([petals, ...letters], { transformOrigin: '50% 100%' });
    gsap.set([spark, drop], { transformOrigin: '50% 50%' });
    gsap.set([petals, spark, drop, x, ...letters], { opacity: 0 });
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
      .fromTo(panels, { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: 'expo.inOut', stagger: 0.07 }, 0)
      .fromTo(petals, { opacity: 0, scaleX: 0.5, scaleY: 0.25, y: 50, clipPath: 'inset(0% 50% 0% 50%)' },
        { opacity: 1, scaleX: 1, scaleY: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.05 }, L)
      .fromTo(letters, { opacity: 0, y: 260, rotate: 6 }, { opacity: 1, y: 0, rotate: 0, duration: 0.95, stagger: 0.055 }, L + 0.16)
      .fromTo(x, { opacity: 1, clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, ease: 'power3.inOut' }, L + 0.28)
      .fromTo(spark, { opacity: 0, scale: 0, rotate: -150 }, { opacity: 1, scale: 1, rotate: 0, duration: 0.9, ease: 'back.out(2.2)' }, L + 0.36)
      .fromTo(drop, { opacity: 0, y: -90 }, { opacity: 1, y: 0, duration: 0.85, ease: 'bounce.out' }, L + 0.5)
      .to(tag.children, { opacity: 1, y: 0, duration: 0.55, stagger: 0.018, ease: 'power2.out' }, L + 0.66)
      .fromTo(sheen.firstChild, { xPercent: -110 }, { xPercent: 110, duration: 0.95, ease: 'power2.inOut' }, L + 0.98);

    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
    const firstImg = new Promise((res) => {
      const im = $('#app img:not([loading="lazy"])'); // the first photo the eye lands on
      if (!im || (im.complete && im.naturalWidth)) return res();
      im.addEventListener('load', res, { once: true });
      im.addEventListener('error', res, { once: true });
    });
    // all the heavy work happens now, behind a still screen: split the headline, build the
    // page's entrance, measure pins. Nothing has to be computed once the motion starts.
    reveal($('#app'), true);
    Promise.race([document.fonts.ready, wait(900)])
      .then(frame).then(() => { ScrollTrigger.refresh(); return frame(); }).then(frame)
      // start on the browser's first quiet moment so the very first frames are smooth
      .then(() => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 450 }) : setTimeout(r, 60))))
      .then(frame)
      .then(() => {
        tl.play();
        // leave once the shimmer has crossed and the first photo is ready (never longer than ~3.4s)
        return Promise.all([wait(2420), Promise.race([firstImg, wait(3400)])]);
      })
      .then(leave);

    function leave() {
      // unlock scrolling while everything is still (it re-flows the page once), then fly two frames later
      if (App.lenis) App.lenis.start(); else html.style.overflow = '';
      frame().then(frame).then(fly);
    }
    function fly() {
      const hl = $('#hdrLogo'), a = logo.getBoundingClientRect(), b = hl.getBoundingClientRect();
      sheen.remove();
      const to = getComputedStyle(hl).color, move = {
        x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2),
        scale: b.width / a.width, duration: 1.1, ease: 'expo.inOut',
      };
      if (to !== getComputedStyle(logo).color) move.color = to;
      gsap.timeline()
        .to(tag, { opacity: 0, y: -8, duration: 0.35, ease: 'power2.in' }, 0)
        .to(logo, move, 0.05)
        .set(pre, { backgroundColor: 'transparent' }, 0.1)
        .to([...panels].reverse(), { scaleY: 0, transformOrigin: '50% 0%', duration: 0.85, ease: 'expo.inOut', stagger: 0.06 }, 0.1)
        .add(finishIntro, 0.4)
        .add(() => { html.classList.remove('pre-on'); pre.remove(); }, 1.12);
    }
    try { sessionStorage.setItem('lx_intro', '1'); } catch {}
  }
  /* light / dark — circular reveal from the toggle */
  function toggleTheme(btnEl) {
    const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      html.dataset.theme = next;
      try { localStorage.setItem('lx_theme', next); } catch {}
      const m = $('meta[name="theme-color"]'); if (m) m.content = next === 'dark' ? '#120D10' : '#FBF8F5';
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
    (held || []).forEach((t) => t.play());
    held = null;
    afterIntro.splice(0).forEach((f) => f());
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
    const navKey = page === 'home' ? 'home' : page === 'shop' && r.q.get('c') ? 'c-' + r.q.get('c') : page;
    $$('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === navKey || (page === 'p' && a.dataset.nav === 'shop')));
    $('#dock').classList.toggle('away', page === 'p' || page === 'checkout');
    document.body.classList.toggle('has-buybar', page === 'p');

    window.scrollTo(0, 0);
    App.lenis?.scrollTo(0, { immediate: true, force: true });
    $('#hdr').classList.remove('hide');

    ctx = hasGsap ? gsap.context(() => {}, app) : null;
    const init = { home: initHome, shop: () => initShop(r.q), p: () => initProduct(Store.byId(seg[1])), checkout: initCheckout, order: initOrder, account: initAccount };
    (init[page] || (() => {}))();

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
  function reveal(root, hold) {
    if (!hasGsap || reduced) { $$('[data-reveal],[data-img]', root).forEach((e) => { e.style.opacity = 1; e.style.transform = 'none'; e.style.clipPath = 'none'; }); $$('[data-split]', root).forEach(UI.split); $$('.wi, .ci', root).forEach((w) => (w.style.transform = 'none')); return; }
    if (hold) held = [];
    // on screen behind the intro: build now, paused, and play when it lifts; otherwise play on scroll
    const tw = (el, targets, from, to, trig) => {
      if (held && el.getBoundingClientRect().top < innerHeight) held.push(gsap.fromTo(targets, from, { ...to, paused: true }));
      else gsap.fromTo(targets, from, { ...to, scrollTrigger: trig });
    };
    ctx?.add(() => {
      $$('[data-split]', root).forEach((el) => {
        UI.split(el);
        const chars = el.dataset.split === 'chars';
        const st = { trigger: el, start: 'top 90%', once: true };
        if (chars) tw(el, $$('.ci', el), { yPercent: 118, y: 0, rotate: 8, opacity: 0 }, { yPercent: 0, y: 0, rotate: 0, opacity: 1, duration: 1.25, ease: 'expo.out', stagger: 0.024 }, st);
        else tw(el, $$('.wi', el), { yPercent: 115, y: 0, opacity: 0 }, { yPercent: 0, y: 0, opacity: 1, duration: 1.3, ease: 'expo.out', stagger: 0.07 }, st);
      });
      ScrollTrigger.batch($$('[data-reveal]', root), {
        start: 'top 92%', once: true,
        onEnter: (els) => {
          // frosted chips over a photo wait for it to settle: blurring a moving photo costs frames
          const late = els.filter((e) => e.closest('.stage')), first = els.filter((e) => !late.includes(e));
          [[first, 0], [late, 0.8]].forEach(([g, delay]) => {
            if (!g.length) return;
            const t = gsap.fromTo(g, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay, overwrite: true, paused: !!held });
            held?.push(t);
          });
        },
      });
      $$('[data-img]', root).forEach((el) => {
        const im = el.querySelector('[data-zoom]') || el.querySelector('img');
        const st = { trigger: el, start: 'top 88%', once: true };
        // behind the intro the colour panels already uncover it: only the photo settles
        if (held && el.getBoundingClientRect().top < innerHeight) el.style.clipPath = 'none';
        else gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0% round 16px)' }, { clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: st, onComplete: () => (el.style.clipPath = 'none') });
        if (im) tw(el, im, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: 'expo.out' }, st);
      });
    });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }

  /* =====================================================
     Header behaviour + announcement
     ===================================================== */
  /* floating navbar: wide open at the top, folds into a floating bar once you scroll */
  function headerScroll() {
    const hdr = $('#hdr'); let on = null;
    const f = () => { const c = window.scrollY > 90; if (c !== on) { on = c; hdr.classList.toggle('compact', c); } };
    addEventListener('scroll', f, { passive: true }); f();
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
    initSlider();
    initReviews();
  }

  /* hero curtain slider — the outgoing photo is cut into twelve columns that
     wipe away one after another, revealing the next photo settling beneath */
  function initSlider() {
    const cs = $('#cs'); if (!cs) return;
    const P = cs.dataset.ids.split(',').map(Store.byId), N = P.length, C = 12;
    const big = innerWidth * Math.min(devicePixelRatio || 1, 2) > 800;
    const src = (p) => `assets/img/${p.images[0]}${big ? '' : '-sm'}.webp`;
    P.forEach((p) => { const im = new Image(); im.src = src(p); });
    const base = $('#csBase'), colsEl = $('#csCols');
    base.src = src(P[0]);
    colsEl.innerHTML = Array.from({ length: C }, () => `<div class="cs-col"><img alt="" decoding="async" src="${src(P[0])}"></div>`).join('');
    const cols = $$('.cs-col', colsEl), cimgs = cols.map((c) => c.firstChild);
    const layout = () => {
      const W = cs.clientWidth, H = cs.clientHeight, w = W / C;
      cols.forEach((c, i) => { c.style.left = (i * w) + 'px'; c.style.width = (w + 1) + 'px'; Object.assign(cimgs[i].style, { width: W + 'px', height: H + 'px', left: (-i * w) + 'px' }); });
    };
    layout();
    const ro = new ResizeObserver(layout); ro.observe(cs); later(() => ro.disconnect());
    const rollTo = (el, html, dir) => {
      if (!hasGsap || reduced) { el.innerHTML = html; return; }
      gsap.to(el, { yPercent: -110 * dir, duration: 0.32, ease: 'power2.in', overwrite: true, onComplete: () => { el.innerHTML = html; gsap.fromTo(el, { yPercent: 110 * dir }, { yPercent: 0, duration: 0.7, ease: 'expo.out' }); } });
    };
    let cur = 0, busy = false;
    const caption = (k, dir) => {
      const p = P[k];
      rollTo($('#csN'), String(k + 1).padStart(2, '0'), dir);
      rollTo($('#csTitle'), UI.esc(p.short), dir);
      setTimeout(() => rollTo($('#csPrice'), UI.money(p.price), dir), 60);
      $('#csAdd').dataset.id = p.id;
      $('#csLink').href = '#/p/' + p.id;
    };
    function slideTo(k, dir = 1) {
      if (busy || !hasGsap) return;
      const next = (k + N) % N; if (next === cur) return;
      busy = true;
      base.src = src(P[next]);
      caption(next, dir);
      const order = dir > 0 ? cols : [...cols].reverse();
      gsap.set(cols, { clipPath: 'inset(0% 0% 0% 0%)' });
      gsap.timeline({ onComplete: () => { cimgs.forEach((im) => { im.src = src(P[next]); }); cur = next; busy = false; requestAnimationFrame(() => gsap.set(cols, { clipPath: 'inset(0% 0% 0% 0%)' })); } })
        .fromTo(base, { scale: 1.1 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0)
        .to(order, { clipPath: dir > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)', duration: 0.95, ease: 'power3.inOut', stagger: 0.045 }, 0);
      restart();
    }
    // autoplay with a thin progress line
    let tw = null, vis = true, hover = false;
    function restart() {
      tw?.kill();
      if (!hasGsap || reduced) return;
      if (!state.introDone) { afterIntro.push(restart); return; }
      tw = gsap.fromTo('#csBar', { scaleX: 0 }, { scaleX: 1, duration: 5.5, ease: 'none', paused: !vis || hover, delay: 0.6, onComplete: () => slideTo(cur + 1, 1) });
    }
    const stage = $('#stage');
    stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; tw?.pause(); } });
    stage.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hover = false; vis && tw?.play(); } });
    if (hasGsap) ctx.add(() => ScrollTrigger.create({ trigger: stage, start: 'top bottom', end: 'bottom top', onToggle: (s) => { vis = s.isActive; vis && !hover ? tw?.play() : tw?.pause(); } }));
    restart(); later(() => tw?.kill());
    // drag / swipe, tap opens the product
    let sx = 0, sy = 0, dx = 0, down = false, moved = false;
    cs.addEventListener('pointerdown', (e) => { down = true; moved = false; sx = e.clientX; sy = e.clientY; dx = 0; });
    cs.addEventListener('pointermove', (e) => { if (!down) return; dx = e.clientX - sx; if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - sy)) moved = true; });
    const end = () => { if (!down) return; down = false; if (moved && Math.abs(dx) > 50) slideTo(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); };
    cs.addEventListener('pointerup', end); cs.addEventListener('pointercancel', end);
    cs.addEventListener('click', () => { if (!moved) go('#/p/' + P[cur].id); });
    // arrow keys while the hero is on screen
    const key = (e) => {
      if (!vis || /input|textarea|select/i.test(document.activeElement.tagName) || document.querySelector('.drawer.open, .search.open, .modal.open, .mmenu.open')) return;
      if (e.key === 'ArrowRight') slideTo(cur + 1, 1); else if (e.key === 'ArrowLeft') slideTo(cur - 1, -1);
    };
    document.addEventListener('keydown', key); later(() => document.removeEventListener('keydown', key));
    cs.next = () => slideTo(cur + 1, 1); cs.prev = () => slideTo(cur - 1, -1);
  }

  /* kind words — one real customer at a time: their photo and their words */
  function initReviews() {
    const kw = $('#kw'); if (!kw) return;
    const R = REVIEWS, N = R.length, imgEl = $('#kwImg'), textEl = $('#kwText');
    const pad = (n) => String(n).padStart(2, '0');
    const prod = (r) => (r.product ? Store.byId(r.product)?.short : '');
    const render = (r) => {
      imgEl.classList.toggle('none', !r.img);
      imgEl.innerHTML = r.img ? UI.img(r.img, 'Customer photo', '', '(max-width: 900px) 62vw, 30vw') : LOGO.icon();
      const who = `<p class="kw-who"><b>${UI.esc(r.name)}</b>${UI.esc(r.via)}${prod(r) ? ' · ' + UI.esc(prod(r)) : ''}</p>`;
      textEl.innerHTML = r.photoOnly
        ? `<p class="kw-q">${UI.esc(r.caption)}.</p><p class="kw-en">A photo a customer sent us after unboxing.</p>${who}`
        : `<p class="kw-q" ${r.lang === 'bn' ? 'lang="bn"' : ''}>${r.lang === 'bn' ? '' : '“'}${UI.esc(r.quote)}${r.lang === 'bn' ? '' : '”'}</p>${r.en ? `<p class="kw-en">${UI.esc(r.en)}</p>` : ''}${who}`;
      $('#kwCt').textContent = `${pad(a + 1)} / ${pad(N)}`;
    };
    let a = 0, t = null, vis = false;
    const to = (i) => {
      a = (i + N) % N;
      if (reduced) { render(R[a]); return; }
      [imgEl, textEl].forEach((el) => el.classList.add('out'));
      clearTimeout(kw._t);
      kw._t = setTimeout(() => { render(R[a]); [imgEl, textEl].forEach((el) => el.classList.remove('out')); }, 420);
      restart();
    };
    render(R[0]);
    imgEl.addEventListener('click', () => R[a].img && UI.lightbox(R[a].img));
    kw.next = () => to(a + 1); kw.prev = () => to(a - 1);
    let sx = null;
    kw.addEventListener('pointerdown', (e) => { sx = e.clientX; });
    kw.addEventListener('pointerup', (e) => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 50) (d < 0 ? kw.next : kw.prev)(); });
    // turns slowly by itself while on screen
    const restart = () => { clearInterval(t); if (!reduced) t = setInterval(() => vis && !document.hidden && to(a + 1), 7000); };
    if (hasGsap) ctx.add(() => ScrollTrigger.create({ trigger: kw, start: 'top bottom', end: 'bottom top', onToggle: (s) => (vis = s.isActive) }));
    restart();
    later(() => { clearInterval(t); clearTimeout(kw._t); });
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
          const card = t.closest('.pcard, .stage');
          addProduct(id, null, 1, card?.querySelector('img') || t);
          break;
        }
        case 'add-pdp': { const s = App.pdp.get(); addProduct(id, s.variant, s.qty, s.from); break; }
        case 'cs-next': $('#cs')?.next(); break;
        case 'cs-prev': $('#cs')?.prev(); break;
        case 'rv-next': $('#kw')?.next(); break;
        case 'rv-prev': $('#kw')?.prev(); break;
        case 'review-any': UI.modal(V.reviewModal()); bindReviewForm($('#rmForm'), null, (pid) => { UI.close(); UI.toast('Thank you, your review is live', { link: ['See it', '#/p/' + pid] }); }); break;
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
