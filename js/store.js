/* LiXia — client-side store (preview build: everything lives in this browser). */
window.Store = (() => {
  const K = { cart: 'lx_cart', wish: 'lx_wish', users: 'lx_users', session: 'lx_session', orders: 'lx_orders', reviews: 'lx_reviews', guest: 'lx_guest' };
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const subs = {};
  const emit = (t) => (subs[t] || []).forEach((f) => f());
  const on = (t, f) => ((subs[t] ||= []).push(f), () => (subs[t] = subs[t].filter((x) => x !== f)));

  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const optionOf = (p, name) => p.option?.values.find((v) => v.name === name);
  const priceOf = (p, variant) => optionOf(p, variant)?.price ?? p.price;
  const taka = (n) => '৳' + Math.round(n).toLocaleString('en-IN');

  /* ---------- cart ---------- */
  const cart = () => read(K.cart, []).filter((l) => byId(l.id));
  const lineKey = (l) => l.id + '|' + (l.variant || '');
  function addToCart(id, variant, qty = 1) {
    const c = cart();
    const p = byId(id);
    variant = variant || p.option?.values[0]?.name || '';
    const ex = c.find((l) => lineKey(l) === id + '|' + variant);
    if (ex) ex.qty = Math.min(ex.qty + qty, 20);
    else c.push({ id, variant, qty });
    write(K.cart, c); emit('cart');
  }
  function setQty(key, qty) {
    let c = cart();
    c = qty <= 0 ? c.filter((l) => lineKey(l) !== key) : c.map((l) => (lineKey(l) === key ? { ...l, qty: Math.min(qty, 20) } : l));
    write(K.cart, c); emit('cart');
  }
  const clearCart = () => { write(K.cart, []); emit('cart'); };
  const cartCount = () => cart().reduce((s, l) => s + l.qty, 0);
  const cartLines = () => cart().map((l) => { const p = byId(l.id); const unit = priceOf(p, l.variant); return { ...l, key: lineKey(l), p, unit, total: unit * l.qty }; });
  const subtotal = () => cartLines().reduce((s, l) => s + l.total, 0);

  /* ---------- wishlist ---------- */
  const wish = () => read(K.wish, []).filter(byId);
  const isWished = (id) => wish().includes(id);
  function toggleWish(id) {
    const w = wish(); const i = w.indexOf(id);
    i >= 0 ? w.splice(i, 1) : w.unshift(id);
    write(K.wish, w); emit('wish'); return i < 0;
  }

  /* ---------- accounts (demo: hashed in-browser) ---------- */
  async function hash(s) {
    if (crypto?.subtle) {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('lixia:' + s));
      return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
    }
    return btoa(unescape(encodeURIComponent('lixia:' + s)));
  }
  const users = () => read(K.users, {});
  const user = () => { const e = read(K.session, null); return e ? users()[e] || null : null; };
  async function signUp({ name, email, password }) {
    email = email.trim().toLowerCase();
    const u = users();
    if (u[email]) throw new Error('An account with this email already exists. Try signing in.');
    u[email] = { name: name.trim(), email, pass: await hash(password), phone: '', address: '', city: '', area: 'inside', created: Date.now() };
    write(K.users, u); write(K.session, email);
    // orders placed as a guest on this device move into the new account
    const o = orders(); o.forEach((x) => { if (!x.email) x.email = email; }); write(K.orders, o);
    emit('user'); return u[email];
  }
  async function signIn({ email, password }) {
    email = email.trim().toLowerCase();
    const u = users()[email];
    if (!u || u.pass !== (await hash(password))) throw new Error('That email and password don’t match.');
    write(K.session, email); emit('user'); return u;
  }
  const signOut = () => { localStorage.removeItem(K.session); emit('user'); };
  function updateUser(patch) {
    const me = user(); if (!me) return;
    const u = users(); u[me.email] = { ...u[me.email], ...patch }; write(K.users, u); emit('user');
  }

  /* ---------- orders ---------- */
  const orders = () => read(K.orders, []);
  function placeOrder({ customer, area, payment }) {
    const lines = cartLines();
    const fee = STORE.delivery[area].fee;
    const sub = subtotal();
    const me = user();
    const id = 'LX-' + (Date.now() % 1e6).toString().padStart(6, '0');
    const order = {
      id, email: me?.email || null, created: Date.now(), status: 'placed',
      items: lines.map((l) => ({ id: l.id, name: l.p.name, brand: l.p.brand, img: l.p.images[0], variant: l.variant, qty: l.qty, unit: l.unit })),
      customer, area, payment, subtotal: sub, fee, total: sub + fee,
    };
    const o = orders(); o.unshift(order); write(K.orders, o);
    if (me) updateUser({ phone: customer.phone, address: customer.address, city: customer.city, area });
    else write(K.guest, { ...customer, area });
    clearCart(); emit('orders');
    return order;
  }
  const myOrders = () => { const me = user(); return me ? orders().filter((o) => o.email === me.email) : []; };
  const getOrder = (id) => orders().find((o) => o.id === id);
  const guestDetails = () => read(K.guest, null);

  /* ---------- reviews ---------- */
  const userReviews = (pid) => read(K.reviews, []).filter((r) => !pid || r.product === pid);
  function addReview(r) { const all = read(K.reviews, []); all.unshift({ ...r, date: Date.now() }); write(K.reviews, all); emit('reviews'); }

  return { on, byId, priceOf, taka, cart, cartLines, cartCount, subtotal, addToCart, setQty, clearCart, wish, isWished, toggleWish, user, signUp, signIn, signOut, updateUser, placeOrder, myOrders, getOrder, guestDetails, userReviews, addReview };
})();
