// FilGyb "What's your money type?" quiz (1 Dec 2026). Runs fully in the browser; answers are never sent.
// Makes a 1080×1920 result card for Instagram / Snapchat / WhatsApp Stories. GA events: quiz_start, quiz_complete, quiz_share.
document.addEventListener('DOMContentLoaded', () => {
  const root = document.querySelector('[data-quiz]');
  if (!root) return;
  const ar = document.documentElement.lang === 'ar';
  const track = (n, p) => { try { window.gtag && window.gtag('event', n, p || {}); } catch {} };
  const PAGE = `https://www.beeworksapps.com/filgybapp/${ar ? 'ar/' : ''}money-type/`;

  const TYPES = {
    weekend: { emoji: '🛍️', c: ['#ff5f8f', '#7b2cbf'],
      en: ['The Weekend Spender', 'Salary-day hero, day-20 survivor.', 'You enjoy your money', 'The month’s end sneaks up', 'Set a monthly budget in FilGyb and see what’s left at a glance, so the fun lasts all month, not just week one.'],
      ar: ['المنفق الويكندي', 'بطل يوم الراتب، وناجي يوم 20.', 'تعرف تستمتع بفلوسك', 'آخر الشهر يجيك فجأة', 'حط ميزانية شهرية في FilGyb وشوف الباقي بنظرة، عشان المتعة تكمل الشهر كله مو بس أول أسبوع.'] },
    saver: { emoji: '🐢', c: ['#2dd4bf', '#0b5e57'],
      en: ['The Silent Saver', 'Saves quietly. Checks rarely.', 'Patience', 'Not knowing how far you’ve come', 'See all your accounts and your total wealth in one place in FilGyb, and watch your savings grow.'],
      ar: ['المدّخر الصامت', 'يدّخر بصمت، ونادرًا يشيّك.', 'الصبر', 'ما تدري وين وصلت', 'شوف حساباتك كلها وثروتك في مكان واحد في FilGyb، وتابع مدخراتك وهي تكبر.'] },
    boss: { emoji: '📊', c: ['#4ade80', '#14532d'],
      en: ['The Spreadsheet Boss', 'Every riyal tracked… in four different apps.', 'Discipline', 'Too many places to check', 'Bring it all into one app: spending, payments, budgets and wealth, together in FilGyb.'],
      ar: ['زعيم الجداول', 'كل ريال متسجّل… في أربع تطبيقات.', 'الانضباط', 'أماكن كثيرة تشيّك فيها', 'اجمعها كلها في تطبيق واحد: المصاريف والدفعات والميزانيات والثروة، كلها في FilGyb.'] },
    generous: { emoji: '🎁', c: ['#fbbf24', '#b4380b'],
      en: ['The Generous One', 'Pays for everyone. Forgets their own budget.', 'A big heart', 'Money lent and never tracked', 'Track who owes you, and who you owe, in FilGyb, so kindness never turns into confusion.'],
      ar: ['الكريم', 'يعزم الكل، وينسى ميزانيته.', 'قلب كبير', 'سلف ما تنسجّل', 'سجّل مين عليه لك فلوس ومين لك عليه في FilGyb، عشان الكرم ما يصير لخبطة.'] },
    ostrich: { emoji: '🙈', c: ['#60a5fa', '#1e2a78'],
      en: ['The Ostrich', 'Doesn’t open the bank app after the 15th.', 'Staying calm', 'Surprises on the statement', 'FilGyb makes checking your money calm and clear: one look, no stress.'],
      ar: ['النعامة', 'ما يفتح تطبيق البنك بعد يوم 15.', 'الهدوء', 'مفاجآت كشف الحساب', 'FilGyb يخلّي متابعة فلوسك هادية وواضحة: نظرة وحدة، بدون توتر.'] },
    mix: { emoji: '🤯', c: ['#a78bfa', '#4c1d95'],
      en: ['The Money Mix', 'A bit of every type… depending on the day.', 'Flexibility', 'No clear plan', 'FilGyb puts spending, payments, budgets and wealth in one place, so whichever type you are today, you see the whole picture.'],
      ar: ['المزيج المالي', 'شوية من كل نوع… حسب اليوم.', 'المرونة', 'ما فيه خطة واضحة', 'FilGyb يجمع المصاريف والدفعات والميزانيات والثروة في مكان واحد، فأيًا كان نوعك اليوم، تشوف الصورة كاملة.'] },
    dreamer: { emoji: '🚀', c: ['#fb923c', '#be185d'],
      en: ['The Big Dreamer', 'Big plans. Flexible budget.', 'Vision', 'Plans without numbers', 'Plan payments ahead in FilGyb and see how close you are to the big goal.'],
      ar: ['الحالم الكبير', 'خطط كبيرة، وميزانية مرنة.', 'الرؤية', 'خطط بدون أرقام', 'خطّط دفعاتك مقدمًا في FilGyb وشوف كم باقي لك على هدفك الكبير.'] },
  };
  const Q = ar ? [
    ['نزل الراتب! أول شي تسويه؟', [['السلة جاهزة من أمس', 'weekend'], ['أحوّل جزء للادخار', 'saver'], ['الأهل والأصحاب أول', 'generous'], ['بشوف الرصيد… بعدين', 'ostrich']]],
    ['يوم 20 من الشهر. رصيدك…؟', [['ما أبغى أعرف', 'ostrich'], ['بالضبط مثل ما في جدولي', 'boss'], ['أقل من المتوقع، كالعادة', 'weekend'], ['سلّفت نصه لصديق', 'generous']]],
    ['الشلة يخططون لعشاء برا. أنت…؟', [['أنا أعزم، على حسابي', 'generous'], ['أكيد معكم، دايمًا', 'weekend'], ['أقترح مكان أوفر', 'saver'], ['نقسّم الفاتورة بالهللة', 'boss']]],
    ['كم مكان تتابع فيه فلوسك؟', [['ثلاث تطبيقات وجدول', 'boss'], ['ولا مكان، تطبيق البنك يخوّفني', 'ostrich'], ['حساب الادخار بس', 'saver'], ['ملاحظات مليانة أهداف', 'dreamer']]],
    ['بدأت تخفيضات الجمعة البيضاء…', [['السلة جاهزة من أسبوع', 'weekend'], ['بس إذا تخدم خطتي الكبيرة', 'dreamer'], ['أتجاهلها', 'saver'], ['هدايا للكل', 'generous']]],
    ['حلمك المالي؟', [['بيت أو مشروع خاص', 'dreamer'], ['أمان هادي للمستقبل', 'saver'], ['كل ريال محسوب', 'boss'], ['أهتم بأهلي', 'generous']]],
  ] : [
    ['Salary just landed! Your first move?', [['My cart was ready yesterday', 'weekend'], ['Move a part to savings', 'saver'], ['Family and friends first', 'generous'], ['I’ll check the balance… later', 'ostrich']]],
    ['It’s day 20 of the month. Your balance is…?', [['I’d rather not know', 'ostrich'], ['Exactly what my sheet says', 'boss'], ['Lower than expected, again', 'weekend'], ['Half of it is lent to a friend', 'generous']]],
    ['Friends are planning dinner out. You…?', [['Pay for everyone, my treat', 'generous'], ['I’m in, always', 'weekend'], ['Suggest a cheaper place', 'saver'], ['Split the bill to the last halala', 'boss']]],
    ['How many places do you track money in?', [['Three apps and a spreadsheet', 'boss'], ['None, my bank app scares me', 'ostrich'], ['Just my savings account', 'saver'], ['A notes app full of goals', 'dreamer']]],
    ['The White Friday sale starts…', [['My cart’s been ready for a week', 'weekend'], ['Only if it’s for my big plan', 'dreamer'], ['I skip it', 'saver'], ['Gifts for everyone', 'generous']]],
    ['Your money dream?', [['A home or my own business', 'dreamer'], ['A calm safety net', 'saver'], ['Every riyal accounted for', 'boss'], ['Taking care of my family', 'generous']]],
  ];
  const T = ar ? {
    of: (i, n) => `السؤال ${i} من ${n}`, my: 'نوعي المالي', power: 'قوتك', watch: 'انتبه من', tip: 'كيف يساعدك FilGyb',
    share: 'شارك بطاقتك', save: 'احفظ الصورة', again: 'أعد الاختبار', yours: 'وأنت، وش نوعك؟ اختبار 30 ثانية',
    shareText: (n) => `طلعت «${n}» في اختبار FilGyb للنوع المالي 😄 وأنت وش نوعك؟`, friend: (n) => `صديقك طلع «${n}». وأنت؟`,
  } : {
    of: (i, n) => `Question ${i} of ${n}`, my: 'MY MONEY TYPE', power: 'Superpower', watch: 'Watch out for', tip: 'How FilGyb helps',
    share: 'Share my card', save: 'Save image', again: 'Take it again', yours: 'What’s yours? 30-second quiz',
    shareText: (n) => `I’m “${n}” on the FilGyb money-type quiz 😄 What’s yours?`, friend: (n) => `Your friend got “${n}”. What about you?`,
  };
  const L = (t) => TYPES[t][ar ? 'ar' : 'en'];
  // Animated stickers on the result (Google Noto Emoji Animation, CC BY 4.0). The Story card keeps plain emoji.
  const ANIM = { weekend: '1f4b8', saver: '1f422', boss: '1f4ca', generous: '1f381', ostrich: '1f648', dreamer: '1f680', mix: '1f92f' };
  const ALL = ar ? 'كل اللي فوق 😅' : 'All of the above 😅';
  const ALL_TYPE = 'all';
  const $ = (s) => root.querySelector(s);
  const screens = { intro: $('.quiz-intro'), q: $('.quiz-q'), result: $('.quiz-result') };
  const show = (k) => { Object.entries(screens).forEach(([n, el]) => { el.hidden = n !== k; }); root.dataset.step = k; window.scrollTo({ top: root.offsetTop - 20, behavior: 'smooth' }); };

  const friendType = new URLSearchParams(location.search).get('t');
  if (TYPES[friendType]) { const f = $('.quiz-friend'); f.textContent = `${TYPES[friendType].emoji} ${T.friend(L(friendType)[0])}`; f.hidden = false; }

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
  function ask() {
    const [q, opts] = Q[i];
    $('.quiz-of').textContent = T.of(i + 1, Q.length);
    $('.quiz-bar i').style.width = `${(i / Q.length) * 100}%`;
    $('.quiz-q h2').textContent = q;
    const box = $('.quiz-opts'); box.innerHTML = '';
    [...opts, [ALL, ALL_TYPE]].forEach(([label, type], k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = type === ALL_TYPE ? 'quiz-opt quiz-opt-all' : 'quiz-opt'; b.style.animationDelay = `${k * 60}ms`;
      b.innerHTML = `<span class="quiz-opt-k" aria-hidden="true">${'ABCDE'[k]}</span><span>${label}</span>`;
      b.addEventListener('click', () => {
        tally(type, opts.map((o) => o[1])); b.classList.add('picked');
        box.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        setTimeout(() => { i += 1; i < Q.length ? ask() : finish(); }, 260);
      });
      box.appendChild(b);
    });
    box.querySelector('button').focus({ preventScroll: true });
  }
  $('.quiz-start').addEventListener('click', () => { i = 0; score = {}; picks = []; allCount = 0; track('quiz_start'); show('q'); ask(); });
  $('.quiz-again').addEventListener('click', () => { i = 0; score = {}; picks = []; allCount = 0; show('q'); ask(); });

  let blob = null, current = null;
  async function finish() {
    $('.quiz-bar i').style.width = '100%';
    // Highest score wins; ties go to the type picked last (the most recent feeling).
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
    track('quiz_complete', { type: current, all_of_above: allCount });
    blob = await card(current);
    if (blob) { const img = $('.quiz-card'); img.src = URL.createObjectURL(blob); img.alt = `${T.my}: ${name}`; img.hidden = false; }
  }

  // ---------- Story card (1080 × 1920) ----------
  const icon = new Image(); icon.src = '/filgybapp/assets/filgyb-icon-256.png';
  async function card(t) {
    // Wait for the icon at most 1.5 s; the card is still made without it.
    if (!icon.complete) await Promise.race([new Promise((r) => { icon.onload = icon.onerror = r; }), new Promise((r) => setTimeout(r, 1500))]);
    const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'); if (!x) return null;
    const [c1, c2] = TYPES[t].c, [name, tag, power, watch] = L(t);
    const F = '-apple-system, BlinkMacSystemFont, "Segoe UI", Tahoma, Arial, sans-serif';
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, c1); g.addColorStop(1, c2);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // soft glow circles
    [[W * 0.85, 260, 420, 0.18], [120, H * 0.62, 520, 0.12], [W * 0.7, H - 120, 380, 0.14]].forEach(([cx, cy, r, a]) => {
      const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r); rg.addColorStop(0, `rgba(255,255,255,${a})`); rg.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = rg; x.fillRect(cx - r, cy - r, r * 2, r * 2);
    });
    x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff';
    // brand row
    if (icon.complete && icon.naturalWidth) { x.save(); rr(x, W / 2 - 150, 120, 96, 96, 24); x.clip(); x.drawImage(icon, W / 2 - 150, 120, 96, 96); x.restore(); }
    x.textAlign = 'left'; x.direction = 'ltr'; x.font = `800 56px ${F}`; x.fillText('FilGyb', W / 2 - 34, 186);
    x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = 'center';
    // label pill
    x.font = `700 38px ${F}`; const lw = x.measureText(T.my).width + 80;
    x.fillStyle = 'rgba(0,0,0,.28)'; rr(x, W / 2 - lw / 2, 330, lw, 76, 38); x.fill();
    x.fillStyle = '#fff'; x.fillText(T.my, W / 2, 382);
    x.font = `300px ${F}`; x.fillText(TYPES[t].emoji, W / 2, 790);
    x.font = `900 108px ${F}`; let y = wrap(x, name, W / 2, 990, W - 140, 118);
    x.font = `500 52px ${F}`; x.fillStyle = 'rgba(255,255,255,.92)'; y = wrap(x, tag, W / 2, y + 96, W - 180, 66);
    // two chips
    y += 90;
    [[T.power, power], [T.watch, watch]].forEach(([k, v]) => {
      x.fillStyle = 'rgba(0,0,0,.25)'; rr(x, 110, y, W - 220, 150, 34); x.fill();
      x.fillStyle = 'rgba(255,255,255,.75)'; x.font = `600 34px ${F}`; x.fillText(k, W / 2, y + 56);
      x.fillStyle = '#fff'; x.font = `800 46px ${F}`; x.fillText(v, W / 2, y + 116);
      y += 180;
    });
    // footer
    x.fillStyle = '#fff'; x.font = `800 50px ${F}`; x.fillText(T.yours, W / 2, H - 200);
    x.fillStyle = 'rgba(255,255,255,.85)'; x.direction = 'ltr'; x.font = `600 40px ${F}`;
    x.fillText(`beeworksapps.com/filgybapp/${ar ? 'ar/' : ''}money-type`, W / 2, H - 130);
    return new Promise((res) => cv.toBlob(res, 'image/png'));
  }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function wrap(x, text, cx, y, max, lh) {
    const words = text.split(' '); let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (x.measureText(test).width > max && line) { x.fillText(line, cx, y); line = w; y += lh; } else line = test;
    }
    x.fillText(line, cx, y); return y;
  }

  const url = () => `${PAGE}?t=${current}`;
  $('.quiz-share').addEventListener('click', async () => {
    const name = L(current)[0], text = T.shareText(name);
    const file = blob && new File([blob], `filgyb-money-type-${current}.png`, { type: 'image/png' });
    try {
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: `${text} ${url()}` }); track('quiz_share', { method: 'image', type: current }); return; }
      if (navigator.share) { await navigator.share({ title: 'FilGyb', text, url: url() }); track('quiz_share', { method: 'link', type: current }); return; }
    } catch { return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url()}`)}`, '_blank', 'noopener');
    track('quiz_share', { method: 'whatsapp', type: current });
  });
  $('.quiz-save').addEventListener('click', () => {
    if (!blob) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `filgyb-money-type-${current}.png`;
    document.body.appendChild(a); a.click(); a.remove();
    track('quiz_share', { method: 'save', type: current });
  });
});
