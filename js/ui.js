/* LiXia — shared UI kit: icons, components, overlays, micro-interactions. */
window.UI = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = document.documentElement.classList.contains('reduced');

  const sv = (p, o = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ${o}>${p}</svg>`;
  const I = {
    search: sv('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
    user: sv('<circle cx="12" cy="8.2" r="3.7"/><path d="M4.8 20.2c.9-3.7 3.7-5.6 7.2-5.6s6.3 1.9 7.2 5.6"/>'),
    heart: sv('<path d="M12 20s-7.6-4.6-7.6-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.6 2.5C19.6 15.4 12 20 12 20Z"/>'),
    bag: sv('<path d="M5.2 8.3h13.6l-1 11.2a1.4 1.4 0 0 1-1.4 1.3H7.6a1.4 1.4 0 0 1-1.4-1.3l-1-11.2Z"/><path d="M8.8 10.6V7a3.2 3.2 0 0 1 6.4 0v3.6"/>'),
    home: sv('<path d="M4.5 10.4 12 4.2l7.5 6.2V19a1.2 1.2 0 0 1-1.2 1.2H5.7A1.2 1.2 0 0 1 4.5 19v-8.6Z"/><path d="M9.8 20.2v-5.4h4.4v5.4"/>'),
    grid: sv('<rect x="4.5" y="4.5" width="6" height="6" rx="1.6"/><rect x="13.5" y="4.5" width="6" height="6" rx="1.6"/><rect x="4.5" y="13.5" width="6" height="6" rx="1.6"/><rect x="13.5" y="13.5" width="6" height="6" rx="1.6"/>'),
    arrow: sv('<path d="M4.5 12h15m-5.5-5.5L19.5 12 14 17.5"/>'),
    arrowL: sv('<path d="M19.5 12h-15m5.5-5.5L4.5 12l5.5 5.5"/>'),
    ne: sv('<path d="M7 17 17 7M8.5 7H17v8.5"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    minus: sv('<path d="M5 12h14"/>'),
    x: sv('<path d="m6.5 6.5 11 11m0-11-11 11"/>'),
    check: sv('<path d="m5 12.5 4.3 4.3L19 7.2"/>', 'stroke-width="2"'),
    menu: sv('<path d="M4 9h16M4 15h10"/>'),
    down: sv('<path d="m6 9.5 6 6 6-6"/>'),
    copy: sv('<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>'),
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 3.6 2.5 5.4 5.9.6-4.4 4 1.2 5.8L12 16.5l-5.2 2.9L8 13.6l-4.4-4 5.9-.6L12 3.6Z"/></svg>',
    quote: '<svg viewBox="0 0 40 30" fill="currentColor"><path d="M0 30V17.4C0 7.6 5.3 1.8 15.2 0l1.6 3.6C11 5.4 8.5 8.6 8.4 13.2H16V30H0Zm23 0V17.4C23 7.6 28.3 1.8 38.2 0l1.6 3.6C34 5.4 31.5 8.6 31.4 13.2H39V30H23Z"/></svg>',
    eye: sv('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>'),
    sun: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5 7 7M17 17l1.5 1.5M5.5 18.5 7 17M17 7l1.5-1.5"/>', 'class="sun"'),
    moon: sv('<path d="M19.6 14.6A8 8 0 0 1 9.4 4.4a8 8 0 1 0 10.2 10.2Z"/>', 'class="moon"'),
    drag: sv('<path d="M8 7.5 3.5 12 8 16.5M16 7.5l4.5 4.5-4.5 4.5M3.5 12h17"/>', 'class="i-drag" stroke-width="1.6"'),
    view: sv('<path d="M7 17 17 7M8.5 7H17v8.5"/>', 'class="i-view" stroke-width="1.7"'),
    zoom: sv('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2M11 8.3v5.4M8.3 11h5.4"/>', 'class="i-zoom" stroke-width="1.6"'),
    msg: sv('<path d="M12 3.8c-4.7 0-8.3 3.4-8.3 7.8 0 2.4 1.1 4.5 2.9 5.9v3.1l2.9-1.6c.8.2 1.6.3 2.5.3 4.7 0 8.3-3.4 8.3-7.8S16.7 3.8 12 3.8Z"/><path d="m7.8 13.6 2.8-3 1.9 1.8 2.8-3"/>'),
  };

  const TK = '<span class="tk">৳</span>';
  const money = (n) => `<span class="price num">${TK}${Math.round(n).toLocaleString('en-IN')}</span>`;
  const img = (name, alt = '', cls = '', sizes = '(max-width: 640px) 50vw, 25vw', eager = false) =>
    `<img class="${cls}" src="assets/img/${name}-sm.webp" srcset="assets/img/${name}-sm.webp 640w, assets/img/${name}.webp 1200w" sizes="${sizes}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" />`;

  /* Split button: rolling label + arrow block that swaps on hover, fill sweeps up */
  const btn = (label, { href, cls = '', act = '', attrs = '', type = 'button', icon = 'arrow' } = {}) => {
    const ic = I[icon] || I.arrow;
    const inner = `<span class="b-in"><span class="b-l"><span class="b-t">${label}</span></span><i class="spin"></i></span><span class="b-ic" aria-hidden="true">${ic}${ic}</span>`;
    return href ? `<a class="btn ${cls}" href="${href}" ${attrs}>${inner}</a>` : `<button type="${type}" class="btn ${cls}" ${act ? `data-act="${act}"` : ''} ${attrs}>${inner}</button>`;
  };
  /* Rolling text link (reference: button-01), optional per-char stagger */
  const roll = (label, { href, cls = '', act = '', arrow = false, stagger = true, attrs = '' } = {}) => {
    let txt;
    if (stagger) {
      let i = 0;
      txt = label.split(' ').map((w) => `<span class="rw">${[...w].map((c) => `<span class="rt ch" style="transition-delay:${(i++ * 0.012).toFixed(3)}s">${esc(c)}</span>`).join('')}</span>`).join('<span class="rw"><span class="rt">&nbsp;</span></span>');
    } else txt = `<span class="rw"><span class="rt">${esc(label)}</span></span>`;
    const body = `<span class="roll ${cls}"><span class="rl">${txt}</span>${arrow ? I.arrow : ''}</span>`;
    return href ? `<a href="${href}" ${attrs}>${body}</a>` : `<button type="button" ${act ? `data-act="${act}"` : ''} ${attrs}>${body}</button>`;
  };

  /* fill [data-icon] placeholders */
  function icons(root = document) {
    $$('[data-icon]', root).forEach((el) => { if (!el.dataset.iconDone) { el.insertAdjacentHTML('afterbegin', I[el.dataset.icon] || ''); el.dataset.iconDone = 1; } });
  }

  /* ---------- toast ---------- */
  function toast(html, { thumb, link, ms = 3200 } = {}) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `${thumb ? `<img src="assets/img/${thumb}-sm.webp" alt="">` : `<span class="ok">${I.check}</span>`}<span>${html}</span>${link ? `<a href="${link[1]}">${link[0]}</a>` : ''}`;
    const box = $('#toasts');
    box.appendChild(t);
    while (box.children.length > 2) box.firstElementChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 500); }, ms);
  }

  /* ---------- counts ---------- */
  function counts() {
    const b = Store.cartCount(), w = Store.wish().length;
    $$('[data-count="bag"]').forEach((c) => { c.textContent = b; c.classList.toggle('on', b > 0); });
    $$('[data-count="wish"]').forEach((c) => { c.textContent = w; c.classList.toggle('on', w > 0); });
    const bc = $('#bagCount'); if (bc) bc.textContent = b ? `(${b})` : '';
  }
  function bump(kind) { $$(`[data-count="${kind}"]`).forEach((c) => { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }); }

  /* ---------- fly to bag ---------- */
  function flyToBag(fromEl, imgName) {
    const target = $$('[data-act="bag"]').find((e) => e.offsetParent !== null) || $('#dock [data-nav="account"]');
    if (!fromEl || !target || reduced || !window.gsap) { bump('bag'); return; }
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const f = document.createElement('img');
    f.className = 'flyer'; f.src = `assets/img/${imgName}-sm.webp`; f.alt = '';
    document.body.appendChild(f);
    const sx = a.left + a.width / 2 - 32, sy = a.top + a.height / 2 - 40;
    const ex = b.left + b.width / 2 - 32, ey = b.top + b.height / 2 - 40;
    gsap.set(f, { x: sx, y: sy, scale: 0.6, opacity: 0, rotate: -6 });
    const tl = gsap.timeline({ onComplete: () => { f.remove(); bump('bag'); } });
    tl.to(f, { opacity: 1, scale: 1, duration: 0.25, ease: 'power2.out' })
      .to(f, { x: ex, duration: 0.85, ease: 'power3.inOut' }, 0.1)
      .to(f, { y: Math.min(sy, ey) - 120, duration: 0.42, ease: 'power2.out' }, 0.1)
      .to(f, { y: ey, duration: 0.43, ease: 'power2.in' }, 0.52)
      .to(f, { scale: 0.2, rotate: 8, opacity: 0.2, duration: 0.3, ease: 'power2.in' }, 0.68);
  }

  /* ---------- wishlist sparkle burst ---------- */
  function burst(el) {
    if (reduced || !window.gsap) return;
    const b = document.createElement('span'); b.className = 'burst';
    b.innerHTML = '<i></i>'.repeat(6); el.appendChild(b);
    [...b.children].forEach((s, i) => {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      gsap.fromTo(s, { x: 0, y: 0, scale: 0.4, opacity: 1 }, { x: Math.cos(a) * 22, y: Math.sin(a) * 22, scale: 1, rotate: 90, opacity: 0, duration: 0.7, ease: 'power3.out' });
    });
    setTimeout(() => b.remove(), 800);
  }

  /* ---------- overlay management ---------- */
  let openEl = null;
  function lock(on) { on ? App.lenis?.stop() : App.lenis?.start(); document.documentElement.style.overflow = on ? 'hidden' : ''; }
  function open(id) {
    close(true);
    const el = $('#' + id); if (!el) return;
    openEl = el; el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
    if (id === 'bag') $('#scrim').classList.add('on');
    lock(true);
    if (id === 'search') setTimeout(() => $('#q').focus(), 60);
  }
  function close(silent) {
    if (!openEl) return;
    openEl.classList.remove('open'); openEl.setAttribute('aria-hidden', 'true');
    if (openEl.id === 'mmenu') { $('#menuBtn').setAttribute('aria-expanded', 'false'); $('#menuBtn').innerHTML = I.menu; }
    $('#scrim').classList.remove('on'); openEl = null;
    if (!silent) lock(false); else lock(false);
  }
  const isOpen = (id) => openEl?.id === id;
  function modal(html, cls = '') {
    $('#modalBody').innerHTML = html; icons($('#modal'));
    $('#modal').className = 'modal ' + cls;
    requestAnimationFrame(() => open('modal'));
  }
  function lightbox(src, alt = '') { modal(`<img src="assets/img/${src}.webp" alt="${esc(alt)}">`, 'lightbox'); }

  /* ---------- sliding indicators (chips / segmented) ---------- */
  function slide(container, sel, bgSel) {
    const on = $(sel + '.on', container), bg = $(bgSel, container);
    if (!on || !bg) return;
    if (bgSel === '.chip-bg') { bg.style.width = on.offsetWidth + 'px'; bg.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`; }
    else { bg.style.width = on.offsetWidth + 'px'; bg.style.transform = `translateX(${on.offsetLeft - 4}px)`; }
  }

  /* ---------- custom cursor: dot + ring, icons instead of words ---------- */
  function cursor() {
    if (!fine || !window.gsap) return;
    const c = $('#cursor'), ring = $('#curRing'), dot = c.querySelector('.cur-dot');
    ring.innerHTML = I.drag + I.view + I.zoom;
    gsap.set([ring, dot], { x: -100, y: -100 });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power3' });
    const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power2' }), dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power2' });
    addEventListener('pointermove', (e) => { rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY); }, { passive: true });
    addEventListener('pointerdown', () => c.classList.add('down'));
    addEventListener('pointerup', () => c.classList.remove('down'));
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest?.('[data-cursor]');
      const mode = t ? t.dataset.cursor : (e.target.closest?.('a, button, select, label, summary, [role="button"]') ? 'link' : '');
      c.className = 'cur' + (mode ? ' ' + mode : '') + (c.classList.contains('down') ? ' down' : '');
    });
    document.addEventListener('pointerleave', () => { c.style.opacity = 0; });
    document.addEventListener('pointerenter', () => { c.style.opacity = 1; });
  }

  /* magnetic pull for primary buttons (desktop only) */
  function magnetic(root = document) {
    if (!fine || reduced || !window.gsap) return;
    $$('.btn, .qadd, .ritual .go, .rv-nav .ibtn', root).forEach((el) => {
      if (el.dataset.mag) return; el.dataset.mag = 1;
      const xt = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' }), yt = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); xt((e.clientX - r.left - r.width / 2) * 0.18); yt((e.clientY - r.top - r.height / 2) * 0.28); });
      el.addEventListener('pointerleave', () => { xt(0); yt(0); });
    });
  }

  /* split words (or chars) for reveal */
  function split(el) {
    if (el.dataset.splitDone) return;
    const chars = el.dataset.split === 'chars';
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(' '));
            else {
              const w = document.createElement('span'); w.className = 'w';
              w.innerHTML = chars ? [...p].map((ch) => `<span class="ci">${esc(ch)}</span>`).join('') : `<span class="wi">${esc(p)}</span>`;
              frag.appendChild(w);
            }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('w') && !n.hasAttribute('data-nosplit')) walk(n);
      });
    };
    walk(el); el.dataset.splitDone = 1;
  }

  return { $, $$, esc, I, TK, money, img, btn, roll, icons, toast, counts, bump, flyToBag, burst, open, close, isOpen, modal, lightbox, slide, cursor, magnetic, split, fine, reduced };
})();
