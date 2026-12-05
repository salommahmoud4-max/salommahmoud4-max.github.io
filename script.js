/* ===== Salma Mahmoud — Portfolio script (v6) ===== */
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---- split headings into words for a masked rise ---- */
function splitWords(el) {
  let n = 0;
  (function walk(node) {
    [...node.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.textContent = part;
          w.style.setProperty('--wi', n++); w.appendChild(i); frag.appendChild(w);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
    });
  })(el);
}
$$('.section-head h2, .about h2, .contact h2, .hero-name').forEach(splitWords);

/* ---- stagger delays inside grids ---- */
['.work-grid', '.services-grid', '.contact-links', '.hero-text', '.hero-stats', '.about-chips'].forEach(sel => {
  $$(sel).forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--d', (i * 0.09) + 's')));
});

/* ---- scroll reveal (waits for the loader) ---- */
function startReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  $$('.reveal').forEach(el => io.observe(el));
  // word-masks inside a reveal wrapper need the wrapper's .in; h1 is itself .reveal
}
if (reduce) startReveal(); else setTimeout(startReveal, 1250);

/* ---- count-up numbers ---- */
function countUp(el) {
  const end = +el.dataset.count, suf = el.dataset.suffix || '';
  if (reduce) { el.textContent = end + suf; return; }
  const t0 = performance.now(), dur = 1400;
  (function tick(t) {
    const p = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
    el.textContent = v + suf;
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
const statIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { $$('[data-count]', e.target).forEach(countUp); statIO.unobserve(e.target); }
}), { threshold: 0.4 });
$$('.hero-stats').forEach(s => { $$('[data-count]', s).forEach(b => { if (!reduce) b.textContent = '0' + (b.dataset.suffix || ''); }); statIO.observe(s); });

/* ---- video cards ---- */
const modal = document.getElementById('modal');
const modalVideo = document.getElementById('modalVideo');
const screenEl = document.getElementById('screen');
const scene = document.getElementById('scene');

$$('.work-card').forEach(card => {
  const src = card.dataset.video;
  const video = card.querySelector('video');
  const media = card.querySelector('.work-media');

  video.src = src;
  video.addEventListener('error', () => {
    video.style.display = 'none';
    const ph = document.createElement('div');
    ph.className = 'placeholder';
    ph.innerHTML = '<div class="ph-icon">🎬</div><div class="ph-text">Video coming soon</div>';
    media.appendChild(ph);
  });
  card.addEventListener('mouseenter', () => { video.play().catch(() => {}); });
  card.addEventListener('mouseleave', () => { video.pause(); });
  card.addEventListener('click', () => {
    if (video.error) return;
    modalVideo.src = src;
    modal.classList.add('open');
    modalVideo.play().catch(() => {});
    document.body.style.overflow = 'hidden';
  });

  // 3D tilt + light spot (mouse only)
  if (finePointer && !reduce) {
    card.addEventListener('pointermove', e => {
      const r = media.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      media.style.setProperty('--ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
      media.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg');
      media.style.setProperty('--mx', (x * 100) + '%');
      media.style.setProperty('--my', (y * 100) + '%');
    });
    card.addEventListener('pointerleave', () => { media.style.setProperty('--rx', '0deg'); media.style.setProperty('--ry', '0deg'); });
  }
});

function closeModal() {
  modal.classList.remove('open');
  modalVideo.pause();
  modalVideo.removeAttribute('src');
  document.body.style.overflow = screenEl.classList.contains('show') ? 'hidden' : '';
}
document.getElementById('modalClose').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

/* ---- the laptop opens her work ---- */
const laptop = document.getElementById('laptop');
function openWork() {
  if (scene.classList.contains('open')) return;
  const r = laptop.getBoundingClientRect();
  screenEl.style.setProperty('--ox', (r.left + r.width / 2) + 'px');
  screenEl.style.setProperty('--oy', (r.top + r.height / 2) + 'px');
  scene.classList.add('open');
  setTimeout(() => {
    screenEl.classList.add('show');
    screenEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (window.__portraitIntro) window.__portraitIntro();
    $('#screenClose').focus({ preventScroll: true });
  }, reduce ? 0 : 500);
}
function closeWork(goTo) {
  screenEl.classList.remove('show');
  screenEl.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  setTimeout(() => scene.classList.remove('open'), reduce ? 0 : 400);
  if (goTo) setTimeout(() => { const t = document.querySelector(goTo); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }, 120);
  else laptop.focus({ preventScroll: true });
}
laptop.addEventListener('click', openWork);
laptop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openWork(); } });
$('#screenClose').addEventListener('click', () => closeWork());
$('#screenMore').addEventListener('click', e => { e.preventDefault(); closeWork('#work'); });
screenEl.addEventListener('click', e => { if (e.target === screenEl) closeWork(); });
$$('.reel-btn').forEach(b => b.addEventListener('click', () => $$('.work-card')[+b.dataset.idx].click()));

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (modal.classList.contains('open')) closeModal();
  else if (screenEl.classList.contains('show')) closeWork();
});

