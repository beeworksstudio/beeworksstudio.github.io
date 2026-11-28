// FilGyb waitlist: no server. Opens the visitor's email app with a ready message to hello@beeworksapps.com.
document.addEventListener('DOMContentLoaded', () => {
  const ar = document.documentElement.lang === 'ar';
  const text = ar
    ? { subject: 'قائمة انتظار FilGyb', body: (e) => `أبغى أنضم لقائمة انتظار FilGyb وعرض الأعضاء المؤسسين.\nبريدي: ${e}`, bad: 'اكتب بريدًا إلكترونيًا صحيحًا.' }
    : { subject: 'FilGyb waitlist', body: (e) => `Please add me to the FilGyb waitlist and the founding-member offer.\nMy email: ${e}`, bad: 'Enter a valid email address.' };
  document.querySelectorAll('.waitlist-form').forEach((form) => {
    const input = form.querySelector('input[type=email]');
    const error = form.parentElement.querySelector('.waitlist-error');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const email = input.value.trim();
      if (!input.checkValidity() || !email) {
        if (error) error.textContent = text.bad;
        input.focus();
        return;
      }
      if (error) error.textContent = '';
      window.location.href = 'mailto:hello@beeworksapps.com'
        + '?subject=' + encodeURIComponent(text.subject)
        + '&body=' + encodeURIComponent(text.body(email));
    });
  });
});
