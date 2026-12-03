// FilGyb waitlist (28 Nov 2026).
// 1) If WAITLIST_URL is set (the owner's Google Apps Script web app), the email is saved to the BeeWorks
//    Google Sheet and the visitor sees "You're on the list" right away.
// 2) Until then, the visitor gets a clear panel with a ready email to hello@ and a copyable address,
//    so the button never "does nothing".
// Also opens the waitlist pop-up once per visit (not for people who already joined).
// 3) Referrals (1 Dec 2026): each joiner gets a link (?r=CODE). Friends who join with it move them up
//    10 spots. Shown only when the sheet script (version 2) confirms the code.
const WAITLIST_URL = 'https://script.google.com/macros/s/AKfycbwR8-JiI2u5WfIdG-1fW6y0t3-ET_gspsZ3LecPFbLMQoLcx2C32qvlPX0IG4M5BwYP4A/exec';

document.addEventListener('DOMContentLoaded', () => {
  const ar = document.documentElement.lang === 'ar';
  const T = ar ? {
    bad: 'اكتب بريدًا إلكترونيًا صحيحًا.', sending: 'جارٍ الإرسال…',
    doneTitle: 'أنت في القائمة 🎉', igLine: 'وشيء أخير — تابع FilGyb وهو يُبنى وشوف لمحات قبل الإطلاق.', igBtn: 'تابع @filgyb على إنستغرام', doneText: 'نرسل لك رسالة وحدة يوم الإطلاق، ومعها كود المؤسسين إذا كنت من أول 500.',
    mailTitle: 'خطوة أخيرة', mailText: 'اضغط الزر لإرسال طلب الانضمام من بريدك. إذا ما انفتح شيء، راسلنا على:',
    mailBtn: 'أرسل طلب الانضمام', copy: 'نسخ', copied: 'تم النسخ',
    subject: 'قائمة انتظار FilGyb', body: (e) => `أبغى أنضم لقائمة انتظار FilGyb وعرض الأعضاء المؤسسين.\nبريدي: ${e}`,
    popTitle: 'كن من أول 500.', popAccent: 'السنة الأولى بـ <b class="price-new">99 ريال</b>.', popWas: 'بدل <s class="price-old">179.99 ريال</s>', popText: 'انضم لقائمة انتظار FilGyb. رسالة وحدة يوم الإطلاق، ومعها كودك.',
    refTitle: 'تخطَّ الطابور 🚀', refSpot: (n) => `أنت رقم <b>#${n}</b> في القائمة`, refText: 'كل صديق ينضم من رابطك يقدّمك 10 أماكن. أول 500 لهم سعر المؤسسين.',
    refFriends: (n) => n === 1 ? 'انضم صديق واحد من رابطك' : `انضم ${n} أصدقاء من رابطك`, share: 'شارك الرابط', wa: 'واتساب',
    shareText: 'FilGyb يرتّب فلوسك كلها في تطبيق واحد. أول 500 في القائمة لهم سعر المؤسسين — انضم من رابطي:',
    popBadge: 'أماكن المؤسسين محدودة', join: 'انضم لقائمة الانتظار', later: 'ليس الآن', close: 'إغلاق', label: 'البريد الإلكتروني', ph: 'بريدك الإلكتروني'
  } : {
    bad: 'Enter a valid email address.', sending: 'Sending…',
    doneTitle: 'You’re on the list 🎉', igLine: 'One more thing — watch FilGyb being built and get early peeks.', igBtn: 'Follow @filgyb on Instagram', doneText: 'We’ll email you once on launch day — with your founding code if you’re in the first 500.',
    mailTitle: 'One last step', mailText: 'Tap below to send your request from your email. If nothing opens, write to us at:',
    mailBtn: 'Send my request', copy: 'Copy', copied: 'Copied',
    subject: 'FilGyb waitlist', body: (e) => `Please add me to the FilGyb waitlist and the founding-member offer.\nMy email: ${e}`,
    popTitle: 'Be one of the first 500.', popAccent: 'Year one for <b class="price-new">SAR 99</b>.', popWas: 'Instead of <s class="price-old">SAR 179.99</s>', popText: 'Join the FilGyb waitlist. One email at launch, with your founding-member code.',
    refTitle: 'Skip the line 🚀', refSpot: (n) => `You’re <b>#${n}</b> on the list`, refText: 'Each friend who joins with your link moves you up 10 spots. The first 500 get the founding price.',
    refFriends: (n) => n === 1 ? '1 friend joined with your link' : `${n} friends joined with your link`, share: 'Share link', wa: 'WhatsApp',
    shareText: 'FilGyb organizes all your money in one app. The first 500 on the list get a founding price — join with my link:',
    popBadge: 'Founding spots are limited', join: 'Join the waitlist', later: 'Not now', close: 'Close', label: 'Email address', ph: 'Your email'
  };
  if (window.FG_POP) Object.assign(T, window.FG_POP); // regional wording and prices
  const JOINED = 'fg-waitlist-joined', SEEN = 'fg-waitlist-popup-seen';
  const store = (s, k, v) => { try { v === undefined ? 0 : s.setItem(k, v); return s.getItem(k); } catch { return null; } };
  const hello = 'hello@beeworksapps.com';
  const REF_CODE = 'fg-ref-code', REF_BY = 'fg-ref-by', REF_SPOT = 'fg-ref-spot', REF_FRIENDS = 'fg-ref-friends';
  const CODE_RE = /^[A-HJ-NP-Z2-9]{6}$/;
  const track = (name, params) => { try { window.gtag && window.gtag('event', name, params || {}); } catch {} };
  // Arrived through a friend's link? Remember it (first link wins, never your own).
  const incoming = (new URLSearchParams(location.search).get('r') || '').toUpperCase();
  if (CODE_RE.test(incoming) && incoming !== store(localStorage, REF_CODE) && !store(localStorage, REF_BY)) store(localStorage, REF_BY, incoming);
  const newCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = new Uint8Array(6); crypto.getRandomValues(b); return Array.from(b, (x) => A[x % A.length]).join(''); };
  const refLink = (c) => `https://www.beeworksapps.com/filgybapp/${ar ? 'ar/' : ''}?r=${c}`;
  function remember(res) {
    if (!res || !CODE_RE.test(res.code || '')) return false;
    store(localStorage, REF_CODE, res.code);
    if (Number(res.spot) > 0) store(localStorage, REF_SPOT, String(Math.floor(Number(res.spot))));
    store(localStorage, REF_FRIENDS, String(Math.floor(Number(res.friends)) || 0));
    return true;
  }
  function referral() {
    const c = store(localStorage, REF_CODE);
    if (!c || !CODE_RE.test(c) || store(localStorage, 'fg-ref-ok') !== '1') return '';
    const n = Number(store(localStorage, REF_SPOT) || 0), f = Number(store(localStorage, REF_FRIENDS) || 0), url = refLink(c);
    return `<div class="ref-box" data-ref="${c}"><b class="ref-title">${T.refTitle}</b>`
      + `<span class="ref-spot"${n ? '' : ' hidden'}>${n ? T.refSpot(n) : ''}</span>`
      + `<span class="ref-text">${T.refText}</span>`
      + `<span class="ref-friends"${f ? '' : ' hidden'}>${f ? T.refFriends(f) : ''}</span>`
      + `<span class="ref-link"><code>${url.replace('https://www.', '')}</code><button type="button" class="ref-copy">${T.copy}</button></span>`
      + `<span class="ref-actions"><button type="button" class="ref-share">${T.share}</button>`
      + `<a class="ref-wa" href="https://wa.me/?text=${encodeURIComponent(T.shareText + ' ' + url)}" target="_blank" rel="noopener">${T.wa}</a></span></div>`;
  }
  function wireRef(box) {
    const r = box.querySelector('.ref-box'); if (!r) return;
    const url = refLink(r.dataset.ref);
    r.querySelector('.ref-copy').addEventListener('click', (e) => {
      navigator.clipboard?.writeText(url).then(() => { e.target.textContent = T.copied; track('referral_share', { method: 'copy' }); });
    });
    r.querySelector('.ref-share').addEventListener('click', async () => {
      if (navigator.share) { try { await navigator.share({ title: 'FilGyb', text: T.shareText, url }); track('referral_share', { method: 'share' }); } catch {} }
      else { window.open(r.querySelector('.ref-wa').href, '_blank', 'noopener'); track('referral_share', { method: 'whatsapp' }); }
    });
    r.querySelector('.ref-wa').addEventListener('click', () => track('referral_share', { method: 'whatsapp' }));
  }
  const mailto = (email) => `mailto:${hello}?subject=${encodeURIComponent(T.subject)}&body=${encodeURIComponent(T.body(email))}`;

  function panel(form, kind, email) {
    const box = document.createElement('div');
    box.className = 'waitlist-done';
    box.setAttribute('role', 'status');
    if (kind === 'done') {
      box.innerHTML = `<strong>${T.doneTitle}</strong><span>${T.doneText}</span>` + referral()
        + `<span class="waitlist-ig-line">${T.igLine}</span>`
        + `<a class="ig-btn" data-ig="after-join" href="https://www.instagram.com/filgyb/" target="_blank" rel="noopener">`
        + `<span class="ig-glyph" aria-hidden="true"></span>${T.igBtn}</a>`;
    } else {
      box.innerHTML = `<strong>${T.mailTitle}</strong><span>${T.mailText}</span>`
        + `<span class="waitlist-hello"><a href="mailto:${hello}">${hello}</a><button type="button" class="waitlist-copy">${T.copy}</button></span>`
        + `<a class="waitlist-mailbtn" href="${mailto(email)}">${T.mailBtn}</a>`;
      box.querySelector('.waitlist-copy').addEventListener('click', (e) => {
        navigator.clipboard?.writeText(hello).then(() => { e.target.textContent = T.copied; });
      });
    }
    const err = form.nextElementSibling?.classList.contains('waitlist-error') ? form.nextElementSibling : null;
    if (err) err.textContent = '';
    form.replaceWith(box);
    wireRef(box);
    box.focus?.();
  }

  async function submit(form) {
    const input = form.querySelector('input[type=email]');
    const err = form.nextElementSibling?.classList.contains('waitlist-error') ? form.nextElementSibling : null;
    const email = input.value.trim();
    if (!email || !input.checkValidity()) { if (err) err.textContent = T.bad; input.focus(); return; }
    if (form.querySelector('[name=website]')?.value) return; // spam trap
    if (!WAITLIST_URL) { panel(form, 'mail', email); return; }
    const btn = form.querySelector('button'); const label = btn.textContent;
    btn.disabled = true; btn.textContent = T.sending;
    try {
      const code = store(localStorage, REF_CODE) || newCode(), ref = store(localStorage, REF_BY) || '';
      const body = () => new URLSearchParams({ email, lang: ar ? 'ar' : 'en', source: form.dataset.source || 'page', page: location.pathname, code, ref: ref === code ? '' : ref });
      let res = null;
      try {
        res = await (await fetch(WAITLIST_URL, { method: 'POST', body: body() })).json();
      } catch {
        // Reply unreadable: send again the old way (the sheet ignores duplicates), no referral link shown.
        await fetch(WAITLIST_URL, { method: 'POST', mode: 'no-cors', body: body() });
      }
      if (remember(res)) store(localStorage, 'fg-ref-ok', '1');
      if (ref) track('referral_join', { ref });
      store(localStorage, JOINED, '1');
      panel(form, 'done', email);
      document.querySelectorAll('.waitlist-form').forEach((f) => f !== form && panel(f, 'done', email));
    } catch {
      btn.disabled = false; btn.textContent = label;
      panel(form, 'mail', email);
    }
  }

  function wire(form) {
    if (!form.querySelector('[name=website]')) {
      form.insertAdjacentHTML('beforeend', '<input class="waitlist-trap" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">');
    }
    form.addEventListener('submit', (e) => { e.preventDefault(); submit(form); });
  }
  document.querySelectorAll('.waitlist-form').forEach(wire);
  if (store(localStorage, JOINED) === '1') {
    document.querySelectorAll('.waitlist-form').forEach((f) => panel(f, 'done', ''));
    const c = store(localStorage, REF_CODE);
    if (c && store(localStorage, 'fg-ref-ok') === '1') {
      fetch(`${WAITLIST_URL}?code=${c}`).then((r) => r.json()).then((res) => {
        if (!remember(res)) return;
        document.querySelectorAll('.ref-box').forEach((b) => {
          const s = b.querySelector('.ref-spot'), f = b.querySelector('.ref-friends');
          const spot = Math.floor(Number(res.spot)); if (spot > 0) { s.innerHTML = T.refSpot(spot); s.hidden = false; }
          const friends = Math.floor(Number(res.friends)); if (friends > 0) { f.textContent = T.refFriends(friends); f.hidden = false; }
        });
      }).catch(() => {});
    }
    return; // joined: no pop-up
  }

  // ---------- Pop-up: once per visit, after 4 s or once they scroll past the top ----------
  if (!('HTMLDialogElement' in window) || store(sessionStorage, SEEN) === '1' || document.body.hasAttribute('data-no-popup')) return;
  const dlg = document.createElement('dialog');
  dlg.className = 'waitlist-pop';
  dlg.setAttribute('aria-labelledby', 'waitlist-pop-title');
  dlg.innerHTML = `<button type="button" class="waitlist-pop-x" aria-label="${T.close}">✕</button>`
    + `<img src="/filgybapp/assets/filgyb-icon-256.png" width="76" height="76" alt="">`
    + `<h2 id="waitlist-pop-title">${T.popTitle}<br><span>${T.popAccent}</span></h2><p class="waitlist-pop-was">${T.popWas}</p><p>${T.popText}</p>`
    + `<span class="waitlist-pop-badge"><i></i>${T.popBadge}</span>`
    + `<form class="waitlist-form" data-source="popup" novalidate><label class="sr-only" for="waitlist-pop-email">${T.label}</label>`
    + `<input id="waitlist-pop-email" type="email" name="email" autocomplete="email" inputmode="email" required placeholder="${T.ph}"><button type="submit">${T.join}</button></form>`
    + `<p class="waitlist-error" role="alert" aria-live="polite"></p><button type="button" class="waitlist-pop-later">${T.later}</button>`;
  document.body.appendChild(dlg);
  wire(dlg.querySelector('.waitlist-form'));
  const close = () => { dlg.classList.add('closing'); setTimeout(() => { dlg.close(); dlg.classList.remove('closing'); }, 220); };
  dlg.querySelector('.waitlist-pop-x').addEventListener('click', close);
  dlg.querySelector('.waitlist-pop-later').addEventListener('click', close);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  let shown = false;
  const show = () => {
    if (shown || store(localStorage, JOINED) === '1') return;
    shown = true; store(sessionStorage, SEEN, '1');
    removeEventListener('scroll', onScroll);
    dlg.showModal();
    dlg.querySelector('input[type=email]').focus({ preventScroll: true });
  };
  const onScroll = () => { if (scrollY > innerHeight * 0.6) show(); };
  addEventListener('scroll', onScroll, { passive: true });
  setTimeout(show, 4000);
});