/* ---- auto-cover ---- */
$$('.work-card video').forEach(v => {
  v.addEventListener('loadeddata', () => {
    if (!v.poster) v.currentTime = Math.min(1, (v.duration || 2) / 2);
  }, { once: true });
});

/* ---- scroll progress + nav state ---- */
const bar = document.getElementById('progress'), nav = $('.nav');
let ticking = false;
function onScroll() {
  ticking = false;
  const h = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
  nav.classList.toggle('scrolled', scrollY > 20);
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

/* ---- service card spotlight ---- */
if (finePointer) $$('.service').forEach(s => s.addEventListener('pointermove', e => {
  const r = s.getBoundingClientRect();
  s.style.setProperty('--mx', (e.clientX - r.left) + 'px'); s.style.setProperty('--my', (e.clientY - r.top) + 'px');
}));

/* ---- cursor glow + hero parallax (mouse only) ---- */
if (finePointer && !reduce) {
  const g = document.getElementById('cursorGlow'), hero = $('.hero');
  let tx = innerWidth / 2, ty = innerHeight / 2, cx = tx, cy = ty, px = 0, py = 0, cpx = 0, cpy = 0, run = false;
  const loop = () => {
    cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12; cpx += (px - cpx) * 0.08; cpy += (py - cpy) * 0.08;
    g.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
    hero.style.setProperty('--px', cpx.toFixed(3)); hero.style.setProperty('--py', cpy.toFixed(3));
    run = (Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(px - cpx) + Math.abs(py - cpy)) > 0.05;
    if (run) requestAnimationFrame(loop);
  };
  addEventListener('pointermove', e => {
    tx = e.clientX; ty = e.clientY; px = (e.clientX / innerWidth - 0.5) * 2; py = (e.clientY / innerHeight - 0.5) * 2;
    g.classList.add('on'); if (!run) { run = true; requestAnimationFrame(loop); }
  }, { passive: true });
  document.addEventListener('pointerleave', () => g.classList.remove('on'));
  $$('.sky .layer').forEach(l => l.style.setProperty('--d', l.dataset.depth));
}

/* ---- scene objects: touch tap = glow for a moment ---- */
$$('.scene .obj').forEach(o => o.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse') return;
  o.classList.add('hot'); clearTimeout(o._t); o._t = setTimeout(() => o.classList.remove('hot'), 1300);
}));
laptop.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { laptop.classList.add('hot'); setTimeout(() => laptop.classList.remove('hot'), 900); } });

/* ---- v6: scene objects open their section — Salma → about, phone → contact, plant → services ---- */
function openSection(sel) {
  const t = document.querySelector(sel);
  if (!t) return;
  t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash');
  clearTimeout(t._flash); t._flash = setTimeout(() => t.classList.remove('flash'), 2500);
}
[['#girl', '#about'], ['#phone', '#contact'], ['#plant', '#services']].forEach(([objSel, secSel]) => {
  const el = document.querySelector(objSel);
  if (!el) return;
  el.addEventListener('click', () => openSection(secSel));
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSection(secSel); }
  });
});
