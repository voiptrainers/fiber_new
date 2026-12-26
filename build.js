// Builds the website into ./site   Run:  node build.js
const fs = require('fs');
const path = require('path');
const { company, categories, products, media, serviceVideos, certificates, about, ownerPhoto, topSellers, warranty, store } = require('./content');

const out = path.join(__dirname, 'site');
fs.mkdirSync(path.join(out, 'assets', 'media'), { recursive: true });
for (const f of fs.readdirSync(out)) if (f.endsWith('.html')) fs.unlinkSync(path.join(out, f)); // drop old pages
for (const f of ['style.css', 'main.js', 'shop.js', 'payment.js', 'checkout.js', 'admin.js']) fs.copyFileSync(path.join(__dirname, 'src', f), path.join(out, 'assets', f));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = text => `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`;
const tel = company.phone.replace(/[^+\d]/g, '');
const phoneLinks = () => company.phones.map(p => `<a href="tel:${p.replace(/[^+\d]/g, '')}">${esc(p)}</a>`).join('');

// A media file is used only if it exists, so a missing file never shows as broken.
const missing = new Set();
const find = files => {
  const list = [].concat(files || []).filter(Boolean);
  const found = list.find(f => fs.existsSync(path.join(out, f)));
  if (!found && list.length) missing.add(list[0]);
  return found || '';
};

// Simple line drawings, used when there is no photo.
const art = {
  splicer: '<path d="M62 62H46a16 16 0 00-16 16v64a16 16 0 0016 16h148a16 16 0 0016-16V78a16 16 0 00-16-16h-16"/><rect x="62" y="24" width="116" height="62" rx="8"/><path d="M74 74l26-20 18 10 40-28"/><path d="M8 118h70M162 118h70"/><circle cx="120" cy="118" r="10"/><path d="M58 142h124"/>',
  tester: '<rect x="62" y="14" width="116" height="152" rx="16"/><rect x="76" y="32" width="88" height="66" rx="6"/><path d="M84 52l18 8 4-14 8 30 6-16 36 14"/><circle cx="92" cy="124" r="8"/><circle cx="120" cy="124" r="8"/><circle cx="148" cy="124" r="8"/><path d="M92 148h56"/>',
  cleaver: '<path d="M38 112h164v30a12 12 0 01-12 12H50a12 12 0 01-12-12z"/><path d="M46 112l18-48h124l14 48"/><path d="M8 92h224"/><circle cx="120" cy="92" r="22"/><circle cx="120" cy="92" r="5"/>',
  stripper: '<path d="M30 46c52 4 74 30 92 44s52 26 92 18"/><path d="M30 134c52-4 74-30 92-44s52-26 92-18"/><circle cx="122" cy="90" r="8"/><path d="M52 40v20M64 43v20M76 48v20"/>'
};
const picture = (type, label, image) => {
  const src = find(image);
  if (src) return `<img class="photo" src="${src}" alt="${esc(label)}" loading="lazy">`;
  return `<svg class="art" viewBox="0 0 240 180" role="img" aria-label="${esc(label)}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${art[type]}</svg>`;
};
const video = (src, label, attrs = '') => `<video src="${src}" aria-label="${esc(label)}" muted autoplay loop playsinline preload="metadata" ${attrs}></video>`;
const logo = () => find(company.logo) ? `<img src="${company.logo}" alt="${esc(company.name)}">` : `<i></i>${esc(company.name)}`;
const category = id => categories.find(c => c.id === id);
const m = file => `assets/media/${file}`;

const nav = [['index.html', 'Home'], ['about.html', 'About'], ['products.html', 'Products'], ['service.html', 'Service'],
  ['certificates.html', 'Certificates'], ['gallery.html', 'Gallery'], ['downloads.html', 'Downloads'], ['contact.html', 'Contact']];

