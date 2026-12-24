// Edit your business details and products here, then run:  node build.js
// Product names, specs, photos and certificates come from signalfire.in. Publish them only with permission.
const m = 'assets/media/'; // media folder, relative to the site folder

exports.company = {
  name: 'YourBrand Fiber',
  // Leave '' to show the name as text instead of a logo.
  logo: m + 'logo.jpeg', // Signal Fire's logo: keep only if you are allowed to use it
  productBrand: 'Signal Fire',
  productMaker: 'Signal Fire Technology Co., Ltd.',
  tagline: 'Fibre optic splicing and testing equipment, with support you can reach.',
  phones: ['+91 7506502277', '+91 8108000212', '+91 2250020120'], // the first one shows in the top bar
  whatsapp: '917506502277', // country code + number, digits only
  email: 'support@yoshield.in',
  address: 'Gala no 319, A Wing, Antop Hill Warehousing Complex, Antop Hill, Mumbai, Maharashtra 400037',
  // Paste your page links between the quotes. An icon appears only when its link is filled in.
  social: { facebook: '', x: '', instagram: '', linkedin: '', youtube: '', pinterest: '' },
  hours: 'Mon to Sat, 9:00 AM to 6:00 PM'
};

exports.company.phone = exports.company.phones[0];

// Product categories. Each gets its own page and an entry in the Products menu.
exports.categories = [
  { id: 'splicer', page: 'fusion-splicers.html', name: 'Optical Fiber Fusion Splicer', text: 'Core alignment machines for trunk, metro and FTTH work.', image: m + 'products/ai-30.jpg' },
  { id: 'tester', page: 'instruments.html', name: 'Instrument', text: 'OTDR with built-in optical power meter and light source.', image: m + 'products/zs1000.jpg' },
  { id: 'stripper', page: 'strippers.html', name: 'Signal Fire Stripper', text: 'Multi-function cable and fibre preparation.', image: m + 'products/stripper-9in1.jpg' },
  { id: 'cleaver', page: 'fiber-cleavers.html', name: 'Fiber Cleaver', text: 'Cleavers for clean, repeatable cuts.', image: m + 'products/sf11.jpg' }
];

// "shots" is the number of extra photos: products/<slug>-1.jpg, -2.jpg and so on.
const item = (slug, category, name, summary, specs, shots = 0, extra = {}) => ({
  slug, category, name, summary, specs, image: `${m}products/${slug}.jpg`,
  gallery: Array.from({ length: shots }, (_, i) => `${m}products/${slug}-${i + 1}.jpg`), ...extra
});

// Fusion splicer specs, in the order shown in the comparison table. All are core / cladding alignment.
const splicer = ([splice, heat], magnification, battery, cycles, display, more = {}) => ({
  'Alignment': 'Core / cladding', 'Motors': '6', 'Splice time': splice, 'Heating time': heat,
  'Splice loss (SM / MM)': '0.02 / 0.01 dB', 'Magnification': magnification, 'Display': display,
  'Battery': battery, 'Splice and heat cycles': cycles, 'Boot time': '1 s', ...more
});
const M320 = '320x single axis, 200x dual', M300 = '300x single axis, 150x dual';
const TOUCH = '5 inch colour touchscreen', TFT = '5 inch TFT colour';
const B78 = '7800 mAh', B52 = '5200 mAh';

