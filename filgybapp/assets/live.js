// FilGyb launch week (Dec 2026): the "FilGyb is live" pop-up with a glitter burst, and the
// launch-week section under the hero. The section shows for 7 days from LIVE_FROM, then disappears.
// The pop-up starts on LIVE_FROM with no end date (owner, 4 Dec 2026) and shows once per visitor
// (remembered in this browser only; nothing is sent anywhere). To end it, set POP_DAYS to a number.
//
// LIVE_FROM: set to the day the website update is published (Riyadh date, YYYY-MM-DD).
// Left empty, nothing shows on the real site (only on a local preview), so it can never get stuck on.
(() => {
  const LIVE_FROM = '';
  const DAYS = 7;          // launch-week section
  const POP_DAYS = null;   // pop-up: null = no end date
  const SEEN = 'fg-live-pop-seen';
  const URL_AS = 'https://apps.apple.com/app/id6828795725';

  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const forced = local && /[?&]live=1\b/.test(location.search);
  const inWindow = (days) => {
    if (forced) return true;
    if (!LIVE_FROM) return local;
    const start = Date.parse(`${LIVE_FROM}T00:00:00+03:00`);
    const now = Date.now();
    return Number.isFinite(start) && now >= start && (days == null || now < start + days * 864e5);
  };
  const showSection = inWindow(DAYS), showPop = inWindow(POP_DAYS);
  if (!showSection && !showPop) return;

  const ar = document.documentElement.lang === 'ar';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ls = (k, v) => { try { if (v !== undefined) localStorage.setItem(k, v); return localStorage.getItem(k); } catch { return null; } };
  const track = (name, where) => { try { window.gtag && window.gtag('event', name, { placement: where }); } catch {} };
  const T = ar
    ? { pill: 'متوفر الآن على App Store', title: 'FilGyb صار متاح', text: 'فلوسك، مرتّبة بوضوح. على الآيفون بالعربي والإنجليزي.', small: 'حمّله من', aria: 'حمّل FilGyb من App Store', later: 'ليس الآن', close: 'إغلاق' }
    : { pill: 'Now on the App Store', title: 'FilGyb is live', text: 'Your money, clearly organized. On iPhone in English and Arabic.', small: 'Download on the', aria: 'Download FilGyb on the App Store', later: 'Not now', close: 'Close' };

  // Count App Store taps everywhere on the page.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="https://apps.apple.com/app/"]');
    if (a) track('appstore_click', a.closest('.live-pop') ? 'live_pop' : a.closest('.live-week') ? 'live_week' : 'page');
  });

  // ---------- Glitter ----------
  function glitter(canvas, origins) {
    if (reduce || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const d = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const cols = ['#FAC775', '#EF9F27', '#FFFFFF', '#99ACFF', '#AFA9EC', '#9FE1CB'];
    const n = w < 600 ? 55 : 80;
    const P = [];
    for (const [ox, oy] of origins) for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * (w < 600 ? 5 : 7);
      P.push({ x: w * ox, y: h * oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3, life: 60 + Math.random() * 55, t: 0,
        sz: 1.5 + Math.random() * 3, c: cols[(Math.random() * cols.length) | 0], star: Math.random() < 0.35, rot: Math.random() * 6 });
    }
    const step = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      for (const p of P) {
        if (p.t > p.life) continue;
        alive++; p.t++; p.vy += 0.12; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += 0.2;
        ctx.globalAlpha = (1 - p.t / p.life) * (0.6 + 0.4 * Math.sin(p.t * 0.5));
        ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        if (p.star) { ctx.beginPath(); for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.lineTo(0, p.sz * 2.2); ctx.lineTo(p.sz * 0.5, p.sz * 0.5); } ctx.fill(); }
        else ctx.fillRect(-p.sz / 2, -p.sz / 2, p.sz, p.sz);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (alive) requestAnimationFrame(step); else ctx.clearRect(0, 0, w, h);
    };
    requestAnimationFrame(step);
  }

  // ---------- Pop-up ----------
  function popup() {
    if (ls(SEEN) === '1' || typeof HTMLDialogElement !== 'function') return;
    const dlg = document.createElement('dialog');
    dlg.className = 'live-pop';
    dlg.setAttribute('aria-labelledby', 'live-pop-title');
    // Fixed text only (no visitor input goes into this markup).
    dlg.innerHTML = `<canvas class="live-pop-fx" aria-hidden="true"></canvas>`
      + `<div class="live-pop-card"><button type="button" class="live-pop-x" aria-label="${T.close}">✕</button>`
      + `<img class="live-pop-ic" src="/filgybapp/assets/filgyb-icon-256.png" alt="" width="64" height="64">`
      + `<span class="live-pop-pill">${T.pill}</span><h2 id="live-pop-title">${T.title}</h2><p>${T.text}</p>`
      + `<a class="as-badge" href="${URL_AS}" aria-label="${T.aria}"><svg aria-hidden="true" width="20" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 12.54c.03 3.14 2.75 4.19 2.78 4.2-.02.07-.44 1.5-1.45 2.98-.87 1.28-1.77 2.55-3.2 2.58-1.4.03-1.85-.83-3.45-.83-1.61 0-2.11.8-3.44.86-1.38.05-2.43-1.38-3.31-2.65-1.8-2.6-3.18-7.34-1.33-10.56.92-1.6 2.57-2.61 4.36-2.64 1.36-.03 2.65.92 3.48.92s2.4-1.14 4.04-.97c.69.03 2.62.28 3.86 2.09-.1.06-2.3 1.35-2.28 4.02zM14.47 4.7c.73-.89 1.23-2.13 1.09-3.36-1.06.04-2.35.71-3.11 1.6-.68.79-1.28 2.06-1.12 3.26 1.19.09 2.4-.6 3.14-1.5z"/></svg><span><small>${T.small}</small><b>App Store</b></span></a>`
      + `<button type="button" class="live-pop-later">${T.later}</button></div>`;
    document.body.appendChild(dlg);
    const close = () => { dlg.classList.remove('in'); setTimeout(() => { dlg.close(); dlg.remove(); }, reduce ? 0 : 220); };
    dlg.querySelector('.live-pop-x').addEventListener('click', close);
    dlg.querySelector('.live-pop-later').addEventListener('click', close);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    ls(SEEN, '1');
    dlg.showModal();
    requestAnimationFrame(() => dlg.classList.add('in'));
    const mobile = innerWidth < 600;
    glitter(dlg.querySelector('.live-pop-fx'), mobile ? [[0.5, 0.62]] : [[0.32, 0.42], [0.68, 0.42], [0.5, 0.5]]);
    track('live_pop_view', 'home');
  }

  // ---------- Launch-week section ----------
  function section() {
    document.querySelectorAll('[data-live-week]').forEach((s) => {
      s.hidden = false;
      if (reduce || !('IntersectionObserver' in window)) { s.classList.add('in'); return; }
      const io = new IntersectionObserver((es) => {
        if (es.some((e) => e.isIntersecting)) {
          io.disconnect(); s.classList.add('in');
          const fx = s.querySelector('.lw-fx');
          if (fx) setTimeout(() => glitter(fx, [[0.5, 0.35]]), 250);
        }
      }, { threshold: 0.35 });
      io.observe(s);
    });
  }

  const start = () => { if (showSection) section(); if (showPop) setTimeout(popup, 1200); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
