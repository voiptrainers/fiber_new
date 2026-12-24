(() => {
  const Shop = window.Shop, { data, esc, write, CATALOG, STOCK } = Shop;
  const login = document.getElementById('admin-login'), panel = document.getElementById('admin-panel');
  const rows = document.getElementById('admin-rows'), status = document.getElementById('admin-status');
  const say = text => { status.textContent = text; };
  const save = next => { if (!write(CATALOG, next)) say('This browser blocked saving.'); Shop.refresh(); };
  const number = v => (Number(v) > 0 ? Number(v) : null);

  function render() {
    rows.innerHTML = Shop.products().map(p => `<tr data-id="${esc(p.id)}"><th scope="row"><a href="${esc(p.url)}">${esc(p.name)}</a><span>${esc(data.categories[p.category] || p.category)}${p.custom ? ' · added by you' : ''}</span></th>
      <td><input type="number" min="0" step="any" name="price" value="${p.price ?? ''}" aria-label="Price of ${esc(p.name)}" placeholder="On request"></td>
      <td><input type="number" min="0" step="any" name="mrp" value="${p.mrp ?? ''}" aria-label="MRP of ${esc(p.name)}"></td>
      <td><select name="stock" aria-label="Stock of ${esc(p.name)}">${Object.entries(STOCK).map(([k, v]) => `<option value="${k}"${p.stock === k ? ' selected' : ''}>${v}</option>`).join('')}</select></td>
      <td>${p.custom ? `<button type="button" class="link-btn" data-delete="${esc(p.id)}">Delete</button>` : ''}</td></tr>`).join('');
    document.getElementById('gst-mode').value = Shop.gstMode();
  }

  // Every change saves at once
  rows.addEventListener('change', e => {
    const row = e.target.closest('tr'), l = Shop.local();
    const get = name => row.querySelector(`[name=${name}]`).value;
    l.items[row.dataset.id] = { price: number(get('price')), mrp: number(get('mrp')), stock: get('stock') };
    save(l);
    say('Saved in this browser.');
  });
  rows.addEventListener('click', e => {
    const id = e.target.dataset.delete;
    if (!id || !confirm('Delete this product?')) return;
    const l = Shop.local();
    l.added = l.added.filter(p => p.id !== id);
    delete l.items[id];
    save(l);
    render();
    say(data.products.some(p => p.id === id) ? 'This product is already built into the site: remove it from store.json and rebuild.' : 'Deleted.');
  });
  document.getElementById('gst-mode').addEventListener('change', e => { save({ ...Shop.local(), gstMode: e.target.value }); say('GST setting saved.'); });

  document.getElementById('add-product').addEventListener('submit', e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const slug = f.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!slug || Shop.get(slug)) return say('Use a different product name: that one is empty or already used.');
    const image = f.image.trim();
    if (image && !/^(assets\/|https:\/\/)/.test(image)) return say('The image must start with assets/ or https://');
    const specs = Object.fromEntries(f.specs.split('\n').map(line => line.split(':')).filter(x => x.length > 1).map(([k, ...v]) => [k.trim(), v.join(':').trim()]));
    const l = Shop.local();
    l.added.push({ id: slug, name: f.name.trim(), category: f.category, summary: f.summary.trim(), image, specs });
    l.items[slug] = { price: number(f.price), mrp: number(f.mrp), stock: f.stock };
    save(l);
    e.target.reset();
    render();
    say('Product added.');
  });

  document.getElementById('export').addEventListener('click', () => {
    const list = Shop.products();
    const out = {
      gstMode: Shop.gstMode(),
      items: Object.fromEntries(list.map(p => [p.id, { price: p.price, mrp: p.mrp, stock: p.stock }])),
      added: list.filter(p => p.custom).map(({ id, name, category, summary, image, specs }) => ({ id, name, category, summary, image, specs }))
    };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }));
    a.download = 'store.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    say('store.json downloaded. Put it next to content.js and run: node build.js');
  });
  document.getElementById('import').addEventListener('change', async e => {
    try {
      const j = JSON.parse(await e.target.files[0].text());
      if (!j.items) throw new Error();
      save({ items: j.items, added: j.added || [], gstMode: j.gstMode });
      render();
      say('Imported.');
    } catch { say('That file is not a store.json export.'); }
    e.target.value = '';
  });
  document.getElementById('samples').addEventListener('click', () => {
    if (!confirm('Fill every unpriced product with a made-up DEMO price? Do not publish these.')) return;
    const l = Shop.local(), base = { splicer: 45000, tester: 30000, cleaver: 2500, stripper: 900 };
    Shop.products().forEach((p, i) => {
      if (!p.price) l.items[p.id] = { price: (base[p.category] || 1000) + (i % 7) * 500, mrp: null, stock: p.stock };
    });
    save(l);
    render();
    say('Demo prices loaded in this browser. They are not real prices.');
  });
  document.getElementById('reset').addEventListener('click', () => {
    if (!confirm('Discard all price, stock and product changes saved in this browser?')) return;
    localStorage.removeItem(CATALOG);
    Shop.refresh();
    render();
    say('Browser changes discarded.');
  });

  const open = () => { login.hidden = true; panel.hidden = false; render(); };
  login.addEventListener('submit', e => {
    e.preventDefault();
    if (new FormData(login).get('passcode') !== data.passcode) { login.querySelector('.error').textContent = 'Wrong passcode.'; return; }
    try { sessionStorage.setItem('fiber.admin', '1'); } catch {}
    open();
  });
  if (sessionStorage.getItem('fiber.admin') === '1') open();
})();
