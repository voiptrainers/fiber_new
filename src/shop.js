// Catalogue, prices and cart. Runs on every page after assets/store-data.js.
window.Shop = (() => {
  const data = window.STORE;
  const CATALOG = 'fiber.catalog', CART = 'fiber.cart';
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const money = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const STOCK = { in: 'In Stock', low: 'Limited Stock', out: 'Out of Stock' };
  const price = v => (Number(v) > 0 ? Number(v) : null);

  // Built-in catalogue plus the changes made in admin.html on this browser
  const local = () => { const l = read(CATALOG, {}); return { items: l.items || {}, added: l.added || [], gstMode: l.gstMode || null }; };
  function products() {
    const l = local(), known = new Set(data.products.map(p => p.id));
    const added = l.added.filter(p => !known.has(p.id)).map(p => ({ ...p, custom: true, url: `product.html?id=${encodeURIComponent(p.id)}` }));
    return [...data.products, ...added].map(p => {
      const merged = { ...p, ...(l.items[p.id] || {}) };
      return { ...merged, price: price(merged.price), mrp: price(merged.mrp), stock: STOCK[merged.stock] ? merged.stock : 'in' };
    });
  }
  const get = id => products().find(p => p.id === id);
  const gstMode = () => local().gstMode || data.gstMode;

  const priceHTML = p => `<span class="price-row">${p.price
    ? `<b class="price">${money(p.price)}</b>${p.mrp > p.price ? `<s>${money(p.mrp)}</s><em>${Math.round((1 - p.price / p.mrp) * 100)}% off</em>` : ''}`
    : '<b class="price ask">Price on request</b>'}</span><span class="stock ${p.stock}">${STOCK[p.stock]}</span>`;

  // ---------- cart ----------
  const cart = () => read(CART, []).filter(l => get(l.id) && l.qty > 0);
  const lines = list => list.map(l => ({ ...get(l.id), qty: l.qty }));
  function totals(items) {
    const subtotal = items.reduce((sum, l) => sum + (l.price || 0) * l.qty, 0), mode = gstMode(), rate = data.gstRate / 100;
    const gst = mode === 'add' ? subtotal * rate : mode === 'included' ? subtotal - subtotal / (1 + rate) : 0;
    const round = n => Math.round(n * 100) / 100;
    return { mode, rate: data.gstRate, subtotal: round(subtotal), gst: round(gst), total: round(mode === 'add' ? subtotal + gst : subtotal), unpriced: items.some(l => !l.price) };
  }
  const gstRow = t => t.mode === 'off' ? '' : `<div><span>GST ${t.rate}%${t.mode === 'included' ? ' (included)' : ''}</span><span>${money(t.gst)}</span></div>`;
  function setQty(id, qty) {
    const list = cart().filter(l => l.id !== id || qty > 0);
    const line = list.find(l => l.id === id);
    if (line) line.qty = Math.min(qty, 99);
    write(CART, list);
    refresh();
  }
  function add(id, qty = 1) {
    const p = get(id);
    if (!p || p.stock === 'out') return;
    const list = cart(), line = list.find(l => l.id === id);
    if (line) line.qty = Math.min(line.qty + qty, 99); else list.push({ id, qty: Math.min(qty, 99) });
    write(CART, list);
    refresh();
    openDrawer();
  }

  // ---------- drawer ----------
  let drawer;
  function openDrawer() {
    if (!drawer.open) drawer.showModal();
  }
  function renderDrawer() {
    const items = lines(cart()), t = totals(items);
    const quote = 'Hello, please send me a quote for:\n' + items.map(l => `${l.qty} x ${l.name}`).join('\n');
    drawer.querySelector('.drawer-body').innerHTML = items.length ? items.map(l => `<div class="line">
      ${l.image ? `<img src="${esc(l.image)}" alt="">` : '<span class="noimg"></span>'}
      <div><a href="${esc(l.url)}">${esc(l.name)}</a><span>${l.price ? money(l.price) : 'Price on request'}</span>
      <div class="qty"><button type="button" data-step="-1" data-id="${esc(l.id)}" aria-label="Decrease quantity">−</button><output>${l.qty}</output><button type="button" data-step="1" data-id="${esc(l.id)}" aria-label="Increase quantity">+</button>
      <button type="button" class="remove" data-remove="${esc(l.id)}">Remove</button></div></div></div>`).join('')
      : '<p class="empty">Your cart is empty.</p><a class="btn outline" href="products.html">Browse products</a>';
    drawer.querySelector('.drawer-foot').innerHTML = !items.length ? '' : `<div class="sums"><div><span>Subtotal${t.unpriced ? ' (priced items)' : ''}</span><span>${money(t.subtotal)}</span></div>${gstRow(t)}<div class="grand"><span>Total</span><span>${money(t.total)}</span></div></div>` +
      (t.unpriced
        ? `<p class="note">Some items have no price yet, so they cannot be checked out. Ask for a quote instead.</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${data.whatsapp}?text=${encodeURIComponent(quote)}">Request quote on WhatsApp</a>`
        : '<a class="btn" href="checkout.html">Proceed to Checkout</a>');
  }

  // ---------- page ----------
  function refresh() {
    document.querySelectorAll('[data-pricing]').forEach(el => {
      const p = get(el.dataset.pricing);
      if (p) el.innerHTML = priceHTML(p);
    });
    document.querySelectorAll('[data-add], [data-buynow]').forEach(b => {
      const p = get(b.dataset.add || b.dataset.buynow);
      b.disabled = !p || p.stock === 'out';
    });
    const count = cart().reduce((n, l) => n + l.qty, 0);
    document.querySelectorAll('.cart-count').forEach(el => { el.textContent = count; el.hidden = !count; });
    renderDrawer();
  }

  // Cards for products added in admin.html that are not in the built pages yet
  const specChips = p => Object.entries(p.specs || {}).slice(0, 3).map(([k, v]) => `<li><b>${esc(v)}</b>${esc(k)}</li>`).join('');
  const card = p => `<article class="card product" data-category="${esc(p.category)}">
    <div class="media">${p.image ? `<img class="photo" src="${esc(p.image)}" alt="${esc(p.name)}">` : '<span class="nophoto">Photo coming soon</span>'}</div>
    <span class="tag">${esc(data.categories[p.category] || p.category)}</span>
    <h3><a class="cover" href="${esc(p.url)}">${esc(p.name)}</a></h3><p>${esc(p.summary)}</p>
    <ul class="chips">${specChips(p)}</ul>
    <div class="buy"><div class="pricing" data-pricing="${esc(p.id)}"></div><div class="buy-buttons">
    <button type="button" class="btn small outline" data-add="${esc(p.id)}">Add to Cart</button><button type="button" class="btn small" data-buynow="${esc(p.id)}">Buy Now</button></div></div></article>`;

  drawer = document.createElement('dialog');
  drawer.className = 'drawer';
  drawer.setAttribute('aria-label', 'Shopping cart');
  drawer.innerHTML = '<div class="drawer-head"><h2>Your cart</h2><button type="button" data-close aria-label="Close cart">✕</button></div><div class="drawer-body"></div><div class="drawer-foot"></div>';
  document.body.append(drawer);

  products().filter(p => p.custom).forEach(p => document.querySelectorAll('[data-grid]').forEach(grid => {
    if (grid.dataset.grid === 'all' || grid.dataset.grid === p.category) grid.insertAdjacentHTML('beforeend', card(p));
  }));

  document.addEventListener('click', e => {
    const t = e.target.closest('button, .cart-btn');
    if (e.target === drawer) return drawer.close();
    if (!t) return;
    const qtyInput = document.querySelector('#buy-qty');
    const qtyFor = id => (qtyInput && qtyInput.dataset.id === id ? Math.max(1, Math.min(99, parseInt(qtyInput.value, 10) || 1)) : 1);
    if (t.matches('.cart-btn')) openDrawer();
    else if (t.matches('[data-close]')) drawer.close();
    else if (t.dataset.add) add(t.dataset.add, qtyFor(t.dataset.add));
    else if (t.dataset.buynow) {
      const id = t.dataset.buynow;
      if (get(id).price) location.href = `checkout.html?buy=${encodeURIComponent(id)}&qty=${qtyFor(id)}`;
      else add(id, qtyFor(id)); // no price yet: show the cart with the quote option
    }
    else if (t.dataset.step) { const l = cart().find(x => x.id === t.dataset.id); if (l) setQty(l.id, l.qty + Number(t.dataset.step)); }
    else if (t.dataset.remove) setQty(t.dataset.remove, 0);
    else if (t.dataset.qty && qtyInput) qtyInput.value = Math.max(1, Math.min(99, (parseInt(qtyInput.value, 10) || 1) + Number(t.dataset.qty)));
  });
  addEventListener('storage', refresh);       // changes made in another tab
  addEventListener('pageshow', refresh);      // coming back with the Back button
  refresh();

  return { data, products, get, local, lines, totals, gstRow, gstMode, cart, money, esc, priceHTML, card, refresh, write, CATALOG, CART, STOCK };
})();