exports.products = [
  item('ai-x2', 'splicer', 'AI-X2 Fusion Splicer', '11-motor splicer for long-distance trunk lines and data centres.',
    splicer(['6 s', '15 s'], M320, '2 x 7800 mAh', 'About 340', TOUCH, { 'Motors': '11', 'Alignment accuracy': '0.05 µm', 'Cleaver': 'Integrated one-step' }), 4, { featured: true }),
  item('ai-30', 'splicer', 'AI-30 Fusion Splicer', 'Splicer with integrated power meter and fault locator.',
    splicer(['6 s', '15 s'], M320, B78, 'About 240', TFT, { 'Alignment accuracy': '0.05 µm', 'Cleaver': 'Electric one-step' }), 4, { featured: true }),
  item('ai-20', 'splicer', 'AI-20 Fusion Splicer', 'Compact splicer with a combinable workbench.',
    splicer(['6 s', '15 s'], M320, B78, 'About 240', TFT, { 'Alignment accuracy': '0.1 µm', 'Cleaver': 'Electric one-step' }), 4),
  item('ai-12', 'splicer', 'AI-12 Fusion Splicer', 'Trunk line splicer with a colour touchscreen.', splicer(['6 s', '15 s'], M320, B78, 'About 260', TOUCH), 4),
  item('ai-9', 'splicer', 'AI-9 Fusion Splicer', 'Fast 5-second splicing for trunk line work.', splicer(['5 s', '15 s'], M320, B78, 'About 260', TOUCH), 4),
  item('ai-8c', 'splicer', 'AI-8C Fusion Splicer', 'Long-battery splicer for trunk and metro routes.', splicer(['6 s', '15 s'], M300, B78, 'About 260', TFT)),
  item('ai-7c', 'splicer', 'AI-7C Fusion Splicer', 'Splicer for security monitoring and operator networks.', splicer(['6 s', '15 s'], M300, B78, 'About 260', TFT)),
  item('ai-6c-plus', 'splicer', 'AI-6C+ Fusion Splicer', 'For security monitoring and FTTH projects.', splicer(['8 s', '18 s'], M300, B52, 'About 160', TOUCH)),
  item('ai-6c', 'splicer', 'AI-6C Fusion Splicer', 'For security monitoring and FTTH projects.', splicer(['8 s', '18 s'], M300, B52, 'About 160', TOUCH)),
  item('ai-6a-plus', 'splicer', 'AI-6A+ Fusion Splicer', 'For security monitoring and FTTH projects.', splicer(['8 s', '18 s'], M300, B52, 'About 160', TOUCH)),
  item('ai-5pro', 'splicer', 'AI-5Pro Fusion Splicer', 'Entry model for security monitoring and FTTH.', splicer(['8 s', '18 s'], M300, B52, 'About 160', TFT)),
  item('zs1000', 'tester', 'ZS1000 Mini OTDR', 'Handheld 5-in-1 tester: OTDR, iOLA, power meter, light source and torch.',
    { 'Dynamic range': '20 dB', 'Test range': '100 m to 80 km', 'Wavelength': 'ZS1000-A: 1550 / 1310 nm. ZS1000-B: 1550 nm', 'Connector': 'SC', 'Event dead zone': 'Under 3 m', 'Power meter range': '-50 to +26 dBm', 'Visual fault locator': '10 mW', 'Display': '3.5 inch HD touchscreen', 'Battery': '2000 mAh, Type-C', 'Weight': 'About 217 g' }, 4, { featured: true }),
  item('stripper-9in1', 'stripper', '9-in-1 Fibre Stripper', 'Seven tools and nine functions in one lightweight plier.',
    { 'Includes': 'Miller stripper, two FTTH drop cable strippers, Kevlar scissors, steel wire pliers, fibre ruler, cleaning cotton', 'Material': 'Stainless steel pliers', 'Weight': '0.14 kg', 'Weight with packing': '0.20 kg' }, 4),
  item('sf11', 'cleaver', 'SF-11 Heat-Stripping Cleaver', 'Heat stripping and cleaving in one unit.',
    { 'Cladding diameter': '125 µm', 'Cleave length': '10 to 20+ mm', 'Cleave angle': 'About 0.6°', 'Thermal stripper blade width': '14 mm', 'Weight': '485 g' }, 2),
  item('s15', 'cleaver', 'S15 Fiber Cleaver', 'One-step cleaver with a 24-position blade.',
    { 'Cladding diameter': '125 µm', 'Cleave length': '9 to 24 mm', 'Cleave angle': 'About 0.5°', 'Blade life': 'About 48,000 cuts', 'Weight': 'About 252 g' }, 2),
  item('s12', 'cleaver', 'S12 Fiber Cleaver', 'Cleaver with automatic blade return.',
    { 'Coating diameter': '125 µm', 'Cleave angle': '0.6°', 'Blade life': '48,000 cuts', 'Weight': '205 g' }, 2),
  item('s10', 'cleaver', 'S10 Fiber Cleaver', 'Compact one-step cleaver.',
    { 'Fibre': 'Single core', 'Cleave length': '10 to 20+ mm', 'Cleave angle': 'Up to 0.8°', 'Blade life': '48,000 cuts or more', 'Weight': 'About 197 g' }, 2),
  item('s09', 'cleaver', 'S09 Fiber Cleaver', 'Metal-bodied cleaver with adjustable blade height.',
    { 'Cladding diameter': '80 to 150 µm', 'Cleave length': '8 to 20 mm', 'Cleave angle': 'Under 0.5°', 'Blade life': '48,000 cuts over 16 positions', 'Weight': 'About 300 g' }, 4),
  item('s07', 'cleaver', 'S07 Fiber Cleaver', 'High-precision cleaver with waste fibre box.',
    { 'Fibre': 'Single core', 'Cleave length': '5 to 10+ mm', 'Cleave angle': 'Up to 0.8°', 'Blade life': '32,000+ cuts over 16 positions', 'Weight': '240 g' }, 2),
  item('mc16', 'cleaver', 'MC-16 Stripper and Cleaver', 'Integrated fibre stripper and one-step cleaver.',
    { 'Blade life': 'About 48,000 cuts', 'Stripper weight': '285 g', 'Total weight': '430 g' }, 2)
];

