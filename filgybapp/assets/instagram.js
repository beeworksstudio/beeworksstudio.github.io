// Instagram follow card (2 Dec 2026). Slides up after 30 s or once most of the page is read.
// Once per visit; never while the waitlist pop-up is open (waits 20 s after it closes);
// ✕ hides it for 7 days; gone for good after Follow. Taps are counted in Google Analytics.
document.addEventListener('DOMContentLoaded', () => {
  const URL_IG = 'https://www.instagram.com/filgyb/';
  const ar = document.documentElement.lang === 'ar';
  const T = ar
    ? { title: 'تابع رحلة FilGyb', sub: 'نصائح ولمحات وكل جديد · ‎@filgyb', follow: 'تابع', close: 'إغلاق' }
    : { title: 'Follow the journey', sub: 'Tips, peeks and what’s new · @filgyb', follow: 'Follow', close: 'Close' };
  const ls = (k, v) => { try { if (v !== undefined) localStorage.setItem(k, v); return localStorage.getItem(k); } catch { return null; } };
  const ss = (k, v) => { try { if (v !== undefined) sessionStorage.setItem(k, v); return sessionStorage.getItem(k); } catch { return null; } };
  const track = (where) => { try { window.gtag && window.gtag('event', 'instagram_follow', { placement: where }); } catch {} };

  // Count taps on every Instagram button (the "on the list" panels are added later, so listen on the page).
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="instagram.com/filgyb"]');
    if (!a) return;
    ls('fg-ig-followed', '1');
    track(a.dataset.ig || 'link');
    document.querySelector('.ig-card')?.remove();
  });

  if (ls('fg-ig-followed') === '1' || ss('fg-ig-seen') === '1' || Number(ls('fg-ig-hide-until') || 0) > Date.now()) return;

  const card = document.createElement('aside');
  card.className = 'ig-card';
  card.setAttribute('role', 'complementary');
  card.setAttribute('aria-label', T.title);
  card.innerHTML = `<span class="ig-card-av" aria-hidden="true"><span class="ig-glyph"></span></span>`
    + `<span class="ig-card-txt"><b>${T.title}</b><small>${T.sub}</small></span>`
    + `<a class="ig-card-follow" data-ig="card" href="${URL_IG}" target="_blank" rel="noopener">${T.follow}</a>`
    + `<button type="button" class="ig-card-x" aria-label="${T.close}">✕</button>`;
  card.querySelector('.ig-card-x').addEventListener('click', () => {
    ls('fg-ig-hide-until', String(Date.now() + 7 * 24 * 3600 * 1000));
    card.classList.remove('in'); setTimeout(() => card.remove(), 300);
  });

  let shown = false, timer = null, lastPopClose = 0;
  document.querySelector('dialog.waitlist-pop, dialog.live-pop')?.addEventListener('close', () => { lastPopClose = Date.now(); });
  const popOpen = () => !!document.querySelector('dialog.waitlist-pop[open], dialog.live-pop[open]');
  const show = () => {
    if (shown || ls('fg-ig-followed') === '1') return;
    if (popOpen()) { waitForPop(); return; }
    const since = Date.now() - lastPopClose;
    if (lastPopClose && since < 20000) { clearTimeout(timer); timer = setTimeout(show, 20000 - since); return; }
    shown = true; ss('fg-ig-seen', '1'); removeEventListener('scroll', onScroll);
    document.body.appendChild(card);
    requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('in')));
  };
  // If the waitlist pop-up is open, wait until it closes, then give the visitor 20 seconds.
  const waitForPop = () => {
    const pop = document.querySelector('dialog.waitlist-pop[open], dialog.live-pop[open]');
    if (!pop) return;
    pop.addEventListener('close', () => { clearTimeout(timer); timer = setTimeout(show, 20000); }, { once: true });
  };
  const onScroll = () => {
    const read = (scrollY + innerHeight) / document.documentElement.scrollHeight;
    if (read > 0.75) show();
  };
  addEventListener('scroll', onScroll, { passive: true });
  timer = setTimeout(show, 30000);
});
