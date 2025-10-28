 document.addEventListener('DOMContentLoaded', () => {
  const sections = Array.from(document.querySelectorAll('[data-parallax]'));
  if (!sections.length) return;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  const state = { ticking: false, vh: window.innerHeight };

  function lerp(a, b, t) { return a + (b - a) * t; }

  function updateSection(el) {
    const bg = el.querySelector('.parallax__bg');
    if (!bg) return;

    const speed = parseFloat(el.dataset.speed) || 0.35; // 0.2–0.6
    const rect = el.getBoundingClientRect();
    const vh = state.vh;

    // Skip if far offscreen
    const buffer = vh * 0.75;
    if (rect.bottom < -buffer || rect.top > vh + buffer) return;

    // progress through viewport (-vh .. el.height)
    const range = vh + rect.height;
    const progress = (vh - rect.top) / Math.max(range, 1); // 0..1-ish

    // Move background less than scroll (parallax)
    // Map progress to translateY in px; clamp for sanity.
    const maxShift = vh * 0.45; // how far img can move
    const targetY = lerp(-maxShift, maxShift, progress) * speed;

    // Subtle easing to avoid robotic motion
    const eased = targetY - (targetY - 0) * 0.0001;

    bg.style.transform = `translate3d(0, ${eased.toFixed(2)}px, 0)`;
  }

  function updateAll() {
    for (const el of sections) updateSection(el);
  }

  function onScroll() {
    if (state.ticking) return;
    state.ticking = true;
    requestAnimationFrame(() => { updateAll(); state.ticking = false; });
  }

  function onResize() {
    state.vh = window.innerHeight;
    onScroll();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  // First paint
  updateAll();
});