// About page photos, grouped by stage of work. Files are in assets/media/about/.
const shot = (file, title, text) => ({ src: `${m}about/${file}.jpg`, title, text });
const trio = n => [1, 2, 3].map(i => `${n}-(${i})`);
exports.about = [
  { title: 'Company', photos: [
    shot('company-building', 'Factory building', 'Production and office site in Chengdu.'),
    shot('company-conference', 'Conference room', 'Where the team meets customers and partners.'),
    shot('company-showroom', 'Product showroom', 'The product range on display.')] },
  { title: '5S production management', photos: ['01', '02', '03'].map(f => shot(f, '5S production management', 'Organised, clean workstations on the production floor.')) },
  { title: 'Automated SMT workshop', photos: [
    shot('05', 'Automated workshop', 'Production data is recorded and managed.'), shot('04', 'Automated workshop', 'Production data is recorded and managed.'),
    shot('06', 'Automated workshop', 'Higher efficiency with stable quality.'),
    shot('019-(2)', 'SMT production line', 'PCB component placement is part of the quality system.'), shot('019-(1)', 'SMT production line', 'PCB component placement is part of the quality system.'),
    shot('019-(3)', 'Reflow soldering', 'Imported reflow oven with eight temperature zones.')] },
  { title: 'UV coating and testing', photos: [
    shot('020-(2)', 'UV coating line', 'Protects circuit boards against moisture and water.'),
    shot('020-(3)', 'UV coating', 'Guards against damp, dirt and salt spray and improves service life.'),
    shot('020-(1)', 'Discharge test', 'Motherboard and high-voltage pack checked for current, voltage and short-circuit protection.')] },
  { title: 'Ageing tests', photos: [
    shot('021-(2)', 'Power adapter ageing', 'Real working conditions are simulated.'), shot('021-(1)', 'Power adapter ageing', 'Real working conditions are simulated.'),
    shot('021-(3)', 'Load ageing meter', 'Computer-controlled load testing.'),
    shot('022-(1)', '72-hour ageing test', 'Charging boards.'), shot('022-(2)', '72-hour ageing test', 'Lithium batteries.'), shot('022-(3)', '72-hour ageing test', 'Red and white lights.')] },
  { title: 'Circuit board and battery testing', photos: [
    shot('023-(3)', 'PCB temperature test', 'High and low temperature testing.'),
    shot('023-(2)', 'PCB baking', 'Removes moisture to improve soldering and reduce failures.'),
    shot('023-(1)', 'PCB cycle test', 'Ageing cycles from -20 °C to 80 °C.'),
    shot('024-(2)', 'Lithium battery charge and discharge', 'Cells must reach full design capacity to pass.'),
    shot('024-(3)', 'Capacity sorting', '18650 cells are sorted and screened for performance.'),
    shot('024-(1)', 'Battery software control', 'Capacity control software.'), shot('025-(2)', 'Battery software control', 'Charge and discharge times are managed.'),
    shot('025-(3)', 'AOI board inspection', 'Automated optical inspection with image analysis.'),
    shot('025-(1)', 'AOI board inspection', 'Finds scratches, exposed copper, dirt, poor solder joints and wrong orientation.')] },
  { title: 'Quality inspection', photos: [
    shot('026-(2)', 'Quality inspection', 'Main performance is strictly checked.'),
    shot('026-(3)', 'Semi-finished inspection', 'Units move on only after the first assembly test.'), shot('07', 'Semi-finished inspection', 'Units move on only after the first assembly test.'),
    shot('026-(1)', 'Finished product inspection', '36 checks before leaving the factory.'),
    shot('08', 'Dehumidification', 'Products are dried in an incubator before shipping.'), shot('09', 'Dehumidification', 'Products are dried in an incubator before shipping.')] },
  { title: 'Warehouse and delivery', photos: [
    ...['010', '011', '012'].map(f => shot(f, 'Warehouse', 'Stock ready for dispatch.')),
    ...['013', '014', '015', '016', '027-(2)', '027-(3)'].map(f => shot(f, 'Delivery site', 'Orders being loaded and shipped.'))] }
];

