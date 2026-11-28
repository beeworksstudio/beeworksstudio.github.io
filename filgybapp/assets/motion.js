// FilGyb page motion (28 Nov 2026): scroll reveals with stagger. Does nothing when reduced motion is preferred.
(() => {
  window.fgMotion = true;
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const items = document.querySelectorAll('[data-reveal]');
  document.querySelectorAll('[data-stagger]').forEach(group => {
    [...group.children].forEach((child, i) => child.style.setProperty('--i', i));
  });
  const showAll = () => items.forEach(el => el.classList.add('in'));
  if (reduce.matches || !('IntersectionObserver' in window)) { root.classList.remove('motion-ready'); showAll(); return; }
  root.classList.add('motion-ready');
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  items.forEach(el => io.observe(el));
  reduce.addEventListener?.('change', () => { if (reduce.matches) { root.classList.remove('motion-ready'); showAll(); } });
})();
