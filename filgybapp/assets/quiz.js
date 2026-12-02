// FilGyb "What's your money type?" quiz (v3, 2 Dec 2026).
// Answers stay in the browser. Before the result, the person gives their Instagram or Snapchat username;
// only that username, the platform, the result type, the language and a friend's referral code (if any) are sent
// to BeeWorks' Google Sheet. The result is shared as a 6-second Story video (falls back to a still image).
// GA events: quiz_start, quiz_handle, quiz_complete, quiz_share.
document.addEventListener('DOMContentLoaded', () => {
  const root = document.querySelector('[data-quiz]');
  if (!root) return;
  const ar = document.documentElement.lang === 'ar';
  const SHEET = 'https://script.google.com/macros/s/AKfycbwR8-JiI2u5WfIdG-1fW6y0t3-ET_gspsZ3LecPFbLMQoLcx2C32qvlPX0IG4M5BwYP4A/exec';
  const track = (n, p) => { try { window.gtag && window.gtag('event', n, p || {}); } catch {} };
  const store = (k, v) => { try { if (v !== undefined) localStorage.setItem(k, v); return localStorage.getItem(k); } catch { return null; } };
  const PAGE = `https://www.beeworksapps.com/filgybapp/${ar ? 'ar/' : ''}money-type/`;

  // [name, tagline, superpower, watch out, how FilGyb helps, joke line 1, joke line 2]
  const TYPES = {
    weekend: { emoji: '💸', c: ['#ff5f8f', '#7b2cbf'],
      en: ['The Weekend Spender', 'Payday hero, day-20 survivor.', 'You enjoy your money', 'The month’s end sneaks up', 'Set a monthly budget in FilGyb and see what’s left at a glance, so the fun lasts all month, not just week one.', 'When the salary lands…', '…and flies away by day 5 🛫'],
      sa: ['المنفق الويكندي', 'بطل يوم الراتب، وناجي يوم 20.', 'تعرف تستمتع بفلوسك', 'آخر الشهر يجيك فجأة', 'حط ميزانية شهرية في FilGyb وشوف الباقي بنظرة، عشان المتعة تكمل الشهر كله مو بس أول أسبوع.', 'لما الراتب ينزل…', '…ويطير قبل يوم 5 🛫'],
      eg: ['المصروف الطيّار', 'أول الشهر ملك، وآخره على الله.', 'بتعرف تتبسط بفلوسك', 'آخر الشهر بيفاجئك', 'اعمل ميزانية شهرية في FilGyb وشوف الباقي بنظرة، عشان الفسحة تكمل الشهر كله.', 'لما المرتب ينزل…', '…ويطير قبل يوم 5 🛫'] },
    saver: { emoji: '🐢', c: ['#2dd4bf', '#0b5e57'],
      en: ['The Silent Saver', 'Saves quietly. Checks rarely.', 'Patience', 'Not knowing how far you’ve come', 'See all your accounts and your total wealth in one place in FilGyb, and watch your savings grow.', 'Saving quietly…', '…so quietly I forgot how much 🤫'],
      sa: ['المدّخر الصامت', 'يدّخر بصمت، ونادرًا يشيّك.', 'الصبر', 'ما تدري وين وصلت', 'شوف حساباتك كلها وثروتك في مكان واحد في FilGyb، وتابع مدخراتك وهي تكبر.', 'أدّخر بصمت…', '…لدرجة نسيت كم 🤫'],
      eg: ['المحوّش الساكت', 'بيحوّش في صمت، ونادرًا بيبص.', 'الصبر', 'مش عارف وصلت لفين', 'شوف حساباتك كلها وثروتك في مكان واحد في FilGyb، وتابع تحويشتك وهي بتكبر.', 'بحوّش في صمت…', '…لدرجة نسيت قد إيه 🤫'] },
    boss: { emoji: '📊', c: ['#4ade80', '#14532d'],
      en: ['The Spreadsheet Boss', 'Every riyal tracked… in four different apps.', 'Discipline', 'Too many places to check', 'Bring it all into one app: spending, payments, budgets and wealth, together in FilGyb.', 'I have a spreadsheet…', '…for my spreadsheets 📁'],
      sa: ['زعيم الجداول', 'كل ريال متسجّل… في أربع تطبيقات.', 'الانضباط', 'أماكن كثيرة تشيّك فيها', 'اجمعها كلها في تطبيق واحد: المصاريف والدفعات والميزانيات والثروة، كلها في FilGyb.', 'عندي جدول…', '…للجداول 📁'],
      eg: ['ملك الإكسل', 'كل جنيه متسجّل… في أربع أبلكيشنز.', 'الالتزام', 'حاجات كتير لازم تتابعها', 'لم كل حاجة في أبلكيشن واحد: المصاريف والأقساط والميزانيات والثروة، كلها في FilGyb.', 'عندي شيت…', '…للشيتات 📁'] },
    generous: { emoji: '🎁', c: ['#fbbf24', '#b4380b'],
      en: ['The Generous One', 'Pays for everyone. Forgets their own budget.', 'A big heart', 'Money lent and never tracked', 'Track who owes you, and who you owe, in FilGyb, so kindness never turns into confusion.', 'Dinner’s on me…', '…instant noodles at home after 🍜'],
      sa: ['الكريم', 'يعزم الكل، وينسى ميزانيته.', 'قلب كبير', 'سلف ما تنسجّل', 'سجّل مين عليه لك فلوس ومين لك عليه في FilGyb، عشان الكرم ما يصير لخبطة.', 'أعزم الكل…', '…وأتعشى أندومي 🍜'],
      eg: ['الكريم', 'بيعزم الكل، وينسى ميزانيته.', 'قلب كبير', 'سلف مش متسجلة', 'سجّل مين ليك عنده فلوس ومين عليك في FilGyb، عشان الكرم ميبقاش لخبطة.', 'أنا اللي هدفع…', '…وأتعشى إندومي 🍜'] },
    ostrich: { emoji: '🙈', c: ['#60a5fa', '#1e2a78'],
      en: ['The Ostrich', 'Doesn’t open the bank app after the 15th.', 'Staying calm', 'Surprises on the statement', 'FilGyb makes checking your money calm and clear: one look, no stress.', 'The bank app?', 'Never heard of it 🙈'],
      sa: ['النعامة', 'ما يفتح تطبيق البنك بعد يوم 15.', 'الهدوء', 'مفاجآت كشف الحساب', 'FilGyb يخلّي متابعة فلوسك هادية وواضحة: نظرة وحدة، بدون توتر.', 'تطبيق البنك؟', 'ما أعرفه 🙈'],
      eg: ['النعامة', 'مبيفتحش أبلكيشن البنك بعد يوم 15.', 'الهدوء', 'مفاجآت كشف الحساب', 'FilGyb بيخلّي متابعة فلوسك هادية وواضحة: بصة واحدة، من غير توتر.', 'أبلكيشن البنك؟', 'معرفوش 🙈'] },
    dreamer: { emoji: '🚀', c: ['#fb923c', '#be185d'],
      en: ['The Big Dreamer', 'Big plans. Flexible budget.', 'Vision', 'Plans without numbers', 'Plan payments ahead in FilGyb and see how close you are to the big goal.', 'A 5-year plan…', '…on a 5-day budget 🚀'],
      sa: ['الحالم الكبير', 'خطط كبيرة، وميزانية مرنة.', 'الرؤية', 'خطط بدون أرقام', 'خطّط دفعاتك مقدمًا في FilGyb وشوف كم باقي لك على هدفك الكبير.', 'خطة 5 سنين…', '…بميزانية 5 أيام 🚀'],
      eg: ['الحالم الكبير', 'أحلام كبيرة، وميزانية مرنة.', 'الرؤية', 'أحلام من غير أرقام', 'خطّط أقساطك بدري في FilGyb وشوف فاضلك قد إيه على حلمك الكبير.', 'خطة 5 سنين…', '…بميزانية 5 أيام 🚀'] },
    mix: { emoji: '🤯', c: ['#a78bfa', '#4c1d95'],
      en: ['The Money Mix', 'A bit of every type… depending on the day.', 'Flexibility', 'No clear plan', 'FilGyb puts spending, payments, budgets and wealth in one place, so whichever type you are today, you see the whole picture.', 'Every day…', '…a different money type 🤯'],
      sa: ['المزيج المالي', 'شوية من كل نوع… حسب اليوم.', 'المرونة', 'ما فيه خطة واضحة', 'FilGyb يجمع المصاريف والدفعات والميزانيات والثروة في مكان واحد، فأيًا كان نوعك اليوم، تشوف الصورة كاملة.', 'كل يوم…', '…بنوع 🤯'],
      eg: ['الخلطة المالية', 'شوية من كل نوع… على حسب اليوم.', 'المرونة', 'مفيش خطة واضحة', 'FilGyb بيجمع المصاريف والأقساط والميزانيات والثروة في مكان واحد، فمهما كان نوعك النهارده، هتشوف الصورة كاملة.', 'كل يوم…', '…بنوع شكل 🤯'] },
  };
  // Questions from real money life. Each option maps to one type; "All of the above" is added to every question.
  const QS = {
    en: [
      ['Salary just landed. The first hour?', [['Ordered delivery before the bank text arrived 🍔', 'weekend'], ['Paid my share of the family savings circle, rest to savings', 'saver'], ['Paid every “split in 4” instalment, by the sheet', 'boss'], ['Didn’t open the bank app… keeping it a surprise', 'ostrich']]],
      ['A friend says “dinner’s on me tonight”', [['I pay for them and the whole table', 'generous'], ['I check they really mean it', 'boss'], ['I order the cheapest thing on the menu', 'saver'], ['I order everything, they said it’s on them 😄', 'weekend']]],
      ['Eid money just arrived 💵', [['Straight into gold or an investment', 'dreamer'], ['Gifts for the little ones', 'generous'], ['Gone before the afternoon', 'weekend'], ['No idea where it went', 'ostrich']]],
      ['The new phone is out', [['12 monthly instalments, why not', 'weekend'], ['I wait for the price to drop', 'saver'], ['I work out the monthly cost first', 'boss'], ['After I reach my big goal', 'dreamer']]],
      ['Day 20 of the month, you open the bank app', [['Closed it fast 🙈', 'ostrich'], ['Same number as my spreadsheet', 'boss'], ['Shocked… where did it go?', 'weekend'], ['Half of it is lent to friends', 'generous']]],
      ['Your dream in 5 years?', [['My own business', 'dreamer'], ['A home without a loan', 'saver'], ['Every riyal has its place', 'boss'], ['My family comfortable', 'generous']]],
    ],
    sa: [
      ['نزل الراتب… أول ساعة؟', [['طلبت من تطبيق التوصيل قبل لا يوصل الإشعار 🍔', 'weekend'], ['حوّلت نصيبي في الجمعية والباقي للادخار', 'saver'], ['دفعت أقساط "قسّمها على 4" كلها بجدول', 'boss'], ['ما فتحت تطبيق البنك… خلّه مفاجأة', 'ostrich']]],
      ['صاحبك يقول "عليّ العشا الليلة"', [['أدفع عنه وعن الطاولة كلها', 'generous'], ['أتأكد إنه فعلًا عليه', 'boss'], ['أطلب أرخص شي بالمنيو', 'saver'], ['أطلب كل شي، هو قال عليه 😄', 'weekend']]],
      ['العيدية وصلت 💵', [['تروح للذهب أو للاستثمار', 'dreamer'], ['أشتري هدايا للصغار', 'generous'], ['تختفي قبل العصر', 'weekend'], ['ما أدري وين راحت', 'ostrich']]],
      ['جوال جديد نزل', [['أقسّطه 12 شهر، عادي', 'weekend'], ['أنتظر ينزل سعره', 'saver'], ['أحسب كم يطلع بالشهر قبل', 'boss'], ['بعد ما أخلّص هدفي الكبير', 'dreamer']]],
      ['يوم 20 بالشهر، فتحت تطبيق البنك', [['قفلته بسرعة 🙈', 'ostrich'], ['نفس الرقم اللي في جدولي', 'boss'], ['مصدوم… وين راحت؟', 'weekend'], ['نصه سلفة عند ربعي', 'generous']]],
      ['حلمك بعد 5 سنين؟', [['مشروعي الخاص', 'dreamer'], ['بيت بدون قرض', 'saver'], ['كل ريال له خانة', 'boss'], ['أهلي مرتاحين', 'generous']]],
    ],
    eg: [
      ['المرتب نزل… أول ساعة؟', [['طلبت دليفري قبل ما رسالة البنك توصل 🍔', 'weekend'], ['دفعت سهمي في الجمعية والباقي تحويش', 'saver'], ['دفعت كل الأقساط بالشيت', 'boss'], ['مفتحتش أبلكيشن البنك… خليها مفاجأة', 'ostrich']]],
      ['صاحبك قال "العشا عليّا النهارده"', [['أدفع عنه وعن الترابيزة كلها', 'generous'], ['أتأكد إنه بيتكلم بجد', 'boss'], ['أطلب أرخص حاجة في المنيو', 'saver'], ['أطلب كل حاجة، هو اللي قال 😄', 'weekend']]],
      ['العيدية وصلت 💵', [['تروح دهب أو استثمار', 'dreamer'], ['أجيب هدايا للعيال', 'generous'], ['بتختفي قبل العصر', 'weekend'], ['معرفش راحت فين', 'ostrich']]],
      ['موبايل جديد نزل', [['أقسّطه على 12 شهر، عادي', 'weekend'], ['أستنى سعره ينزل', 'saver'], ['أحسب القسط الشهري الأول', 'boss'], ['بعد ما أخلّص حلمي الكبير', 'dreamer']]],
      ['يوم 20 في الشهر، فتحت أبلكيشن البنك', [['قفلته بسرعة 🙈', 'ostrich'], ['نفس الرقم اللي في الشيت', 'boss'], ['اتصدمت… راحت فين؟', 'weekend'], ['نصها سلف عند صحابي', 'generous']]],
      ['حلمك بعد 5 سنين؟', [['مشروعي الخاص', 'dreamer'], ['شقة من غير قرض', 'saver'], ['كل جنيه ليه مكان', 'boss'], ['أهلي مرتاحين', 'generous']]],
    ],
  };
  let dialect = ar ? (store('fg-quiz-dialect') === 'eg' ? 'eg' : 'sa') : 'en';
  const L = (t) => TYPES[t][dialect];
  const T = ar ? {
    of: (i, n) => `السؤال ${i} من ${n}`, my: 'نوعي المالي', share: 'شارك الفيديو', shareImg: 'شارك بطاقتك', save: 'احفظ',
    making: 'نجهّز فيديو الستوري…', videoNote: 'فيديو 6 ثواني بمقاس الستوري، جاهز لإنستغرام وسناب وواتساب.', yours: 'وأنت، وش نوعك؟ اختبار 30 ثانية', follow: 'تابع @filgyb',
    shareText: (n) => `طلعت «${n}» في اختبار FilGyb للنوع المالي 😄 وأنت وش نوعك؟ تابعوا @filgyb`,
    friend: (n) => `صديقك طلع «${n}». وأنت؟`, all: 'كل اللي فوق 😅',
    badHandle: 'اكتب اسم المستخدم بشكل صحيح (حروف إنجليزية وأرقام و . أو _).',
  } : {
    of: (i, n) => `Question ${i} of ${n}`, my: 'MY MONEY TYPE', share: 'Share my video', shareImg: 'Share my card', save: 'Save',
    making: 'Making your Story video…', videoNote: 'A 6-second Story video, ready for Instagram, Snapchat and WhatsApp.', yours: 'What’s yours? 30-second quiz', follow: 'Follow @filgyb',
    shareText: (n) => `I’m “${n}” on the FilGyb money-type quiz 😄 What’s yours? Follow @filgyb`,
    friend: (n) => `Your friend got “${n}”. What about you?`, all: 'All of the above 😅',
    badHandle: 'Enter a valid username (English letters, numbers, . or _).',
  };
  const ANIM = { weekend: '1f4b8', saver: '1f422', boss: '1f4ca', generous: '1f381', ostrich: '1f648', dreamer: '1f680', mix: '1f92f' };
  const ALL_TYPE = 'all';
  const $ = (s) => root.querySelector(s);
  const screens = { intro: $('.quiz-intro'), q: $('.quiz-q'), handle: $('.quiz-handle'), result: $('.quiz-result') };
  const show = (k) => { Object.entries(screens).forEach(([n, el]) => { if (el) el.hidden = n !== k; }); root.dataset.step = k; window.scrollTo({ top: root.offsetTop - 20, behavior: 'smooth' }); };

  const friendType = new URLSearchParams(location.search).get('t');
  if (TYPES[friendType]) { const f = $('.quiz-friend'); f.textContent = `${TYPES[friendType].emoji} ${T.friend(L(friendType)[0])}`; f.hidden = false; }

  // Arabic page: Saudi or Egyptian wording.
  const dialectBox = $('.quiz-dialect');
  if (dialectBox) {
    dialectBox.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.dialect === dialect));
      b.addEventListener('click', () => {
        dialect = b.dataset.dialect; store('fg-quiz-dialect', dialect);
        dialectBox.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      });
    });
  }

  let i = 0, score = {}, picks = [], allCount = 0;
  // One answer = 1 point to its type. "All of the above" = a small nudge (0.25) to each of the question's four types,
  // so it can only break ties; three or more of them make you "The Money Mix".
  function tally(type, types) {
    if (type === ALL_TYPE) { allCount += 1; types.forEach((t) => { score[t] = (score[t] || 0) + 0.25; }); }
    else { score[type] = (score[type] || 0) + 1; picks.push(type); }
  }
  function resultType() {
    if (allCount >= 3) return 'mix';
    const max = Math.max(...Object.values(score));
    // Ties go to the type answered most recently; a type with a direct answer always outranks nudges.
    return [...picks].reverse().find((t) => score[t] === max) || picks[picks.length - 1] || 'mix';
  }
  if (/[?&]quiztest\b/.test(location.search)) window.FG_QUIZ_TEST = { tally: (t, ts) => tally(t, ts), result: () => resultType(), reset: () => { score = {}; picks = []; allCount = 0; } };
  const reset = () => { i = 0; score = {}; picks = []; allCount = 0; };
  function ask() {
    const Q = QS[dialect];
    const [q, opts] = Q[i];
    $('.quiz-of').textContent = T.of(i + 1, Q.length);
    $('.quiz-bar i').style.width = `${(i / Q.length) * 100}%`;
    $('.quiz-q h2').textContent = q;
    const box = $('.quiz-opts'); box.innerHTML = '';
    [...opts, [T.all, ALL_TYPE]].forEach(([label, type], k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = type === ALL_TYPE ? 'quiz-opt quiz-opt-all' : 'quiz-opt'; b.style.animationDelay = `${k * 60}ms`;
      b.innerHTML = `<span class="quiz-opt-k" aria-hidden="true">${'ABCDE'[k]}</span><span></span>`;
      b.lastElementChild.textContent = label;
      b.addEventListener('click', () => {
        tally(type, opts.map((o) => o[1])); b.classList.add('picked');
        box.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        setTimeout(() => { i += 1; i < Q.length ? ask() : afterQuestions(); }, 260);
      });
      box.appendChild(b);
    });
    box.querySelector('button').focus({ preventScroll: true });
  }
  $('.quiz-start').addEventListener('click', () => { reset(); track('quiz_start', { dialect }); show('q'); ask(); });
  $('.quiz-again').addEventListener('click', () => { reset(); show('q'); ask(); });

  // ---------- Username before the result ----------
  const RULES = { instagram: /^[A-Za-z0-9._]{1,30}$/, snapchat: /^[A-Za-z][A-Za-z0-9._-]{2,14}$/ };
  let platform = store('fg-quiz-platform') === 'snapchat' ? 'snapchat' : 'instagram';
  const handleForm = $('.quiz-handle form');
  function setPlatform(p) {
    platform = p;
    $('.quiz-handle').querySelectorAll('[data-platform]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.platform === p)));
  }
  $('.quiz-handle')?.querySelectorAll('[data-platform]').forEach((b) => b.addEventListener('click', () => setPlatform(b.dataset.platform)));
  function afterQuestions() {
    $('.quiz-bar i').style.width = '100%';
    const saved = store('fg-quiz-handle');
    if (saved && store('fg-quiz-platform')) { sendHandle(saved, true); finish(); return; } // asked once per phone
    setPlatform(platform);
    show('handle');
    handleForm.querySelector('input').focus({ preventScroll: true });
  }
  handleForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = handleForm.querySelector('input'), err = $('.quiz-handle .quiz-handle-error');
    const handle = input.value.trim().replace(/^@+/, '');
    if (!RULES[platform].test(handle)) { err.textContent = T.badHandle; input.focus(); return; }
    err.textContent = '';
    store('fg-quiz-handle', handle); store('fg-quiz-platform', platform);
    sendHandle(handle, false);
    finish();
  });
  function sendHandle(handle, repeat) {
    const type = resultType();
    const ref = store('fg-ref-by') || '';
    try {
      fetch(SHEET, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({
        kind: 'quiz', platform, handle, type, lang: ar ? 'ar' : 'en', dialect, ref, page: location.pathname, website: '' }) });
    } catch {}
    if (!repeat) track('quiz_handle', { platform, type });
  }

  // ---------- Result ----------
  let image = null, video = null, current = null;
  async function finish() {
    current = resultType();
    const [name, tag, power, watch, tip] = L(current);
    const em = $('.quiz-r-emoji'); em.textContent = TYPES[current].emoji;
    const gif = new Image(); gif.alt = ''; gif.width = 120; gif.height = 120; gif.decoding = 'async';
    gif.src = `https://fonts.gstatic.com/s/e/notoemoji/latest/${ANIM[current]}/512.webp`;
    const shownType = current;
    gif.onload = () => { if (current === shownType && em.isConnected) { em.textContent = ''; em.appendChild(gif); } };
    $('.quiz-r-name').textContent = name;
    $('.quiz-r-tag').textContent = tag;
    $('.quiz-r-power').textContent = power;
    $('.quiz-r-watch').textContent = watch;
    $('.quiz-r-tip').textContent = tip;
    root.style.setProperty('--q1', TYPES[current].c[0]); root.style.setProperty('--q2', TYPES[current].c[1]);
    show('result');
    track('quiz_complete', { type: current, all_of_above: allCount, dialect });
    image = null; video = null;
    const shareBtn = $('.quiz-share'), note = $('.quiz-card-note'), noteText = note.dataset.text || note.textContent;
    note.dataset.text = noteText;
    image = await still(current);
    const preview = $('.quiz-card');
    if (image) { preview.src = URL.createObjectURL(image); preview.alt = `${T.my}: ${name}`; preview.hidden = false; }
    shareBtn.textContent = T.shareImg;
    if (canRecord()) {
      shareBtn.disabled = true; note.textContent = T.making;
      video = await record(current).catch(() => null);
      if (current !== shownType) return;
      shareBtn.disabled = false; note.textContent = noteText;
      if (video) {
        shareBtn.textContent = T.share; note.textContent = T.videoNote;
        const v = $('.quiz-video');
        if (v) { v.src = URL.createObjectURL(video.blob); v.hidden = false; preview.hidden = true; v.play().catch(() => {}); }
      }
    }
  }

  // ---------- Drawing (shared by the still card and every video frame) ----------
  const F = '-apple-system, BlinkMacSystemFont, "Segoe UI", Tahoma, Arial, sans-serif';
  const icon = new Image(); icon.src = '/filgybapp/assets/filgyb-icon-256.png';
  const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  const confetti = Array.from({ length: 70 }, (_, k) => ({ x: Math.random(), y: Math.random(), s: 6 + Math.random() * 10, v: 0.08 + Math.random() * 0.18, r: Math.random() * 6, c: ['#ffd166', '#4ade80', '#60a5fa', '#ffffff', '#ff8fa3'][k % 5] }));
  // t = seconds into the video; t = null draws the still card.
  function frame(x, W, H, type, t) {
    const S = W / 1080, [c1, c2] = TYPES[type].c, d = L(type), [name, tag, , , , joke1, joke2] = d;
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, c1); g.addColorStop(1, c2);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // confetti drifting down
    confetti.forEach((p) => {
      const yy = ((p.y + (t ?? 0) * p.v) % 1) * H;
      x.save(); x.translate(p.x * W, yy); x.rotate(p.r + (t ?? 0) * 2); x.fillStyle = p.c; x.globalAlpha = 0.55;
      x.fillRect(-p.s * S / 2, -p.s * S / 4, p.s * S, p.s * S / 2); x.restore();
    });
    x.textBaseline = 'alphabetic'; x.fillStyle = '#fff';
    // brand row
    if (icon.complete && icon.naturalWidth) { x.save(); rr(x, W / 2 - 150 * S, 110 * S, 96 * S, 96 * S, 24 * S); x.clip(); x.drawImage(icon, W / 2 - 150 * S, 110 * S, 96 * S, 96 * S); x.restore(); }
    x.direction = 'ltr'; x.textAlign = 'left'; x.font = `800 ${56 * S}px ${F}`; x.fillText('FilGyb', W / 2 - 34 * S, 176 * S);
    x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = 'center';
    const still = t === null;
    // meme caption on top (line 1, then line 2 from 1.6 s)
    const meme = still || t >= 1.6 ? joke2 : joke1;
    const pop = still ? 1 : ease((t < 1.6 ? t : t - 1.6) / 0.35);
    x.save(); x.translate(W / 2, 360 * S); x.scale(0.8 + 0.2 * pop, 0.8 + 0.2 * pop); x.globalAlpha = pop;
    x.font = `900 ${74 * S}px ${F}`; x.lineWidth = 12 * S; x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineJoin = 'round';
    wrap(x, still ? `${joke1} ${joke2}` : meme, 0, 0, W - 140 * S, 86 * S, true);
    x.restore();
    // big emoji: drops in, then wobbles
    const drop = still ? 1 : ease(t / 0.6);
    const wob = still ? 0 : Math.sin(t * 6) * 0.12 * (t > 0.6 ? 1 : 0);
    x.save(); x.translate(W / 2, (still ? 820 : 300 + 520 * drop) * S); x.rotate(wob); x.scale(1 + (still ? 0 : Math.sin(t * 9) * 0.04), 1 + (still ? 0 : Math.sin(t * 9) * 0.04));
    x.font = `${300 * S}px ${F}`; x.fillText(TYPES[type].emoji, 0, 100 * S); x.restore();
    // type name + tagline (from 0.8 s)
    const nameIn = still ? 1 : ease((t - 0.8) / 0.4);
    x.globalAlpha = nameIn;
    x.font = `900 ${104 * S}px ${F}`; let y = wrap(x, name, W / 2, (1100 + 40 * (1 - nameIn)) * S, W - 140 * S, 114 * S);
    x.font = `500 ${50 * S}px ${F}`; x.fillStyle = 'rgba(255,255,255,.92)'; wrap(x, tag, W / 2, y + 90 * S, W - 180 * S, 64 * S);
    x.globalAlpha = 1; x.fillStyle = '#fff';
    // call to action (from 4 s in the video; always on the still)
    const cta = still ? 1 : ease((t - 4) / 0.4);
    x.globalAlpha = cta;
    x.fillStyle = 'rgba(0,0,0,.28)'; rr(x, 90 * S, H - 360 * S, W - 180 * S, 250 * S, 40 * S); x.fill();
    x.fillStyle = '#fff'; x.font = `800 ${52 * S}px ${F}`; x.fillText(T.yours, W / 2, H - 270 * S);
    x.font = `700 ${44 * S}px ${F}`; x.fillText(T.follow, W / 2, H - 200 * S);
    x.direction = 'ltr'; x.fillStyle = 'rgba(255,255,255,.85)'; x.font = `600 ${36 * S}px ${F}`;
    x.fillText(`beeworksapps.com/filgybapp/${ar ? 'ar/' : ''}money-type`, W / 2, H - 140 * S);
    x.globalAlpha = 1; x.direction = ar ? 'rtl' : 'ltr';
  }
  async function iconReady() { if (!icon.complete) await Promise.race([new Promise((r) => { icon.onload = icon.onerror = r; }), new Promise((r) => setTimeout(r, 1500))]); }
  async function still(type) {
    await iconReady();
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920;
    const x = cv.getContext('2d'); if (!x) return null;
    frame(x, 1080, 1920, type, null);
    return new Promise((res) => cv.toBlob(res, 'image/png'));
  }
  // ---------- 6-second Story video (MediaRecorder; MP4 on iPhone, WebM elsewhere) ----------
  const MIME = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
  const canRecord = () => typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream && MIME.some((m) => MediaRecorder.isTypeSupported(m))
    && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  async function record(type) {
    await iconReady();
    const W = 720, H = 1280, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    const mime = MIME.find((m) => MediaRecorder.isTypeSupported(m));
    const stream = cv.captureStream(30), rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4_000_000 }), chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise((res) => { rec.onstop = res; });
    const start = performance.now(), LEN = 6;
    frame(x, W, H, type, 0); rec.start(250);
    await new Promise((res) => {
      const tick = () => {
        const t = (performance.now() - start) / 1000;
        frame(x, W, H, type, Math.min(t, LEN));
        if (t < LEN) requestAnimationFrame(tick); else res();
      };
      requestAnimationFrame(tick);
    });
    rec.stop(); await done; stream.getTracks().forEach((tr) => tr.stop());
    const blob = new Blob(chunks, { type: mime.split(';')[0] });
    return blob.size > 20000 ? { blob, ext: mime.includes('mp4') ? 'mp4' : 'webm' } : null;
  }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function wrap(x, text, cx, y, max, lh, outline) {
    const words = text.split(' '); let line = '', lines = [];
    for (const w of words) { const test = line ? `${line} ${w}` : w; if (x.measureText(test).width > max && line) { lines.push(line); line = w; } else line = test; }
    lines.push(line);
    lines.forEach((l, k) => { if (outline) x.strokeText(l, cx, y + k * lh); x.fillText(l, cx, y + k * lh); });
    return y + (lines.length - 1) * lh;
  }

  // ---------- Share and save ----------
  const url = () => `${PAGE}?t=${current}`;
  const files = () => {
    const out = [];
    if (video) out.push(new File([video.blob], `filgyb-money-type-${current}.${video.ext}`, { type: video.blob.type }));
    if (image) out.push(new File([image], `filgyb-money-type-${current}.png`, { type: 'image/png' }));
    return out;
  };
  $('.quiz-share').addEventListener('click', async () => {
    const text = T.shareText(L(current)[0]);
    const [first] = files();
    try {
      if (first && navigator.canShare && navigator.canShare({ files: [first] })) {
        await navigator.share({ files: [first], text: `${text} ${url()}` });
        track('quiz_share', { method: video ? 'video' : 'image', type: current }); return;
      }
      if (navigator.share) { await navigator.share({ title: 'FilGyb', text, url: url() }); track('quiz_share', { method: 'link', type: current }); return; }
    } catch { return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url()}`)}`, '_blank', 'noopener');
    track('quiz_share', { method: 'whatsapp', type: current });
  });
  $('.quiz-save').addEventListener('click', () => {
    const [first] = files(); if (!first) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(first); a.download = first.name;
    document.body.appendChild(a); a.click(); a.remove();
    track('quiz_share', { method: 'save', type: current });
  });
});