const photo = (file, caption) => ({ src: m + file, caption });
exports.media = {
  heroVideo: m + 'splicer-closeup.mp4',
  videos: [
    { src: m + 'splicer-closeup.mp4', caption: '11-motor fusion splicer close-up' },
    { src: m + 'splicer-demo.mp4', caption: 'Signal Fire AI-6A+ demonstration' },
    // Shown only once the file exists
    { src: m + 'splicer-demo-2.mp4', caption: 'Product video' },
    { src: m + 'splicer-demo-3.mp4', caption: 'Product video' }
  ],
  events: [ // an event appears only when at least one of its photos exists
    { title: '33rd Convergence India Expo', when: 'Bharat Mandapam, New Delhi, 23 to 25 March 2026',
      photos: [1, 2, 3].map(n => photo(`expo-delhi-${n}.jpg`, `Visitors at the stand, photo ${n}`)) },
    { title: '26th China International Optoelectronic Exposition', when: 'Shenzhen, 10 to 12 September 2025',
      photos: [photo('expo-shenzhen-1.jpg', 'Visitors trying a fusion splicer'), photo('expo-shenzhen-2.jpg', 'Product discussion at the stand'), photo('expo-shenzhen-3.jpg', 'Visitors at the display counter')] },
    { title: '138th China Import and Export Fair', when: 'Guangzhou, 15 to 19 October 2025',
      photos: [photo('expo-canton-1.jpg', 'Splicer kits on display'), photo('expo-canton-2.jpg', 'Meeting visitors at the counter'), photo('expo-canton-3.jpg', 'Explaining the product range')] }
  ],
  factory: [photo('factory-1.jpg', 'Assembly line'), photo('factory-2.jpg', 'Assembly and testing'), photo('factory-3.jpg', 'Production equipment')]
};

// Certificates issued to the manufacturer. A card appears only when its file exists.
// The old ISO 9001 and China trademark scans are expired, so they were not copied: add renewed ones only.
const cert = (file, title, detail) => ({ src: m + file, title, detail });
exports.certificates = [
  { title: 'Quality and compliance', note: 'Check the scope and expiry date on each document.', items: [
    cert('cert-iso9001.jpg', 'ISO 9001', 'Quality management system'),
    cert('cert-ce.jpg', 'CE', 'Declaration or certificate'),
    cert('cert-rohs.jpg', 'RoHS', 'Compliance certificate'),
    cert('cert-ukca.jpg', 'UKCA', 'Declaration or certificate'),
    cert('cert-tm-china.jpg', 'China trademark', 'Renewed registration')] },
  { title: 'Product authorisations (FCC, USA)', note: 'Each grant covers only the model identifier shown on it.', items: [
    cert('cert-fcc-ai10a.jpg', 'Fusion splicer', 'FCC ID 2AB9B-AI-10A, granted 17 January 2024'),
    cert('cert-fcc-ai789.jpg', 'Fusion splicer', 'FCC ID 2AB9BAI789, granted 9 February 2018'),
    cert('cert-fcc-sf10.jpg', 'Electric fibre cleaver', 'FCC ID 2AB9B-SF10, granted 27 February 2021')] },
  { title: 'Trademark registrations', note: 'These register the brand names. They are not product quality certificates.', items: [
    cert('cert-tm-india.jpg', 'India', 'Signal Fire, no. 6001994'),
    cert('cert-tm-usa.jpg', 'United States', 'Signal Fire, reg. no. 7,197,549'),
    cert('cert-tm-uk.jpg', 'United Kingdom', 'Signal Fire, no. UK00003888005'),
    cert('cert-tm-australia.jpg', 'Australia', 'Signal Fire, no. 2341304'),
    cert('cert-tm-mexico.jpg', 'Mexico', 'Signal Fire, reg. no. 2626011'),
    cert('cert-tm-russia.jpg', 'Russia', 'Signal Fire, no. 991737'),
    cert('cert-tm-usa-zhuoshi.jpg', 'United States', 'Zhuoshi, reg. no. 7,197,909'),
    cert('cert-tm-eu-zhuoshi.jpg', 'European Union', 'Zhuoshi, no. 018802832')] }
];

// ---------- Online store ----------
exports.store = {
  gstRate: 18,
  gstMode: 'add',          // 'add' = GST added to prices, 'included' = prices already include GST, 'off' = not shown
  adminPasscode: 'admin123' // Change this. It only hides the admin screen; it is not real security.
};
// Prices are in rupees. null shows "Price on request". stock: 'in', 'low' or 'out'.
// Easiest way to set them: open admin.html, edit, "Export store.json", save it next to this file, run: node build.js
for (const p of exports.products) Object.assign(p, { price: null, mrp: null, stock: 'in' });

