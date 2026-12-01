// Egypt InstaPay page (1 Dec 2026). Switched OFF: no address and no endpoint yet.
// To switch on later: set INSTAPAY_ADDRESS and INSTAPAY_URL (owner's Google Apps Script web app),
// and set EG.instapay = true in regional-prices.js. The owner checks every payment by hand.
const INSTAPAY_ADDRESS = '';
const INSTAPAY_URL = '';

document.addEventListener('DOMContentLoaded', () => {
  const ar = document.documentElement.lang === 'ar';
  const T = ar ? {
    soon: 'يُضاف عنوان InstaPay قريبًا', copy: 'نسخ', copied: 'تم النسخ', pick: 'اختر الصورة', change: 'تغيير الصورة',
    badEmail: 'اكتب البريد الإلكتروني الذي ستسجّل به.', badFile: 'أرفق صورة إيصال InstaPay (حتى 8 ميجابايت).',
    off: 'هذه الصفحة غير مفعّلة بعد. لا ترسل أي مبلغ الآن.', sending: 'جارٍ الإرسال…',
    doneT: 'وصلنا إيصالك ✓', doneP: (ref) => `نراجع التحويل ونفعّل اشتراكك خلال 12 ساعة. رقمك المرجعي: ${ref}. تصلك رسالة على بريدك عند التفعيل.`,
    fail: 'تعذّر الإرسال. حاول مرة أخرى أو راسل support@beeworksapps.com.'
  } : {
    soon: 'InstaPay address coming soon', copy: 'Copy', copied: 'Copied', pick: 'Choose screenshot', change: 'Change screenshot',
    badEmail: 'Enter the email you’ll sign in with.', badFile: 'Attach your InstaPay screenshot (up to 8 MB).',
    off: 'This page isn’t switched on yet. Please don’t send any money now.', sending: 'Sending…',
    doneT: 'We’ve got your proof ✓', doneP: (ref) => `We’ll check the transfer and activate your subscription within 12 hours. Your reference: ${ref}. You’ll get an email when it’s active.`,
    fail: 'Couldn’t send. Try again or email support@beeworksapps.com.'
  };
  const on = !!(INSTAPAY_ADDRESS && INSTAPAY_URL && window.FG_REGION?.prices?.EG?.instapay);
  document.querySelector('.ip-off')?.toggleAttribute('hidden', on);

  // Personal reference for the InstaPay note, kept for this visit.
  let ref = sessionStorage.getItem('fg-ip-ref');
  if (!ref) {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', a = new Uint32Array(4); crypto.getRandomValues(a);
    ref = 'FG-' + [...a].map((n) => abc[n % abc.length]).join('');
    sessionStorage.setItem('fg-ip-ref', ref);
  }
  document.querySelector('[data-ip=ref]').textContent = ref;
  document.querySelector('[data-ip=address]').textContent = INSTAPAY_ADDRESS || T.soon;

  const amountEl = document.querySelector('[data-ip=amount]');
  const sync = () => { const p = document.querySelector('input[name=plan]:checked'); amountEl.textContent = p ? p.dataset.amount : ''; };
  document.querySelectorAll('input[name=plan]').forEach((i) => i.addEventListener('change', sync)); sync();

  document.querySelectorAll('.ip-copy').forEach((b) => b.addEventListener('click', () => {
    const v = document.querySelector(`[data-ip=${b.dataset.copy}]`).textContent;
    if (b.dataset.copy === 'address' && !INSTAPAY_ADDRESS) return;
    navigator.clipboard?.writeText(v).then(() => { b.textContent = T.copied; setTimeout(() => { b.textContent = T.copy; }, 1500); });
  }));

  const file = document.querySelector('#ip-proof'), drop = document.querySelector('.ip-drop'), preview = drop.querySelector('img'), dropText = drop.querySelector('span');
  file.addEventListener('change', () => {
    const f = file.files[0]; if (!f) return;
    preview.src = URL.createObjectURL(f); preview.hidden = false; dropText.textContent = T.change;
  });

  const form = document.querySelector('.ip-form'), msg = document.querySelector('.ip-msg'), btn = form.querySelector('.ip-submit');
  if (!on) btn.disabled = true;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.querySelector('input[type=email]'), f = file.files[0];
    msg.classList.add('err');
    if (!on) { msg.textContent = T.off; return; }
    if (!email.value.trim() || !email.checkValidity()) { msg.textContent = T.badEmail; email.focus(); return; }
    if (!f || !/^image\//.test(f.type) || f.size > 8 * 1024 * 1024) { msg.textContent = T.badFile; return; }
    msg.classList.remove('err'); msg.textContent = T.sending; btn.disabled = true;
    try {
      const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(f); });
      const plan = document.querySelector('input[name=plan]:checked');
      await fetch(INSTAPAY_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({
        kind: 'instapay', email: email.value.trim(), plan: plan.value, amount: plan.dataset.amount, reference: ref,
        lang: ar ? 'ar' : 'en', file: data, fileType: f.type, fileName: f.name }) });
      form.outerHTML = `<div class="ip-done" role="status"><strong>${T.doneT}</strong><span>${T.doneP(ref)}</span></div>`;
      sessionStorage.removeItem('fg-ip-ref');
    } catch { msg.classList.add('err'); msg.textContent = T.fail; btn.disabled = false; }
  });
});
