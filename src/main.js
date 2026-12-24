// Mobile menu
const burger = document.querySelector('.burger'), nav = document.getElementById('nav');
burger.addEventListener('click', () => burger.setAttribute('aria-expanded', nav.classList.toggle('open')));

// Product filter
const buttons = document.querySelectorAll('[data-filter]');
function filter(id) {
  buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === id));
  document.querySelectorAll('.product[data-category]').forEach(p => { p.hidden = id !== 'all' && p.dataset.category !== id; });
}
buttons.forEach(b => b.addEventListener('click', () => filter(b.dataset.filter)));
function fromHash() {
  const id = location.hash.slice(1);
  if ([...buttons].some(b => b.dataset.filter === id)) filter(id);
}
addEventListener('hashchange', fromHash);
fromHash();

// Forms open WhatsApp or the email app with the message filled in
document.querySelectorAll('form[data-subject]').forEach(form => form.addEventListener('submit', e => {
  e.preventDefault();
  const { subject } = form.dataset, { whatsapp, email } = document.body.dataset;
  const text = [subject, ...[...new FormData(form)].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`)].join('\n');
  if (e.submitter && e.submitter.value === 'email')
    location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  else window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}));

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Visitors who ask for less motion get paused videos with controls
if (reducedMotion) document.querySelectorAll('video').forEach(v => { v.autoplay = false; v.pause(); v.controls = true; });

// Cursor glitter trail: only for a mouse, never on touch screens
if (!reducedMotion && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const canvas = document.createElement('canvas');
  canvas.className = 'sparkles';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = canvas.getContext('2d'), colors = ['#ffffff', '#c6f432', '#2fe0a5', '#ff9a3c'];
  let particles = [], running = false;
  const resize = () => {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  resize();
  addEventListener('resize', resize);
  const draw = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    particles = particles.filter(p => (p.life -= 0.03) > 0);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.02;
      const r = p.size * p.life;
      ctx.globalAlpha = p.life * 0.85;
      ctx.fillStyle = p.color;
      ctx.shadowColor = '#00a878';
      ctx.shadowBlur = 6;
      ctx.beginPath(); // four-point sparkle
      ctx.moveTo(p.x, p.y - r * 2);
      ctx.quadraticCurveTo(p.x, p.y, p.x + r * 2, p.y);
      ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + r * 2);
      ctx.quadraticCurveTo(p.x, p.y, p.x - r * 2, p.y);
      ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - r * 2);
      ctx.fill();
    }
    running = particles.length > 0;
    if (running) requestAnimationFrame(draw);
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    particles.push({
      x: e.clientX, y: e.clientY, life: 1, size: 1 + Math.random() * 2,
      vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
    if (particles.length > 60) particles.shift();
    if (!running) { running = true; requestAnimationFrame(draw); }
  });
}

// Header shadow once the page scrolls
const header = document.querySelector('.header');
const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Enlarge photos and certificates. Without JavaScript the link opens the image file.
const zoomLinks = document.querySelectorAll('a.zoom');
if (zoomLinks.length && window.HTMLDialogElement) {
  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.innerHTML = '<img alt=""><p></p><button type="button">Close</button>';
  document.body.append(box);
  const image = box.querySelector('img'), caption = box.querySelector('p');
  box.addEventListener('click', e => { if (e.target === box || e.target.tagName === 'BUTTON') box.close(); });
  zoomLinks.forEach(link => link.addEventListener('click', e => {
    e.preventDefault();
    image.src = link.href;
    image.alt = caption.textContent = link.dataset.caption;
    box.showModal();
  }));
}

// Products dropdown: the arrow opens it, Escape or an outside click closes it
document.querySelectorAll('.drop').forEach(drop => {
  const caret = drop.querySelector('.caret');
  const set = open => { drop.classList.toggle('open', open); caret.setAttribute('aria-expanded', open); };
  caret.addEventListener('click', () => { drop.classList.remove('closed'); set(!drop.classList.contains('open')); });
  drop.addEventListener('keydown', e => { if (e.key === 'Escape') { set(false); drop.classList.add('closed'); caret.focus(); } });
  drop.addEventListener('mouseleave', () => drop.classList.remove('closed'));
  document.addEventListener('click', e => { if (!drop.contains(e.target)) set(false); });
});

// Sections and cards fade up as they scroll into view
if (!reducedMotion && window.IntersectionObserver && Element.prototype.animate) {
  const all = [...document.querySelectorAll('.head, .card, .tile, .table, .cta, .notice, .clip, .steps li')];
  // Only content that starts below the screen, so nothing visible flickers
  const targets = all.filter(el => el.getBoundingClientRect().top > innerHeight && !all.some(o => o !== el && o.contains(el)));
  const observer = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      observer.unobserve(e.target);
      e.target.style.opacity = '';
      e.target.animate([{ opacity: 0, transform: ['translateY(44px)', 'translateY(30px) scale(.94)', 'translateY(44px)'][i % 3] }, { opacity: 1, transform: 'none' }],
        { duration: 750, delay: Math.min(i, 5) * 70, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    });
  }, { rootMargin: '0px 0px -40px 0px' });
  targets.forEach(el => { el.style.opacity = '0'; observer.observe(el); });
  addEventListener('beforeprint', () => targets.forEach(el => { el.style.opacity = ''; }));
}

// "Watch video" hides the hero text and overlay, then brings them back
const watch = document.querySelector('.watch');
if (watch) {
  const hero = watch.closest('.hero'), clip = hero.querySelector('video');
  watch.addEventListener('click', () => {
    const on = hero.classList.toggle('watching');
    watch.setAttribute('aria-pressed', on);
    watch.textContent = on ? 'Show text' : 'Watch video';
    clip.controls = on || reducedMotion;
    if (on) clip.play().catch(() => {});
    else if (reducedMotion) clip.pause();
  });
}

// Video library: load a preview frame only when a clip comes near the screen, play one at a time
const clips = document.querySelectorAll('.clip video');
if (clips.length) {
  const near = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.preload = 'metadata';
    near.unobserve(e.target);
  }), { rootMargin: '200px' });
  clips.forEach(v => {
    near.observe(v);
    v.addEventListener('play', () => clips.forEach(o => { if (o !== v) o.pause(); }));
    v.addEventListener('error', () => v.insertAdjacentHTML('afterend',
      `<p class="note">This video did not load here. <a href="${v.src}" target="_blank" rel="noopener noreferrer">Open it directly</a></p>`), { once: true });
  });
}

// Scroll progress line
const bar = document.createElement('div');
bar.className = 'progress';
bar.setAttribute('aria-hidden', 'true');
document.body.append(bar);
const progress = () => { bar.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; };
addEventListener('scroll', progress, { passive: true });
progress();

// Cards tilt toward the mouse with a soft spotlight
if (!reducedMotion && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('a.card, .product, .feature, .dl-card').forEach(card => {
    card.classList.add('fx');
    card.addEventListener('pointermove', e => {
      const box = card.getBoundingClientRect(), x = (e.clientX - box.left) / box.width, y = (e.clientY - box.top) / box.height;
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
      card.style.setProperty('--rx', `${(0.5 - y) * 6}deg`);
      card.style.setProperty('--ry', `${(x - 0.5) * 6}deg`);
    });
  });
}

// Home page figures count up once
if (!reducedMotion) document.querySelectorAll('.stats dd').forEach(el => {
  const [, value, unit] = el.textContent.match(/^(\d+)(.*)$/) || [];
  if (!value) return;
  const start = performance.now();
  const step = now => {
    const t = Math.min(1, (now - start) / 1600);
    el.textContent = Math.round(value * (1 - (1 - t) ** 3)) + unit;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

// Strands of light flowing behind headers and call-to-action panels
document.querySelectorAll('.page-hero, .cta, .dl-banner').forEach(host => {
  const canvas = document.createElement('canvas');
  canvas.className = 'strands';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);
  const ctx = canvas.getContext('2d'), colors = ['#c6f432', '#2fe0a5', '#ff9a3c'];
  let width = 0, height = 0, visible = false, frame = 0;
  const draw = time => {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < 9; i++) {
      const y = height * (i + 0.5) / 9, sway = Math.sin(time / 2200 + i) * height * 0.22;
      ctx.beginPath();
      ctx.moveTo(-20, y);
      ctx.bezierCurveTo(width * 0.33, y + sway, width * 0.66, y - sway, width + 20, y + sway / 2);
      ctx.strokeStyle = colors[i % 3];
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.16;
      ctx.setLineDash([]);
      ctx.stroke();
      ctx.lineWidth = 2.4; // pulse of light travelling along the strand
      ctx.globalAlpha = 0.85;
      ctx.setLineDash([46, width * 1.4]);
      ctx.lineDashOffset = -((time / (5 - (i % 3)) + i * 260) % (width * 1.4 + 46));
      ctx.stroke();
    }
    frame = visible && !reducedMotion ? requestAnimationFrame(draw) : 0;
  };
  new ResizeObserver(() => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = host.clientWidth;
    height = host.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (!frame) draw(performance.now());
  }).observe(host);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }).observe(host);
});
