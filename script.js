/* ===== Salma Mahmoud — Portfolio script ===== */

/* ---- scroll reveal ---- */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ---- video cards ---- */
const modal = document.getElementById('modal');
const modalVideo = document.getElementById('modalVideo');

document.querySelectorAll('.work-card').forEach(card => {
  const src = card.dataset.video;
  const video = card.querySelector('video');
  const media = card.querySelector('.work-media');

  video.src = src;

  // show placeholder if the file is missing
  video.addEventListener('error', () => {
    video.style.display = 'none';
    const ph = document.createElement('div');
    ph.className = 'placeholder';
    ph.innerHTML = '<div class="ph-icon">🎬</div><div class="ph-text">Video coming soon</div>';
    media.appendChild(ph);
  });

  // hover preview (muted)
  card.addEventListener('mouseenter', () => { video.play().catch(() => {}); });
  card.addEventListener('mouseleave', () => { video.pause(); });

  // click -> modal with sound
  card.addEventListener('click', () => {
    if (video.error) return;
    modalVideo.src = src;
    modal.classList.add('open');
    modalVideo.play().catch(() => {});
    document.body.style.overflow = 'hidden';
  });
});

function closeModal() {
  modal.classList.remove('open');
  modalVideo.pause();
  modalVideo.removeAttribute('src');
  document.body.style.overflow = '';
}
document.getElementById('modalClose').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ---- auto-cover: grab a middle frame as poster if no cover exists ---- */
document.querySelectorAll('.work-card video').forEach(v => {
  v.addEventListener('loadeddata', () => {
    if (!v.poster) v.currentTime = Math.min(1, (v.duration || 2) / 2);
  }, { once: true });
});
