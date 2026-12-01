// FilGyb regional prices (1 Dec 2026). Picks the visitor's region from the phone's time zone
// (nothing is sent anywhere), lets them change it, and fills every price on the page.
// Edit prices here only. GCC values are converted from SAR with the fixed pegs and shown with "≈"
// until the exact App Store prices are copied in.
(() => {
  const R = {
    SA: { cur: 'SAR', ar: 'ريال', en: 'Saudi Arabia', arName: 'السعودية', founding: 99, was: 179.99, annual: 179.99, monthly: 19.99 },
    EG: { cur: 'EGP', ar: 'جنيه', en: 'Egypt', arName: 'مصر', founding: 899.99, was: 1299.99, annual: 1299.99, monthly: 149.99, instapay: false },
    AE: { cur: 'AED', ar: 'درهم', en: 'United Arab Emirates', arName: 'الإمارات', fx: 0.9793 },
    QA: { cur: 'QAR', ar: 'ريال قطري', en: 'Qatar', arName: 'قطر', fx: 0.9707 },
    KW: { cur: 'KWD', ar: 'دينار كويتي', en: 'Kuwait', arName: 'الكويت', fx: 0.0819 },
    BH: { cur: 'BHD', ar: 'دينار بحريني', en: 'Bahrain', arName: 'البحرين', fx: 0.1003 },
    OM: { cur: 'OMR', ar: 'ريال عماني', en: 'Oman', arName: 'عُمان', fx: 0.1025 },
    US: { cur: 'USD', ar: 'دولار', en: 'Other countries', arName: 'دول أخرى', founding: null, annual: 49.99, monthly: 4.99 },
  };
  // GCC: converted from the Saudi prices (approximate until exact App Store prices are copied here).
  for (const k of ['AE', 'QA', 'KW', 'BH', 'OM']) {
    const r = R[k], s = R.SA, d = ['KWD', 'BHD', 'OMR'].includes(r.cur) ? 3 : 2;
    const c = (v) => Math.round(v * r.fx * 10 ** d) / 10 ** d;
    Object.assign(r, { founding: c(s.founding), was: c(s.was), annual: c(s.annual), monthly: c(s.monthly), approx: true, dp: d });
  }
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
    offerF: (r) => `أول 500 مشترك: السنة الأولى بـ <strong class="price-new">${fmt(r, r.founding)}</strong> بدل <s class="price-old">${fmt(r, r.was)}</s>.`,
    offerS: (r) => `FilGyb Pro: <strong class="price-new">${fmt(r, r.annual)}</strong> سنويًا أو ${fmt(r, r.monthly)} شهريًا، مع تجربة مجانية لمدة أسبوع.`,
    hF: 'احجز مكانك كمؤسس<br><span class="accent">بثلاث خطوات.</span>', hS: 'كن أول من يجرّبه<br><span class="accent">بثلاث خطوات.</span>',
    eyeF: 'الأعضاء المؤسسون', eyeS: 'وصول مبكر',
    ringF: 'مكان للمؤسسين فقط', ringS: 'أيام تجربة مجانية',
    s2F: 'أول ما ينزل FilGyb على App Store، أول 500 في القائمة يوصلهم كود شخصي.', s2S: 'نرسل لك أول ما يصير FilGyb متاح على App Store.',
    s3hF: 'استخدم الكود', s3hS: 'ابدأ أسبوعك المجاني', s3pF: 'السنة الأولى من FilGyb Pro:', s3pS: 'بعدها FilGyb Pro:',
    tagS: (r) => `<strong class="price-new">${fmt(r, r.annual)}</strong><span class="f500-per">سنويًا · ${fmt(r, r.monthly)} شهريًا</span>`,
    faq: (r) => r.founding ? ` الأسعار في ${r.arName}: ${fmt(r, r.annual)} سنويًا أو ${fmt(r, r.monthly)} شهريًا، والسنة الأولى للمؤسسين ${fmt(r, r.founding)}.` : ` الأسعار: ${fmt(r, r.annual)} سنويًا أو ${fmt(r, r.monthly)} شهريًا.`,
    popTF: 'كن من أول 500.', popTS: 'كن أول من يعرف.', popAF: (r) => `السنة الأولى بـ <b class="price-new">${fmt(r, r.founding)}</b>.`, popAS: () => 'تجربة مجانية لمدة أسبوع.',
    popWF: (r) => `بدل <s class="price-old">${fmt(r, r.was)}</s>`, popWS: (r) => `${fmt(r, r.annual)} سنويًا · ${fmt(r, r.monthly)} شهريًا`,
    popTextF: 'انضم لقائمة انتظار FilGyb. رسالة وحدة يوم الإطلاق، ومعها كودك.', popTextS: 'انضم لقائمة انتظار FilGyb. نرسل لك رسالة وحدة يوم الإطلاق.',
    badgeF: 'أماكن المؤسسين محدودة', badgeS: 'قائمة الانتظار مفتوحة',
    final: 'السعر النهائي يظهر في App Store.', approx: 'تقريبي من سعر الريال.', label: 'الأسعار لـ',
  } : {
    offerF: (r) => `First 500 get year one for <strong class="price-new">${fmt(r, r.founding)}</strong> instead of <s class="price-old">${fmt(r, r.was)}</s>.`,
    offerS: (r) => `FilGyb Pro: <strong class="price-new">${fmt(r, r.annual)}</strong> a year or ${fmt(r, r.monthly)} a month, with a 1-week free trial.`,
    hF: 'Get your founding spot<br><span class="accent">in 3 steps.</span>', hS: 'Be first on launch day<br><span class="accent">in 3 steps.</span>',
    eyeF: 'FOUNDING MEMBERS', eyeS: 'EARLY ACCESS',
    ringF: 'founding spots in total', ringS: 'days free trial',
    s2F: 'When FilGyb is on the App Store, the first 500 on the list get a personal code.', s2S: 'We email you the moment FilGyb is on the App Store.',
    s3hF: 'Redeem your code', s3hS: 'Start your free week', s3pF: 'Year one of FilGyb Pro:', s3pS: 'Then FilGyb Pro:',
    tagS: (r) => `<strong class="price-new">${fmt(r, r.annual)}</strong><span class="f500-per">a year · ${fmt(r, r.monthly)} a month</span>`,
    faq: (r) => r.founding ? ` Prices in ${r.en}: ${fmt(r, r.annual)} a year or ${fmt(r, r.monthly)} a month; founding members pay ${fmt(r, r.founding)} for year one.` : ` Prices: ${fmt(r, r.annual)} a year or ${fmt(r, r.monthly)} a month.`,
    popTF: 'Be one of the first 500.', popTS: 'Be first to know.', popAF: (r) => `Year one for <b class="price-new">${fmt(r, r.founding)}</b>.`, popAS: () => '1-week free trial.',
    popWF: (r) => `Instead of <s class="price-old">${fmt(r, r.was)}</s>`, popWS: (r) => `${fmt(r, r.annual)} a year · ${fmt(r, r.monthly)} a month`,
    popTextF: 'Join the FilGyb waitlist. One email at launch, with your founding-member code.', popTextS: 'Join the FilGyb waitlist. One email on launch day.',
    badgeF: 'Founding spots are limited', badgeS: 'The waitlist is open',
    final: 'Final price shown in the App Store.', approx: 'Approximate, converted from SAR.', label: 'Prices for',
  };

  // The pop-up (waitlist.js) reads these when it builds itself.
  window.FG_POP = (() => { const r = R[code], f = !!r.founding; return {
    popTitle: f ? T.popTF : T.popTS, popAccent: f ? T.popAF(r) : T.popAS(r), popWas: f ? T.popWF(r) : T.popWS(r),
    popText: f ? T.popTextF : T.popTextS, popBadge: f ? T.badgeF : T.badgeS }; })();

  function apply(c) {
    code = c; const r = R[c], f = !!r.founding;
    const set = (sel, html) => document.querySelectorAll(sel).forEach((el) => { el.innerHTML = html; });
    set('.waitlist-offer', f ? T.offerF(r) : T.offerS(r));
    set('#launch .eyebrow', f ? T.eyeF : T.eyeS);
    set('#launch h2', f ? T.hF : T.hS);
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