const fs = require('fs');
const savedFile = require('path').join(__dirname, 'store.json');
if (fs.existsSync(savedFile)) {
  const saved = JSON.parse(fs.readFileSync(savedFile, 'utf8'));
  for (const a of saved.added || []) {
    const slug = String(a.id).toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (slug && !exports.products.some(p => p.slug === slug)) exports.products.push({
      slug, name: a.name, category: a.category, summary: a.summary || '', specs: a.specs || {}, image: a.image || '', gallery: [], custom: true, price: null, mrp: null, stock: 'in' });
  }
  for (const p of exports.products) Object.assign(p, (saved.items || {})[p.slug]);
  if (saved.gstMode) exports.store.gstMode = saved.gstMode;
}

// Videos on the Service page: [title, original address, local copy].
// A local copy is used when the file exists; otherwise the video streams from the original address.
exports.serviceVideos = [
  ['Approaching Signal Fire', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/491674199081.mp4'],
  ['Optical Fiber Fusion Splicer (AI-X2)', 'https://cloud.video.taobao.com/vod/fbmdvNBusoloYjzCh1mECYXK5A9dJ76BLIIzRNVICZ0.mp4', m + 'splicer-closeup.mp4'],
  ['How to choose an optic fiber fusion splicer', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/488306034363.mp4'],
  ['Optical Fiber Fusion Splicer (AI-20/30)', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/487353810757.mp4'],
  ['Optical Fiber Fusion Splicer (AI-9)', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/413725574456.mp4'],
  ['Optical Fiber Fusion Splicer (AI-6A+)', 'https://cloud.video.taobao.com/vod/_XM3NCQHeW2bDpzKAFXgP8wjzKqwmTa1q2729oa1Xhs.mp4', m + 'splicer-demo.mp4'],
  ['Optical Fiber Fusion Splicer (AI-5Pro)', 'https://cloud.video.taobao.com/vod/q1cjcdySo6qtrGjfEwpNWscfBeWPdkAMcNKXZWvqrBI.mp4', m + 'video-ai-5pro.mp4'],
  ['Optical Fiber Fusion Splicer (AI-8C)', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/493301888668.mp4'],
  ['Splicing loss test (AI-9)', 'https://cloud.video.taobao.com//play/u/2448974284/p/1/e/6/t/1/369875076389.mp4'],
  ['MC-16 integrated fiber stripper and cleaver', 'https://cloud.video.taobao.com/vod/7X36HNv3hlKSgOxEVJAZqjRD_1iJqPB43WpUYs1bitg.mp4', m + 'video-mc16.mp4'],
  ['Signal Fire stripper', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/488373903875.mp4'],
  ['Mini OTDR', 'https://cloud.video.taobao.com//play/u/2448974284/p/1/e/6/t/1/392010696388.mp4'],
  ['Electric delay return one-step cleaver', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/529576698280.mp4'],
  ['S12 one-step fiber cleaver', 'https://cloud.video.taobao.com/vod/jWA6zBZQ8jE6bWc9g5guAVEcSxZd1MjtC-M4o2YWyWs.mp4', m + 'video-s12.mp4'],
  ['S09 fiber cleaver maintenance', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/409552937771.mp4'],
  ['S07 fiber cleaver maintenance', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/409552857281.mp4'],
  ['AI-9 splice loss measurement', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/529622748020.mp4'],
  ['How does a fiber fusion splicer work inside?', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/529622716040.mp4'],
  ['A must-have for FTTH', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/529529607131.mp4'],
  ['Making an SC optical fiber connector', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/419097610674.mp4'],
  ['USB phone charging (6 series only)', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/419097690860.mp4'],
  ['Three charging methods', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/419098042280.mp4'],
  ['Patent toolbox', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/419098954089.mp4'],
  ['Working at height', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/418735377698.mp4'],
  ['LED lighting (6 series only)', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/419097510306.mp4'],
  ['New heating part and cooling rack', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/418735953400.mp4'],
  ['Drop test', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/419418315347.mp4'],
  ['AI-9 OPM and VFL functions', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/418377172919.mp4'],
  ['How to use the Signalfire2 app', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/475660060052.mp4'],
  ['Signal Fire has moved to a new address', 'https://cloud.video.taobao.com/play/u/null/p/1/e/6/t/1/476117655209.mp4']
];
