/* LiXia — view templates. */
window.V = (() => {
  const { esc, I, money, img, btn, roll } = UI;
  const catName = (id) => CATEGORIES.find((c) => c.id === id)?.name || '';
  const pad = (n) => String(n).padStart(2, '0');

  /* ---------- product card ---------- */
  function card(p, { eager = false } = {}) {
    const w = Store.isWished(p.id);
    const sw = p.option?.values.some((v) => v.hex) ? `<span class="swatches" aria-hidden="true">${p.option.values.map((v) => `<i style="background:${v.hex}" title="${esc(v.name)}"></i>`).join('')}</span>` : '';
    const from = p.option?.values.some((v) => v.price) ? '<span class="from">from </span>' : '';
    const sizes = '(max-width: 640px) 50vw, (max-width: 1100px) 33vw, 25vw';
    return `<article class="pcard" data-id="${p.id}" style="--tint:${p.tint}" data-reveal>
      <div class="pcard-media">
        <a class="pcard-link" href="#/p/${p.id}" aria-label="${esc(p.name)}">${img(p.images[0], p.name, 'pi', sizes, eager)}${p.images[1] ? img(p.images[1], '', 'pi alt', sizes) : ''}</a>
        ${p.tag ? `<span class="pcard-tag t-${p.tag.toLowerCase().replace(/\s+/g, '-')}">${esc(p.tag)}</span>` : ''}
        <button class="wish-btn ${w ? 'on' : ''}" data-act="wish" data-id="${p.id}" aria-label="Save ${esc(p.short)}" aria-pressed="${w}">${I.heart}</button>
        <button class="pcard-add" data-act="add" data-id="${p.id}" aria-label="Add ${esc(p.short)} to bag"><span>Add to bag</span>${I.plus}</button>
      </div>
      <div class="pcard-info">
        <h3 class="pcard-name"><a href="#/p/${p.id}">${esc(p.short)}</a></h3>
        <span class="pcard-price">${from}${money(p.price)}</span>
        <p class="pcard-meta">${esc(catName(p.cat))} · ${esc(p.brand.split(' · ')[0])}${sw}</p>
      </div>
    </article>`;
  }

  const marquee = () => {
    const a = ['Tan Jai Inhaler', 'White Peach Mango', 'Sleep Balm', 'Fragrance Mists', 'CeraVe', 'Yellow Oil', 'Venus'];
    const b = ['Cash on delivery', 'bKash accepted', 'Checked by hand in Dhaka', 'Delivered across Bangladesh', 'Real customer photos'];
    const row = (list) => list.map((t) => `<span class="mq-item">${esc(t)}<em>/</em></span>`).join('');
    return `<div class="mq-wrap" aria-hidden="true">
      <div class="mq" id="mq1"><div class="mq-track">${row(a).repeat(2)}</div></div>
      <div class="mq alt" id="mq2"><div class="mq-track">${row(b).repeat(3)}</div></div>
    </div>`;
  };

  /* ---------- HOME ---------- */
  function home() {
    const slides = ['tan-jai-inhaler', 'vs-fragrance-mist', 'vs-white-peach-mango', 'green-seven-sleep-balm', 'cerave-moisturising-lotion'].map(Store.byId);
    const best = ['tan-jai-inhaler', 'vs-fragrance-mist', 'vs-white-peach-mango', 'green-seven-sleep-balm'].map(Store.byId);
    const inh = Store.byId('tan-jai-inhaler');
    const balm = Store.byId('green-seven-sleep-balm');
    const flow = REVIEWS;
    const s0 = slides[0];
    const flyImgs = ['inhaler-trio', 'vs-mists', 'wpm-set', 'review-inhaler-pink', 'sleep-balm', 'cerave', 'review-sohel', 'yellow-oil', 'wpm-mist', 'venus', 'inhaler-lilac', 'review-mint'];
    return `
    <section class="hero" id="top">
      <div class="wrap">
        <div class="hero-copy">
          <p class="eyebrow" data-reveal>Trendy picks for you · Dhaka</p>
          <h1 class="display" data-split="chars">Little luxuries, picked for <span class="scribble"><span class="accent">you.</span><svg viewBox="0 0 220 24" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 15.5C38 7.5 86 4.6 132 6.6c30 1.3 58 5.3 84 10.4"/><path pathLength="1" d="M28 20.5c42-5 98-6.4 150-3.2"/></svg></span></h1>
          <p class="lead" data-reveal>Thai wellness staples, Victoria’s Secret body care and everyday favourites, checked by hand in Dhaka and delivered across Bangladesh.</p>
          <div class="hero-ctas" data-reveal>${btn('Shop the edit', { href: '#/shop' })}${roll('Read real reviews', { href: '#/?s=reviews', cls: 'under' })}</div>
          <p class="hero-meta" data-reveal><span>Cash on delivery</span><span>bKash accepted</span><span>Delivery across Bangladesh</span></p>
        </div>
        <div class="stage" id="stage" data-img>
          <div class="cs" id="cs" data-zoom data-ids="${slides.map((p) => p.id).join(',')}" aria-roledescription="carousel" aria-label="Featured products">
            <img class="cs-base" id="csBase" src="assets/img/${s0.images[0]}.webp" alt="" fetchpriority="high" decoding="async">
            <div class="cs-cols" id="csCols"></div>
          </div>
          <div class="stage-chip glass a" data-reveal><b>${UI.TK}${STORE.delivery.inside.fee}</b><small>delivery inside Dhaka</small></div>
          <div class="stage-chip glass b" data-reveal><b>COD</b><small>or bKash + TrxID</small></div>
          <div class="cs-cap glass" data-reveal>
            <div class="cs-top"><span class="cs-line"><span id="csLabel">${esc(catName(s0.cat))}</span></span><span class="cs-idx num"><span class="cs-line"><span id="csN">01</span></span> / ${pad(slides.length)}</span></div>
            <div class="cs-mid"><h3 class="cs-line"><span id="csTitle">${esc(s0.short)}</span></h3><span class="cs-line"><span id="csPrice">${money(s0.price)}</span></span></div>
            <div class="cs-bot"><button class="cs-arrow" data-act="cs-prev" aria-label="Previous product">${I.arrowL}</button><button class="cs-arrow" data-act="cs-next" aria-label="Next product">${I.arrow}</button><span class="cs-bar"><i id="csBar"></i></span><button class="cs-add" id="csAdd" data-act="add" data-id="${s0.id}">Add to bag ${I.plus}</button></div>
          </div>
        </div>
      </div>
    </section>
    ${marquee()}

    <section class="rit" id="rituals">
      <div class="rit-pin" id="ritPin">
        <div class="wrap rit-in">
          <div class="sec-head rit-head"><div><p class="eyebrow" data-reveal>The edit</p><h2 class="h2" data-split>Shop by <span class="accent">ritual</span></h2></div>
            <p class="lead" data-reveal style="max-width:30ch">Four small routines, each with a handful of things we genuinely rate.</p></div>
          <div class="stack" id="stack">
            ${CATEGORIES.map((c, i) => {
              const ps = PRODUCTS.filter((p) => p.cat === c.id);
              return `<a class="scard" href="#/shop?c=${c.id}" style="--tint:${c.tint}" data-i="${i}">
                <div class="scard-text">
                  <span class="scard-n num">${pad(i + 1)} <i></i> ${pad(CATEGORIES.length)}</span>
                  <h3>${c.name}</h3>
                  <p>${c.blurb}</p>
                  <div class="scard-picks">${ps.slice(0, 3).map((p) => `<span>${img(p.images[0], '', '', '56px')}</span>`).join('')}<small>${ps.length} ${ps.length > 1 ? 'picks' : 'pick'}</small></div>
                  <span class="scard-go">Shop ${c.name.toLowerCase()} ${I.arrow}</span>
                </div>
                <div class="scard-img">${img(c.img, c.name, '', '(max-width: 900px) 90vw, 50vw')}</div>
                <span class="scard-shade" aria-hidden="true"></span>
              </a>`;
            }).join('')}
            <div class="stack-count" id="stackCount">${CATEGORIES.map((c, i) => `<button type="button" data-i="${i}" aria-label="${c.name}">${pad(i + 1)}</button>`).join('')}</div>
          </div>
        </div>
      </div>
    </section>

    <section class="sec best">
      <div class="wrap">
        <div class="sec-head"><div><p class="eyebrow" data-reveal>Most loved</p><h2 class="h2" data-split>On every <span class="accent">wishlist</span></h2></div>
          ${roll('View all picks', { href: '#/shop', arrow: true, cls: 'under', attrs: 'data-reveal' })}</div>
        <div class="grid">${best.map((p) => card(p)).join('')}</div>
      </div>
    </section>

    <section class="spot" id="spot">
      <div class="wrap">
        <div class="spot-grid">
          <div class="spot-media" id="spotMedia"><div class="sm-in">
            ${img('inhaler-trio', 'Tan Jai inhalers in mint, lilac and rose', 'on', '(max-width:900px) 100vw, 50vw')}
            ${img('inhaler-lilac', 'Lilac Tan Jai inhaler', '', '(max-width:900px) 100vw, 50vw')}
            ${img('review-inhaler-pink', 'A customer holding the rose inhaler', '', '(max-width:900px) 100vw, 50vw')}
            <span class="spot-cap glass" id="spotCap">The trio</span>
          </div></div>
          <div>
            <div class="spot-head"><p class="eyebrow" data-reveal>The one everyone asks about</p><h2 class="h2" data-split>Tan Jai <span class="accent">Inhaler</span></h2></div>
            <div class="chapter" data-tint="#CFE3D7" data-k="0" data-cap="The trio">
              <span class="n num">01</span><h3 data-split>One breath, <span class="accent">clear.</span></h3>
              <p data-reveal>Eucalyptus from Thailand. One slow breath and a stuffy nose lets go. Customers keep telling us it works on the first try.</p>
            </div>
            <div class="chapter" data-tint="#DDD6EF" data-k="1" data-cap="Lilac">
              <span class="n num">02</span><h3 data-split>Made for <span class="accent">pockets.</span></h3>
              <p data-reveal>Twin nozzles, a snap-on cap, and small enough for the tiniest bag. Used daily, one lasts around two to three months.</p>
            </div>
            <div class="chapter" data-tint="#F0D2DB" data-k="2" data-cap="Rose · customer photo">
              <span class="n num">03</span><h3 data-split>Pick your <span class="accent">colour.</span></h3>
              <div class="colorpick" data-reveal id="spotPick">${inh.option.values.map((v, i) => `<button class="${i === 0 ? 'on' : ''}" data-variant="${v.name}"><i style="background:${v.hex}"></i>${v.name}</button>`).join('')}</div>
              <div data-reveal style="display:flex;align-items:center;gap:24px;margin-top:10px;flex-wrap:wrap">${btn(`Add to bag — ${UI.TK}${inh.price}`, { act: 'add-spot', attrs: `data-id="${inh.id}"` })}${roll('Details', { href: `#/p/${inh.id}`, cls: 'under' })}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="sec reviews" id="reviews">
      <div class="wrap">
        <div class="sec-head"><div><p class="eyebrow" data-reveal>Kind words</p><h2 class="h2" data-split>From our <span class="scribble"><span class="accent">people</span><svg viewBox="0 0 220 24" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 14c44-7 104-9 160-5 18 1.3 34 3.4 52 6.5"/></svg></span></h2></div>
          ${roll('Write a review', { act: 'review-any', cls: 'under', arrow: true, attrs: 'data-reveal' })}</div>
        <div class="rv-stage">
          <div class="flow" id="flow">${flow.map((r, i) => r.img ? `<figure class="flow-card" data-i="${i}"><div class="fc-img">${img(r.img, 'Customer photo', '', '340px')}</div><figcaption>${r.photoOnly ? esc(r.caption) : esc(r.variant ? r.variant + ' inhaler' : 'Customer photo')}</figcaption></figure>` : `<figure class="flow-card txt" data-i="${i}"><div class="fc-img">${LOGO.badge()}</div><figcaption>${esc(r.via)}</figcaption></figure>`).join('')}</div>
          <div class="rv-quote glass">
            <div class="mark">${I.quote}</div>
            <div class="rv-swap" id="rvSwap"></div>
            <div class="rv-nav"><button class="ibtn" data-act="rv-prev" aria-label="Previous review">${I.arrowL}</button><span class="ct num" id="rvCt"></span><button class="ibtn" data-act="rv-next" aria-label="Next review">${I.arrow}</button></div>
          </div>
        </div>
      </div>
    </section>

    <section class="sec night" id="night">
      <div class="wrap night-grid">
        <div class="night-media" data-reveal><div class="nm-in" data-img>${img(balm.images[0], balm.name, '', '(max-width:900px) 90vw, 520px')}</div><span class="nm-cap">Green Seven · Thailand</span></div>
        <div>
          <p class="eyebrow" data-reveal>After dark</p>
          <h2 class="h1" data-split>For <span class="accent">slower</span> nights.</h2>
          <p data-reveal>${esc(balm.desc)}</p>
          <div class="night-buy" data-reveal>${money(balm.price)}${btn('Add to bag', { cls: 'cream', act: 'add', attrs: `data-id="${balm.id}"` })}${roll('See the balm', { href: `#/p/${balm.id}` })}</div>
        </div>
      </div>
    </section>

    <section class="sec how" id="how">
      <div class="wrap">
        <div class="sec-head"><div><p class="eyebrow" data-reveal>How to order</p><h2 class="h2" data-split>Ordering, <span class="accent">simply.</span></h2></div>
          <p class="lead" data-reveal style="max-width:32ch">No account needed. Check out as a guest, or sign up with your email to keep track of every order.</p></div>
        <ol class="steps">
          <li class="step" data-reveal><span class="n num">01</span><h3>Pick your favourites</h3><p>Add to your bag from any page, choose a colour or scent, and check out in under a minute.</p></li>
          <li class="step" data-reveal><span class="n num">02</span><h3>Pay your way</h3><p>Pay cash when it arrives, or pay now with bKash Send Money and add your TrxID.</p>
            <div class="tags"><span class="tagp">Cash on delivery</span><span class="tagp bk">bKash</span></div></li>
          <li class="step" data-reveal><span class="n num">03</span><h3>At your door</h3><p>We call to confirm, pack it with care, and send it your way.</p>
            <div class="tags"><span class="tagp">Inside Dhaka ${UI.TK}${STORE.delivery.inside.fee}</span><span class="tagp">Outside Dhaka ${UI.TK}${STORE.delivery.outside.fee}</span></div></li>
        </ol>
      </div>
    </section>

    <section class="fly" id="fly">
      <div class="fly-field" id="flyField" aria-hidden="true">${flyImgs.map((k) => `<div class="fly-card"><img src="assets/img/${k}-sm.webp" alt="" loading="lazy" decoding="async"></div>`).join('')}</div>
      <div class="fly-content">
        <p class="eyebrow" data-reveal>Rather chat?</p>
        <h2 class="h1" data-split>Order on <span class="accent">Messenger,</span> in your own words.</h2>
        <p class="lead" data-reveal>Send a product name or a screenshot and we’ll take it from there. Same prices, same delivery.</p>
        <div class="hero-ctas" data-reveal>${btn('Message LiXia', { href: STORE.messenger, attrs: 'target="_blank" rel="noopener"' })}${roll('Call ' + STORE.phone, { href: 'tel:+88' + STORE.phone.replace('-', ''), cls: 'under', stagger: false })}</div>
      </div>
    </section>`;
  }

  /* ---------- SHOP ---------- */
  function shop(q) {
    const c = q.get('c') || 'all';
    const cat = CATEGORIES.find((x) => x.id === c);
    return `<section class="page-head"><div class="wrap">
        <p class="eyebrow" data-reveal>${cat ? esc(cat.blurb) : 'Shop'}</p>
        <h1 class="h1" data-split>${cat ? `<span class="accent">${cat.name}</span>` : 'All <span class="accent">picks</span>'}</h1>
      </div></section>
      <section class="wrap">
        <div class="shop-bar" data-reveal>
          <div class="chips" id="chips"><span class="chip-bg"></span>
            ${[{ id: 'all', name: 'All' }, ...CATEGORIES].map((x) => `<button class="chip ${x.id === c ? 'on' : ''}" data-act="filter" data-c="${x.id}">${x.name}<sup>${x.id === 'all' ? PRODUCTS.length : PRODUCTS.filter((p) => p.cat === x.id).length}</sup></button>`).join('')}
          </div>
          <label class="sort"><span class="sr">Sort</span><select id="sort"><option value="feat">Featured</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option></select>${I.down}</label>
        </div>
        <div class="grid shop-grid" id="shopGrid">${PRODUCTS.map((p, i) => card(p, { eager: i < 4 })).join('')}</div>
      </section>`;
  }

  /* ---------- PRODUCT ---------- */
  function product(p) {
    const gallery = [...p.images.map((s) => ({ s, cust: false })), ...(p.customerImages || []).map((s) => ({ s, cust: true }))];
    const opt = p.option;
    const reviews = REVIEWS.filter((r) => r.product === p.id && !r.photoOnly);
    const mine = Store.userReviews(p.id);
    const related = PRODUCTS.filter((x) => x.id !== p.id).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat)).slice(0, 4);
    const w = Store.isWished(p.id);
    return `<div class="wrap">
      <nav class="crumbs" data-reveal><a href="#/shop">Shop</a><span>/</span><a href="#/shop?c=${p.cat}">${catName(p.cat)}</a><span>/</span><span>${esc(p.short)}</span></nav>
      <section class="pdp">
        <div class="gal">
          <div class="gal-thumbs">${gallery.map((g, i) => `<button class="${i === 0 ? 'on' : ''}" data-act="gal" data-i="${i}" aria-label="Image ${i + 1}">${img(g.s, '', '', '76px')}${g.cust ? '<span class="cust">CUSTOMER</span>' : ''}</button>`).join('')}</div>
          <div class="gal-main" id="galMain" data-img>${gallery.map((g, i) => `<img src="assets/img/${g.s}.webp" alt="${esc(p.name)}${g.cust ? ' — customer photo' : ''}" data-i="${i}" data-src="${g.s}" data-cust="${g.cust ? 1 : ''}" ${i ? 'class="leave" loading="lazy"' : 'fetchpriority="high"'} decoding="async">`).join('')}
            <span class="cust-tag glass" id="custTag" hidden>From a customer</span></div>
          <div class="gal-dots" id="galDots">${gallery.length > 1 ? gallery.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('') : ''}</div>
        </div>
        <div class="info">
          <p class="brand" data-reveal>${esc(p.brand)}${p.tag ? `<span class="pill" style="background:${p.tint}">${esc(p.tag)}</span>` : ''}</p>
          <h1 data-split>${esc(p.name)}</h1>
          <div data-reveal id="pdpPrice">${money(Store.priceOf(p, opt?.values[0].name))}</div>
          <p class="desc" data-reveal>${esc(p.desc)}</p>
          ${opt ? `<div data-reveal><div class="opt-label">${esc(opt.label)} <span id="optName">${esc(opt.values[0].name)}</span></div>
            <div class="opts" id="opts">${opt.values.map((v, i) => `<button class="opt ${i === 0 ? 'on' : ''}" data-act="opt" data-v="${esc(v.name)}">${v.hex ? `<i style="background:${v.hex}"></i>` : ''}${esc(v.name)}${v.price ? ` <small>· ৳${v.price.toLocaleString('en-IN')}</small>` : ''}</button>`).join('')}</div></div>` : ''}
          <div data-reveal>
            <div class="opt-label">Quantity</div>
            <div class="buy-row"><div class="qty lg" id="pq"><button data-act="pq" data-d="-1" aria-label="Less">${I.minus}</button><span id="pqn">1</span><button data-act="pq" data-d="1" aria-label="More">${I.plus}</button></div>
              ${btn('Add to bag', { act: 'add-pdp', attrs: `data-id="${p.id}"`, cls: 'full' })}
              <button class="wish-btn ${w ? 'on' : ''}" data-act="wish" data-id="${p.id}" aria-label="Save" aria-pressed="${w}">${I.heart}</button></div>
            <div class="buy-now">${roll('Buy it now', { act: 'buy-now', attrs: `data-id="${p.id}"`, cls: 'under' })}</div>
          </div>
          <div class="assure" data-reveal><div><b>Cash on delivery</b>Pay when it reaches you</div><div><b>bKash</b>Send Money + TrxID at checkout</div></div>
          <div class="acc" data-reveal>
            <details open><summary>Details<i></i></summary><div class="acc-body"><ul>${p.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></div></details>
            <details><summary>How to use<i></i></summary><div class="acc-body">${esc(p.howTo)}</div></details>
            <details><summary>Delivery & payment<i></i></summary><div class="acc-body">Inside Dhaka ${UI.TK}${STORE.delivery.inside.fee} · Outside Dhaka ${UI.TK}${STORE.delivery.outside.fee}. We call to confirm every order before it ships. Pay in cash on delivery, or in advance with bKash.</div></details>
          </div>
        </div>
      </section>
    </div>
    <section class="prv"><div class="wrap prv-grid">
      <div>
        <p class="eyebrow" data-reveal>Reviews</p>
        <h2 class="h2" data-split style="margin:18px 0 26px">${reviews.length + mine.length ? `Loved, <span class="accent">honestly.</span>` : `Be the <span class="accent">first.</span>`}</h2>
        <form class="rform" id="rform" data-reveal novalidate>
          <h3>Write a review</h3><p class="small">${Store.user() ? 'Posting as ' + esc(Store.user().name) : 'No account needed.'}</p>
          <div class="rate" id="rate">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-n="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">${I.star}</button>`).join('')}</div>
          <div class="field"><input id="rn" placeholder=" " value="${esc(Store.user()?.name || '')}" autocomplete="name"><label for="rn">Your name</label><p class="msg">Please add your name.</p></div>
          <div class="field"><textarea id="rt" placeholder=" "></textarea><label for="rt">What did you think?</label><p class="msg">A few words, please.</p></div>
          ${btn('Post review', { type: 'submit', cls: 'full' })}
        </form>
      </div>
      <div class="prv-list" id="prvList">${reviewCards(reviews, mine)}</div>
    </div></section>
    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="sec-head"><h2 class="h2" data-split>You may <span class="accent">also</span> like</h2></div>
      <div class="grid">${related.map((x) => card(x)).join('')}</div>
    </div></section>
    <div class="buybar glass" id="buybar"><div class="t"><b>${esc(p.short)}</b><span id="bbPrice">${money(Store.priceOf(p, opt?.values[0].name))}</span></div>${btn('Add to bag', { act: 'add-pdp', attrs: `data-id="${p.id}"` })}</div>`;
  }

  function reviewCards(real, mine) {
    const stars = (n) => `<span class="stars">${Array.from({ length: n }, () => I.star).join('')}</span>`;
    const a = mine.map((r) => `<article class="rcard noimg"><div><p class="q ${/[\u0980-\u09FF]/.test(r.text) ? '' : 'en-q'}">${esc(r.text)}</p><p class="who">${stars(r.rating)}<b>${esc(r.name)}</b>· just now on LiXia</p></div></article>`);
    const b = real.map((r) => `<article class="rcard ${r.img ? '' : 'noimg'}" data-reveal>${r.img ? `<img src="assets/img/${r.img}-sm.webp" alt="Customer photo" data-act="zoom" data-src="${r.img}" loading="lazy">` : ''}
      <div><p class="q ${r.lang === 'bn' ? 'bn' : 'en-q'}" ${r.lang === 'bn' ? 'lang="bn"' : ''}>${esc(r.quote)}</p>${r.en ? `<p class="t">“${esc(r.en)}”</p>` : ''}<p class="who"><b>${esc(r.name)}</b>· ${esc(r.via)}${r.variant ? ' · ' + esc(r.variant) : ''}</p></div></article>`);
    const all = [...a, ...b];
    return all.length ? all.join('') : `<div class="empty" style="padding:30px 0">${LOGO.icon()}<h3>No reviews yet.</h3><p>Tried it? Your words help the next person choose.</p></div>`;
  }

  /* ---------- BAG ---------- */
  function bagBody() {
    const lines = Store.cartLines();
    if (!lines.length) return `<div class="empty">${LOGO.icon()}<h3>Your bag is waiting.</h3><p>Little luxuries are just a tap away.</p>${btn('Start shopping', { href: '#/shop', cls: 'sm', attrs: 'data-act="close-link"' })}</div>`;
    return lines.map((l) => `<div class="line-item" data-key="${esc(l.key)}">
      <a class="thumb" href="#/p/${l.id}">${img(l.p.images[0], l.p.name, '', '84px')}</a>
      <div><h4>${esc(l.p.short)}</h4><p class="var">${esc(l.variant || l.p.brand)}</p>
        <div class="qty"><button data-act="qty" data-key="${esc(l.key)}" data-d="-1" aria-label="Less">${I.minus}</button><span>${l.qty}</span><button data-act="qty" data-key="${esc(l.key)}" data-d="1" aria-label="More">${I.plus}</button></div></div>
      <div>${money(l.total)}<button class="rm" data-act="rm" data-key="${esc(l.key)}">Remove</button></div></div>`).join('');
  }
  function bagFoot() {
    if (!Store.cartCount()) return '';
    return `<div class="row"><span>Subtotal</span>${money(Store.subtotal())}</div><p class="small">Delivery from ${UI.TK}${STORE.delivery.inside.fee}, calculated at checkout.</p>
      ${btn('Checkout', { href: '#/checkout', cls: 'full' })}<div class="alt">${roll('or order on Messenger', { href: STORE.messenger, attrs: 'target="_blank" rel="noopener"' })}</div>`;
  }

  /* ---------- CHECKOUT ---------- */
  function checkout() {
    const lines = Store.cartLines();
    if (!lines.length) return `<div class="wrap nf"><div class="empty">${LOGO.icon()}<h3>Nothing to check out yet.</h3><p>Your bag is empty. Let’s fix that.</p>${btn('Browse the shop', { href: '#/shop' })}</div></div>`;
    const me = Store.user();
    const g = me || Store.guestDetails() || {};
    const area = g.area || 'inside';
    return `<section class="page-head"><div class="wrap"><p class="eyebrow" data-reveal>Checkout</p><h1 class="h1" data-split>Almost <span class="accent">yours.</span></h1></div></section>
    <div class="wrap co">
      <form id="coForm" novalidate>
        <div class="co-block" data-reveal>
          <h2>Contact <em>01</em></h2>
          ${me ? `<div class="co-who"><span>Signed in as <b>${esc(me.email)}</b></span>${roll('Not you?', { act: 'signout', cls: 'under' })}</div>` : `<div class="co-who"><span>Checking out as a <b>guest</b> — no account needed.</span>${roll('Sign in', { href: '#/account?next=checkout', cls: 'under' })}</div>`}
          <div class="row2">
            <div class="field"><input id="cn" placeholder=" " autocomplete="name" value="${esc(g.name || '')}"><label for="cn">Full name</label><p class="msg">Please add your name.</p></div>
            <div class="field"><input id="cp" placeholder=" " inputmode="tel" autocomplete="tel" value="${esc(g.phone || '')}"><label for="cp">Phone (01XXXXXXXXX)</label><p class="msg">Enter an 11-digit number starting with 01.</p></div>
          </div>
          <div class="field"><input id="ce" placeholder=" " type="email" autocomplete="email" value="${esc(g.email || '')}"><label for="ce">Email ${me ? '' : '(optional, for your receipt)'}</label><p class="msg">That email doesn’t look right.</p></div>
        </div>
        <div class="co-block" data-reveal>
          <h2>Delivery <em>02</em></h2>
          <div class="seg" id="areaSeg" style="margin-bottom:16px"><span class="seg-bg"></span>
            <button type="button" class="${area === 'inside' ? 'on' : ''}" data-act="area" data-a="inside">Inside Dhaka · ৳${STORE.delivery.inside.fee}</button>
            <button type="button" class="${area === 'outside' ? 'on' : ''}" data-act="area" data-a="outside">Outside Dhaka · ৳${STORE.delivery.outside.fee}</button></div>
          <div class="field"><input id="cc" placeholder=" " autocomplete="address-level2" value="${esc(g.city || '')}"><label for="cc">Area / City / District</label><p class="msg">Which area should we deliver to?</p></div>
          <div class="field"><textarea id="ca" placeholder=" " autocomplete="street-address">${esc(g.address || '')}</textarea><label for="ca">Full address — house, road, landmark</label><p class="msg">We need a full address to deliver.</p></div>
          <div class="field"><input id="cnote" placeholder=" "><label for="cnote">Note for us (optional)</label></div>
        </div>
        <div class="co-block" data-reveal>
          <h2>Payment <em>03</em></h2>
          <div class="radio-card on" data-pay="cod"><button type="button" data-act="pay" data-p="cod"><span class="dot"></span><span><b>Cash on delivery</b><small>Pay in cash when it reaches you</small></span></button></div>
          <div class="radio-card" data-pay="bkash"><button type="button" data-act="pay" data-p="bkash"><span class="dot"></span><span><b>bKash</b><small>Pay now with Send Money</small></span><span class="rc-r tagp bk">bKash</span></button>
            <div class="rc-body"><div><div class="rc-in">
              <ol class="bk-steps"><li>Open bKash and choose <b>Send Money</b>.</li><li>Send <b id="bkAmt"></b> to <button type="button" class="copy" data-act="copy" data-v="${STORE.bkash.replace('-', '')}">${STORE.bkash} ${I.copy}</button></li><li>Enter your bKash number and the Transaction ID (TrxID) below.</li></ol>
              <div class="row2">
                <div class="field"><input id="bn" placeholder=" " inputmode="tel"><label for="bn">Your bKash number</label><p class="msg">Enter the 11-digit number you paid from.</p></div>
                <div class="field"><input id="bt" placeholder=" " autocapitalize="characters" style="text-transform:uppercase;letter-spacing:.06em"><label for="bt">TrxID (e.g. 9F7K3L2M1A)</label><p class="msg">TrxID is 8–12 letters and numbers.</p></div>
              </div>
            </div></div></div>
          </div>
        </div>
      </form>
      <aside class="co-sum" data-reveal>
        <h3>Your order</h3>
        ${lines.map((l) => `<div class="line-item"><span class="thumb">${img(l.p.images[0], '', '', '60px')}</span><div><h4>${esc(l.p.short)}</h4><p class="var">${esc(l.variant || l.p.brand)}</p><p class="qn">Qty ${l.qty}</p></div>${money(l.total)}</div>`).join('')}
        <div class="totals"><div><span>Subtotal</span>${money(Store.subtotal())}</div><div><span>Delivery</span><span id="coFee"></span></div><div class="grand"><span>Total</span><span id="coTotal"></span></div></div>
        ${btn('Place order', { act: 'place', cls: 'full' })}
        <p class="fine">We’ll call you to confirm before dispatch.</p>
      </aside>
    </div>`;
  }

  /* ---------- ORDER CONFIRMATION ---------- */
  function order(o) {
    if (!o) return notFound();
    const pay = o.payment.method === 'bkash' ? `bKash · TrxID ${esc(o.payment.trx)}` : 'Cash on delivery';
    const first = (o.customer.name || '').split(' ')[0];
    return `<section class="done"><div class="wrap">
      <div class="done-badge" id="doneBadge">${LOGO.badge()}</div>
      <span class="bn" lang="bn" data-reveal>ধন্যবাদ, ${esc(first)}</span>
      <h1 class="h1" data-split>Your order is <span class="accent">placed.</span></h1>
      <p class="lead" data-reveal>Order <b class="num">${o.id}</b>. We’ll call ${esc(o.customer.phone)} shortly to confirm, then pack it with care.</p>
      <ol class="track" data-reveal><li class="on"><i>${I.check}</i>Placed</li><li><i></i>Confirmed</li><li><i></i>Packed</li><li><i></i>On its way</li></ol>
      <div class="done-card" data-reveal>
        ${o.items.map((i) => `<div class="line-item" style="grid-template-columns:56px 1fr auto"><span class="thumb" style="width:56px">${img(i.img, '', '', '56px')}</span><div><h4>${esc(i.name)}</h4><p class="var">${esc(i.variant || i.brand)} · Qty ${i.qty}</p></div>${money(i.unit * i.qty)}</div>`).join('')}
        <div class="totals"><div><span>Subtotal</span>${money(o.subtotal)}</div><div><span>Delivery · ${STORE.delivery[o.area].label}</span>${money(o.fee)}</div><div class="grand"><span>Total</span>${money(o.total)}</div></div>
        <div class="rule" style="margin:16px 0 8px"></div>
        <div class="row"><span>Payment</span><span>${pay}</span></div><div class="row"><span>Deliver to</span><span style="text-align:right">${esc(o.customer.address)}, ${esc(o.customer.city)}</span></div>
      </div>
      ${!Store.user() ? `<div class="invite" data-reveal><p>Keep track of this order?</p>${btn('Create an account', { href: `#/account?tab=up&email=${encodeURIComponent(o.customer.email || '')}`, cls: 'sm' })}</div>` : ''}
      <div class="done-ctas" data-reveal>${btn('Keep shopping', { href: '#/shop' })}${roll('Message us on Messenger', { href: STORE.messenger, attrs: 'target="_blank" rel="noopener"', cls: 'under' })}</div>
    </div></section>`;
  }

  /* ---------- ACCOUNT ---------- */
  function auth(q) {
    const up = q.get('tab') === 'up';
    const email = q.get('email') || '';
    return `<section class="auth">
      <div class="auth-art">${img('wpm-mist', '', '', '50vw', true)}<div class="ov"></div><blockquote data-reveal>Save your details once, and every order after is two taps.</blockquote></div>
      <div class="auth-form">
        <p class="eyebrow" data-reveal>Your LiXia</p>
        <h1 data-split id="authTitle">${up ? 'Create your <span class="accent">account</span>' : 'Welcome <span class="accent">back</span>'}</h1>
        <div class="seg" id="authSeg" data-reveal><span class="seg-bg"></span><button type="button" class="${up ? '' : 'on'}" data-act="authtab" data-t="in">Sign in</button><button type="button" class="${up ? 'on' : ''}" data-act="authtab" data-t="up">Create account</button></div>
        <form id="authForm" data-mode="${up ? 'up' : 'in'}" novalidate data-reveal>
          <div class="form-err" id="authErr"></div>
          <div class="field" id="fName" ${up ? '' : 'hidden'}><input id="an" placeholder=" " autocomplete="name"><label for="an">Your name</label><p class="msg">Please add your name.</p></div>
          <div class="field"><input id="ae" type="email" placeholder=" " autocomplete="email" value="${esc(email)}"><label for="ae">Email address</label><p class="msg">Enter a valid email.</p></div>
          <div class="field"><input id="ap" type="password" placeholder=" " autocomplete="${up ? 'new-password' : 'current-password'}"><label for="ap">Password</label><button type="button" class="ibtn eye" data-act="eye" aria-label="Show password">${I.eye}</button><p class="msg">At least 6 characters.</p></div>
          ${btn(up ? 'Create account' : 'Sign in', { type: 'submit', cls: 'full', attrs: 'id="authBtn"' })}
        </form>
        <div class="guest" data-reveal><span>Just browsing? No account needed to order.</span>${roll('Continue as guest', { href: q.get('next') === 'checkout' ? '#/checkout' : '#/shop', arrow: true })}</div>
      </div>
    </section>`;
  }

  function account(me, q) {
    const tab = q.get('tab') || 'orders';
    const os = Store.myOrders();
    const wl = Store.wish().map(Store.byId);
    const first = me.name.split(' ')[0];
    const body = {
      orders: os.length ? os.map((o) => `<a class="ord" href="#/order/${o.id}"><div><h4 class="num">${o.id} · ${money(o.total)}</h4><p>${new Date(o.created).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · ${o.items.reduce((s, i) => s + i.qty, 0)} items · ${o.payment.method === 'bkash' ? 'bKash' : 'Cash on delivery'}</p><div class="imgs">${o.items.map((i) => `<img src="assets/img/${i.img}-sm.webp" alt="">`).join('')}</div></div><span class="status">Awaiting confirmation</span></a>`).join('')
        : `<div class="empty">${LOGO.icon()}<h3>No orders yet.</h3><p>When you order, you’ll find every detail here.</p>${btn('Start shopping', { href: '#/shop', cls: 'sm' })}</div>`,
      wish: wl.length ? `<div class="grid">${wl.map((p) => card(p)).join('')}</div>` : `<div class="empty">${LOGO.icon()}<h3>Nothing saved yet.</h3><p>Tap the heart on anything you love.</p></div>`,
      details: `<form class="details-form" id="detForm" novalidate>
        <div class="row2"><div class="field"><input id="dn" placeholder=" " value="${esc(me.name)}"><label for="dn">Name</label></div><div class="field"><input id="dp" placeholder=" " inputmode="tel" value="${esc(me.phone)}"><label for="dp">Phone</label></div></div>
        <div class="field"><input placeholder=" " value="${esc(me.email)}" disabled><label>Email</label></div>
        <div class="field"><input id="dc" placeholder=" " value="${esc(me.city)}"><label for="dc">Area / City</label></div>
        <div class="field"><textarea id="da" placeholder=" ">${esc(me.address)}</textarea><label for="da">Saved address</label></div>
        ${btn('Save details', { type: 'submit' })}</form>`,
    }[tab] || '';
    return `<section class="page-head"><div class="wrap">
      <div class="acct-head"><div><p class="eyebrow" data-reveal>Your account</p><h1 class="h1" data-split>Hello, <span class="accent">${esc(first)}.</span></h1></div>${roll('Sign out', { act: 'signout', cls: 'under' })}</div>
      <div class="seg acct-tabs" id="acctSeg" data-reveal><span class="seg-bg"></span>
        <a href="#/account?tab=orders" class="${tab === 'orders' ? 'on' : ''}">Orders${os.length ? ` (${os.length})` : ''}</a>
        <a href="#/account?tab=wish" class="${tab === 'wish' ? 'on' : ''}">Saved</a>
        <a href="#/account?tab=details" class="${tab === 'details' ? 'on' : ''}">Details</a>
      </div>
      <div data-reveal style="padding-bottom:clamp(80px,10vw,140px)">${body}</div>
    </div></section>`;
  }

  function wishlist() {
    const wl = Store.wish().map(Store.byId);
    return `<section class="page-head"><div class="wrap"><p class="eyebrow" data-reveal>Saved for later</p><h1 class="h1" data-split>Your <span class="accent">wishlist</span></h1></div></section>
      <section class="wrap" style="padding-bottom:clamp(80px,10vw,140px)">${wl.length ? `<div class="grid">${wl.map((p) => card(p)).join('')}</div>` : `<div class="empty">${LOGO.icon()}<h3>Nothing saved yet.</h3><p>Tap the heart on anything you love. It’ll wait for you here.</p>${btn('Explore the shop', { href: '#/shop', cls: 'sm' })}</div>`}</section>`;
  }

  function notFound() {
    return `<div class="wrap nf"><div>${LOGO.icon()}<h1 class="h2" style="margin:20px 0 12px">This page wandered <span class="accent">off.</span></h1><p class="lead" style="margin:0 auto 28px">Let’s get you back to the good stuff.</p>${btn('Back home', { href: '#/' })}</div></div>`;
  }

  function reviewModal() {
    return `<form id="rmForm" novalidate><p class="eyebrow">Write a review</p><h2 class="h3" style="margin:14px 0 20px">Tell us what you <span class="accent">loved.</span></h2>
      <div class="field sel"><select id="rmP">${PRODUCTS.map((p) => `<option value="${p.id}">${esc(p.short)}</option>`).join('')}</select><label>Product</label></div>
      <div class="rate" id="rate">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-n="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">${I.star}</button>`).join('')}</div>
      <div class="field"><input id="rn" placeholder=" " value="${esc(Store.user()?.name || '')}"><label for="rn">Your name</label><p class="msg">Please add your name.</p></div>
      <div class="field"><textarea id="rt" placeholder=" "></textarea><label for="rt">Your review — বাংলায় লিখতে পারেন</label><p class="msg">A few words, please.</p></div>
      ${btn('Post review', { type: 'submit', cls: 'full' })}</form>`;
  }

  function footer() {
    return `<footer class="foot"><div class="wrap">
      <div class="foot-top">
        <div class="foot-news"><p>Restocks go fast. <span class="accent">Hear first.</span></p><form class="news" id="news"><input type="email" placeholder="Your email" aria-label="Email for restock alerts" required><button>Notify me</button></form></div>
        <div><h4>Shop</h4><ul>${CATEGORIES.map((c) => `<li>${roll(c.name, { href: '#/shop?c=' + c.id })}</li>`).join('')}<li>${roll('All picks', { href: '#/shop' })}</li></ul></div>
        <div><h4>Help</h4><ul><li>${roll('How to order', { href: '#/?s=how' })}</li><li>${roll('Your account', { href: '#/account' })}</li><li>${roll('Wishlist', { href: '#/wishlist' })}</li><li>${roll('Messenger', { href: STORE.messenger, attrs: 'target="_blank" rel="noopener"' })}</li></ul></div>
        <div><h4>Say hello</h4><ul><li>${STORE.location}</li><li>${roll(STORE.phone, { href: 'tel:+88' + STORE.phone.replace('-', ''), stagger: false })}</li><li>${roll('Facebook', { href: STORE.facebook, attrs: 'target="_blank" rel="noopener"' })}</li><li>${roll('Instagram', { href: STORE.instagram, attrs: 'target="_blank" rel="noopener"' })}</li></ul></div>
      </div>
      <div class="foot-word" id="footWord">${LOGO.word('', { ink: '#FFFAF7' })}</div>
      <div class="foot-bottom"><span>© ${new Date().getFullYear()} LiXia · Trendy picks for you</span><span>Website concept preview</span></div>
    </div></footer>`;
  }

  return { card, home, shop, product, reviewCards, bagBody, bagFoot, checkout, order, auth, account, wishlist, notFound, reviewModal, footer };
})();
