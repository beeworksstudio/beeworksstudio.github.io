/* First-visit language hint.
   If the visitor's browser language (English or Arabic) differs from this page,
   show a small bar offering the other language. Never redirects by itself.
   The only thing stored on the device is "en" or "ar". Fixed text only (textContent). */
(() => {
  'use strict';
  const KEY = 'bw-lang';
  const ok = (v) => (v === 'en' || v === 'ar' ? v : '');
  const read = () => { try { return ok(localStorage.getItem(KEY)); } catch { return ''; } };
  const save = (v) => { try { if (ok(v)) localStorage.setItem(KEY, v); } catch { /* private mode */ } };

  const page = (document.documentElement.lang || 'en').toLowerCase().startsWith('ar') ? 'ar' : 'en';

  // Remember choices made with the header language links too.
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[lang]');
    if (!a || !a.getAttribute('href')) return;
    const l = (a.getAttribute('lang') || '').toLowerCase().slice(0, 2);
    if (ok(l) && l !== page) save(l);
  });

  if (read()) return;

  const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'])
    .map((l) => String(l).toLowerCase());
  const hit = langs.find((l) => l.startsWith('ar') || l.startsWith('en'));
  const want = hit && hit.startsWith('ar') ? 'ar' : 'en';
  if (want === page) return;

  // The other language's address comes from this page's own hreflang link (same site only).
  const alt = document.querySelector(`link[rel="alternate"][hreflang="${want}"]`);
  if (!alt) return;
  // Only the path is used, so the link always stays on this site.
  let target;
  try { target = new URL(alt.getAttribute('href'), location.href).pathname; } catch { return; }
  if (!target.startsWith('/') || target.startsWith('//')) return;

  const T = want === 'ar'
    ? { msg: 'هذه الصفحة متوفرة بالعربية', go: 'عرض بالعربية', close: 'إغلاق' }
    : { msg: 'This page is also in English', go: 'View in English', close: 'Close' };

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show() {
    const bar = document.createElement('aside');
    bar.className = 'lang-hint';
    bar.setAttribute('lang', want);
    bar.setAttribute('dir', want === 'ar' ? 'rtl' : 'ltr');
    bar.setAttribute('aria-label', T.msg);

    const msg = document.createElement('span');
    msg.className = 'lang-hint-msg';
    msg.textContent = T.msg;

    const go = document.createElement('a');
    go.className = 'lang-hint-go';
    go.href = target;
    go.hreflang = want;
    go.textContent = T.go;
    go.addEventListener('click', () => save(want));

    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'lang-hint-x';
    x.setAttribute('aria-label', T.close);
    x.textContent = '×';
    x.addEventListener('click', () => {
      save(page);
      bar.classList.remove('in');
      setTimeout(() => bar.remove(), reduce ? 0 : 240);
    });

    bar.append(msg, go, x);
    document.body.appendChild(bar);
    requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.add('in')));
  }

  // Wait until any open pop-up (such as "FilGyb is live") is closed, so the bar is never hidden behind it.
  function whenFree() {
    const d = document.querySelector('dialog[open]');
    if (d) d.addEventListener('close', () => setTimeout(whenFree, 400), { once: true });
    else show();
  }

  const start = () => setTimeout(whenFree, 2000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