// product.html shows products added in admin.html
(() => {
  const box = document.getElementById('custom-product');
  if (!box) return;
  const { get, esc, data, refresh } = window.Shop;
  const p = get(new URLSearchParams(location.search).get('id'));
  if (!p) { box.innerHTML = '<p>This product was not found.</p><a class="btn" href="products.html">All products</a>'; return; }
  document.querySelector('.page-hero h1').textContent = p.name;
  document.title = `${p.name} | ${data.seller}`;
  box.innerHTML = `<div class="split product-top"><div class="media big">${p.image ? `<img class="photo" src="${esc(p.image)}" alt="${esc(p.name)}">` : '<span class="nophoto">Photo coming soon</span>'}</div><div>
    <span class="tag">${esc(data.categories[p.category] || p.category)}</span><h2>${esc(p.name)}</h2><p>${esc(p.summary)}</p>
    <div class="pricing large" data-pricing="${esc(p.id)}"></div>
    <div class="buy-row"><div class="qty"><button type="button" data-qty="-1" aria-label="Decrease quantity">−</button><input id="buy-qty" data-id="${esc(p.id)}" type="number" min="1" max="99" value="1" aria-label="Quantity"><button type="button" data-qty="1" aria-label="Increase quantity">+</button></div>
    <button type="button" class="btn outline" data-add="${esc(p.id)}">Add to Cart</button><button type="button" class="btn" data-buynow="${esc(p.id)}">Buy Now</button></div>
    <div class="actions"><a class="btn outline" target="_blank" rel="noopener" href="https://wa.me/${data.whatsapp}?text=${encodeURIComponent('Hello, please send me a quote for ' + p.name)}">Get a quote on WhatsApp</a></div></div></div>
    <div class="table"><table><tbody>${Object.entries(p.specs || {}).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table></div>`;
  refresh();
})();
