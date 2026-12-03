// FilGyb regional prices (4 Dec 2026, copied from App Store Connect). Picks the visitor's region from the phone's time zone
// (nothing is sent anywhere), lets them change it, and fills every price on the page.
// Edit prices here only. The 1-week free trial is on the yearly plan only.
// founding = year-one price with the waitlist offer code (first 500); null = no founding offer there.
(() => {
  const R = {
    SA: { cur: 'SAR', ar: 'ريال', en: 'Saudi Arabia', arName: 'السعودية', founding: 99.99, was: 199.99, annual: 199.99, monthly: 19.99 },
    EG: { cur: 'EGP', ar: 'جنيه', en: 'Egypt', arName: 'مصر', founding: 899.99, was: 1299.99, annual: 1299.99, monthly: 149.99, instapay: false },
    AE: { cur: 'AED', ar: 'درهم', en: 'United Arab Emirates', arName: 'الإمارات', founding: 99.99, was: 199.99, annual: 199.99, monthly: 19.99 },
    QA: { cur: 'QAR', ar: 'ريال قطري', en: 'Qatar', arName: 'قطر', founding: 99.99, was: 199.99, annual: 199.99, monthly: 19.99 },
    KW: { cur: 'USD', ar: 'دولار', en: 'Kuwait', arName: 'الكويت', founding: null, annual: 49.99, monthly: 4.99 },
    BH: { cur: 'USD', ar: 'دولار', en: 'Bahrain', arName: 'البحرين', founding: null, annual: 49.99, monthly: 4.99 },
    OM: { cur: 'USD', ar: 'دولار', en: 'Oman', arName: 'عُمان', founding: null, annual: 49.99, monthly: 4.99 },
    US: { cur: 'USD', ar: 'دولار', en: 'Other countries', arName: 'دول أخرى', founding: null, annual: 49.99, monthly: 4.99 },
  };
  // The founding list closed at launch (owner, 4 Dec 2026): show regular prices only.
  // Founding amounts stay above for the offer codes sent to people already on the list.
  const LIST_OPEN = false;
  const ZONES = { 'Asia/Riyadh': 'SA', 'Africa/Cairo': 'EG', 'Asia/Dubai': 'AE', 'Asia/Qatar': 'QA', 'Asia/Kuwait': 'KW', 'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM' };
  const KEY = 'fg-region';
  const ar = document.documentElement.lang === 'ar';
  let saved = null; try { saved = localStorage.getItem(KEY); } catch {}
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
  let code = (saved && R[saved]) ? saved : (ZONES[tz] || (ar ? 'SA' : 'US'));
  // Arabic page with an unknown zone still shows SAR (most Arabic visitors are in Saudi Arabia).

  const fmt = (r, v) => {
    const n = Number(v).toLocaleString('en-US', { minimumFractionDigits: r.dp === 3 ? 3 : (Number.isInteger(v) ? 0 : 2), maximumFractionDigits: r.dp || 2 });
    const a = r.approx ? '≈ ' : '';
    return ar ? `${a}${n} ${r.ar}` : `${a}${r.cur} ${n}`;
  };
  const T = ar ? {
    offerF: (r) => `أول 500 في القائمة: السنة الأولى بـ <strong class="price-new">${fmt(r, r.founding)}</strong> بدل <s class="price-old">${fmt(r, r.was)}</s>.`,
    offerS: (r) => `FilGyb Pro: <strong class="price-new">${fmt(r, r.annual)}</strong> سنويًا (مع أسبوع تجربة مجانية) أو ${fmt(r, r.monthly)} شهريًا.`,
    hF: 'احصل على سعر المؤسسين<br><span class="accent">بثلاث خطوات.</span>', hS: 'ابدأ مع FilGyb<br><span class="accent">بثلاث خطوات.</span>',
    eyeF: 'الأعضاء المؤسسون', eyeS: 'متوفر الآن',
    ringF: 'مكان للمؤسسين فقط', ringS: 'أيام تجربة مجانية',
    s2F: 'نرسل كود شخصي لأول 500 في القائمة بالإيميل.', s2S: 'نرسل لك نصائح وكل جديد في FilGyb، بدون إزعاج.',
    s3hF: 'استخدمه في App Store', s3hS: 'ابدأ أسبوعك المجاني', s3pF: 'السنة الأولى من FilGyb Pro:', s3pS: 'بعدها FilGyb Pro:',
    tagS: (r) => `<strong class="price-new">${fmt(r, r.annual)}</strong><span class="f500-per">سنويًا · ${fmt(r, r.monthly)} شهريًا</span>`,
    faq: (r) => r.founding ? ` الأسعار في ${r.arName}: ${fmt(r, r.annual)} سنويًا أو ${fmt(r, r.monthly)} شهريًا، والسنة الأولى للمؤسسين ${fmt(r, r.founding)}.` : ` الأسعار: ${fmt(r, r.annual)} سنويًا أو ${fmt(r, r.monthly)} شهريًا.`,
    popTF: 'كن من أول 500.', popTS: 'خلك على اطلاع.', popAF: (r) => `السنة الأولى بـ <b class="price-new">${fmt(r, r.founding)}</b>.`, popAS: () => 'أسبوع تجربة مجانية على الخطة السنوية.',
    popWF: (r) => `بدل <s class="price-old">${fmt(r, r.was)}</s>`, popWS: (r) => `${fmt(r, r.annual)} سنويًا · ${fmt(r, r.monthly)} شهريًا`,
    popTextF: 'انضم لقائمة FilGyb. نرسل لك كود المؤسسين بالإيميل.', popTextS: 'انضم لقائمة FilGyb لنصائح وكل جديد.',
    badgeF: 'أماكن المؤسسين محدودة', badgeS: 'FilGyb متوفر على App Store',
    btnF: 'أرسلوا لي الكود', btnS: 'خلني على اطلاع',
    final: 'السعر النهائي يظهر في App Store.', approx: 'تقريبي من سعر الريال.', label: 'الأسعار لـ',
  } : {
    offerF: (r) => `First 500 on the list get year one for <strong class="price-new">${fmt(r, r.founding)}</strong> instead of <s class="price-old">${fmt(r, r.was)}</s>.`,
    offerS: (r) => `FilGyb Pro: <strong class="price-new">${fmt(r, r.annual)}</strong> a year (with a 1-week free trial) or ${fmt(r, r.monthly)} a month.`,
    hF: 'Get your founding price<br><span class="accent">in 3 steps.</span>', hS: 'Get started with FilGyb<br><span class="accent">in 3 steps.</span>',
    eyeF: 'FOUNDING MEMBERS', eyeS: 'AVAILABLE NOW',
    ringF: 'founding spots in total', ringS: 'days free trial',
    s2F: 'We email the first 500 on the list a personal code.', s2S: 'We email you tips and what’s new. No spam.',
    s3hF: 'Redeem it in the App Store', s3hS: 'Start your free week', s3pF: 'Year one of FilGyb Pro:', s3pS: 'Then FilGyb Pro:',
    tagS: (r) => `<strong class="price-new">${fmt(r, r.annual)}</strong><span class="f500-per">a year · ${fmt(r, r.monthly)} a month</span>`,
    faq: (r) => r.founding ? ` Prices in ${r.en}: ${fmt(r, r.annual)} a year or ${fmt(r, r.monthly)} a month; founding members pay ${fmt(r, r.founding)} for year one.` : ` Prices: ${fmt(r, r.annual)} a year or ${fmt(r, r.monthly)} a month.`,
    popTF: 'Be one of the first 500.', popTS: 'Stay in the loop.', popAF: (r) => `Year one for <b class="price-new">${fmt(r, r.founding)}</b>.`, popAS: () => '1-week free trial on the yearly plan.',
    popWF: (r) => `Instead of <s class="price-old">${fmt(r, r.was)}</s>`, popWS: (r) => `${fmt(r, r.annual)} a year · ${fmt(r, r.monthly)} a month`,
    popTextF: 'Join the FilGyb list. We email your founding-member code.', popTextS: 'Join the FilGyb list for tips and what’s new.',
    badgeF: 'Founding spots are limited', badgeS: 'FilGyb is on the App Store',
    btnF: 'Get my code', btnS: 'Keep me posted',
    final: 'Final price shown in the App Store.', approx: 'Approximate, converted from SAR.', label: 'Prices for',
  };

  // The pop-up (waitlist.js) reads these when it builds itself.
  window.FG_POP = (() => { const r = R[code], f = LIST_OPEN && !!r.founding; return {
    popTitle: f ? T.popTF : T.popTS, popAccent: f ? T.popAF(r) : T.popAS(r), popWas: f ? T.popWF(r) : T.popWS(r),
    popText: f ? T.popTextF : T.popTextS, popBadge: f ? T.badgeF : T.badgeS }; })();

  function apply(c) {
    code = c; const r = R[c], f = LIST_OPEN && !!r.founding;
    const set = (sel, html) => document.querySelectorAll(sel).forEach((el) => { el.innerHTML = html; });
    set('.waitlist-offer', f ? T.offerF(r) : T.offerS(r));
    const ring = document.querySelector('.f500-count');
    if (ring) { const b = ring.querySelector('b'); b.dataset.target = f ? '500' : '7'; b.textContent = b.dataset.target; ring.querySelector('span').textContent = f ? T.ringF : T.ringS; }
    const steps = document.querySelectorAll('.f500-step');
    if (steps[1]) steps[1].querySelector('p').textContent = f ? T.s2F : T.s2S;
    if (steps[2]) {
      steps[2].querySelector('h3').textContent = f ? T.s3hF : T.s3hS;
      steps[2].querySelector('p').textContent = f ? T.s3pF : T.s3pS;
      const tag = steps[2].querySelector('.f500-tag');
      if (tag) tag.innerHTML = f ? `<s class="price-old">${fmt(r, r.was)}</s><strong class="price-new">${fmt(r, r.founding)}</strong>` : T.tagS(r);
    }
    document.querySelectorAll('#launch .waitlist-form button[type=submit]').forEach((b) => { b.textContent = f ? T.btnF : T.btnS; });
    document.querySelectorAll('[data-price-faq]').forEach((el) => { el.textContent = T.faq(r); });
    document.querySelectorAll('.fg-price-note').forEach((el) => { el.textContent = (r.approx ? T.approx + ' ' : '') + T.final; });
    document.querySelectorAll('.fg-region select').forEach((s) => { s.value = c; });
    const pop = document.querySelector('dialog.waitlist-pop');
    if (pop) {
      const P = { popTitle: f ? T.popTF : T.popTS, popAccent: f ? T.popAF(r) : T.popAS(r), popWas: f ? T.popWF(r) : T.popWS(r), popText: f ? T.popTextF : T.popTextS, popBadge: f ? T.badgeF : T.badgeS };
      window.FG_POP = P;
      const h = pop.querySelector('h2'); if (h) h.innerHTML = `${P.popTitle}<br><span>${P.popAccent}</span>`;
      const w = pop.querySelector('.waitlist-pop-was'); if (w) w.innerHTML = P.popWas;
      const t = w && w.nextElementSibling; if (t) t.textContent = P.popText;
      const bd = pop.querySelector('.waitlist-pop-badge'); if (bd) bd.innerHTML = `<i></i>${P.popBadge}`;
    }
  }

  function switcher() {
    const offer = document.querySelector('.launch-copy .waitlist-offer');
    if (!offer || document.querySelector('.fg-region')) return;
    const box = document.createElement('div');
    box.className = 'fg-region';
    const opts = Object.entries(R).map(([k, r]) => `<option value="${k}">${ar ? r.arName : r.en} · ${r.cur}</option>`).join('');
    box.innerHTML = `<label><span>${T.label}</span> <select aria-label="${T.label}">${opts}</select></label><span class="fg-price-note"></span>`;
    offer.insertAdjacentElement('afterend', box);
    box.querySelector('select').addEventListener('change', (e) => {
      try { localStorage.setItem(KEY, e.target.value); } catch {}
      apply(e.target.value);
    });
  }

  document.addEventListener('DOMContentLoaded', () => { switcher(); apply(code); });
  window.FG_REGION = { get code() { return code; }, prices: R, apply };
})();