const listed = [];
const jsonLd = data => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const url = file => `${company.siteUrl}/${file === 'index.html' ? '' : file.replace(/\.html$/, '')}`;
function page(file, title, description, body, active = file, data = null) {
  const hidden = ['admin.html', 'checkout.html', 'product.html', '404.html'].includes(file);
  if (!hidden) listed.push(url(file));
  const link = (h, t) => `<a href="${h}"${h === active ? ' aria-current="page"' : ''}>${esc(t)}</a>`;
  const links = nav.map(([h, t]) => h !== 'products.html' ? link(h, t)
    : `<div class="drop">${link(h, t)}<button type="button" class="caret" aria-expanded="false" aria-label="Show product categories"></button><div class="menu">${categories.map(c => link(c.page, c.name)).join('')}</div></div>`).join('');
  fs.writeFileSync(path.join(out, file), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | ${esc(company.name)}</title>
<meta name="description" content="${esc(description)}">
${hidden ? '' : `<link rel="canonical" href="${url(file)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url(file)}">`}${data ? jsonLd(data) : ''}
<meta name="theme-color" content="#17324d">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23b4500a'/%3E%3Cpath d='M6 22c6 0 8-12 20-12' stroke='white' stroke-width='3' fill='none'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap">
<link rel="stylesheet" href="assets/style.css">
</head>
<body data-whatsapp="${company.whatsapp}" data-email="${esc(company.email)}">
<a class="skip" href="#main">Skip to content</a>
<div class="topbar"><div class="wrap">
  <span>${esc(company.hours)}</span>
  <a href="tel:${tel}">${esc(company.phone)}</a>
</div></div>
<header class="header"><div class="wrap">
  <a class="logo" href="index.html">${logo()}</a>
  <button type="button" class="cart-btn" aria-label="Open cart"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3h2l2.4 12h11.2L21 7H6"/><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg><span class="cart-count" hidden>0</span></button>
  <button class="burger" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav id="nav">${links}<a class="btn small" href="dealer.html">Become a Dealer</a></nav>
</div></header>
<main id="main">
${body}
</main>
<footer class="footer"><div class="wrap grid four">
  <div><a class="logo" href="index.html">${logo()}</a><p>${esc(company.tagline)}</p></div>
  <div><h3>Products</h3>${categories.map(c => `<a href="${c.page}">${esc(c.name)}</a>`).join('')}</div>
  <div><h3>Company</h3><a href="about.html">About</a><a href="service.html">Service & Support</a><a href="certificates.html">Certificates</a><a href="dealer.html">Become a Dealer</a><a href="privacy.html">Privacy</a></div>
  <div><h3>Contact</h3><p>${esc(company.address)}</p>${phoneLinks()}<a href="mailto:${esc(company.email)}">${esc(company.email)}</a></div>
</div>
<div class="wrap copy"><span>© ${new Date().getFullYear()} ${esc(company.name)}. All rights reserved.</span>
<span>${esc(company.productBrand)} names, logo and product media belong to ${esc(company.productMaker)}</span></div></footer>
<a class="float" href="${wa('Hello, I would like to know more about your products.')}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 01-12.6 7.4L3 21l2.1-5.2A8.5 8.5 0 1121 11.5z"/></svg>WhatsApp us</a>
<script src="assets/store-data.js"></script>
<script src="assets/shop.js"></script>
<script src="assets/main.js"></script>
</body>
</html>
`);
}

const crumbs = trail => `<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a>${trail.map(([t, h]) => h ? `<a href="${h}">${esc(t)}</a>` : `<span>${esc(t)}</span>`).join('')}</nav>`;
const hero = (title, text, trail = [[title]]) => `<section class="page-hero"><div class="wrap">${crumbs(trail)}<h1>${esc(title)}</h1><p>${esc(text)}</p></div></section>`;
const section = (inner, cls = '') => `<section class="section ${cls}"><div class="wrap">${inner}</div></section>`;
const head = (kicker, title, text = '', link = '') => `<div class="head"><div><span class="kicker">${kicker}</span><h2>${title}</h2>${text ? `<p>${text}</p>` : ''}</div>${link}</div>`;
const more = (href, text) => `<a class="more" href="${href}">${text}</a>`;
const cards = (items, cols = 'three') => `<div class="grid ${cols}">${items.map(([t, d], i) => `<article class="card feature"><span class="num">0${i + 1}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}</div>`;
const cta = section(`<div class="cta"><div><h2>Need help choosing the right tool?</h2><p>Tell us about your job and we will suggest a model and send a written quote.</p></div>
  <div class="actions"><a class="btn light" href="contact.html">Get a quote</a><a class="btn ghost" href="dealer.html">Become a Dealer</a></div></div>`);

const chips = p => ['Motors', 'Splice time', 'Heating time', 'Test range', 'Dynamic range', 'Cleave angle', 'Blade life', 'Total weight', 'Weight']
  .filter(k => p.specs[k]).slice(0, 3).map(k => `<li><b>${esc(p.specs[k])}</b>${k}</li>`).join('');
const STOCK = { in: 'In Stock', low: 'Limited Stock', out: 'Out of Stock' };
const money = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const pricing = (p, cls = '') => `<div class="pricing${cls}" data-pricing="${p.slug}"><span class="price-row">${p.price ? `<b class="price">${money(p.price)}</b>${p.mrp > p.price ? `<s>${money(p.mrp)}</s>` : ''}` : '<b class="price ask">Price on request</b>'}</span><span class="stock ${p.stock}">${STOCK[p.stock]}</span></div>`;
const buyButton = (p, kind, cls) => `<button type="button" class="btn ${cls}" data-${kind}="${p.slug}"${p.stock === 'out' ? ' disabled' : ''}>${kind === 'add' ? 'Add to Cart' : 'Buy Now'}</button>`;
const productCard = p => `<article class="card product" data-category="${p.category}">
  <div class="media">${picture(p.category, p.name, p.image)}</div>
  <span class="tag">${esc(category(p.category).name)}${p.badge ? ` · ${esc(p.badge)}` : ''}</span>
  <h3><a class="cover" href="product-${p.slug}.html">${esc(p.name)}</a></h3><p>${esc(p.summary)}</p>
  <ul class="chips">${chips(p)}</ul>
  <div class="buy">${pricing(p)}<div class="buy-buttons">${buyButton(p, 'add', 'small outline')}${buyButton(p, 'buynow', 'small')}</div></div></article>`;

const figure = (src, inner, title, detail = '') => `<figure class="card shot">
  ${src ? `<a class="media zoom" href="${src}" data-caption="${esc(detail ? `${title}: ${detail}` : title)}">${inner}</a>` : `<div class="media">${inner}</div>`}
  <figcaption><b>${esc(title)}</b>${detail ? `<span>${esc(detail)}</span>` : ''}</figcaption></figure>`;

// Field helper for forms
const field = (label, name, type = 'text', required = true) =>
  `<label>${label}${type === 'textarea' ? `<textarea name="${name}" rows="4"${required ? ' required' : ''}></textarea>` : `<input type="${type}" name="${name}"${required ? ' required' : ''}>`}</label>`;
const form = (subject, fields) => `<form class="card form" data-subject="${subject}">${fields}
  <div class="actions"><button class="btn" type="submit" value="whatsapp">Send on WhatsApp</button><button class="btn outline" type="submit" value="email">Send by email</button></div>
  <p class="note">This opens WhatsApp or your email app with your message filled in. Review it and press send there.</p></form>`;

// ---------- Comparison table ----------
const compare = list => {
  const rows = [...new Set(list.flatMap(p => Object.keys(p.specs)))];
  return `<div class="table compare"><table>
  <thead><tr><th scope="col">Specification</th>${list.map(p => `<th scope="col"><a href="product-${p.slug}.html">${esc(p.name.replace(' Fusion Splicer', ''))}</a></th>`).join('')}</tr></thead>
  <tbody>${rows.map(r => {
    const differs = new Set(list.map(p => p.specs[r])).size > 1;
    return `<tr${differs ? ' class="differs"' : ''}><th scope="row">${esc(r)}</th>${list.map(p => `<td>${esc(p.specs[r] || '-')}</td>`).join('')}</tr>`;
  }).join('')}
  <tr><th scope="row">Price</th>${list.map(p => `<td>${pricing(p)}</td>`).join('')}</tr>
  <tr><th scope="row">Service warranty</th>${list.map(() => '<td>1 year on eligible machines*</td>').join('')}</tr>
  <tr><th scope="row">Quotation</th>${list.map(p => `<td><a class="btn small" href="${wa(`Hello, please send me a quote for ${p.name}.`)}" target="_blank" rel="noopener">Get a Quote</a></td>`).join('')}</tr>
  </tbody></table></div>
  <p class="note">*${esc(warranty.note)}</p>
  <p class="note">Highlighted rows show where the models differ. A dash means no figure was published. Confirm before ordering.</p>`;
};
const splicers = products.filter(p => p.category === 'splicer');
const top = topSellers.map(s => products.find(p => p.slug === s)).filter(Boolean);
const others = splicers.filter(p => !topSellers.includes(p.slug));
const warrantyBand = () => section(`<div class="warranty"><div><h2>${esc(warranty.title)}</h2><p>${esc(warranty.note)} After-sales support, technical assistance, servicing and repair for customers across India.</p></div>
  <a class="btn" href="service.html#warranty">Warranty and service</a></div>`, 'tight');

// ---------- Home ----------
const heroSrc = find(media.heroVideo);
page('index.html', 'Signal Fire Fusion Splicer Supplier in India', 'Signal Fire AI-9, AI-6A Plus and AI-5 Pro fusion splicers and FTTH fibre tools, with a one-year service warranty on eligible machines and repair support across India.', `
<section class="hero">
  <div class="wrap hero-split">
  <div class="hero-text"><span class="kicker">Signal Fire in India</span><h1>AI-9, AI-6A+ and AI-5Pro <em>fusion splicers</em></h1>
  <p>Our in-stock, top-selling Signal Fire models, supplied and serviced across India for telecom, FTTH and security network teams.</p>
  <div class="actions"><a class="btn" href="#top-selling">View top sellers</a><a class="btn ghost" href="contact.html">Get a Quote</a></div>
  <dl class="stats"><div><dt>AI-9 splice time</dt><dd>5 s</dd></div><div><dt>Service warranty*</dt><dd>1 year</dd></div><div><dt>Magnification</dt><dd>up to 320x</dd></div></dl>
  <p class="fine">*${esc(warranty.note)}</p></div>
  ${heroSrc ? `<div class="hero-media">${video(heroSrc, 'Fusion splicer video', 'class="hero-video" controls')}</div>` : ''}
  </div>
</section>
${(list => `<div class="ticker"><div>${list}${list.replace('<ul>', '<ul aria-hidden="true">')}</div></div>`)(`<ul>${products.filter(p => p.stock !== 'out').map(p => `<li>${esc(p.name)}</li>`).join('')}</ul>`)}
<span id="top-selling" class="anchor"></span>
${section(head('In stock now', 'Top Selling Products') + `<div class="grid three">${top.map(productCard).join('')}</div>`)}
${warrantyBand()}
${section(head('Product range', 'Everything for the splicing bench', '', more('products.html', 'All products')) + `<div class="grid four">${categories.map(c => `<a class="card link" href="${c.page}"><div class="media">${picture(c.id, c.name, c.image)}</div><h3>${esc(c.name)}</h3><p>${esc(c.text)}</p></a>`).join('')}</div>`)}
<section class="section splice"><div class="wrap">${head('Inside the machine', 'How a fibre splice happens', 'Two glass fibres, thinner than a hair, joined into one path for light.')}
<svg viewBox="0 0 1000 200" role="img" aria-label="Two fibres move together, an electric arc fuses them and light passes through" fill="none" stroke-linecap="round">
  <g class="left"><path d="M-100 100H330" stroke="#ff7a1a" stroke-width="30"/><path d="M330 100H398" stroke="#ffd2a8" stroke-width="16"/><path d="M398 100H499" stroke="#a6d8f5" stroke-width="7"/></g>
  <g class="right"><path d="M1100 100H670" stroke="#4aa8dc" stroke-width="30"/><path d="M670 100H602" stroke="#bfe3f8" stroke-width="16"/><path d="M602 100H501" stroke="#a6d8f5" stroke-width="7"/></g>
  <path d="M500 20V70M500 180V130" stroke="#7d97ad" stroke-width="10"/>
  <g class="arc"><circle cx="500" cy="100" r="34" fill="#ff9a4d55"/><path d="M500 68l-9 24 16 8-11 30" stroke="#ff7a1a" stroke-width="5"/></g>
  <path class="signal" d="M0 100H1000" stroke="#ff9a4d" stroke-width="7"/>
</svg>
<ol class="steps"><li><b>Strip</b><span>Remove the coating to expose clean glass.</span></li><li><b>Cleave</b><span>Cut a flat, square end face.</span></li><li><b>Align</b><span>Cameras and motors line up the two cores.</span></li><li><b>Fuse</b><span>An electric arc melts them into one.</span></li></ol></div></section>
${section(head('Compare', 'Choose your fusion splicer', 'Our three in-stock models side by side.', more('fusion-splicers.html', 'All splicers')) + compare(top))}
${section(head('Other models', 'Currently out of stock', 'Ask us about availability.') + `<div class="grid four">${others.map(productCard).join('')}</div>`)}
${section(head('Why work with us', 'Support does not stop at the sale') + cards([
  ['Setup and training', 'We walk your technicians through the machine, from first splice to routine cleaning.'],
  ['Repair and maintenance', 'Send in a machine for inspection, electrode replacement or calibration.'],
  ['Spares and accessories', 'Electrodes, batteries, holders and blades for the models we supply.']]), 'alt')}
${section(head('Where it is used', 'Made for real networks') + cards([
  ['FTTH rollouts', 'Fast drop-cable jointing for home connections.'], ['Telecom backbone', 'Low-loss splicing on long-distance routes.'],
  ['CCTV and security', 'Compact kits for camera network installers.'], ['Emergency repair', 'Battery-powered tools for restoration crews.']], 'four'))}
${cta}`);

// ---------- About ----------
const tile = x => `<figure class="tile"><a class="zoom" href="${x.src}" data-caption="${esc(`${x.title}: ${x.text}`)}">
  <img src="${x.src}" alt="${esc(x.title)}" loading="lazy"><figcaption><b>${esc(x.title)}</b><span>${esc(x.text)}</span></figcaption></a></figure>`;
const groups = about.map(g => ({ ...g, photos: g.photos.filter(x => find(x.src)) })).filter(g => g.photos.length);
page('about.html', 'About us', `${company.name} supplies and services Signal Fire fusion splicers and fibre optic tools in India.`, hero('About us', company.tagline, [['About']]) +
  section(`<div class="split"><div>${head('Who we are', 'Signal Fire fusion splicers, supplied in India')}
  <p>${esc(company.name)} supplies Signal Fire optical fusion splicers, fibre optic tools, testing equipment and related accessories to installers, contractors and network operators in India. We help you choose a model, learn to use it and keep it working.</p>
  <p><b>Manufacturer:</b> Signal Fire is the brand of ${esc(company.productMaker.replace(/\.$/, ''))}., which makes the equipment in China.</p>
  <p><b>Supplier and service provider in India:</b> ${esc(company.name)} handles sales, support and service. ${esc(warranty.title)} on eligible fusion splicing machines.</p></div>
  <div class="media big">${find(ownerPhoto) ? `<img class="photo" src="${ownerPhoto}" alt="${esc(company.name)} with a Signal Fire fusion splicer" loading="lazy">` : picture('splicer', 'Signal Fire AI-9 fusion splicer', m('products/ai-9.jpg'))}</div></div>`) +
  groups.map((g, i) => section(head(`${company.productBrand} factory`, g.title) + `<div class="tiles${g.title === 'Company' ? ' wide' : ''}">${g.photos.map(tile).join('')}</div>`, i % 2 ? '' : 'alt')).join('') +
  section(head('How we work', 'Three promises') + cards([['Honest advice', 'We recommend what the job needs, even when it is the smaller model.'], ['Clear pricing', 'Written quotes that list what is in the box.'], ['Reachable support', 'Phone, WhatsApp and email during working hours.']])) + cta);

// ---------- Products ----------
page('products.html', 'Signal Fire Fusion Splicers and FTTH Fibre Tools', 'Signal Fire fusion splicers, OTDRs, fibre strippers and cleavers supplied across India.', hero('Products', 'Filter by category, or open any product for details.', [['Products']]) +
  section(`<div class="filters" role="group" aria-label="Filter products"><button data-filter="all" aria-pressed="true">All products</button>${categories.map(c => `<button id="${c.id}" data-filter="${c.id}" aria-pressed="false">${esc(c.name)}</button>`).join('')}</div>
  <div class="grid four" data-grid="all">${products.map(productCard).join('')}</div>`) + cta);

for (const c of categories) {
  const list = products.filter(p => p.category === c.id);
  const splice = c.id === 'splicer';
  page(c.page, splice ? 'Optical Fiber Fusion Splicing Machine Supplier in India' : c.name, splice ? 'Signal Fire AI-9, AI-6A Plus and AI-5 Pro optical fiber fusion splicers in India, with service warranty on eligible machines and repair support.' : c.text,
    hero(c.name, c.text, [['Products', 'products.html'], [c.name]]) +
    (splice
      ? section(head('In stock now', 'Top Selling Products') + `<div class="grid three">${top.map(productCard).join('')}</div>` ) + warrantyBand() +
        section(head('Compare', 'Top sellers side by side') + compare(top), 'alt') +
        section(head('Other models', 'Currently out of stock') + `<div class="grid four" data-grid="splicer">${others.map(productCard).join('')}</div>`)
      : section(`<div class="grid ${list.length < 4 ? 'three' : 'four'}" data-grid="${c.id}">${list.map(productCard).join('')}</div>`)) + cta, c.page);
}

for (const p of products) {
  const entries = Object.entries(p.specs);
  const cat = category(p.category);
  const related = products.filter(o => o !== p).sort((a, b) => (b.category === p.category) - (a.category === p.category)).slice(0, 4);
  const shots = p.gallery.filter(g => find(g));
  const seoName = topSellers.includes(p.slug) ? `Signal Fire ${p.name.replace('+', ' Plus').replace('5Pro', '5 Pro')} Price in India` : `Signal Fire ${p.name}`;
  page(`product-${p.slug}.html`, seoName, `${seoName}. ${p.summary} Sales, service and support across India.`, hero(p.name, p.summary, [['Products', 'products.html'], [cat.name, cat.page], [p.name]]) +
    section(`<div class="split product-top"><div><a class="media big zoom" href="${find(p.image)}" data-caption="${esc(p.name)}">${picture(p.category, p.name, p.image)}</a>
    ${shots.length ? `<div class="thumbs">${shots.map((g, i) => `<a class="zoom" href="${g}" data-caption="${esc(`${p.name}, photo ${i + 2}`)}"><img src="${g}" alt="${esc(`${p.name}, photo ${i + 2}`)}" loading="lazy"></a>`).join('')}</div>` : ''}</div><div>
    <span class="tag">${esc(cat.name)}</span><h2>${esc(p.name)}</h2><p>${esc(p.summary)}</p>
    <ul class="chips large">${chips(p)}</ul>
    ${pricing(p, ' large')}
    ${p.category === 'splicer' ? `<p class="notice"><b>${esc(warranty.title)}</b> ${esc(warranty.note)} <a href="service.html#warranty">Details</a></p>` : ''}
    <div class="buy-row"><div class="qty"><button type="button" data-qty="-1" aria-label="Decrease quantity">−</button><input id="buy-qty" data-id="${p.slug}" type="number" min="1" max="99" value="1" aria-label="Quantity"><button type="button" data-qty="1" aria-label="Increase quantity">+</button></div>
    ${buyButton(p, 'add', 'outline')}${buyButton(p, 'buynow', '')}</div>
    <div class="actions"><a class="btn outline" href="${wa(`Hello, please send me a quote for ${p.name}.`)}" target="_blank" rel="noopener">Get a quote on WhatsApp</a><a class="btn outline" href="contact.html">Ask a question</a></div></div></div>`) +
    section(head('Technical data', 'Specifications') + `<div class="table"><table><tbody>${entries.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table></div><p class="note">Figures as published by ${esc(company.productBrand)}; confirm before ordering.</p>`, 'alt') +
    section(head('Also consider', 'Related products') + `<div class="grid four">${related.map(productCard).join('')}</div>`) + cta, cat.page,
    { '@context': 'https://schema.org', '@type': 'Product', name: `Signal Fire ${p.name}`, brand: { '@type': 'Brand', name: company.productBrand }, image: `${company.siteUrl}/${p.image}`, description: p.summary });
}

// ---------- Service ----------
const faq = [['How often should electrodes be replaced?', 'Follow the arc count in the user manual, and replace earlier if splice loss rises.'],
  ['Why is my splice loss high?', 'Check for dust on the V-grooves and lenses, inspect the cleave angle and run an arc calibration.'],
  ['How do I send a machine for repair?', 'Contact us with the model, serial number and a short description of the fault. We will confirm the next steps.']];
page('service.html', 'Fusion Splicing Machine Repair and Service in India', 'Servicing, repair, technical assistance and a one-year service warranty on eligible Signal Fire fusion splicing machines.', hero('Service & Support', 'Keep your tools working on site.', [['Service']]) +
  `<div id="warranty">${section(head('Warranty', warranty.title, warranty.note) + (warranty.terms.length ? `<ul class="ticks">${warranty.terms.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p>The written warranty terms and conditions are provided with your quotation. Ask us before you order.</p>'))}</div>` +
  section(cards([['Installation and training', 'On-site or video sessions for new users.'], ['Repair and calibration', 'Fault finding, part replacement and testing.'], ['Warranty help', 'Share your invoice and serial number and we will check your cover.']])) +
  section(head('How repair works', 'Four simple steps') + cards([['Tell us the fault', 'Send the model, serial number and a short description.'], ['Send the machine', 'We confirm where and how to send it.'], ['Approve the quote', 'We check it and tell you the cost before repair work.'], ['Get it back', 'The machine is tested and returned to you.']], 'four'), 'alt') +
  `<div id="videos">${section(head('Videos', 'Service and product videos', `Demonstrations and how-to clips published by ${esc(company.productMaker)}`) +
    `<div class="grid three">${serviceVideos.map(([title, url, file]) => `<figure class="media clip"><video src="${find(file) || url}" aria-label="${esc(title)}" controls playsinline preload="none"></video><figcaption><b>${esc(title)}</b></figcaption></figure>`).join('')}</div>`)}</div>` +
  section(`<div class="split"><div>${head('Common questions', 'Quick answers')}${faq.map(([q, a]) => `<details class="card"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  <div>${head('Request service', 'Tell us what is wrong')}${form('Service request', field('Name', 'Name') + field('Phone', 'Phone', 'tel') + field('Model and serial number', 'Model') + field('Problem', 'Problem', 'textarea'))}</div></div>`));

// ---------- Certificates ----------
page('certificates.html', 'Certificates', `Authorisations and trademark registrations held by ${company.productMaker}`,
  hero('Certificates', 'Manufacturer authorisations and brand registrations. Select a document to enlarge it.') +
  section(`<p class="notice"><b>Issued to the manufacturer.</b> These documents belong to ${esc(company.productMaker)} They are not issued to ${esc(company.name)}.</p>`, 'tight') +
  certificates.map(g => ({ ...g, items: g.items.filter(c => find(c.src)) })).filter(g => g.items.length).map((g, i) => section(head('Documents', g.title, g.note) + `<div class="grid four docs">${g.items.map(c =>
    figure(find(c.src), picture('tester', `${c.title} certificate`, c.src), c.title, c.detail)).join('')}</div>`, i % 2 ? 'alt' : '')).join('') + cta);

// ---------- Gallery ----------
const photos = (list, type) => `<div class="grid three gallery">${list.map(x => figure(find(x.src), picture(type, x.caption, x.src), x.caption)).join('')}</div>`;
page('gallery.html', 'Gallery', `${company.productBrand} products in action and at trade shows.`,
  hero('Gallery', `${company.productBrand} products in action and at trade shows.`) +
  section(head('Videos', 'See splicers at work') + `<div class="grid two">${media.videos.filter(v => find(v.src)).map(v => figure('', video(v.src, v.caption, 'controls'), v.caption)).join('')}</div>`) +
  media.events.map(e => ({ ...e, photos: e.photos.filter(x => find(x.src)) })).filter(e => e.photos.length).map((e, i) => section(head('Trade show', e.title, `${e.when}. ${company.productBrand} stand.`) + photos(e.photos, 'splicer'), i % 2 ? '' : 'alt')).join('') +
  (media.factory.length ? section(head('Our premises', 'Where we work') + photos(media.factory, 'cleaver'), 'alt') : '') + cta);

// ---------- Downloads, Dealer, Contact ----------
const apps = [
  ['Signalfire2', 'Applicable to AI-5/6C/7/8/9/10/20/30 series'],
  ['Signalfire', 'Applicable to AI-6 series, models before April 2017'],
  ['Fiber Cleaver', 'Suitable for electric cleaver']];
const pcFile = find(m('paramEditorV1.4_en.rar'));
page('downloads.html', 'Downloads', 'Splicer and cleaver apps for your phone, and PC software.',
  `<section class="dl-banner"><div class="wrap"><h1>Software<br>Download</h1>
  <img src="${m('dl-device.png')}" alt="Signal Fire fusion splicer"><div class="dl-bt"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10-5 5V2l5 5L7 17"/></svg></span>Bluetooth</div>
  <img src="${m('dl-phone.png')}" alt="Phone running the splicer app"></div></section>` +
  section(`<div class="dl-intro"><h2>Software Download</h2><p>Install the splicer app on your phone. When a new version is released your phone will be notified, so please keep the app up to date.</p></div>
  <div class="grid three">${apps.map(([name, models], i) => `<article class="card dl-card"><img class="dl-icon" src="${m(`dl-icon${i + 1}.png`)}" alt=""><h3>${name}</h3><p>${models}</p>
    <img class="dl-qr" src="${m(`dl-qr${i + 1}.jpg`)}" alt="QR code to download the ${name} app"><small>Scan QR code and download directly</small><b class="dl-choose">Choose download based on phone type</b>
    <ul>${['Android', 'iOS'].map(os => `<li><a href="${wa(`Hello, please send me the ${os} download link for the ${name} app.`)}" target="_blank" rel="noopener">${os}</a></li>`).join('')}</ul></article>`).join('')}</div>`) +
  section(`<div class="dl-pc"><h2>AI-6 Software 1.4 (For PC)</h2><a class="btn dl-btn" ${pcFile ? `href="${pcFile}" download` : `href="${wa('Hello, please send me the AI-6 PC software 1.4.')}" target="_blank" rel="noopener"`}>Download</a></div>`, 'alt'));
page('dealer.html', 'Become a dealer', 'Apply to sell our fibre optic equipment.', hero('Become a Dealer', 'Sell and support fibre tools in your region.', [['Become a Dealer']]) +
  section(`<div class="split"><div>${head('Partnership', 'What we look for')}<ul class="ticks"><li>Experience with telecom or networking customers</li><li>A registered business</li><li>Ability to give basic after-sales help</li></ul></div>
  ${form('Dealer application', field('Name', 'Name') + field('Company', 'Company') + field('City and state', 'City') + field('Phone', 'Phone', 'tel') + field('About your business', 'About', 'textarea'))}</div>`));
const icons = {
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
  email: '<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>',
  address: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' };
const socials = { facebook: ['Facebook', 'f', '#1877f2'], x: ['X', '𝕏', '#000'], instagram: ['Instagram', 'ig', '#c13584'], linkedin: ['LinkedIn', 'in', '#0a66c2'], youtube: ['YouTube', '▶', '#d60000'], pinterest: ['Pinterest', 'P', '#e60023'] };
const detail = (icon, label, body) => `<li><span class="ci"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[icon]}</svg></span><div><b>${label}</b>${body}</div></li>`;
const socialLinks = Object.entries(socials).filter(([k]) => company.social[k])
  .map(([k, [name, mark, color]]) => `<a href="${esc(company.social[k])}" aria-label="${name}" style="background:${color}" target="_blank" rel="noopener">${mark}</a>`).join('');
const input = (type, name, label, required, cls = '') => `<input class="${cls}" type="${type}" name="${name}" aria-label="${label}" placeholder="${label}${required ? ' *' : ''}"${required ? ' required' : ''}>`;
page('contact.html', 'Contact us', `Contact ${company.name} for quotes and support.`, hero('Contact us', 'Ask for a quote, a demo or help.', [['Contact']]) +
  section(`<div class="contact">
  <form class="card form contact-form" data-subject="Website enquiry"><h2>We're here to help you choose the right technology</h2>
    ${input('text', 'Name', 'Name', true)}${input('email', 'Email', 'Email')}${input('tel', 'Phone', 'Phone', true)}
    <select name="Query for" aria-label="Query for" required><option value="">Query For *</option>${[...categories.map(c => c.name), 'Service and repair', 'Become a dealer', 'Something else'].map(o => `<option>${esc(o)}</option>`).join('')}</select>
    ${input('text', 'Address', 'Address', false, 'full')}<textarea class="full" name="Message" rows="5" aria-label="Message" placeholder="Message"></textarea>
    <div class="actions full"><button class="btn" type="submit" value="whatsapp">Submit Now</button><button class="btn outline" type="submit" value="email">Send by email</button></div>
    <p class="note full">This opens WhatsApp or your email app with your message filled in. Review it and press send there.</p></form>
  <div><span class="kicker">Let's connect</span><h2>Let's discuss your requirements and find the right solution.</h2>
    <ul class="contact-list">${detail('phone', 'Phone', phoneLinks())}${detail('email', 'Email', `<a href="mailto:${esc(company.email)}">${esc(company.email)}</a>`)}
    ${detail('address', 'Address', `<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(company.address)}" target="_blank" rel="noopener">${esc(company.address)}</a>`)}${detail('clock', 'Hours', `<span>${esc(company.hours)}</span>`)}</ul>
    ${socialLinks ? `<div class="social">${socialLinks}</div>` : ''}</div></div>`, 'alt'));
// ---------- Store: checkout, admin, added products ----------
const data = {
  seller: company.name, address: company.address, phone: company.phone, email: company.email, whatsapp: company.whatsapp,
  gstRate: store.gstRate, gstMode: store.gstMode, passcode: store.adminPasscode,
  categories: Object.fromEntries(categories.map(c => [c.id, c.name])),
  products: products.map(p => ({ id: p.slug, name: p.name, category: p.category, summary: p.summary, specs: p.specs, image: find(p.image), url: `product-${p.slug}.html`, price: p.price, mrp: p.mrp, stock: p.stock, custom: !!p.custom }))
};
fs.writeFileSync(path.join(out, 'assets', 'store-data.js'), `window.STORE = ${JSON.stringify(data).replace(/</g, '\\u003c')};\n`);

const withScripts = (file, ...scripts) => {
  const full = path.join(out, file);
  fs.writeFileSync(full, fs.readFileSync(full, 'utf8').replace('<script src="assets/main.js"></script>',
    `<script src="assets/main.js"></script>\n${scripts.map(s => `<script src="assets/${s}"></script>`).join('\n')}`));
};

page('checkout.html', 'Checkout', 'Complete your order.', hero('Checkout', 'Enter your details and confirm the order.', [['Checkout']]) +
  section(`<p class="notice"><b>Demo checkout.</b> No money is charged and no order is sent. You will never be asked for card or bank details here.</p>
  <div id="checkout" class="checkout"><form id="checkout-form" class="card form" hidden>
    <h2>Your details</h2>${field('Full name', 'name')}<label>Phone<input type="tel" name="phone" required pattern="[+0-9 \\-]{10,16}" autocomplete="tel"></label>${field('Email', 'email', 'email')}
    ${field('Shipping address', 'address', 'textarea')}<div class="fields-3">${field('City', 'city')}${field('State', 'state')}<label>PIN code<input type="text" name="pin" required pattern="[0-9]{6}" inputmode="numeric"></label></div>
    <label>GSTIN (optional)<input type="text" name="gstin" pattern="[0-9A-Za-z]{15}" maxlength="15"></label>
    <fieldset><legend>Payment method (simulated)</legend>${['UPI', 'Card', 'NetBanking'].map((m2, i) => `<label class="radio"><input type="radio" name="method" value="${m2}"${i ? '' : ' checked'}> ${m2}</label>`).join('')}</fieldset>
    <p class="error" role="alert"></p><button class="btn" type="submit">Pay Now (Demo Mode)</button></form>
  <div id="order-summary"></div></div><div id="receipt" hidden></div>`));
withScripts('checkout.html', 'payment.js', 'checkout.js');

page('product.html', 'Product', 'Product details.', hero('Product', 'Product details', [['Products', 'products.html'], ['Product']]) + section('<div id="custom-product"></div>'), 'products.html');

page('admin.html', 'Store admin', 'Manage prices and stock.', hero('Store admin', 'Prices, stock and products.', [['Admin']]) +
  section(`<form id="admin-login" class="card form narrow">
    <label>Passcode<input type="password" name="passcode" required></label><p class="error" role="alert"></p><button class="btn" type="submit">Open admin</button></form>
  <div id="admin-panel" hidden>
    <p class="notice">Changes here are saved <b>only in this browser</b>. To publish them for everyone: Export store.json, save it next to content.js, run <code>node build.js</code> and deploy.</p>
    <div class="actions"><button type="button" class="btn" id="export">Export store.json</button><label class="btn outline">Import store.json<input type="file" id="import" accept=".json" hidden></label><button type="button" class="btn outline" id="samples">Load demo prices</button><button type="button" class="btn outline" id="reset">Discard browser changes</button></div>
    <p id="admin-status" role="status"></p>
    <label class="gst">GST ${store.gstRate}% <select id="gst-mode"><option value="add">Add on top of prices</option><option value="included">Prices already include it</option><option value="off">Do not show</option></select></label>
    <div class="table admin"><table><thead><tr><th>Product</th><th>Price ₹</th><th>MRP ₹</th><th>Stock</th><th></th></tr></thead><tbody id="admin-rows"></tbody></table></div>
    <form id="add-product" class="card form"><h2>Add a product</h2>${field('Name', 'name')}
      <label>Category<select name="category">${categories.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
      ${field('Short description', 'summary')}<div class="fields-3">${field('Price ₹', 'price', 'number', false)}${field('MRP ₹', 'mrp', 'number', false)}<label>Stock<select name="stock"><option value="in">In Stock</option><option value="low">Limited Stock</option><option value="out">Out of Stock</option></select></label></div>
      <label>Image (optional: assets/media/products/file.jpg or https:// link)<input type="text" name="image"></label>
      <label>Specifications, one per line as Name: value<textarea name="specs" rows="4"></textarea></label><button class="btn" type="submit">Add product</button></form>
  </div>`));
withScripts('admin.html', 'admin.js');
const adminFile = path.join(out, 'admin.html');
fs.writeFileSync(adminFile, fs.readFileSync(adminFile, 'utf8').replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n<meta name="viewport"'));

page('privacy.html', 'Privacy', 'How enquiry details are handled.', hero('Privacy', 'How we handle your details.') +
  section(`<p>This website does not send or keep what you type into its forms. Your cart is saved in your own browser. The checkout is a demonstration: order details stay in your browser and are not sent to us. The forms open WhatsApp or your email app, and your message reaches us only when you send it there. We use it to reply to your enquiry.</p>`));
page('404.html', 'Page not found', 'Page not found.', hero('Page not found', 'That link does not exist.') + section(`<a class="btn" href="index.html">Back to home</a>`));

console.log('Built', fs.readdirSync(out).filter(f => f.endsWith('.html')).length, 'pages in', out);
if (missing.size) console.log('Optional media not found (fallback shown):\n  ' + [...missing].join('\n  '));

fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map(u => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nDisallow: /admin\nDisallow: /checkout\nSitemap: ${company.siteUrl}/sitemap.xml\n`);
