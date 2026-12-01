// Founding-spot infographic: count 0 → 500 when it scrolls into view; the button opens the waitlist (pop-up or form).
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.querySelector('.f500-grid');
  const num = document.querySelector('.f500-count b');
  if (!grid || !num) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const run = () => {
    const target = Number(num.dataset.target || 500);
    if (reduce) { num.textContent = target; return; }
    const t0 = performance.now(), dur = 2200;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      num.textContent = Math.round(target * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reduce) {
    num.textContent = '0';
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); setTimeout(run, 200); } }, { threshold: 0.3 });
    io.observe(grid);
  } else run();

  document.querySelector('.f500-btn')?.addEventListener('click', (e) => {
    const pop = document.querySelector('dialog.waitlist-pop');
    if (pop && pop.querySelector('.waitlist-form') && typeof pop.showModal === 'function') {
      e.preventDefault();
      pop.showModal();
      pop.querySelector('input[type=email]')?.focus({ preventScroll: true });
    }
  });
});
