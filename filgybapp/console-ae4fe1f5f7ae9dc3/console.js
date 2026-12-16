// FilGyb support console. Talks only to the FilGyb Supabase project. Holds no data itself:
// everything loads after sign-in (password + authenticator code), and the server checks it is the console admin.
'use strict';
// Never run inside someone else's frame (GitHub Pages can't send X-Frame-Options / frame-ancestors).
if (window.top !== window.self) { document.documentElement.innerHTML = ''; throw new Error('framed'); }
const PROJECT = 'https://vjiphtvjktvxxtemqiep.supabase.co';
const KEY = 'sb_publishable_zj5HZQOm2kV-XIRouZofAA_H1YV4JBU'; // public app key (same one the app ships with)
const IDLE = 15 * 60;
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 2800); };
const ago = iso => { if (!iso) return '—'; const t = Date.parse(iso), a = Date.now() - t, m = 6e4, h = 36e5, d = 864e5;
  if (a < h) return Math.max(1, Math.round(a / m)) + ' min ago'; if (a < d) return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return new Date(t).toLocaleDateString([], { day: 'numeric', month: 'short', year: a > 300 * d ? 'numeric' : undefined }); };
const day = iso => iso ? new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

// ---------- what each event means, in plain words ----------
const AREAS = { market: ['🥇', 'Prices'], openai: ['🤖', 'OpenAI'], supabase: ['⚡', 'Supabase'], bank: ['📩', 'Bank messages'], subscription: ['💳', 'Subscription'], account: ['🔐', 'Account'], voice: ['🎙️', 'Voice'], filo: ['🧠', 'Filo'], app: ['📱', 'App'], console: ['🛡', 'Console'], apple: ['🍎', 'Apple'] };
const E = {
  'bank.shortcut_ran': ['Shortcut sent a bank message to FilGyb'],
  'bank.recorded': ['Shortcut result: saved automatically'],
  'bank.needs_review': ['Shortcut result: held for their review'],
  'bank.duplicate': ['Same message twice: skipped'],
  'bank.queued': ['Shortcut result: waiting on the iPhone', 'Saved safely; it sends when FilGyb can'],
  'bank.skipped': ['Skipped by their rules or tracking setting'],
  'bank.not_recorded': ['Shortcut result: not recorded'],
  'bank.signed_out': ['Not sent: signed out of FilGyb', 'Ask them to open FilGyb and sign in'],
  'bank.no_consent': ['Not sent: privacy consent not accepted', 'Ask them to open FilGyb → Privacy & Consent'],
  'bank.invalid_input': ['Not sent: the Shortcut passed an empty or invalid message', 'Check their Shortcut uses "Process Bank SMS" with the message text'],
  'bank.storage_full': ['Not saved: iPhone storage full', 'Ask them to free some space'],
  'bank.background_failed': ['iPhone stopped FilGyb in the background', 'Ask them to open FilGyb once; it retries'],
  'bank.sent_to_openai': ['Sent to OpenAI to read'],
  'bank.limit_user': ['This person reached 50 messages today', 'Normal limit; resets at 3 am Riyadh'],
  'bank.limit_project': ["FilGyb's daily OpenAI limit (500) reached", 'Raise the daily limit'],
  'bank.openai_unavailable': ["OpenAI didn't answer", 'Check Health; the app retries'],
  'bank.openai_unreadable': ["OpenAI's answer couldn't be used", 'Retried automatically'],
  'bank.openai_unsure': ["OpenAI wasn't sure: held for their review", 'They confirm it in Message review'],
  'bank.saved': ['Saved to their account ✓'],
  'bank.held_for_review': ['Held for their review', 'Usually card digits not matched to an account'],
  'bank.waiting_retry': ['Held on the iPhone, not sent yet', 'Usually: no plan, privacy consent not accepted, or no internet. Retries when FilGyb opens'],
  'bank.save_waiting': ['Read OK; waiting to save on the iPhone', 'Saves when they open FilGyb'],
  'bank.ignored_by_rule': ['Ignored by their own rules (digits or words)'],
  'bank.tracking_off': ['Tracking is off for that account or source', 'They turn tracking on for that account'],
  'bank.limit_reached': ['Limit reached', 'Retries later'],
  'subscription.plan_confirmed': ['Plan confirmed with Apple ✓'],
  'subscription.restore_found_ended': ['Restore found a plan that has ended'],
  'subscription.other_account': ['Plan belongs to another FilGyb account', 'Tell them which sign-in owns it'],
  'subscription.apple_updating': ['Apple is still updating the purchase', 'Ask them to wait a minute and tap Restore'],
  'subscription.apple_unavailable': ["Couldn't reach Apple to check the plan", 'Check Health; they can tap Restore'],
  'subscription.purchase_unverifiable': ["Apple couldn't verify this purchase", 'Ask them to tap Restore'],
  'subscription.too_many_checks': ['Too many plan checks in a minute'],
  'subscription.plan_linked': ['Plan linked to this account'],
  'subscription.plan_moved_away': ['Plan moved to another account'],
  'subscription.plan_moved_here': ['Plan moved to this account'],
  'subscription.plan_ended': ["Plan ended (didn't renew)", 'Send a win-back offer'],
  'subscription.plan_stopped': ['Plan stopped early (refund or upgrade)'],
  'subscription.plan_restarted': ['Plan active again ✓'],
  'subscription.plan_renewed': ['Plan renewed by Apple ✓'],
  'subscription.plan_changed': ['Switched plan'],
  'subscription.gift_given': ['Free days given by you 🎁'],
  'subscription.gift_ended': ['Free days taken back by you'],
  'subscription.purchase_started': ['Opened the Apple purchase sheet'],
  'subscription.purchased': ['Bought a plan ✓'],
  'subscription.purchase_cancelled': ['Closed the purchase sheet without buying'],
  'subscription.purchase_pending': ['Purchase waiting for approval (Ask to Buy)'],
  'subscription.purchase_failed': ['Purchase did not finish', 'Ask them to tap Restore'],
  'subscription.restore_found': ['Restore found their plan ✓'],
  'subscription.restore_none': ['Restore found no plan'],
  'subscription.restore_failed': ["Restore couldn't finish", 'Ask them to sign in to the App Store and retry'],
  'account.account_created': ['Account created'],
  'account.account_deleted': ['An account was deleted'],
  'account.signed_in': ['Signed in'],
  'voice.understood': ['Voice entry understood ✓'],
  'voice.needs_review': ['Voice entry needs their check'],
  'voice.unclear': ["Couldn't understand the recording", 'Normal now and then'],
  'voice.offline': ['Voice failed: no internet'],
  'voice.analysis_failed': ['Voice analysis failed', 'Check Health'],
  'voice.mic_denied': ['Microphone access refused', 'Settings → FilGyb → Microphone'],
  'app.opened': ['Opened FilGyb'],
  'app.notifications_off': ['Notifications are off', 'They miss "needs review" alerts'],
  'console.sign_in_password_ok': ['Console: password accepted'],
  'console.sign_in_failed': ['Console: wrong username or password'],
  'market.price_updated': ['Metal price refreshed'],
  'market.price_failed': ['Metal price refresh failed', 'GoldAPI did not answer; the app shows the last saved price'],
  'market.rates_updated': ['Exchange rates refreshed'],
  'market.rates_failed': ['Exchange rates refresh failed', 'Retries in an hour; the app keeps the last saved rates'],
  'supabase.alert_emailed': ['Alert emailed to hello@'],
};
// ---------- why it failed, and who can fix it ----------
// Who: you = you can fix it yourself · claude = a FilGyb server bug, send it to Claude · wait = fixes itself · them = the customer does something.
const WHO = { you: ['b-a', '🛠 You can fix'], claude: ['b-r', '🤖 Ask Claude'], wait: ['b-g', '⏳ Fixes itself'], them: ['b-a', '👤 Customer action'] };
const ASK_CLAUDE = 'Send Claude the Code and the time shown here';
// Exact reasons the server now records (detail.reason): [why, who, what to do].
const WHY = {
  allowance_check_failed: ["FilGyb's server couldn't run its allowance check. This is a FilGyb server bug, not OpenAI", 'claude', ASK_CLAUDE + '; their messages wait safely on the iPhone'],
  analysis_not_configured: ['A server setting or key is missing in Supabase', 'claude', ASK_CLAUDE],
  analysis_temporarily_unavailable: ['Network hiccup, or OpenAI took longer than 20 seconds', 'wait', 'Nothing; the app retries. If it keeps happening, check the Health tab'],
  analysis_provider_key_invalid: ['OpenAI rejected the key (deleted, changed or expired)', 'you', 'platform.openai.com → API keys → create a key, then Supabase → Edge Functions → Secrets → OPENAI_API_KEY'],
  analysis_provider_billing_required: ['OpenAI credit or monthly budget is used up', 'you', 'platform.openai.com → Billing → add credit or raise the monthly limit'],
  analysis_limit: ['This person reached their daily limit (50 messages)', 'wait', 'Nothing; it resets at 3 am Riyadh'],
  analysis_incomplete: ["OpenAI's answer was cut off", 'wait', 'Nothing; the app retries'],
  analysis_invalid: ["OpenAI's answer wasn't in the right shape", 'wait', 'Nothing; the app retries. Many in a row: ' + ASK_CLAUDE],
};
const whyFor = e => {
  const r = e.detail?.reason; if (!r) return null; if (WHY[r]) return WHY[r];
  const m = /^analysis_provider_(\d{3})_(\w+)$/.exec(r);
  if (m && m[1] === '429') return ['OpenAI is busy (too many requests per minute)', 'wait', 'Nothing; the app retries in a minute'];
  if (m && m[1] >= '500') return ['OpenAI is having an outage (error ' + m[1] + ')', 'wait', 'Nothing; check status.openai.com if it lasts'];
  if (m) return ['OpenAI refused the request (' + m[1] + ' ' + m[2].replace(/_/g, ' ') + '). FilGyb sent something OpenAI no longer accepts', 'claude', ASK_CLAUDE];
  return ['Server reason: ' + r.replace(/_/g, ' '), 'claude', ASK_CLAUDE];
};
// Who fixes events that carry no reason.
const WHO_FOR = { 'bank.signed_out': 'them', 'bank.no_consent': 'them', 'bank.invalid_input': 'them', 'bank.storage_full': 'them', 'bank.background_failed': 'them',
  'bank.tracking_off': 'them', 'bank.held_for_review': 'them', 'bank.openai_unsure': 'them', 'bank.save_waiting': 'them', 'bank.waiting_retry': 'wait', 'bank.limit_user': 'wait', 'bank.limit_reached': 'wait',
  'bank.limit_project': 'you', 'bank.openai_unreadable': 'wait', 'voice.mic_denied': 'them', 'voice.offline': 'them', 'voice.unclear': 'them', 'voice.analysis_failed': 'claude', 'app.notifications_off': 'them',
  'subscription.other_account': 'them', 'subscription.apple_updating': 'wait', 'subscription.apple_unavailable': 'wait', 'subscription.purchase_unverifiable': 'them',
  'subscription.purchase_failed': 'them', 'subscription.restore_failed': 'them', 'market.rates_failed': 'wait' };
