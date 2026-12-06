// FilGyb scroll 3D (prototype, 6 Dec 2026, round 5: "A closer look" pins and slides with the page scroll).
// A: depth hero. B: pinned phone story in "How FilGyb works". C: cover flow in "A closer look".
// Round 2: eased motion that settles after the scroll, glass glare and floor shadows,
// steps that settle on a stop, and a progress bar you can tap.
// Does nothing when reduced motion is preferred, so the page stays exactly as it is today.
// Builds the story from the page's own steps and gallery (cloned nodes, no innerHTML), so it works in English and Arabic.
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches || !('CSS' in window) || !CSS.supports('transform-style', 'preserve-3d')) return;
  const root = document.documentElement;
  const rtl = root.dir === 'rtl';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const HEADER = () => (innerWidth <= 600 ? 66 : 76);
  const maskOf = img => `url("${(img.currentSrc || img.src).replace(/"/g, '%22')}")`;

  // ---------- B: build the pinned story ----------
  const how = document.getElementById('how');
  const flow = how?.querySelector('.how-flow');
  const shots = [...document.querySelectorAll('.gallery .shot img')];
  const SCREEN_FOR_STEP = [0, 3, 4, 1]; // home, transactions, budget, Filo
  let story = null;
  if (flow && shots.length >= 5) {
    const steps = [...flow.querySelectorAll(':scope > .how-step')];
    const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
    const box = el('div', 'how3d');
    box.setAttribute('aria-hidden', 'true'); // the original list stays readable for screen readers
    const sticky = el('div', 'how3d-sticky');
    const copy = el('div', 'how3d-copy');
    const stage = el('div', 'how3d-stage');
    const phone = el('div', 'how3d-phone');
    const floor = el('div', 'how3d-floor');
    const glare = el('div', 's3d-glare');
    const bar = el('div', 'how3d-bar');
    const snaps = [];
    const parts = steps.map((li, i) => {
      const s = el('div', 'how3d-step');
      ['.how-n', 'h3', 'p'].forEach(sel => { const n = li.querySelector(sel); if (n) s.append(n.cloneNode(true)); });
      copy.append(s);
      const src = shots[SCREEN_FOR_STEP[i] ?? 0];
      const img = el('img', 'scr');
      img.src = src.currentSrc || src.src; img.alt = ''; img.decoding = 'async';
      phone.append(img);
      const pieceSrc = li.querySelector('.how-sms, .how-piece');
      const piece = el('div', 'how3d-piece' + (pieceSrc?.classList.contains('narrow') ? ' narrow' : ''));
      if (pieceSrc) {
        const c = pieceSrc.cloneNode(true);
        c.querySelectorAll('img').forEach(im => { im.loading = 'eager'; im.alt = ''; });
        piece.append(c);
      }
      phone.append(piece);
      const seg = el('button', 'how3d-seg');
      seg.type = 'button'; seg.tabIndex = -1; // mouse and touch only; keyboard and screen readers use the original list
      const fill = el('i'); seg.append(fill);
      seg.addEventListener('click', () => jumpTo(i));
      bar.append(seg);
      const snap = el('span', 'how3d-snap'); box.append(snap); snaps.push(snap);
      return { s, img, piece, seg, fill };
    });
    glare.style.setProperty('--mask', maskOf(parts[0].img));
    phone.prepend(floor);
    phone.append(glare);
    copy.append(bar);
    stage.append(phone);
    sticky.append(copy, stage);
    box.prepend(sticky);
    flow.after(box);
    story = { box, phone, glare, parts, snaps, active: -1, span: 1, top: 0 };
  }

  // ---------- A: hero ----------
  const heroWrap = document.querySelector('.hero-trio-wrap');
  const trio = heroWrap?.querySelector('.hero-trio');
  const front = trio?.querySelector('.hero-device');
  let heroGlare = null, heroFloor = null;
  if (trio && front) {
    heroFloor = document.createElement('div'); heroFloor.className = 's3d-hero-floor';
    heroWrap.insertBefore(heroFloor, trio);
    heroGlare = document.createElement('div'); heroGlare.className = 's3d-glare';
    const img = front.querySelector('img');
    if (img) heroGlare.style.setProperty('--mask', maskOf(img));
    front.append(heroGlare);
  }

  // ---------- C: cover flow in "A closer look" ----------
  // Round 5: the section stays pinned and scrolling down slides the phones sideways.
  // Each phone sits in a wrapper that turns; the figure itself never moves, so it can be measured.
  const gallery = document.querySelector('.gallery');
  let cf = null;
  if (gallery) {
    const items = [...gallery.querySelectorAll(':scope > .shot')].map(fig => {
      const img = fig.querySelector('img');
      if (!img) return null;
      const turn = document.createElement('span'); turn.className = 's3d-cf';
      img.before(turn); turn.append(img);
      const g = document.createElement('span'); g.className = 's3d-glare';
      g.style.setProperty('--mask', maskOf(img));
      turn.append(g);
      return { fig, turn, g, cap: fig.querySelector('figcaption') };
    }).filter(Boolean);
    if (items.length) cf = { items, raf: 0 };
  }
  // Pin: the whole section moves into a sticky box, the section gets taller, and the page scroll
  // drives the gallery. A large short line (the phone's own caption) floats under the middle phone.
  let pin = null;
  const sec = gallery?.closest('section');
  if (cf && sec && cf.items.length > 1) {
    const sticky = document.createElement('div'); sticky.className = 'cf-sticky';
    while (sec.firstChild) sticky.append(sec.firstChild);
    const label = document.createElement('p'); label.className = 'cf-label';
    label.setAttribute('aria-hidden', 'true'); // screen readers keep each phone's own caption
    gallery.after(label);
    sec.append(sticky);
    const snaps = cf.items.map(() => { const sn = document.createElement('span'); sn.className = 'how3d-snap'; sec.append(sn); return sn; });
    sec.classList.add('cf-pin');
    sec.style.setProperty('--cf-n', cf.items.length);
    pin = { sec, label, snaps, top: 0, span: 1, shown: -1, caps: cf.items.map(it => it.cap?.textContent.trim() || '') };
    // The arrows jump the page to the previous or next phone instead of swiping the row.
    document.addEventListener('click', e => {
      const b = e.target.closest?.('.gallery-controls button');
      if (!b || !sec.contains(b)) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const btns = [...b.parentElement.querySelectorAll('button')];
      const n = cf.items.length;
      const i = clamp(Math.round(target.gp * (n - 1)) + (btns.indexOf(b) === 0 ? -1 : 1), 0, n - 1);
      scrollTo({ top: pin.top - HEADER() + (i / (n - 1)) * pin.span, behavior: 'smooth' });
    }, true);
  }
  function renderFlow() {
    cf.raf = 0;
    const gr = gallery.getBoundingClientRect();
    if (gr.bottom < 0 || gr.top > innerHeight) return;
    const mid = gr.left + gr.width / 2;
    const small = innerWidth <= 600;
    const ANG = small ? 30 : 40, Z = small ? 80 : 120;
    const gap = parseFloat(getComputedStyle(gallery).columnGap) || 16;
    for (const it of cf.items) {
      const r = it.fig.getBoundingClientRect();
      const step = r.width + gap;
      const o = (r.left + r.width / 2 - mid) / step;
      const a = clamp(o, -1, 1), d = Math.min(1, Math.abs(o));
      it.turn.style.setProperty('--cf-ry', (a * ANG).toFixed(2) + 'deg');
      it.turn.style.setProperty('--cf-z', (-d * Z).toFixed(1) + 'px');
      it.g.style.setProperty('--gx', (50 - o * 60).toFixed(1) + '%');
      if (it.cap) it.cap.style.opacity = (1 - d * 0.75).toFixed(3);
    }
  }
  // Every phone, the first and last too, stops in the middle: equal padding on both sides.
  // The arrows and the "2 / 9" counter measure from the first phone, so they keep working.
  function padFlow() {
    if (!cf) return;
    const w = cf.items[0].fig.offsetWidth;
    gallery.style.setProperty('--cf-pad', Math.max(18, (gallery.clientWidth - w) / 2) + 'px');
  }
  const onFlow = () => { if (cf && !cf.raf) cf.raf = requestAnimationFrame(renderFlow); };
  if (cf) { gallery.addEventListener('scroll', onFlow, { passive: true }); addEventListener('scroll', onFlow, { passive: true }); addEventListener('resize', onFlow); }

  root.classList.add('s3d');

  // ---------- geometry (measured on load and resize, not on every scroll) ----------
  function measure() {
    const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    if (pin) {
      const n = cf.items.length;
      pin.top = pin.sec.getBoundingClientRect().top + scrollY;
      pin.span = Math.max(1, pin.sec.offsetHeight - (innerHeight - HEADER()));
      // One stop per phone (mouse and trackpad only, like the story).
      pin.snaps.forEach((sn, i) => { sn.style.top = ((i / (n - 1)) * pin.span - HEADER() + pad) + 'px'; });
    }
    if (!story) return;
    const vh = innerHeight;
    const r = story.box.getBoundingClientRect();
    story.top = r.top + scrollY;
    story.span = Math.max(1, story.box.offsetHeight - (vh - HEADER()));
    const n = story.parts.length;
    // One snap stop in the middle of each step. html has scroll-padding-top: 90px, so add it back.
    story.snaps.forEach((sn, i) => { sn.style.top = (((i + 0.5) / n) * story.span + pad) + 'px'; });
  }
  function jumpTo(i) {
    const n = story.parts.length;
    scrollTo({ top: story.top + ((i + 0.5) / n) * story.span, behavior: 'smooth' });
  }

  // ---------- targets from the scroll position ----------
  const target = { hx: 0, hz: 0, fan: 1, g: 0, ry: 0, rx: 0, p: 0, gp: 0 };
  const cur = { ...target };
  let heroOn = false, storyOn = false;
  function readScroll() {
    const vh = innerHeight;
    if (pin) target.gp = clamp((scrollY - pin.top + HEADER()) / pin.span, 0, 1);
    if (trio) {
      const r = heroWrap.getBoundingClientRect();
      heroOn = r.bottom > -150 && r.top < vh + 150;
      // t: +1 when the phones are just below the screen, 0 when centred, -1 when they have left at the top
      const t = clamp(((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2), -1, 1);
      const coming = Math.max(0, t), leaving = Math.max(0, -t);
      target.fan = clamp(1 - coming * 1.2, 0.35, 1) * (1 - leaving * 0.6);
      target.hx = coming * 14 + leaving * 10;
      target.hz = -coming * 50 - leaving * 160;
      target.g = t; // glare sweep
    }
    if (story) {
      const top = story.top - scrollY;
      storyOn = top < vh && top + story.box.offsetHeight > 0;
      root.classList.toggle('s3d-story', storyOn); // moves the Instagram card out of the way
      const p = clamp(-top / story.span, 0, 1);
      target.p = p;
      target.ry = (rtl ? -1 : 1) * (-12 + 24 * p);
      target.rx = 4 - 8 * p;
      // The active step follows the scroll at once; only the movement is eased.
      const n = story.parts.length;
      const i = Math.min(n - 1, Math.floor(p * n));
      if (i !== story.active) {
        story.parts.forEach((pt, k) => { const on = k === i; pt.s.classList.toggle('on', on); pt.img.classList.toggle('on', on); pt.piece.classList.toggle('on', on); pt.seg.classList.toggle('on', on); });
        story.active = i;
      }
    }
  }

  // ---------- eased rendering: follows the scroll a few frames behind, then settles ----------
  const set = (el, k, v) => el.style.setProperty(k, v);
  function render() {
    if (pin) {
      const r = pin.sec.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) {
        // Each phone holds still in the middle for part of the scroll, then slides to the next,
        // so a flick that stops anywhere usually rests on a phone and its line of text.
        const n = cf.items.length, raw = cur.gp * (n - 1);
        const k = Math.min(n - 2, Math.floor(raw)), f = clamp((raw - k - 0.2) / 0.6, 0, 1);
        const c = k + f * f * (3 - 2 * f);
        const x = (c / (n - 1)) * (gallery.scrollWidth - gallery.clientWidth);
        if (Math.abs(Math.abs(gallery.scrollLeft) - x) > 0.5) gallery.scrollLeft = rtl ? -x : x;
        const i = Math.round(c);
        if (i !== pin.shown) { pin.label.textContent = pin.caps[i]; pin.shown = i; }
        pin.label.style.opacity = (1 - Math.min(1, Math.abs(c - i) * 2.4)).toFixed(3);
      }
    }
    if (trio && heroOn) {
      set(trio, '--hx', cur.hx.toFixed(2) + 'deg');
      set(trio, '--hz', cur.hz.toFixed(1) + 'px');
      set(trio, '--fan', cur.fan.toFixed(3));
      set(heroGlare, '--gx', (50 - cur.g * 70).toFixed(1) + '%');
      set(heroFloor, '--fs', (0.75 + cur.fan * 0.35).toFixed(3));
      set(heroFloor, '--fo', (0.35 + cur.fan * 0.55).toFixed(3));
    }
    if (story && storyOn) {
      set(story.phone, '--ry', cur.ry.toFixed(2) + 'deg');
      set(story.phone, '--rx', cur.rx.toFixed(2) + 'deg');
      set(story.glare, '--gx', (50 + (rtl ? -cur.ry : cur.ry) * 4).toFixed(1) + '%');
      const n = story.parts.length;
      story.parts.forEach((pt, k) => set(pt.fill, '--f', clamp(cur.p * n - k, 0, 1).toFixed(3)));
    }
  }
  let raf = 0, last = 0;
  function tick(now) {
    const dt = Math.min(64, last ? now - last : 16.7); last = now;
    const a = 1 - Math.pow(1 - 0.14, dt / 16.7); // about 14% of the remaining distance per frame at 60 fps
    let moving = false;
    for (const k in target) {
      const d = target[k] - cur[k];
      if (Math.abs(d) > 0.001) { cur[k] += d * a; moving = true; } else cur[k] = target[k];
    }
    render();
    raf = moving ? requestAnimationFrame(tick) : 0;
    if (!moving) last = 0;
  }
  function onScroll() {
    readScroll();
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function onResize() { padFlow(); measure(); onScroll(); onFlow(); }

  measure();
  readScroll();
  padFlow();
  if (cf) renderFlow();
  Object.assign(cur, target); // start in place, no ease on first paint
  render();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onResize);
  addEventListener('load', onResize);
  // Late images and the launch-week section move the story; re-measure when the page height changes.
  if ('ResizeObserver' in window) new ResizeObserver(() => onResize()).observe(document.body);

  reduce.addEventListener?.('change', () => {
    if (!reduce.matches) return;
    root.classList.remove('s3d', 's3d-story');
    if (pin) pin.sec.classList.remove('cf-pin');
    removeEventListener('scroll', onScroll);
    if (cf) { gallery.removeEventListener('scroll', onFlow); removeEventListener('scroll', onFlow); }
    cancelAnimationFrame(raf);
  });
})();
