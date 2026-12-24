(() => {
  const { data, get, cart, lines, totals, gstRow, money, esc, write, CART, refresh } = window.Shop;
  const root = document.getElementById('checkout'), form = document.getElementById('checkout-form');
  const summary = document.getElementById('order-summary'), receipt = document.getElementById('receipt');
  const params = new URLSearchParams(location.search), buy = params.get('buy');
  const qty = Math.max(1, Math.min(99, parseInt(params.get('qty'), 10) || 1));
  const items = () => lines(buy ? (get(buy) ? [{ id: buy, qty }] : []) : cart());

  const table = o => `<table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead><tbody>${o.lines.map(l =>
    `<tr><td>${esc(l.name)}</td><td>${l.qty}</td><td>${money(l.price)}</td><td>${money(l.price * l.qty)}</td></tr>`).join('')}</tbody></table>
    <div class="sums"><div><span>Subtotal</span><span>${money(o.totals.subtotal)}</span></div>${gstRow(o.totals)}<div class="grand"><span>Total</span><span>${money(o.totals.total)}</span></div></div>`;

  function showSummary() {
    const list = items(), t = totals(list);
    const problem = !list.length ? 'There is nothing to check out.'
      : list.some(l => l.stock === 'out') ? 'An item is out of stock. Remove it from your cart to continue.'
      : t.unpriced ? 'An item has no price yet. Please ask for a quote instead.' : '';
    form.hidden = !!problem;
    summary.innerHTML = problem ? `<p class="notice">${problem}</p><p><a class="btn" href="products.html">Browse products</a></p>`
      : `<h2>Order summary</h2><div class="table">${table({ lines: list, totals: t })}</div>`;
  }

  function showReceipt(o) {
    root.hidden = true;
    receipt.hidden = false;
    const c = o.customer;
    receipt.innerHTML = `<div class="receipt-sheet">
      ${o.demo ? '<p class="stamp">DEMO ORDER. No payment was taken and nothing was sent to the seller. This is not a tax invoice.</p>' : ''}
      <h2>Order ${esc(o.id)}</h2><p>${esc(o.date)} · ${esc(o.method)} · Payment reference ${esc(o.paymentId)}</p>
      <div class="receipt-parties"><div><b>Seller</b><p>${esc(data.seller)}<br>${esc(data.address)}<br>${esc(data.phone)}<br>${esc(data.email)}</p></div>
      <div><b>Ship to</b><p>${esc(c.name)}<br>${esc(c.address)}, ${esc(c.city)}, ${esc(c.state)} ${esc(c.pin)}<br>${esc(c.phone)}<br>${esc(c.email)}${c.gstin ? `<br>GSTIN: ${esc(c.gstin)}` : ''}</p></div></div>
      <div class="table">${table(o)}</div></div>
      <div class="actions no-print"><button type="button" class="btn" id="print">Print receipt</button><button type="button" class="btn outline" id="download">Download receipt</button><a class="btn outline" href="products.html">Continue shopping</a></div>`;
    receipt.querySelector('#print').onclick = () => print();
    receipt.querySelector('#download').onclick = () => {
      const html = `<!DOCTYPE html><meta charset="utf-8"><title>${esc(o.id)}</title><style>body{font:14px/1.5 sans-serif;max-width:760px;margin:30px auto;padding:0 16px}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ccc;padding:8px;text-align:left}.sums div{display:flex;justify-content:space-between}.grand{font-weight:700}.stamp{border:2px solid #b45309;color:#b45309;padding:8px 12px}</style>${receipt.querySelector('.receipt-sheet').innerHTML}`;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
      a.download = `${o.id}.html`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    scrollTo(0, 0);
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const list = items(), t = totals(list), error = form.querySelector('.error'), button = form.querySelector('[type=submit]');
    if (!list.length || t.unpriced) return showSummary();
    const fields = Object.fromEntries(new FormData(form));
    const { method, ...customer } = fields;
    const order = {
      id: `ORD-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
      date: new Date().toLocaleString('en-IN'), seller: data.seller, demo: window.Payment.mode === 'demo',
      method, customer, lines: list.map(({ id, name, qty, price }) => ({ id, name, qty, price })), totals: t
    };
    error.textContent = '';
    button.disabled = true;
    const label = button.textContent;
    button.textContent = 'Processing…';
    try {
      Object.assign(order, await window.Payment.pay(order));
      if (!buy) write(CART, []);
      try { sessionStorage.setItem('fiber.receipt', JSON.stringify(order)); } catch {}
      history.replaceState(null, '', '#receipt');
      showReceipt(order);
      refresh();
    } catch (err) {
      error.textContent = err.message;
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });

  let last = null;
  try { last = JSON.parse(sessionStorage.getItem('fiber.receipt')); } catch {}
  if (location.hash === '#receipt' && last) showReceipt(last);
  else showSummary();
  addEventListener('storage', () => { if (!root.hidden) showSummary(); });
  // Keep the summary in step with changes made in the cart drawer
  document.addEventListener('click', e => { if (!root.hidden && e.target.closest('.drawer button')) setTimeout(showSummary); });
})();