const whoFor = e => { const w = whyFor(e); return w ? w[1] : ['warn', 'fail'].includes(e.outcome) ? WHO_FOR[e.area + '.' + e.event] : undefined; };
const whoBadge = e => { const w = WHO[whoFor(e)]; return w ? ` <span class="badge ${w[0]}">${w[1]}</span>` : ''; };
const label = e => {
  // Server-side faults used to read as "OpenAI didn't answer"; name them for what they are.
  if (e.area === 'bank' && e.event === 'openai_unavailable' && whoFor(e) === 'claude') return 'FilGyb server problem: bank message not read';
  if (e.detail?.reason === 'analysis_provider_key_invalid') return 'OpenAI key rejected: bank message not read';
  if (e.detail?.reason === 'analysis_provider_billing_required') return 'OpenAI credit used up: bank message not read';
  return (E[e.area + '.' + e.event] ?? [e.event.replace(/_/g, ' ')])[0];
};
const fixFor = e => whyFor(e)?.[2] ?? (E[e.area + '.' + e.event] ?? [])[1];
const PILL = { ok: ['p-ok', 'OK'], info: ['p-ok', 'Info'], warn: ['p-warn', 'Needs attention'], fail: ['p-bad', 'Failed'] };
const detailText = d => Object.entries(d ?? {}).filter(([k]) => !['ms', 'reason'].includes(k)).map(([k, v]) => k + ': ' + v).join(' · ');

// ---------- session ----------
let S = JSON.parse(sessionStorage.getItem('fg-console') || 'null');
const save = s => { S = s; if (s) sessionStorage.setItem('fg-console', JSON.stringify(s)); else sessionStorage.removeItem('fg-console'); };
const keep = r => save({ access: r.access_token, refresh: r.refresh_token, until: Date.now() + (r.expires_in || 3600) * 1000 });
async function call(path, { method = 'POST', body, auth = true } = {}) {
  if (auth && S && S.until - Date.now() < 120e3) await refresh();
  const r = await fetch(PROJECT + path, { method, headers: { apikey: KEY, 'Content-Type': 'application/json', ...(auth && S ? { Authorization: 'Bearer ' + S.access } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text(); let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!r.ok) { const err = Error(data?.message || data?.msg || data?.error || ('HTTP ' + r.status)); err.status = r.status; throw err; }
  return data;
}
const rpc = (name, args = {}) => call('/rest/v1/rpc/' + name, { body: args }).catch(e => { if (e.status === 401 || /not_allowed|JWT/.test(e.message)) lock('Please sign in again.'); throw e; });
async function refresh() {
  if (!S?.refresh) return;
  const r = await fetch(PROJECT + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: S.refresh }) });
  if (!r.ok) { lock('Your session ended. Sign in again.'); return; }
  keep(await r.json()); sendToken();
}

// ---------- sign-in ----------
const gate = $('#gate'), lf = $('#loginForm'), cf = $('#codeForm'), codes = [...cf.querySelectorAll('.code input')];
let factor = null, left = IDLE, signedIn = false, lastActive = Date.now();
codes.forEach((c, i) => {
  c.addEventListener('input', () => { c.value = c.value.replace(/\D/g, '').slice(-1); if (c.value && codes[i + 1]) codes[i + 1].focus(); });
  c.addEventListener('paste', e => { const t = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (t.length === 6) { e.preventDefault(); t.split('').forEach((d, j) => codes[j].value = d); cf.requestSubmit(); } });
  c.addEventListener('keydown', e => { if (e.key === 'Backspace' && !c.value && codes[i - 1]) codes[i - 1].focus(); });
});
lf.onsubmit = async e => {
  e.preventDefault(); $('#err').textContent = '';
  const btn = lf.querySelector('button'); btn.disabled = true;
  try {
    const r = await fetch(PROJECT + '/functions/v1/filgyb-console', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', username: $('#user').value.trim().toLowerCase(), password: $('#pass').value }) });
    const data = await r.json().catch(() => ({}));
    if (r.status === 429) throw Error('Too many wrong tries. Sign-in is locked for 15 minutes.');
    if (!r.ok) throw Error('Wrong username or password.');
    keep(data); $('#pass').value = '';
    const user = await call('/auth/v1/user', { method: 'GET' });
    const totp = (user.factors || []).filter(f => f.factor_type === 'totp');
    factor = totp.find(f => f.status === 'verified');
    $('#enroll').hidden = !!factor;
    if (!factor) {
      for (const f of totp) await call('/auth/v1/factors/' + f.id, { method: 'DELETE' }).catch(() => {});
      const made = await call('/auth/v1/factors', { body: { factor_type: 'totp', friendly_name: 'FilGyb Console', issuer: 'FilGyb Console' } });
      factor = made;
      // Supabase sends the QR as raw SVG text ("data:image/svg+xml;utf-8,<svg…>"); browsers only show it reliably when encoded.
      const raw = String(made.totp.qr_code || ''), comma = raw.indexOf(',');
      let svg = raw.trim().startsWith('<') ? raw : raw.slice(comma + 1);
      if (!svg.trim().startsWith('<')) { try { svg = /;base64/.test(raw.slice(0, comma)) ? atob(svg) : decodeURIComponent(svg); } catch { /* keep as is */ } }
      const img = new Image(); img.alt = 'Authenticator QR code'; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      img.onerror = () => { $('#qr').hidden = true; };
      $('#qr').hidden = false; $('#qr').replaceChildren(img);
      $('#secret').innerHTML = 'Can’t scan? In your authenticator app choose <b>Enter a setup key</b> and type:<br><b style="font-size:14px;letter-spacing:.06em">' +
        esc(made.totp.secret.replace(/(.{4})/g, '$1 ').trim()) + '</b>';
    }
    lf.hidden = true; cf.hidden = false; codes[0].focus();
  } catch (err) { $('#err').textContent = err.message; save(null); }
  finally { btn.disabled = false; }
};
cf.onsubmit = async e => {
  e.preventDefault(); $('#err2').textContent = '';
  const code = codes.map(c => c.value).join('');
  if (!/^\d{6}$/.test(code)) { $('#err2').textContent = 'Enter all 6 digits.'; return; }
  try {
    const challenge = await call('/auth/v1/factors/' + factor.id + '/challenge', { body: {} });
    keep(await call('/auth/v1/factors/' + factor.id + '/verify', { body: { challenge_id: challenge.id, code } }));
    if (await rpc('filgyb_is_console_admin') !== true) throw Error('This account is not the console admin.');
    start();
  } catch (err) { $('#err2').textContent = /invalid|expired/i.test(err.message) ? 'That code is wrong or expired. Try the new one.' : err.message; codes.forEach(c => c.value = ''); codes[0].focus(); }
};
async function lock(msg) {
  const had = S; signedIn = false; save(null); closeSocket();
  if (had) fetch(PROJECT + '/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + had.access } }).catch(() => {});
  gate.hidden = false; lf.hidden = false; cf.hidden = true; codes.forEach(c => c.value = ''); $('#idleWarn').hidden = true; closeSheet();
  sessionStorage.removeItem(IDLE_KEY); extrasAt = 0; feed = []; lastID = 0; current = null; lastOverview = null; lastStats = null; lastCosts = [];
  // Clear everything the console drew, so nothing stays on screen behind the lock.
  $('#err').textContent = msg || '';
  ['since', 'tSvc', 'tSub', 'tMoney', 'tMoneyNote', 'tBank', 'aiSpend', 'aiOf', 'aiToday', 'aiDays', 'aiTop', 'pipe', 'bankReasons', 'subReasons', 'otherReasons', 'bankTotal', 'subTotal', 'otherTotal',
   'people', 'fixed', 'handled', 'result', 'feed', 'kpis', 'chart', 'chartNote', 'apple', 'ending', 'ended', 'regions', 'aiKpis', 'aiChart', 'aiModels', 'metals', 'rates', 'costs', 'sb', 'sbIncidents', 'svcs', 'ai', 'versions', 'alerts', 'sbody']
    .forEach(id => { const el = document.getElementById(id); if (el) { el.textContent = ''; delete el.dataset.html; } });
  $('#q').value = ''; $('#tHead').textContent = 'Checking every part of FilGyb…'; $('#aiPct').textContent = '—'; $('#aiRing').style.strokeDashoffset = '226.2';
  $('#user').focus();
}
$('#lockNow').onclick = () => lock('Locked. Sign in again to continue.');
// Idle lock: remember the time of the last real action and compare with the clock. Background tabs slow timers down,
// so we never count down; we check the real time every few seconds and the moment the tab comes back. Mouse movement doesn't count.
const WARN = 60, IDLE_KEY = 'fg-console-active';
const touch = e => { if (!signedIn || e?.target?.closest?.('#idleWarn')) return; lastActive = Date.now(); sessionStorage.setItem(IDLE_KEY, String(lastActive)); $('#idleWarn').hidden = true; };
// Only things a person does count. Not 'scroll' (the page can scroll itself) and not mouse moves.
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, touch, { passive: true, capture: true }));
function idleCheck() {
  if (!signedIn) return;
  left = Math.max(0, IDLE - Math.floor((Date.now() - lastActive) / 1000));
  $('#timer').textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
  if (left <= 0) { $('#idleWarn').hidden = true; lock('Signed out after 15 minutes without activity.'); return; }
  $('#idleWarn').hidden = left > WARN; if (left <= WARN) $('#idleLeft').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
}
setInterval(idleCheck, 1000);
['visibilitychange', 'focus', 'pageshow'].forEach(ev => addEventListener(ev, idleCheck));
$('#stay').onclick = () => touch();
$('#lockNow2').onclick = () => { $('#idleWarn').hidden = true; lock('Locked. Sign in again to continue.'); };

// ---------- instant updates (private Realtime channel; the server only lets the console admin join) ----------
let ws = null, beat = null, joined = false, wsRef = 0, retry = null;
const conn = on => { $('#conn').classList.toggle('on', on); $('#conn span').textContent = on ? 'Live' : 'Reconnecting…'; };
function openSocket() {
  closeSocket();
  ws = new WebSocket(PROJECT.replace('https', 'wss') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(KEY) + '&vsn=1.0.0');
  const send = (topic, event, payload) => ws.readyState === 1 && ws.send(JSON.stringify({ topic, event, payload, ref: String(++wsRef), join_ref: '1' }));
  ws.onopen = () => {
    send('realtime:support-console', 'phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: true }, access_token: S.access });
    beat = setInterval(() => send('phoenix', 'heartbeat', {}), 25e3);
  };
  ws.onmessage = m => {
    const msg = JSON.parse(m.data);
    if (msg.event === 'phx_reply' && msg.payload?.status === 'ok' && msg.topic === 'realtime:support-console') { joined = true; conn(true); }
    else if (msg.event === 'phx_reply' && msg.payload?.status === 'error') { joined = false; conn(false); }
    else if (msg.event === 'broadcast') onPing();
    else if (msg.event === 'phx_error' || msg.event === 'phx_close') { joined = false; conn(false); }
  };
  ws.onclose = () => { joined = false; conn(false); clearInterval(beat); if (signedIn) retry = setTimeout(openSocket, 4000); };
  window.sendToken = () => send('realtime:support-console', 'access_token', { access_token: S?.access });
}
function sendToken() { if (window.sendToken) window.sendToken(); }
function closeSocket() { clearTimeout(retry); clearInterval(beat); if (ws) { ws.onclose = null; ws.close(); } ws = null; joined = false; }
let pingTimer = null;
function onPing() { clearTimeout(pingTimer); pingTimer = setTimeout(() => { loadLive(); loadToday(); }, 600); }
setInterval(() => { if (signedIn && !joined) { loadLive(); } }, 20e3); // Fallback when the live channel is down.
setInterval(() => { if (signedIn) { loadToday(); if (!$('#today').hidden) loadTodayExtras().catch(() => {}); if (!$('#health').hidden) loadHealth(); } }, 60e3);

// ---------- Needs you ----------
let hours = 24, lastOverview = null;
const reasonKey = (area, event) => 'reason:' + area + '.' + event;
async function loadVisit() {
  const v = await rpc('filgyb_console_visit');
  const bits = [[v.newProblems, 'new problems', 'bad'], [v.peopleWithProblems, 'people affected', 'warn'], [v.newAccounts, 'new accounts', 'ok'], [v.newPaying, 'new paying', 'ok'],
    [v.renewed, 'renewed', 'ok'], [v.ended, 'ended', 'warn'], [v.bankSaved, 'bank messages saved', 'ok'], [v.alerts, 'alerts emailed', 'warn']];
  $('#sinceAgo').textContent = 'Since your last visit · ' + ago(v.since);
  $('#since').innerHTML = bits.filter(([n]) => n > 0).map(([n, t]) => `<span><b>${Number(n) || 0}</b> ${esc(t)}</span>`).join('') || '<span>Nothing new since your last visit. ✓</span>';
}
async function loadToday() {
  const o = lastOverview = await rpc('filgyb_console_overview', { p_hours: hours });
  const p = o.pipeline;
  const steps = [['Shortcut ran', 'on the iPhone (build 37+)', p.shortcut, ''], ['Sent to OpenAI', 'passed sign-in and limits', p.sent, ''],
    ['Read by OpenAI', 'amount, type, card digits', p.read, p.readFailed ? p.readFailed + ' failed' : ''], ['Unsure', 'held for their check', p.unsure, ''],
    ['Saved', 'matched to an account', p.saved, p.held ? p.held + ' held for review' : ''], ['Duplicates skipped', 'same message twice', p.duplicates, '']];
  tiles('#tBank', [['recorded', p.saved, 'dk'], ['to review', (Number(p.unsure) || 0) + (Number(p.held) || 0)], ['failed', p.readFailed, Number(p.readFailed) ? 'bad' : '']]);
  $('#pipe').innerHTML = steps.map(([t, s, n, dr], i) => `<div class="st ${i === 4 ? 'okk' : ''}"><b>${Number(n) || 0}</b><small>${t}</small><small>${s}</small>${dr ? `<span class="drop">${esc(dr)}</span>` : ''}</div>`).join('');
  const reasonRow = r => `<div class="reason" data-area="${esc(r.area)}" data-event="${esc(r.event)}"><b class="${r.outcome === 'fail' ? 'bad' : 'warn'}">${r.count}</b><div>${esc(label(r))}<small>${r.people} ${r.people === 1 ? 'person' : 'people'} · last ${ago(r.last)}${r.count < r.total ? ` · ${r.total - r.count} before you handled it` : ''}</small>${r.lastNote ? `<small>📝 Last time (${day(r.lastNote.at)}): ${esc(r.lastNote.note)}</small>` : ''}</div><span class="fix">${esc(fixFor(r) || 'See who')} ›</span></div>`;
  const quiet = o.quietPhones.length ? `<div class="reason" data-quiet="1"><b class="warn">${o.quietPhones.length}</b><div>Quiet phone: no bank messages for 3+ days<small>They used automatic tracking this month, then it stopped. iOS may have turned the automation off.</small></div><span class="fix">Send "check your automation" ›</span></div>` : '';
  const bank = o.reasons.filter(r => r.area === 'bank'), sub = o.reasons.filter(r => r.area === 'subscription'), other = o.reasons.filter(r => !['bank', 'subscription'].includes(r.area));
  $('#bankReasons').innerHTML = quiet + bank.map(reasonRow).join('') || '<div class="empty">No open bank message problems. ✓</div>';
  $('#subReasons').innerHTML = sub.map(reasonRow).join('') || '<div class="empty">No open subscription problems. ✓</div>';
  $('#otherReasons').innerHTML = other.map(reasonRow).join('') || '<div class="empty">Voice, prices and exchange rates: all fine. ✓</div>';
  const bt = bank.reduce((a, r) => a + r.count, 0) + o.quietPhones.length, st = sub.reduce((a, r) => a + r.count, 0), ot = other.reduce((a, r) => a + r.count, 0);
  $('#bankTotal').textContent = bt || '✓'; $('#subTotal').textContent = st || '✓'; $('#otherTotal').textContent = ot || '✓';
  [['#bankTotal', bt], ['#subTotal', st], ['#otherTotal', ot]].forEach(([id, n]) => $(id).style.background = n ? '' : 'var(--ok)');
  countUp(document.querySelector('#today'));
  $('#ncount').textContent = o.people.length; $('#ncount').hidden = !o.people.length;
  $('#subSince').textContent = 'Since ' + ago(o.since);
  $('#people').innerHTML = o.people.map(x => `<div class="li" data-open="${esc(x.email)}" style="cursor:pointer">👤 ${esc(x.email)}${x.tester ? ' <span class="badge b-a">tester</span>' : ''}<span>${x.fails ? `<b class="bad">${x.fails} failed</b> · ` : ''}${x.warns} to check · ${esc((x.areas || []).map(a => AREAS[a]?.[0] || a).join(' '))} · ${ago(x.last)}</span></div>`).join('') || '<div class="empty">Nobody has an open problem. ✓</div>';
  $('#fixed').innerHTML = o.fixedItself.length ? `✅ <b>${o.fixedItself.length}</b> ${o.fixedItself.length === 1 ? 'person’s problem' : 'people’s problems'} fixed ${o.fixedItself.length === 1 ? 'itself' : 'themselves'}: their next bank message saved fine. <a data-fixed="1">See who</a>` : '';
  const handled = o.handled.filter(h => !h.key.startsWith('expect:') || true);
  $('#handled').innerHTML = handled.length ? `<details><summary>🗂 Handled by you (${handled.length})</summary>${handled.map(h => `<div class="li">${h.state === 'resolved' ? '✓' : h.state === 'snoozed' ? '⏰' : '🙈'} ${esc(keyName(h.key))}<span>${h.state}${h.until ? ' until ' + ago(h.until).replace(' ago', '') : ''} · ${ago(h.at)}${h.note ? ' · ' + esc(h.note) : ''} <button class="btn ghost mini-btn" data-undo="${esc(h.key)}">Undo</button></span></div>`).join('')}</details>` : '';
  $('#testers').checked = o.hideTesters; $('#testersNote').textContent = o.hideTesters && o.testersHidden ? `(${o.testersHidden} hidden in this window)` : '';
  document.querySelectorAll('#today [data-open]').forEach(el => el.onclick = () => openCustomer(el.dataset.open));
  document.querySelectorAll('#today .reason[data-event]').forEach(el => el.onclick = () => whoHad(el.dataset.area, el.dataset.event));
  document.querySelectorAll('#today [data-undo]').forEach(el => el.onclick = async ev => { ev.stopPropagation(); await rpc('filgyb_console_set_state', { p_key: el.dataset.undo, p_state: 'clear' }); toast('Back in "Needs you"'); loadToday(); });
  const f = $('#today [data-fixed]'); if (f) f.onclick = () => openSheet('<h3>✅ Fixed themselves</h3>' + o.fixedItself.map(x => `<div class="reason" data-open="${esc(x.email)}"><b>👤</b><div>${esc(x.email)}<small>saved fine ${ago(x.savedAt)}</small></div><span class="fix">Open ›</span></div>`).join(''), true);
  const q = $('#today [data-quiet]'); if (q) q.onclick = () => { openSheet(`<h3>📩 Quiet phones</h3><p class="muted" style="margin:0 0 10px">Suggested: send the friendly "check your automation" reply.</p>` +
    o.quietPhones.map(x => `<div class="reason"><b>👤</b><div data-open="${esc(x.email)}" style="cursor:pointer">${esc(x.email)}<small>last bank message ${ago(x.lastBank)}</small></div><span style="margin-left:auto;display:flex;gap:6px"><button class="btn ghost mini-btn" data-reply="${esc(x.email)}">✉️ Reply</button><button class="btn ghost mini-btn" data-qres="${esc(x.userId)}">✓ Resolved</button></span></div>`).join(''), true);
    document.querySelectorAll('[data-reply]').forEach(b => b.onclick = () => replies(b.dataset.reply, 'automation'));
    document.querySelectorAll('[data-qres]').forEach(b => b.onclick = async () => { await rpc('filgyb_console_set_state', { p_key: 'quiet:' + b.dataset.qres, p_state: 'resolved' }); b.closest('.reason').remove(); loadToday(); }); };
}
// ---------- Today: is anything broken, money, AI spend (issues #7, #10) ----------
const AI_BUDGET = 50; // your OpenAI monthly limit in dollars (set in OpenAI → Limits). Not a secret.
const GOLDAPI_LIMIT = 100; // GoldAPI requests your plan allows per month (goldapi.io → Dashboard). Not a secret.
// Why the OpenAI usage check failed, in plain words. The server sends only OpenAI's short code (never its message).
const aiWhy = ai => {
  const r = ai.reason || '', code = String(ai.error || '').replace('openai_', '');
  if (r === 'insufficient_quota' || r === 'billing_hard_limit_reached' || r === 'billing_not_active') return 'OpenAI says the account is out of credit or over its limit. Check Billing in OpenAI.';
  if (r === 'rate_limit_exceeded' || r === 'requests' || r === 'tokens') return 'OpenAI is limiting requests right now. It tries again on the next check.';
  if (code === '401' || r === 'invalid_api_key') return 'OpenAI rejected the admin key. It may be wrong or revoked.';
  if (code === '403') return 'The admin key isn’t allowed to read usage. Check its permissions in OpenAI.';
  if (code === '429') return 'OpenAI refused the usage check (429) without saying why.';
  return "OpenAI didn't answer the usage check" + (ai.error ? ' (' + ai.error + ')' : '') + '.';
};
function tiles(sel, list) { const html = list.map(([t, n, cl]) => `<div class="${cl === 'dk' ? 'dk' : ''}"><b class="${cl === 'bad' ? 'bad' : ''}" data-n="${Number(n) || 0}">${n == null || n === '' ? '—' : Number(n) || 0}</b><small>${esc(t)}</small></div>`).join(''); const el = $(sel); if (el.dataset.html !== html) { el.dataset.html = html; el.innerHTML = html; } }
// Numbers roll up to their value (skipped when the system asks for less motion).
function countUp(root) {
  if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.querySelectorAll('[data-n]').forEach(el => { const to = Number(el.dataset.n); if (!to || el.dataset.done === String(to)) return; el.dataset.done = String(to);
    const t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 700); el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
}
const anonId = e => { let h = 2166136261; for (const c of String(e)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return '#' + (h >>> 0).toString(16).slice(0, 4); };
const ONE = ['', 'One', 'Two', 'Three', 'Four', 'Five'];
let extrasAt = 0;
// Why bank texts were held, by reason code (counts only). Codes come from our own fixed list; shown with textContent.
const HOLD_LABELS = {
  unknown_card: 'Card digits not linked to an account', no_account_match: 'No account matches the card or bank', several_accounts: 'More than one account matches',
  currency_mismatch: 'Currency differs from the account', date: 'Date unclear or too old', amount: 'Amount unclear', fee: 'Fee details unclear',
  statement: 'Card statement (always asks)', installment: 'Instalment plan (always asks)', declined: 'Declined payment', own_transfer: 'Transfer between own accounts',
  top_up: 'Wallet top-up', bad_analysis: 'OpenAI answer not usable', storage: 'Phone storage locked or busy', ai_unsure: 'OpenAI unsure', other: 'Other app check', unknown: 'No reason given',
  no_transaction: 'Not a transaction', pending: 'Pending payment', financing: 'Financing', unsure_other: 'Unsure, all fields found',
  old_ai_unsure: 'OpenAI unsure (older app)', old_account: 'Account not matched (older app)', old_date: 'Date unclear (older app)', old_amount: 'Amount unclear (older app)', old_other: 'Other (older app)',
};
const FIELD_NAMES = { amount: 'amount', currency: 'currency', type: 'type', card: 'card digits', date: 'date', status: 'status', fee: 'fee' };
function holdLabel(code) {
  if (HOLD_LABELS[code]) return HOLD_LABELS[code];
  if (code.startsWith('no_')) return 'OpenAI missing: ' + code.slice(3).split('_').map(f => FIELD_NAMES[f] || f).join(', ');
  if (code.startsWith('ai_')) return 'OpenAI unsure: ' + (HOLD_LABELS[code.slice(3)] || code.slice(3)).toLowerCase();
  return code.replace(/_/g, ' ');
}
async function loadHoldReasons() {
  const r = await rpc('filgyb_console_hold_reasons', { p_hours: 168 }).catch(() => null);
  const box = $('#holdWhy'), list = $('#holdList');
  if (!r || !Array.isArray(r.reasons) || !r.reasons.length) { box.hidden = true; return; }
  box.hidden = false; list.textContent = '';
  for (const x of r.reasons.slice(0, 8)) {
    const row = document.createElement('div'); row.className = 'reason';
    const n = document.createElement('b'); n.className = 'warn'; n.textContent = String(Number(x.count) || 0);
    const body = document.createElement('div'); body.textContent = holdLabel(String(x.reason || 'unknown'));
    const sub = document.createElement('small'); const p = Number(x.people) || 0;
    sub.textContent = (x.source === 'openai' ? 'OpenAI' : 'App check') + ' · ' + p + (p === 1 ? ' person' : ' people') + ' · last ' + ago(x.last);
    body.append(sub); row.append(n, body); list.append(row);
  }
}
async function loadTodayExtras(force) {
  loadHoldReasons().catch(() => {});
  if (!force && Date.now() - extrasAt < 5 * 6e4) return; extrasAt = Date.now();
  const [h, s, tr, ext, costs] = await Promise.all([rpc('filgyb_console_health').catch(() => null), rpc('filgyb_console_stats', { p_days: 7 }).catch(() => null),
    rpc('filgyb_console_trends', { p_days: 7 }).catch(() => ({})), call('/functions/v1/filgyb-console', { body: { action: 'services' } }).catch(() => ({})), rpc('filgyb_console_costs').catch(() => [])]);
  if (!signedIn) return;
  // Is anything broken? green / amber / red per part, from the last hour of events.
  const byArea = Object.fromEntries((h?.areas || []).map(a => [a.area, a]));
  const state = area => { const a = byArea[area]; if (!a || !a.total) return ['', 'no events in the last hour']; const r = a.fails / a.total;
    return [r > 0.2 ? 'r' : a.fails ? 'a' : 'g', `${a.fails} failed of ${a.total} in the last hour`]; };
  const aiFails = Number(h?.openai?.bankUnavailable24h) || 0;
  const parts = [['Sign-in', state('account')], ['Bank texts', state('bank')], ['AI', h ? [aiFails > 5 ? 'r' : aiFails ? 'a' : 'g', aiFails + ' times unavailable or limited in 24 h'] : ['', '']],
    ['Apple', state('subscription')], ['Email', ['', 'not checked yet']]];
  $('#tSvc').innerHTML = parts.map(([n, [c, t]]) => `<span title="${esc(t)}"><i class="${c}"></i>${esc(n)}</span>`).join('');
  const bad = parts.filter(([, [c]]) => c === 'r').length, warn = parts.filter(([, [c]]) => c === 'a').length;
  $('#tHead').innerHTML = !h ? 'Couldn’t check the services' : bad ? `Something is <span class="it">failing</span>` : warn ? `<span class="it">${ONE[warn] || warn}</span> ${warn === 1 ? 'thing needs' : 'things need'} a look` : `<span class="it">Everything</span> is working`;
  $('#tSub').textContent = !h ? 'Try again in a minute, or open Health.' : bad || warn ? parts.filter(([, [c]]) => c === 'r' || c === 'a').map(([n, [, t]]) => n + ': ' + t).join(' · ') : 'No failures in the last hour.';
  // Money, last 7 days.
  if (s) { const apple = Object.fromEntries((s.apple?.rows || []).map(x => [x.report + ':' + x.key, Number(x.value)]));
    tiles('#tMoney', [['new paying', tr.newPaying ? tr.newPaying[0] : null], ['didn’t renew', s.plans.endedRecently, s.plans.endedRecently ? 'bad' : ''],
      ['cancelled (Apple)', apple['subscription_event:event:Cancel'] ?? null], ['ending in 7 days', s.plans.endingIn7Days]]);
    $('#tMoneyNote').textContent = 'Paying now: ' + ((s.plans.annualActive || 0) + (s.plans.monthlyActive || 0)) + ' · free days: ' + (s.plans.gifts || 0) + '. Trials and renewals need a server update.'; }
  // AI spend this month, against your OpenAI limit.
  const ai = ext.openai || {};
  $('#aiMonth').textContent = new Date().toLocaleDateString([], { month: 'long' });
  if (!ai.configured || ai.error) { $('#aiSpend').textContent = '—'; $('#aiOf').textContent = !ai.configured ? 'Add the OpenAI admin key to see spend' : aiWhy(ai); badge($('#aiState'), 'a', 'Not available'); }
  else { const m = Number(ai.month) || 0, pct = Math.round(m / AI_BUDGET * 100);
    $('#aiSpend').textContent = money(m); $('#aiOf').textContent = 'of your $' + AI_BUDGET + ' monthly limit'; $('#aiToday').textContent = 'today ' + money(ai.today);
    $('#aiPct').textContent = pct + '%'; $('#aiRing').style.strokeDashoffset = String(226.2 * (1 - Math.min(1, m / AI_BUDGET)));
    badge($('#aiState'), pct >= 100 ? 'r' : pct >= 80 ? 'a' : 'g', pct >= 100 ? 'Over the limit' : pct >= 80 ? 'Over 80%' : 'On track');
    const days = (ai.days || []).slice(-14), max = Math.max(0.01, ...days.map(d => d.usd)), w = 220 / Math.max(1, days.length);
    $('#aiDays').innerHTML = days.map((d, i) => `<rect x="${(i * w + 1).toFixed(1)}" y="${32 - d.usd / max * 30}" width="${Math.max(1, w - 3).toFixed(1)}" height="${d.usd / max * 30}" rx="2" fill="#2E5380" opacity=".8"><title>${esc(d.day)}: ${money(d.usd)}</title></rect>`).join(''); }
  const top = (costs || []).slice().sort((a, b) => (b.requests || 0) - (a.requests || 0)).slice(0, 3);
  $('#aiTop').textContent = top.length ? top.map(x => 'user ' + anonId(x.email) + ' · ' + (x.requests || 0) + ' calls').join('\n') : 'No AI use yet.';
  countUp($('#tMoney'));
}
const keyName = k => { const [kind, rest] = [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)];
  if (kind === 'reason') { const [a, ...e] = rest.split('.'); return label({ area: a, event: e.join('.') }); }
  if (kind === 'quiet') return 'Quiet phone · ' + (emailOf(rest) || 'customer'); if (kind === 'user') return 'Customer · ' + (emailOf(rest) || rest.slice(0, 8));
  if (kind === 'expect') return 'Expected · ' + (emailOf(rest.replace('user:', '')) || 'customer'); return k; };
const emailOf = id => (lastOverview?.people || []).concat(lastOverview?.quietPhones || [], lastOverview?.fixedItself || []).find(p => p.userId === id)?.email;
function stateButtons(key, what) {
  return `<div class="statebox"><label class="l">What happened? (optional, remembered for next time)</label><input class="field" id="stNote" maxlength="1000" placeholder="e.g. OpenAI outage 3–3:20 pm, recovered by itself">
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn green" data-st="resolved">✓ Resolved</button><button class="btn ghost" data-st="snoozed">⏰ Snooze 24 h</button>${what === 'reason' ? '' : '<button class="btn ghost" data-st="expected">🙈 Expected for this person</button>'}</div>
   <small class="muted" style="display:block;margin-top:6px">Resolved and snoozed problems come back only if something new happens.</small></div>`;
}
function wireState(key, after) {
  document.querySelectorAll('#sbody [data-st]').forEach(b => b.onclick = async () => {
    const st = b.dataset.st, k = st === 'expected' ? 'expect:' + key : key;
    await rpc('filgyb_console_set_state', { p_key: k, p_state: st, p_hours: 24, p_note: $('#stNote').value.trim() || null });
    if (st === 'resolved' && key.startsWith('reason:')) { const alertKey = ALERT_FOR[key.slice(7)]; if (alertKey) await rpc('filgyb_console_mute_alert', { p_key: alertKey, p_hours: 24 }).catch(() => {}); }
    closeSheet(); toast(st === 'resolved' ? 'Marked resolved ✓' : st === 'snoozed' ? 'Snoozed for 24 hours' : 'Won’t flag this person again'); after?.();
  });
}
const ALERT_FOR = { 'bank.openai_unavailable': 'bank_openai', 'bank.openai_unreadable': 'bank_openai', 'bank.limit_project': 'bank_limit', 'subscription.apple_unavailable': 'purchases',
  'subscription.purchase_unverifiable': 'purchases', 'voice.analysis_failed': 'voice', 'market.price_failed': 'metals', 'market.rates_failed': 'rates' };
async function whoHad(area, event) {
  const events = (await rpc('filgyb_console_live', { p_after: 0, p_limit: 300, p_only_problems: true })).filter(e => e.area === area && e.event === event && Date.parse(e.at) > Date.now() - hours * 36e5);
  const people = [...new Map(events.filter(e => e.email).map(e => [e.email, e])).values()];
  openSheet(`<h3>${AREAS[area]?.[0] || ''} ${esc(label({ area, event }))}</h3><p class="muted" style="margin:0 0 10px">${esc(fixFor({ area, event }) || '')}</p>` +
    (people.map(e => `<div class="reason" data-open="${esc(e.email)}"><b>👤</b><div>${esc(e.email)}<small>${ago(e.at)}${e.app ? ' · app ' + esc(e.app) : ''}</small></div><span class="fix">Open ›</span></div>`).join('') || '<div class="empty">No named customers (for example, a server-wide problem).</div>') +
    stateButtons(reasonKey(area, event), 'reason'), true);
  wireState(reasonKey(area, event), loadToday);
}
document.querySelectorAll('[data-hours]').forEach(b => b.onclick = () => { hours = Number(b.dataset.hours); markRange('[data-hours]', b.dataset.hours); loadToday(); });
const markRange = (sel, v) => document.querySelectorAll(sel).forEach(x => x.classList.toggle('on', x.dataset[sel.includes('hours') ? 'hours' : 'range'] == v));
$('#testers').onchange = async e => { await rpc('filgyb_console_settings', { p_hide_testers: e.target.checked }); toast(e.target.checked ? 'Testers hidden from "Needs you" and alerts' : 'Testers shown'); loadToday(); };

// ---------- Ready-made replies (Arabic first, then English) ----------
const SIGN = { ar: 'باسم\nفريق FilGyb', en: 'Basem\nThe FilGyb team' };
const REPLIES = {
  automation: { t: '📩 Bank messages stopped', s: 'رسائل البنك وصلت لك؟ / Your bank messages in FilGyb',
    ar: 'أهلاً 👋\n\nلاحظنا إن رسائل البنك ما وصلت لـ FilGyb من كم يوم، وغالباً السبب بسيط: iPhone أحياناً يوقف الأتمتة بعد التحديث.\n\nللتأكد خلال دقيقة:\n١. افتح تطبيق الاختصارات ← الأتمتة\n٢. تأكد إن أتمتة رسائل البنك مفعّلة و«تشغيل فوري» مختار\n٣. افتح FilGyb مرة وحدة عشان يرسل أي رسائل محفوظة\n\nوإذا احتجت أي مساعدة، رد على هالإيميل ونساعدك بكل سرور.',
    en: 'Hi there 👋\n\nWe noticed your bank messages haven’t reached FilGyb for a few days. Usually it’s something small: iOS sometimes switches automations off after an update.\n\nA one-minute check:\n1. Open Shortcuts → Automation\n2. Make sure the bank message automation is on and set to “Run Immediately”\n3. Open FilGyb once so it sends anything it saved\n\nIf anything looks off, just reply and we’ll sort it out together.' },
  update: { t: '⬆️ Please update FilGyb', s: 'تحديث جديد لـ FilGyb / A FilGyb update for you',
    ar: 'أهلاً 👋\n\nفيه نسخة أحدث من FilGyb فيها تحسينات وإصلاحات للمشكلة اللي واجهتك.\n\nحدّث التطبيق من App Store (أو TestFlight إذا كنت من المختبرين)، وافتحه مرة وحدة، وكل شيء محفوظ بيرجع يشتغل تلقائياً.\n\nشكراً على صبرك 🙏',
    en: 'Hi there 👋\n\nThere’s a newer version of FilGyb with fixes for the issue you ran into.\n\nUpdate from the App Store (or TestFlight if you’re testing with us), open FilGyb once, and everything it saved will carry on automatically.\n\nThanks for your patience 🙏' },
  signin: { t: '🔐 Sign in again', s: 'خطوة صغيرة في FilGyb / One small step in FilGyb',
    ar: 'أهلاً 👋\n\nيبدو إن تسجيل الدخول في FilGyb انتهى، فرسائل البنك محفوظة بأمان على جوالك لكنها ما انرسلت.\n\nافتح FilGyb وسجّل دخولك بنفس الطريقة اللي استخدمتها أول مرة (Apple أو Google أو الإيميل)، وبعدها تتسجّل الرسائل تلقائياً.',
    en: 'Hi there 👋\n\nIt looks like your FilGyb sign-in expired, so your bank messages are saved safely on your iPhone but haven’t been sent yet.\n\nOpen FilGyb and sign in the same way you did the first time (Apple, Google or email), and they’ll be recorded automatically.' },
  consent: { t: '🛡 Turn on automatic analysis', s: 'تفعيل التحليل التلقائي / Turning on automatic analysis',
    ar: 'أهلاً 👋\n\nعشان يقرأ FilGyb رسائل البنك تلقائياً، يحتاج موافقتك مرة وحدة.\n\nافتح FilGyb ← الإعدادات ← الخصوصية والموافقة، وفعّل التحليل التلقائي. بعدها كل الرسائل المحفوظة بتتسجّل لحالها.',
    en: 'Hi there 👋\n\nFilGyb needs your OK once before it can read bank messages automatically.\n\nOpen FilGyb → Settings → Privacy & consent and turn on automatic analysis. Everything it saved will then be recorded on its own.' },
  gift: { t: '🎁 Free days given', s: 'هدية من FilGyb 🎁 / A little gift from FilGyb 🎁',
    ar: 'أهلاً 👋\n\nأضفنا لحسابك أيام مجانية من FilGyb Pro كهدية منا ❤️\n\nافتح FilGyb وبتلقاها جاهزة (تظهر في الإعدادات باسم «هدية FilGyb Pro»). ما تحتاج تسوي أي شيء ثاني.\n\nاستمتع!',
    en: 'Hi there 👋\n\nWe’ve added free days of FilGyb Pro to your account, as a little gift from us ❤️\n\nJust open FilGyb and it’s ready (Settings shows “FilGyb Pro gift”). Nothing else to do.\n\nEnjoy!' },
  otherAccount: { t: '💳 Plan is on another sign-in', s: 'اشتراكك في FilGyb محفوظ / Your FilGyb plan is safe',
    ar: 'أهلاً 👋\n\nاشتراكك محفوظ وما ضاع شيء 🙂 بس هو مربوط بطريقة تسجيل دخول ثانية غير اللي تستخدمها الحين.\n\nسجّل خروج من FilGyb، وادخل بالطريقة اللي استخدمتها وقت الاشتراك (مثلاً Apple)، وبيرجع اشتراكك مباشرة.\n\nإذا مو متأكد أي طريقة، رد علينا ونساعدك.',
    en: 'Hi there 👋\n\nYour plan is safe and nothing is lost 🙂 It’s just linked to a different sign-in than the one you’re using now.\n\nSign out of FilGyb and sign in the way you did when you subscribed (for example with Apple), and your plan will be right there.\n\nNot sure which one? Just reply and we’ll help.' },
  restore: { t: '🔄 Tap Restore', s: 'استعادة الاشتراك في FilGyb / Restoring your FilGyb plan',
    ar: 'أهلاً 👋\n\nApple أحياناً تتأخر دقائق في تأكيد الاشتراك. افتح FilGyb ← الإعدادات ← الاشتراك واضغط «استعادة»، وبيتفعّل اشتراكك.\n\nوإذا ما ضبط، رد علينا ونتابعه معك.',
    en: 'Hi there 👋\n\nApple sometimes takes a few minutes to confirm a plan. Open FilGyb → Settings → Plan and tap “Restore”, and you’re all set.\n\nIf it still doesn’t work, just reply and we’ll follow it up with you.' },
  winback: { t: '💙 We miss you', s: 'وحشتنا في FilGyb 💙 / We miss you at FilGyb 💙',
    ar: 'أهلاً 👋\n\nلاحظنا إن اشتراكك في FilGyb انتهى، وحبينا نقول: وحشتنا! 💙\n\nإذا فيه شيء ما عجبك أو تتمنى نضيفه، رد علينا بكلمة، رأيك يفرق معنا كثير. وإذا حبيت ترجع، كل سجلاتك موجودة وتنتظرك.',
    en: 'Hi there 👋\n\nWe noticed your FilGyb plan ended, and wanted to say: we miss you! 💙\n\nIf something didn’t feel right, or there’s something you wish FilGyb did, a one-line reply means a lot to us. And if you come back, all your records are right where you left them.' },
  thanks: { t: '🙏 Thank you', s: 'شكراً لك من FilGyb 🙏 / Thank you from FilGyb 🙏',
    ar: 'أهلاً 👋\n\nشكراً إنك معنا في FilGyb 🙏 وجودك يفرق معنا.\n\nأي سؤال أو فكرة، رد على هالإيميل مباشرة، نقرأ كل رسالة.',
    en: 'Hi there 👋\n\nThank you for being part of FilGyb 🙏 It truly means a lot.\n\nAny question or idea, just reply to this email. We read every message.' },
};
function replies(email, pick) {
  const code = current?.user?.email === email && current?.extra?.supportCode ? current.extra.supportCode : '';
  openSheet(`<h3>✉️ Ready-made replies for ${esc(email)}</h3><p class="muted" style="margin:0 0 10px">Arabic first, then English. Opens your email app with it written; you can edit before sending.</p>` +
    Object.entries(REPLIES).map(([k, r]) => `<div class="reason ${k === pick ? 'pick' : ''}" data-r="${k}"><b>${r.t.split(' ')[0]}</b><div>${esc(r.t.slice(r.t.indexOf(' ') + 1))}<small>${esc(r.en.split('\n')[2].slice(0, 90))}…</small></div><span class="fix">Write ›</span></div>`).join(''));
  document.querySelectorAll('#sbody [data-r]').forEach(el => el.onclick = () => {
    const r = REPLIES[el.dataset.r];
    const body = r.ar + '\n\n' + SIGN.ar + '\n\n— — —\n\n' + r.en + '\n\n' + SIGN.en + (code ? '\n\nSupport code: ' + code : '');
    location.href = 'mailto:' + encodeURIComponent(email) + '?subject=' + encodeURIComponent(r.s) + '&body=' + encodeURIComponent(body);
  });
}

// ---------- Customers ----------
let current = null, kindFilter = 'all';
async function openCustomer(email) { closeSheet(); tab('customer'); $('#q').value = email; kindFilter = 'all'; await search(); }
async function search() {
  let q = $('#q').value.trim(); const r = $('#result');
  if (q.length < 3) { r.innerHTML = '<div class="card empty">Type at least 3 letters of an email, or a support code like FG-94E447AC.</div>'; return; }
  r.innerHTML = '<div class="card empty">Searching…</div>';
  if (/^\s*fg-?[0-9a-f]{8}\s*$/i.test(q)) { const email = await rpc('filgyb_console_find_code', { p_code: q }); if (!email) { r.innerHTML = `<div class="card empty">No account has support code <b>${esc(q.toUpperCase())}</b>.</div>`; return; } q = email; $('#q').value = email; }
  const c = await rpc('filgyb_console_customer', { p_query: q });
  if (!c.user) {
    r.innerHTML = c.matches?.length ? `<div class="card matches">${c.matches.map(m => `<div class="reason" data-open="${esc(m.email)}"><b>👤</b><div>${esc(m.email)}</div><span class="fix">Open ›</span></div>`).join('')}</div>`
      : `<div class="card empty">No FilGyb account matches <b>${esc(q)}</b>.</div>`;
    r.querySelectorAll('[data-open]').forEach(el => el.onclick = () => openCustomer(el.dataset.open)); return;
  }
  c.extra = await rpc('filgyb_console_customer_extra', { p_user_id: c.user.id }).catch(() => ({}));
  current = c; drawCustomer();
}
// Same event repeated back to back becomes one row "×n".
function grouped(list) {
  const out = [];
  for (const e of list) { const last = out[out.length - 1];
    if (last && last.area === e.area && last.event === e.event && last.outcome === e.outcome) { last.times = (last.times || 1) + 1; last.firstAt = e.at; } else out.push({ ...e }); }
  return out;
}
function drawCustomer() {
  const c = current, u = c.user, x = c.extra || {}, r = $('#result');
  const plan = c.plans.find(p => p.active && p.environment === 'Production') || c.plans.find(p => p.active);
  const planText = u.giftUntil && Date.parse(u.giftUntil) > Date.now() ? ['🎁 Free days until ' + day(u.giftUntil), 'ok']
    : plan ? [(plan.plan === 'annual' ? 'FilGyb Pro · annual' : 'FilGyb · monthly') + ' · until ' + day(plan.until) + (plan.environment === 'Sandbox' ? ' (TestFlight)' : ''), 'ok']
    : u.reviewUntil && Date.parse(u.reviewUntil) > Date.now() ? ['Review access until ' + day(u.reviewUntil), 'ok']
    : c.plans.length ? ['No active plan · ended ' + day(c.plans[0].until), 'bad'] : ['No plan', 'warn'];
  const dev = c.devices.find(d => !d.web) || c.devices[0];
  const fails = c.counts.fails, warns = c.counts.warns;
  const health = x.expected ? ['b-g', 'Expected'] : fails > 2 ? ['b-r', 'Needs help'] : fails || warns > 3 ? ['b-a', 'Watch'] : ['b-g', 'Healthy'];
  const kinds = ['all', ...new Set(c.timeline.map(e => e.area))];
  const st = x.state ? (x.state.state === 'snoozed' && Date.parse(x.state.until) < Date.now() ? null : x.state) : null;
  r.innerHTML = `<div class="card summary"><div><small>Email</small><b>${esc(u.email)}</b>${x.tester ? ' <span class="badge b-a">tester</span>' : ''}</div><div><small>Account since</small><b>${day(u.createdAt)}</b></div>
   <div><small>Signs in with</small><b>${esc((u.methods || []).join(' · ') || '—')}</b></div><div><small>Last sign-in</small><b>${ago(u.lastSignIn)}</b><small>${dev ? (dev.web ? 'web' : 'app build ' + esc(dev.app ?? '?') + ' · Darwin ' + esc(dev.system ?? '?')) : ''}</small></div>
   <div><small>Plan</small><b class="${planText[1]}">${esc(planText[0])}</b></div><div><small>Bank messages saved (7 days)</small><b>${c.counts.bankSaved7d}</b><small>last bank event ${ago(c.counts.lastBank)}</small></div>
   <div><small>Problems (30 days)</small><b class="${fails ? 'bad' : warns ? 'warn' : 'ok'}">${fails} failed · ${warns} to check</b>${st ? `<small>${st.state === 'resolved' ? '✓ resolved' : '⏰ snoozed'} ${ago(st.at)}${st.note ? ': ' + esc(st.note) : ''}</small>` : ''}</div>
   <div><small>Health · support code</small><span class="badge ${health[0]}">${health[1]}</span> <b style="font-family:ui-monospace,Menlo,monospace;font-size:12.5px">${esc(x.supportCode || '')}</b></div>
   <div style="grid-column:1/-1"><small>Your notes (only you see them)</small>${c.notes.map(n => `<div class="mini"><span>${day(n.at)}: ${esc(n.note)}</span></div>`).join('')}
    <div style="display:flex;gap:8px;margin-top:6px"><input class="field" id="note" placeholder="Add a note, e.g. uses two phones · prefers Arabic" maxlength="2000"><button class="btn ghost" id="addNote">Save</button></div></div>
   <div style="grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="handle">✓ Handle their problems</button><button class="btn green" id="give">🎁 Give access</button>${u.giftUntil && Date.parse(u.giftUntil) > Date.now() ? '<button class="btn ghost" id="endGift">Take free days back</button>' : ''}
    <button class="btn ghost" id="reply">✉️ Ready-made replies</button><button class="btn ghost" id="tester">${x.markedTester ? 'Not a tester' : '🧪 Mark as tester'}</button>${x.expected ? '<button class="btn ghost" id="unexpect">Flag again</button>' : ''}</div></div>
  <div class="filters" id="cfilters">${kinds.map(k => `<button data-k="${k}" class="${k === kindFilter ? 'on' : ''}">${k === 'all' ? 'Everything' : (AREAS[k]?.[0] || '') + ' ' + (AREAS[k]?.[1] || k)}</button>`).join('')}<button data-k="problems" class="${kindFilter === 'problems' ? 'on' : ''}">Only problems</button></div><div class="card" id="tl"></div>`;
  const tl = $('#tl');
  grouped(c.timeline.filter(e => kindFilter === 'all' || (kindFilter === 'problems' ? ['warn', 'fail'].includes(e.outcome) : e.area === kindFilter))).forEach(e => tl.appendChild(row(e)));
  if (!tl.children.length) tl.innerHTML = '<div class="empty">Nothing in this view yet.</div>';
  r.querySelectorAll('#cfilters button').forEach(b => b.onclick = () => { kindFilter = b.dataset.k; drawCustomer(); });
  $('#give').onclick = giveAccess;
  $('#reply').onclick = () => replies(u.email, guessReply(c));
  $('#handle').onclick = () => { openSheet(`<h3>✓ Handle ${esc(u.email)}’s problems</h3>` + stateButtons('user:' + u.id, 'user')); wireState('user:' + u.id, search); };
  $('#tester').onclick = async () => { await rpc('filgyb_console_mark_tester', { p_user_id: u.id, p_tester: !x.markedTester }); toast(x.markedTester ? 'No longer a tester' : 'Marked as tester'); search(); };
  if ($('#unexpect')) $('#unexpect').onclick = async () => { await rpc('filgyb_console_set_state', { p_key: 'expect:user:' + u.id, p_state: 'clear' }); toast('Will flag their problems again'); search(); };
  if ($('#endGift')) $('#endGift').onclick = async () => { await rpc('filgyb_console_end_gift', { p_user_id: u.id }); toast('Free days taken back'); search(); };
  $('#addNote').onclick = async () => { const t = $('#note').value.trim(); if (!t) return; await rpc('filgyb_console_add_note', { p_user_id: u.id, p_note: t }); toast('Note saved'); search(); };
}
const guessReply = c => { const recent = c.timeline.filter(e => ['warn', 'fail'].includes(e.outcome)).map(e => e.area + '.' + e.event);
  if (recent.some(e => e === 'subscription.other_account')) return 'otherAccount'; if (recent.some(e => /apple_updating|purchase_failed|restore_failed/.test(e))) return 'restore';
  if (recent.some(e => e === 'bank.signed_out')) return 'signin'; if (recent.some(e => e === 'bank.no_consent')) return 'consent';
  if (recent.some(e => e.startsWith('bank.'))) return 'update'; if (c.plans.length && !c.plans.some(p => p.active)) return 'winback'; return 'thanks'; };

function row(e, live) {
  const [ic] = AREAS[e.area] || ['•'], [cl, lab] = PILL[e.outcome] || PILL.info;
  const el = document.createElement('div'); el.className = 'ev';
  const why = whyFor(e);
  const note = [why ? 'Why: ' + why[0] : null, fixFor(e), detailText(e.detail)].filter(Boolean).join(' · ');
  el.innerHTML = `<time>${live ? new Date(e.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : ago(e.at)}</time><span class="i">${ic}</span>${live ? `<span class="who" title="${esc(e.email || '')}">${esc(e.email || '—')}</span>` : ''}<div class="what">${esc(label(e))}${e.times > 1 ? ` <b class="warn">×${e.times}</b>` : ''}${whoBadge(e)}${note ? `<small>${esc(note)}</small>` : ''}${e.times > 1 ? `<small>from ${ago(e.firstAt)}</small>` : ''}</div><span class="pill ${cl}">${lab}</span>`;
  const who = WHO[whoFor(e)];
  el.onclick = () => openSheet(`<h3>${ic} ${esc(label(e))}</h3><div class="kv">${[['Customer', e.email || '—'], ['When', new Date(e.at).toLocaleString()], ['Area', AREAS[e.area]?.[1] || e.area], ['From', e.source],
    ['Why', why ? why[0] : ['warn', 'fail'].includes(e.outcome) ? 'No exact reason recorded (older app build or older server version)' : '—'], ['Who can fix it', who ? who[1] : '—'],
    ['What to do', fixFor(e) || '—'], ['Details', detailText(e.detail) || '—'], ['App', e.app || '—'], ['iOS', e.os || '—'], ['Message ref', e.capture ? e.capture + '…' : '—'], ['Code', e.area + '.' + e.event + (e.detail?.reason ? ' · ' + e.detail.reason : '')]]
    .map(([k, v]) => `<span>${k}</span><div>${esc(v)}</div>`).join('')}</div>${live && e.email ? `<button class="btn ghost" style="margin-top:12px" data-open="${esc(e.email)}">Open customer ›</button>` : ''}`, true);
  return el;
}
function giveAccess() {
  const u = current.user;
  openSheet(`<h3>🎁 Give access to ${esc(u.email)}</h3>
   <div class="opt on" data-o="days"><input type="radio" name="o" checked><div><b>Free days of FilGyb Pro</b><small>Opens straight away in the app (Settings shows "FilGyb Pro gift"). Added on top of any free days they already have.</small></div></div>
   <div class="opt" data-o="code"><input type="radio" name="o"><div><b>Apple offer code</b><small>Apple doesn't let other systems create codes. This opens App Store Connect → your subscription → Offer Codes, where you copy a one-time code and email it to them.</small></div></div>
   <div id="ofields"></div>
   <label class="l">Note (only you see it)</label><input class="field" id="reason" maxlength="300" placeholder="e.g. Sorry for the bank message problem">
   <div style="display:flex;gap:8px;margin-top:14px"><button class="btn green" id="confirm">Give access</button><button class="btn ghost" id="cancel">Cancel</button></div>`);
  const fields = o => { $('#ofields').innerHTML = o === 'days' ? `<label class="l">How long</label><select class="field" id="days"><option value="7">7 days</option><option value="30" selected>30 days</option><option value="90">90 days</option><option value="365">1 year</option></select>` : '';
    $('#confirm').textContent = o === 'days' ? 'Give free days' : 'Open App Store Connect'; };
  fields('days');
  document.querySelectorAll('.opt').forEach(o => o.onclick = () => { document.querySelectorAll('.opt').forEach(x => { x.classList.toggle('on', x === o); x.querySelector('input').checked = x === o; }); fields(o.dataset.o); });
  $('#cancel').onclick = closeSheet;
  $('#confirm').onclick = async () => {
    if (document.querySelector('.opt.on').dataset.o === 'code') {
      window.open('https://appstoreconnect.apple.com/apps', '_blank', 'noopener');
      await rpc('filgyb_console_add_note', { p_user_id: u.id, p_note: 'Offer code: opened App Store Connect' + ($('#reason').value.trim() ? ' · ' + $('#reason').value.trim() : '') }).catch(() => {});
      closeSheet(); return;
    }
    const days = Number($('#days').value);
    if (!confirm(`Give ${days} free days of FilGyb Pro to ${u.email}?`)) return;
    const res = await rpc('filgyb_console_give_days', { p_user_id: u.id, p_days: days, p_note: $('#reason').value.trim() || null });
    closeSheet(); toast('Free days until ' + day(res.until)); search();
  };
}
$('#go').onclick = () => { kindFilter = 'all'; search(); };
$('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { kindFilter = 'all'; search(); } });

// ---------- Stats ----------
let range = 30, appleAsked = false, lastStats = null;
// CSV export of a list (opens a download). Only what the list already shows.
function csv(name, rows) {
  if (!rows.length) { toast('Nothing to export'); return; }
  const cols = Object.keys(rows[0]), safe = v => /^[=+\-@\t\r]/.test(v) ? "'" + v : v, q = v => '"' + safe(String(v ?? '')).replace(/"/g, '""') + '"';
  const blob = new Blob(['\ufeff' + [cols.join(','), ...rows.map(r => cols.map(c => q(r[c])).join(','))].join('\n')], { type: 'text/csv' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'filgyb-' + name + '-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function loadStats() {
  if (!appleAsked) { appleAsked = true; call('/functions/v1/filgyb-console', { body: { action: 'apple_stats' } }).then(r => { window.appleConfigured = r.configured; if (r.configured) loadStats(); }).catch(() => {}); }
  const [s, tr] = await Promise.all([rpc('filgyb_console_stats', { p_days: range }), rpc('filgyb_console_trends', { p_days: range }).catch(() => ({}))]), p = s.plans;
  const arrow = (pair, goodUp = true) => { if (!pair) return ''; const [now, before] = pair.map(Number); if (!before && !now) return '';
    if (!before) return ' <span class="d up">▲ new</span>'; const pc = Math.round((now - before) / before * 100); if (!pc) return ' <span class="d">= same</span>';
    return ` <span class="d ${(pc > 0) === goodUp ? 'up' : 'down'}">${pc > 0 ? '▲' : '▼'} ${Math.abs(pc)}%</span>`; };
  const apple = Object.fromEntries((s.apple.rows || []).map(x => [x.report + ':' + x.key, Number(x.value)]));
  const subscribe = apple['subscription_event:event:Subscribe'] ?? null, cancel = apple['subscription_event:event:Cancel'] ?? null;
  const K = [['Downloads', apple['sales:downloads'] ?? '—', 'from Apple · last ' + range + ' days', arrow(tr.downloads)], ['Accounts', s.accounts, s.newAccounts + ' new in ' + range + ' days', arrow(tr.newAccounts)],
    ['Paying now', p.annualActive + p.monthlyActive, 'annual ' + p.annualActive + ' · monthly ' + p.monthlyActive], ['Active this week', s.activeWeek, 'opened FilGyb in 7 days'],
    ['Ending in 7 days', p.endingIn7Days, 'renew or end soon'], ["Didn't renew", p.endedRecently, 'ended in ' + range + ' days · ' + p.ended + ' all time', arrow(tr.ended, false)],
    ['Cancelled (auto-renew off)', cancel ?? '—', 'from Apple · ' + range + ' days', arrow(tr.cancels, false)], ['Free days (gifts)', p.gifts, 'TestFlight testers: ' + p.sandboxActive]];
  K[2][3] = arrow(tr.newPaying);
  $('#kpis').innerHTML = K.map(([t, v, sub, trend]) => `<div class="card pad kpi"><small>${t}</small><div class="big">${esc(v)}</div>${trend || ''}<small>${esc(sub)}</small><small class="muted">${trend ? 'vs the ' + range + ' days before' : ''}</small></div>`).join('');
  lastStats = s;
  const days = s.signupsByDay, max = Math.max(1, ...days.map(d => d.count)), w = 320 / Math.max(1, range);
  const at = Object.fromEntries(days.map(d => [d.day, d.count])); let bars = '';
  for (let i = 0; i < range; i++) { const dd = new Date(Date.now() - (range - 1 - i) * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' }), n = at[dd] || 0;
    bars += `<rect x="${(i * w + 0.5).toFixed(1)}" y="${130 - n / max * 120}" width="${Math.max(1, w - 1).toFixed(1)}" height="${n / max * 120}" fill="#2E5380" rx="1.5"><title>${dd}: ${n}</title></rect>`; }
  $('#chart').innerHTML = bars + '<line x1="0" y1="130" x2="320" y2="130" stroke="rgba(17,24,32,.2)"/>';
  $('#chartNote').textContent = s.newAccounts + ' new accounts · busiest day ' + max;
  $('#apple').innerHTML = window.appleConfigured === false ? '<span>Not connected yet: add the App Store Connect key (see the setup steps)</span>'
    : [['Downloads', apple['sales:downloads']], ['Re-downloads', apple['sales:redownloads']], ['Started a subscription', subscribe], ['Cancelled', cancel],
       ['Refunds', apple['subscription_event:event:Refund']], ['Last report', s.apple.lastDay ? day(s.apple.lastDay) : 'none yet']].filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => `<span>${k}: <b>${esc(v)}</b></span>`).join('') || '<span>Waiting for the first daily report…</span>';
  const li = (x, when) => `<div class="li" data-open="${esc(x.email)}" style="cursor:pointer">👤 ${esc(x.email)}<span>${x.plan} · ${day(x[when])}</span></div>`;
  $('#ending').innerHTML = s.endingList.map(x => li(x, 'until')).join('') || '<div class="empty">None this week.</div>';
  $('#ended').innerHTML = s.endedList.map(x => li(x, 'ended')).join('') || '<div class="empty">Nobody has left. ✓</div>';
  const countries = (s.apple.rows || []).filter(x => x.report === 'sales' && x.key.startsWith('country:')).sort((a, b) => b.value - a.value);
  const total = countries.reduce((a, x) => a + Number(x.value), 0) || 1;
  $('#regions').innerHTML = countries.slice(0, 12).map(x => `<div class="li">${esc(x.key.slice(8))}<span>${x.value} downloads · <b>${Math.round(x.value / total * 100)}%</b></span></div>`).join('') || '<div class="empty">Comes from Apple once the key is added.</div>';
  document.querySelectorAll('#stats [data-open]').forEach(el => el.onclick = () => openCustomer(el.dataset.open));
}
document.querySelectorAll('[data-range]').forEach(b => b.onclick = () => { range = Number(b.dataset.range); markRange('[data-range]', range); loadStats(); });

// ---------- Health ----------
async function loadHealth() {
  const h = await rpc('filgyb_console_health');
  const names = { bank: '📩 Bank message reader', subscription: '💳 Purchases & restore', account: '🔐 Accounts', voice: '🎙️ Voice', app: '📱 App check-ins', filo: '🧠 Filo' };
  const byArea = Object.fromEntries(h.areas.map(a => [a.area, a]));
  let worst = 'g';
  $('#svcs').innerHTML = Object.entries(names).map(([k, n]) => {
    const a = byArea[k], rate = a && a.total ? a.fails / a.total : 0, c = !a ? 'n' : rate > 0.2 ? 'r' : a.fails ? 'a' : 'g';
    if (c === 'r' || (c === 'a' && worst === 'g')) worst = c;
    return `<div class="card svc"><div class="h"><span class="dot2" style="background:${{ g: '#22c55e', a: '#f59e0b', r: '#ef4444', n: '#475569' }[c]}"></span>${n}</div><small>${a ? `${a.total} events · ${a.fails} failed in the last hour` : 'No events in the last hour'}</small>${a?.lastFail ? `<small>Last failure ${ago(a.lastFail)}</small>` : ''}</div>`;
  }).join('');
  const spark = h.failsByHour.map(x => `<i title="${new Date(x.hour).toLocaleTimeString([], { hour: '2-digit' })}: ${x.fails} failed of ${x.total}" style="height:${4 + Math.min(22, x.fails * 4)}px;" class="${x.fails ? 'f' : ''}"></i>`).join('');
  $('#svcs').insertAdjacentHTML('beforeend', `<div class="card svc"><div class="h">⏱ Failures by hour (24 h)</div><div class="spark">${spark || '<small>None</small>'}</div></div>`);
  $('#overall').className = 'badge ' + { g: 'b-g', a: 'b-a', r: 'b-r' }[worst]; $('#overall').textContent = { g: 'All good', a: 'Some failures', r: 'Something is failing' }[worst];
  const o = h.openai;
  $('#ai').innerHTML = [`Bank reader ${o.bankToday} / ${o.bankLimit} today`, `Filo ${o.filoToday} today`, `OpenAI unavailable or limit hit (24 h): ${o.bankUnavailable24h}`].map(x => `<span>${esc(x)}</span>`).join('');
  loadSupabase().catch(() => {});
  $('#versions').innerHTML = h.builds.map(b => `<span>build ${esc(b.app)} · ${b.people} ${b.people === 1 ? 'person' : 'people'}</span>`).join('') || '<span>No app sign-ins yet</span>';
}

// ---------- Services ----------
const money = v => '$' + (Number(v) || 0).toFixed(2);
const age = iso => { if (!iso) return '—'; const h = (Date.now() - Date.parse(iso)) / 36e5; return h < 1 ? Math.round(h * 60) + ' min' : h < 48 ? Math.round(h) + ' h' : Math.round(h / 24) + ' days'; };
const badge = (el, kind, text) => { el.className = 'badge ' + { g: 'b-g', a: 'b-a', r: 'b-r' }[kind]; el.textContent = text; };
let serverServices = null, lastCosts = [];
// "Is it working?" for OpenAI and GoldAPI, from real traffic (counts and times only). Neither service lets
// other programs read the credit or requests left, so the cards show the last time each one answered.
function healthCards(db, ai) {
  const o = db.openai || {}, m = db.market, t = v => v ? Date.parse(v) : 0;
  if (!m || !('lastOk' in o)) { $('#svcHealth').hidden = true; return; }
  $('#svcHealth').hidden = false;
  const aOk = t(o.lastOk), aFail = t(o.lastFail), a48 = Number(o.answered48h) || 0, f48 = Number(o.failed48h) || 0;
  const aState = aFail > aOk ? 'r' : f48 ? 'a' : aOk ? 'g' : 'a';
  badge($('#hAiBadge'), aState, aFail > aOk ? 'Failing' : f48 ? 'Some failures' : aOk ? 'Working' : 'No use yet');
  $('#hAiLast').textContent = aOk ? age(o.lastOk) + ' ago' : 'Not yet';
  $('#hAiNote').textContent = a48 + ' answered in 48 h · ' + f48 + ' failed' + (aFail > aOk ? ' · last failure ' + age(o.lastFail) + ' ago' : '');
  $('#hAiSpend').textContent = ai.configured && !ai.error ? money(ai.month) + ' of $' + AI_BUDGET : 'Report unavailable right now';
  const gOk = t(m.goldapiLastOk), gFail = t(m.goldapiLastFail), calls = Number(m.goldapiMonth) || 0, now = new Date();
  const dim = new Date(now.getUTCFullYear(), now.getUTCMonth() + 1, 0).getDate(), pace = Math.round(calls / Math.max(1, now.getUTCDate()) * dim);
  const used = calls / GOLDAPI_LIMIT, gState = gFail > gOk || used >= 1 ? 'r' : used >= 0.8 || pace > GOLDAPI_LIMIT ? 'a' : 'g';
  badge($('#hGoldBadge'), gState, gFail > gOk ? 'Failing' : used >= 1 ? 'Over the plan' : used >= 0.8 ? 'Near the limit' : pace > GOLDAPI_LIMIT ? 'May run out' : 'Working');
  $('#hGoldLast').textContent = gOk ? age(m.goldapiLastOk) + ' ago' : 'Not yet';
  $('#hGoldNote').textContent = 'Gold, silver and exchange rates' + (gFail > gOk ? ' · last failure ' + age(m.goldapiLastFail) + ' ago' : '');
  $('#hGoldCalls').textContent = calls + ' of ' + GOLDAPI_LIMIT;
  $('#hGoldPace').textContent = 'On pace for about ' + pace + ' this month';
  const bar = $('#hGoldBar'); bar.style.width = Math.min(100, Math.round(used * 100)) + '%';
  bar.style.background = gState === 'r' ? 'var(--bad)' : gState === 'a' ? 'var(--warn)' : 'var(--ok)';
}
async function loadServices() {
  const [db, ext] = await Promise.all([rpc('filgyb_console_services'), call('/functions/v1/filgyb-console', { body: { action: 'services' } }).catch(() => ({}))]);
  serverServices = ext;
  const o = db.openai, ai = ext.openai || {};
  rpc('filgyb_console_costs').then(list => {
    const totalReq = (ai.models || []).reduce((a, m) => a + m.requests, 0), perReq = ai.configured && !ai.error && totalReq ? (ai.days || []).reduce((a, d) => a + d.usd, 0) / totalReq : null;
    lastCosts = list.map(x => ({ email: x.email, bank: x.bank, voice: x.voice, filo: x.filo, estimate: perReq == null ? '' : (x.requests * perReq).toFixed(2), tester: x.tester ? 'yes' : '' }));
    $('#costs').innerHTML = list.map(x => `<div class="li" data-open="${esc(x.email)}" style="cursor:pointer">👤 ${esc(x.email)}${x.tester ? ' <span class="badge b-a">tester</span>' : ''}<span>📩 ${x.bank} · 🎙️ ${x.voice} · 🧠 ${x.filo}${perReq == null ? '' : ' · <b>≈ ' + money(x.requests * perReq) + '</b>'}</span></div>`).join('') || '<div class="empty">No OpenAI use by customers yet.</div>';
    document.querySelectorAll('#costs [data-open]').forEach(el => el.onclick = () => openCustomer(el.dataset.open));
  }).catch(() => {});
  $('#aiKpis').innerHTML = [['Spend today', ai.configured && !ai.error ? money(ai.today) : '—', 'from OpenAI'], ['This month', ai.configured && !ai.error ? money(ai.month) : '—', 'from OpenAI'],
    ['Bank messages today', o.bankToday + ' / ' + o.bankLimit, 'daily limit'], ['Filo today', o.filoToday + ' / ' + o.filoLimit, 'daily limit']]
    .map(([t, v, s]) => `<div class="card pad kpi"><small>${t}</small><div class="big">${esc(v)}</div><small>${s}</small></div>`).join('');
  const days = ai.days || [], max = Math.max(0.01, ...days.map(d => d.usd)), w = 320 / Math.max(1, days.length);
  $('#aiChart').innerHTML = days.map((d, i) => `<rect x="${(i * w + 0.5).toFixed(1)}" y="${80 - d.usd / max * 72}" width="${Math.max(1, w - 1).toFixed(1)}" height="${d.usd / max * 72}" fill="#2E5380" rx="1.5"><title>${esc(d.day)}: ${money(d.usd)}</title></rect>`).join('') + '<line x1="0" y1="80" x2="320" y2="80" stroke="rgba(17,24,32,.2)"/>';
  $('#aiModels').innerHTML = !ai.configured ? '<span>Add the OPENAI_ADMIN_KEY secret to see spend</span>' : ai.error ? `<span>${esc(aiWhy(ai))}</span>`
    : (ai.models || []).map(m => `<span>${esc(m.model)}: ${m.requests.toLocaleString()} requests · ${Math.round((m.input + m.output) / 1000).toLocaleString()}k tokens (30 days)</span>`).join('') || '<span>No requests in 30 days</span>';
  badge($('#aiBadge'), o.failures24h > 5 ? 'r' : o.failures24h || o.bankToday > o.bankLimit * 0.8 ? 'a' : 'g', o.failures24h ? o.failures24h + ' failures in 24 h' : o.bankToday > o.bankLimit * 0.8 ? 'Near the daily limit' : 'Working');
  healthCards(db, ai);
  const failing = db.metals.filter(m => m.failures > 0);
  $('#metals').innerHTML = db.metals.map(m => `<div class="li">${esc(m.symbol === 'XAU' ? 'Gold' : m.symbol === 'XAG' ? 'Silver' : m.item)} ${esc(m.symbol && m.currency ? m.symbol + '→' + m.currency : '')}<span>${m.price != null ? '<b>' + Number(m.price).toLocaleString(undefined, { maximumFractionDigits: 4 }) + '</b> · ' : ''}updated ${age(m.fetchedAt)} ago${m.failures ? ` · <b class="bad">${m.failures} failed</b>` : ''}</span></div>`).join('') || '<div class="empty">No prices saved yet.</div>';
  badge($('#metalBadge'), failing.length ? 'r' : 'g', failing.length ? failing.length + ' failing' : 'Working · ' + db.marketEvents24h.ok + ' refreshes in 24 h');
  const r = db.rates;
  $('#rates').innerHTML = r ? `<div class="li">Provider<span><b>${esc(r.provider || '—')}</b></span></div><div class="li">Last update<span>${age(r.updatedAt)} ago</span></div>` +
    Object.entries(r.sample || {}).filter(([, v]) => v != null).map(([k, v]) => `<div class="li">1 USD → ${k}<span><b>${Number(v).toLocaleString(undefined, { maximumFractionDigits: 4 })}</b></span></div>`).join('') : '<div class="empty">No rates saved yet.</div>';
  const fxDays = r?.updatedAt ? (Date.now() - Date.parse(r.updatedAt)) / 864e5 : 99;
  badge($('#fxBadge'), db.marketEvents24h.failed ? 'r' : fxDays > 2 ? 'a' : 'g', db.marketEvents24h.failed ? 'Refresh failing' : fxDays > 2 ? 'Not refreshed for ' + Math.round(fxDays) + ' days' : 'Working');
  return db;
}

async function loadSupabase() {
  const t0 = performance.now(); const db = await rpc('filgyb_console_services'); const ms = Math.round(performance.now() - t0);
  const ext = serverServices && serverServices.status ? serverServices : await call('/functions/v1/filgyb-console', { body: { action: 'services' } }).catch(() => ({}));
  serverServices = ext; const s = db.supabase, st = ext.status || {};
  const pct = (a, b) => Math.round(a / b * 1000) / 10 + '%';
  const jobsBad = s.jobs.filter(j => j.status && j.status !== 'succeeded');
  $('#sb').innerHTML = [`Database answered in <b>${ms} ms</b>`, `Instant updates: <b>${joined ? 'connected' : 'reconnecting'}</b>`,
    `Server failures (last hour): <b>${s.failsLastHour}</b> of ${s.eventsLastHour}`, `Database size: <b>${(s.dbBytes / 1048576).toFixed(1)} MB</b> of 500 MB (${pct(s.dbBytes, s.dbLimitBytes)})`,
    `Active users (30 days): <b>${s.activeUsers30d}</b> of 50,000 free`, `Scheduled jobs: <b>${jobsBad.length ? jobsBad.length + ' failing' : 'all OK'}</b>`,
    `Supabase status page: <b>${st.reachable ? esc(st.description || st.indicator) : 'not reachable'}</b>`].map(x => `<span>${x}</span>`).join('');
  $('#sbIncidents').innerHTML = (st.affected || []).map(c => `<div class="reason"><b class="warn">!</b><div>${esc(c.name)}<small>${esc(c.status.replace(/_/g, ' '))}</small></div></div>`).join('') +
    (st.incidents || []).map(i => `<div class="reason"><b class="warn">i</b><div>${esc(i.name)}<small>${esc(i.status)} · ${esc(i.impact)}</small></div></div>`).join('');
  const bad = (st.affected || []).length || jobsBad.length || ms > 1500 || s.failsLastHour > 10, warn = ms > 600 || !joined || !st.reachable || s.dbBytes > s.dbLimitBytes * 0.8;
  badge($('#sbBadge'), bad ? 'r' : warn ? 'a' : 'g', bad ? 'Problem' : warn ? 'Check' : 'Healthy');
  $('#alerts').innerHTML = db.alerts.map(a => `<div class="li">${a.key.startsWith('weekly:') ? '📊' : '⚠️'} ${esc(a.title)}<span class="muted">${ago(a.lastSent)}${a.times > 1 ? ' · ' + a.times + ' times' : ''}${a.key.startsWith('weekly:') ? '' : ` <button class="btn ghost mini-btn" data-mute="${esc(a.key)}">Mute 24 h</button>`}</span></div>`).join('') || '<div class="empty">No alerts in the last 7 days. ✓</div>';
  document.querySelectorAll('[data-mute]').forEach(b => b.onclick = async () => { await rpc('filgyb_console_mute_alert', { p_key: b.dataset.mute, p_hours: 24 }); toast('Muted for 24 hours'); b.remove(); });
}

// ---------- Live ----------
let feed = [], lastID = 0, paused = false, liveFilter = 'all';
async function loadLive() {
  if (paused) return;
  const items = await rpc('filgyb_console_live', { p_after: lastID, p_limit: 150 });
  if (!items.length) return;
  lastID = Math.max(lastID, ...items.map(e => e.id)); feed = [...items, ...feed].slice(0, 300);
  if (!$('#live').hidden) drawLive(items.length);
}
function drawLive(fresh = 0) {
  const f = $('#feed'); f.innerHTML = '<div class="evh"><span>Time</span><span></span><span class="h-who">Customer</span><span>What happened</span><span>Result</span></div>';
  feed.filter(e => liveFilter === 'all' || (liveFilter === 'problems' ? ['warn', 'fail'].includes(e.outcome) : e.area === liveFilter))
    .forEach((e, i) => { const r = row(e, true); if (i < fresh) r.classList.add('new'); f.appendChild(r); });
  if (f.children.length === 1) f.insertAdjacentHTML('beforeend', '<div class="empty">Waiting for the first event…</div>');
  $('#lfilters').innerHTML = ['all', 'problems', 'bank', 'subscription', 'account', 'voice', 'app'].map(k => `<button data-k="${k}" class="${k === liveFilter ? 'on' : ''}">${k === 'all' ? 'Everything' : k === 'problems' ? 'Only problems' : AREAS[k][0] + ' ' + AREAS[k][1]}</button>`).join('');
  document.querySelectorAll('#lfilters button').forEach(b => b.onclick = () => { liveFilter = b.dataset.k; drawLive(); });
}
$('#pause').onclick = e => { paused = !paused; e.target.textContent = paused ? 'Resume' : 'Pause'; if (!paused) loadLive(); };

// ---------- shell ----------
function openSheet(html, links) { $('#sbody').innerHTML = html; $('#sheet').classList.add('open'); if (links) $('#sbody').querySelectorAll('[data-open]').forEach(x => x.onclick = () => openCustomer(x.dataset.open)); }
function closeSheet() { $('#sheet').classList.remove('open'); }
$('#close').onclick = closeSheet;
const hello = () => { const h = new Date().getHours(); return (h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening') + ', Basem.'; };
const TITLES = { services: ['Services', () => 'OpenAI, metal prices and exchange rates.'], today: [hello().replace('.', ''), () => new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }) + ' · here’s what needs you.'], customer: ['Customers', () => 'Search anyone by email to see everything that happened.'],
  stats: ['Stats', () => 'Accounts, plans, renewals and downloads.'], health: ['Health', () => 'Is every part of FilGyb working right now?'], live: ['Live', () => 'Everything happening across FilGyb, as it happens.'] };
function tab(id) {
  $('#ptitle').textContent = TITLES[id][0]; $('#psub').textContent = TITLES[id][1]();
  document.querySelectorAll('nav button').forEach(x => x.classList.toggle('on', x.dataset.tab === id));
  ['today', 'customer', 'stats', 'services', 'health', 'live'].forEach(s => $('#' + s).hidden = s !== id);
  if (id === 'services') loadServices().catch(showError);
  if (id === 'live') drawLive(); if (id === 'stats') loadStats().catch(showError); if (id === 'health') loadHealth().catch(showError); if (id === 'today') { loadToday().catch(showError); loadTodayExtras().catch(() => {}); }
}
const showError = e => toast(/not_allowed/.test(e.message) ? 'Please sign in again.' : "Couldn't load: " + e.message);
document.querySelectorAll('nav button').forEach(b => b.onclick = () => tab(b.dataset.tab));
const findCustomer = () => { tab('customer'); $('#q').focus(); $('#q').select(); };
$('#find').onclick = findCustomer;
addEventListener('keydown', e => { if (e.key === '/' && signedIn && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) { e.preventDefault(); findCustomer(); } });
$('#tPeople').onclick = () => $('#peopleCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
$('#tHealth').onclick = () => tab('health');
const shell = document.querySelector('.shell');
if (localStorage.getItem('fg-console-pinned') === '1') { shell.classList.add('pinned'); $('#pin span').textContent = ' Collapse menu'; }
$('#pin').onclick = () => { const on = shell.classList.toggle('pinned'); localStorage.setItem('fg-console-pinned', on ? '1' : '0'); $('#pin span').textContent = on ? ' Collapse menu' : ' Keep menu open'; };

async function start() {
  signedIn = true; const saved = Number(sessionStorage.getItem(IDLE_KEY)); lastActive = saved && Date.now() - saved < IDLE * 1000 ? saved : Date.now(); sessionStorage.setItem(IDLE_KEY, String(lastActive)); left = IDLE; gate.hidden = true; idleCheck(); toast('Welcome back, Basem');
  markRange('[data-hours]', hours); markRange('[data-range]', range);
  tab('today'); openSocket(); loadLive().catch(() => {}); loadVisit().catch(() => {});
  const mute = decodeURIComponent((location.hash.match(/#mute=([^&]+)/) || [])[1] || '');
  if (mute) { rpc('filgyb_console_mute_alert', { p_key: mute, p_hours: 24 }).then(() => toast('Alert muted for 24 hours')).catch(() => {}); history.replaceState(null, '', location.pathname); }
}
// Reopening the tab within the session: keep going only if the server still says admin + 2-step.
(async () => {
  const seen = Number(sessionStorage.getItem(IDLE_KEY));
  if (S && seen && Date.now() - seen >= IDLE * 1000) { await lock('Signed out after 15 minutes without activity.'); return; }
  if (S) { try { if (await rpc('filgyb_is_console_admin') === true) return start(); } catch { /* fall through */ } }
  save(null); $('#user').focus();
})();

document.querySelectorAll('[data-csv]').forEach(b => b.onclick = () => {
  const s = lastStats, o = lastOverview, k = b.dataset.csv;
  if (k === 'ending') csv('ending-7-days', (s?.endingList || []).map(x => ({ email: x.email, plan: x.plan, until: x.until })));
  if (k === 'ended') csv('ended', (s?.endedList || []).map(x => ({ email: x.email, plan: x.plan, ended: x.ended })));
  if (k === 'people') csv('needs-you', (o?.people || []).map(x => ({ email: x.email, failed: x.fails, to_check: x.warns, last: x.last })).concat((o?.quietPhones || []).map(x => ({ email: x.email, failed: '', to_check: 'quiet phone', last: x.lastBank }))));
  if (k === 'costs') csv('openai-by-customer', lastCosts);
});
