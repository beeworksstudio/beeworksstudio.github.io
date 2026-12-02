// FilGyb support console. Talks only to the FilGyb Supabase project. Holds no data itself:
// everything loads after sign-in (password + authenticator code), and the server checks it is the console admin.
'use strict';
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
const label = e => (E[e.area + '.' + e.event] ?? [e.event.replace(/_/g, ' ')])[0];
const fixFor = e => (E[e.area + '.' + e.event] ?? [])[1];
const PILL = { ok: ['p-ok', 'OK'], info: ['p-ok', 'Info'], warn: ['p-warn', 'Needs attention'], fail: ['p-bad', 'Failed'] };
const detailText = d => Object.entries(d ?? {}).filter(([k]) => k !== 'ms').map(([k, v]) => k + ': ' + v).join(' · ');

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
let factor = null, left = IDLE, signedIn = false;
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
      $('#secret').innerHTML = 'Can’t scan? In your authenticator app choose <b>Enter a setup key</b> and type:<br><b style="color:var(--ink);font-size:14px;letter-spacing:.06em">' +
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
  gate.hidden = false; lf.hidden = false; cf.hidden = true; codes.forEach(c => c.value = '');
  $('#err').textContent = msg || ''; document.querySelectorAll('main section [id]').forEach(el => { if (['pipe', 'bankReasons', 'subReasons', 'people', 'result', 'feed', 'kpis', 'ending', 'ended'].includes(el.id)) el.innerHTML = ''; });
  $('#user').focus();
}
$('#lockNow').onclick = () => lock('Locked. Sign in again to continue.');
['click', 'keydown', 'scroll', 'touchstart', 'mousemove'].forEach(ev => addEventListener(ev, () => { if (signedIn) left = IDLE; }, { passive: true }));
setInterval(() => {
  if (!signedIn) return; left--;
  $('#timer').textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
  if (left <= 0) lock('Signed out after 15 minutes without activity.');
}, 1000);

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
setInterval(() => { if (signedIn) { loadToday(); if (!$('#health').hidden) loadHealth(); } }, 60e3);

// ---------- Needs you ----------
let hours = 24;
async function loadToday() {
  const o = await rpc('filgyb_console_overview', { p_hours: hours });
  const p = o.pipeline;
  const steps = [['Shortcut ran', 'on the iPhone (build 37+)', p.shortcut, ''], ['Sent to OpenAI', 'passed sign-in and limits', p.sent, ''],
    ['Read by OpenAI', 'amount, type, card digits', p.read, p.readFailed ? p.readFailed + ' failed' : ''], ['Unsure', 'held for their check', p.unsure, ''],
    ['Saved', 'matched to an account', p.saved, p.held ? p.held + ' held for review' : ''], ['Duplicates skipped', 'same message twice', p.duplicates, '']];
  $('#pipe').innerHTML = steps.map(([t, s, n, dr], i) => `<div class="st ${i === 4 ? 'okk' : ''}"><b>${Number(n) || 0}</b><small>${t}</small><small>${s}</small>${dr ? `<span class="drop">${esc(dr)}</span>` : ''}</div>`).join('');
  const reasonRow = (r, area) => `<div class="reason" data-area="${area}" data-event="${esc(r.event)}"><b class="${r.outcome === 'fail' ? 'bad' : 'warn'}">${r.count}</b><div>${esc(label({ area, event: r.event }))}<small>${r.people} ${r.people === 1 ? 'person' : 'people'} · last ${ago(r.last)}</small></div><span class="fix">${esc(fixFor({ area, event: r.event }) || 'See who')} ›</span></div>`;
  const quiet = o.quietPhones.length ? `<div class="reason" data-quiet="1"><b class="warn">${o.quietPhones.length}</b><div>Quiet phone: no bank messages for 3+ days<small>They used automatic tracking this month, then it stopped. iOS may have turned the automation off.</small></div><span class="fix">Send "check your automation" ›</span></div>` : '';
  $('#bankReasons').innerHTML = quiet + (o.bankReasons.map(r => reasonRow(r, 'bank')).join('') || (quiet ? '' : '<div class="empty">No bank message problems in this window. ✓</div>'));
  $('#subReasons').innerHTML = o.subscriptionReasons.map(r => reasonRow(r, 'subscription')).join('') || '<div class="empty">No subscription problems in this window. ✓</div>';
  const bt = o.bankReasons.reduce((a, r) => a + r.count, 0) + o.quietPhones.length, st = o.subscriptionReasons.reduce((a, r) => a + r.count, 0);
  $('#bankTotal').textContent = bt || '✓'; $('#subTotal').textContent = st || '✓'; $('#ncount').textContent = o.people.length; $('#ncount').hidden = !o.people.length;
  $('#subSince').textContent = 'Since ' + ago(o.since);
  $('#people').innerHTML = o.people.map(x => `<div class="li" data-open="${esc(x.email)}" style="cursor:pointer">👤 ${esc(x.email)}<span>${x.fails ? `<b class="bad">${x.fails} failed</b> · ` : ''}${x.warns} to check · ${esc((x.areas || []).map(a => AREAS[a]?.[0] || a).join(' '))} · ${ago(x.last)}</span></div>`).join('') || '<div class="empty">Nobody had a problem in this window. ✓</div>';
  document.querySelectorAll('#today [data-open]').forEach(el => el.onclick = () => openCustomer(el.dataset.open));
  document.querySelectorAll('#today .reason[data-event]').forEach(el => el.onclick = () => whoHad(el.dataset.area, el.dataset.event));
  const q = $('#today [data-quiet]'); if (q) q.onclick = () => openSheet(`<h3>📩 Quiet phones</h3><p style="color:#6b7788;margin:0 0 10px">Suggested: email them the "check your automation" steps.</p>` +
    o.quietPhones.map(x => `<div class="reason" data-open="${esc(x.email)}"><b>👤</b><div>${esc(x.email)}<small>last bank message ${ago(x.lastBank)}</small></div><span class="fix">Open ›</span></div>`).join(''), true);
}
async function whoHad(area, event) {
  const events = (await rpc('filgyb_console_live', { p_after: 0, p_limit: 300, p_only_problems: true })).filter(e => e.area === area && e.event === event && Date.parse(e.at) > Date.now() - hours * 36e5);
  const people = [...new Map(events.filter(e => e.email).map(e => [e.email, e])).values()];
  openSheet(`<h3>${AREAS[area][0]} ${esc(label({ area, event }))}</h3><p style="color:#6b7788;margin:0 0 10px">${esc(fixFor({ area, event }) || '')}</p>` +
    (people.map(e => `<div class="reason" data-open="${esc(e.email)}"><b>👤</b><div>${esc(e.email)}<small>${ago(e.at)}${e.app ? ' · app ' + esc(e.app) : ''}</small></div><span class="fix">Open ›</span></div>`).join('') || '<div class="empty">No named customers (for example, server-wide limits).</div>'), true);
}
document.querySelectorAll('[data-hours]').forEach(b => b.onclick = () => { hours = Number(b.dataset.hours); markRange('[data-hours]', b.dataset.hours); loadToday(); });
const markRange = (sel, v) => document.querySelectorAll(sel).forEach(x => { const on = x.dataset[sel.includes('hours') ? 'hours' : 'range'] == v; x.style.background = on ? '#e8edf4' : ''; x.style.color = on ? '#0b1220' : ''; });

// ---------- Customers ----------
let current = null, kindFilter = 'all';
async function openCustomer(email) { closeSheet(); tab('customer'); $('#q').value = email; kindFilter = 'all'; await search(); }
async function search() {
  const q = $('#q').value.trim(), r = $('#result');
  if (q.length < 3) { r.innerHTML = '<div class="card empty">Type at least 3 letters of an email.</div>'; return; }
  r.innerHTML = '<div class="card empty">Searching…</div>';
  const c = await rpc('filgyb_console_customer', { p_query: q });
  if (!c.user) {
    r.innerHTML = c.matches?.length ? `<div class="card matches">${c.matches.map(m => `<div class="reason" data-open="${esc(m.email)}"><b>👤</b><div>${esc(m.email)}</div><span class="fix">Open ›</span></div>`).join('')}</div>`
      : `<div class="card empty">No FilGyb account matches <b>${esc(q)}</b>.</div>`;
    r.querySelectorAll('[data-open]').forEach(el => el.onclick = () => openCustomer(el.dataset.open)); return;
  }
  current = c; drawCustomer();
}
function drawCustomer() {
  const c = current, u = c.user, r = $('#result');
  const plan = c.plans.find(p => p.active && p.environment === 'Production') || c.plans.find(p => p.active);
  const planText = u.giftUntil && Date.parse(u.giftUntil) > Date.now() ? ['🎁 Free days until ' + day(u.giftUntil), 'ok']
    : plan ? [(plan.plan === 'annual' ? 'FilGyb Pro · annual' : 'FilGyb · monthly') + ' · until ' + day(plan.until) + (plan.environment === 'Sandbox' ? ' (TestFlight)' : ''), 'ok']
    : u.reviewUntil && Date.parse(u.reviewUntil) > Date.now() ? ['Review access until ' + day(u.reviewUntil), 'ok']
    : c.plans.length ? ['No active plan · ended ' + day(c.plans[0].until), 'bad'] : ['No plan', 'warn'];
  const dev = c.devices.find(d => !d.web) || c.devices[0];
  const fails = c.counts.fails, warns = c.counts.warns;
  const health = fails > 2 ? ['b-r', 'Needs help'] : fails || warns > 3 ? ['b-a', 'Watch'] : ['b-g', 'Healthy'];
  const kinds = ['all', ...new Set(c.timeline.map(e => e.area))];
  r.innerHTML = `<div class="card summary"><div><small>Email</small><b>${esc(u.email)}</b></div><div><small>Account since</small><b>${day(u.createdAt)}</b></div>
   <div><small>Signs in with</small><b>${esc((u.methods || []).join(' · ') || '—')}</b></div><div><small>Last sign-in</small><b>${ago(u.lastSignIn)}</b><small>${dev ? (dev.web ? 'web' : 'app build ' + esc(dev.app ?? '?') + ' · Darwin ' + esc(dev.system ?? '?')) : ''}</small></div>
   <div><small>Plan</small><b class="${planText[1]}">${esc(planText[0])}</b></div><div><small>Bank messages saved (7 days)</small><b>${c.counts.bankSaved7d}</b><small>last bank event ${ago(c.counts.lastBank)}</small></div>
   <div><small>Problems (30 days)</small><b class="${fails ? 'bad' : warns ? 'warn' : 'ok'}">${fails} failed · ${warns} to check</b></div><div><small>Health</small><span class="badge ${health[0]}">${health[1]}</span></div>
   <div style="grid-column:1/-1"><small>Your notes (only you see them)</small>${c.notes.map(n => `<div class="mini"><span>${day(n.at)}: ${esc(n.note)}</span></div>`).join('')}
    <div style="display:flex;gap:8px;margin-top:6px"><input class="field" id="note" placeholder="Add a note, e.g. uses two phones · prefers Arabic" maxlength="2000"><button class="btn ghost" id="addNote">Save</button></div></div>
   <div style="grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap"><button class="btn green" id="give">🎁 Give access</button>${u.giftUntil && Date.parse(u.giftUntil) > Date.now() ? '<button class="btn ghost" id="endGift">Take free days back</button>' : ''}<a class="btn ghost" href="mailto:${encodeURIComponent(u.email)}" style="text-decoration:none">✉️ Email them</a></div></div>
  <div class="filters" id="cfilters">${kinds.map(k => `<button data-k="${k}" class="${k === kindFilter ? 'on' : ''}">${k === 'all' ? 'Everything' : (AREAS[k]?.[0] || '') + ' ' + (AREAS[k]?.[1] || k)}</button>`).join('')}<button data-k="problems" class="${kindFilter === 'problems' ? 'on' : ''}">Only problems</button></div><div class="card" id="tl"></div>`;
  const tl = $('#tl');
  c.timeline.filter(e => kindFilter === 'all' || (kindFilter === 'problems' ? ['warn', 'fail'].includes(e.outcome) : e.area === kindFilter)).forEach(e => tl.appendChild(row(e)));
  if (!tl.children.length) tl.innerHTML = '<div class="empty">Nothing in this view yet.</div>';
  r.querySelectorAll('#cfilters button').forEach(b => b.onclick = () => { kindFilter = b.dataset.k; drawCustomer(); });
  $('#give').onclick = giveAccess;
  if ($('#endGift')) $('#endGift').onclick = async () => { await rpc('filgyb_console_end_gift', { p_user_id: u.id }); toast('Free days taken back'); search(); };
  $('#addNote').onclick = async () => { const t = $('#note').value.trim(); if (!t) return; await rpc('filgyb_console_add_note', { p_user_id: u.id, p_note: t }); toast('Note saved'); search(); };
}
function row(e, live) {
  const [ic] = AREAS[e.area] || ['•'], [cl, lab] = PILL[e.outcome] || PILL.info;
  const el = document.createElement('div'); el.className = 'ev';
  const note = [fixFor(e), detailText(e.detail)].filter(Boolean).join(' · ');
  el.innerHTML = `<time>${live ? new Date(e.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : ago(e.at)}</time><span class="i">${ic}</span>${live ? `<span class="who" title="${esc(e.email || '')}">${esc(e.email || '—')}</span>` : ''}<div class="what">${esc(label(e))}${note ? `<small>${esc(note)}</small>` : ''}</div><span class="pill ${cl}">${lab}</span>`;
  el.onclick = () => openSheet(`<h3>${ic} ${esc(label(e))}</h3><div class="kv">${[['Customer', e.email || '—'], ['When', new Date(e.at).toLocaleString()], ['Area', AREAS[e.area]?.[1] || e.area], ['From', e.source],
    ['What to do', fixFor(e) || '—'], ['Details', detailText(e.detail) || '—'], ['App', e.app || '—'], ['iOS', e.os || '—'], ['Message ref', e.capture ? e.capture + '…' : '—'], ['Code', e.area + '.' + e.event]]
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
let range = 30, appleAsked = false;
async function loadStats() {
  if (!appleAsked) { appleAsked = true; call('/functions/v1/filgyb-console', { body: { action: 'apple_stats' } }).then(r => { window.appleConfigured = r.configured; if (r.configured) loadStats(); }).catch(() => {}); }
  const s = await rpc('filgyb_console_stats', { p_days: range }), p = s.plans;
  const apple = Object.fromEntries((s.apple.rows || []).map(x => [x.report + ':' + x.key, Number(x.value)]));
  const subscribe = apple['subscription_event:event:Subscribe'] ?? null, cancel = apple['subscription_event:event:Cancel'] ?? null;
  const K = [['Downloads', apple['sales:downloads'] ?? '—', 'from Apple · last ' + range + ' days'], ['Accounts', s.accounts, s.newAccounts + ' new in ' + range + ' days'],
    ['Paying now', p.annualActive + p.monthlyActive, 'annual ' + p.annualActive + ' · monthly ' + p.monthlyActive], ['Active this week', s.activeWeek, 'opened FilGyb in 7 days'],
    ['Ending in 7 days', p.endingIn7Days, 'renew or end soon'], ["Didn't renew", p.endedRecently, 'ended in ' + range + ' days · ' + p.ended + ' all time'],
    ['Cancelled (auto-renew off)', cancel ?? '—', 'from Apple · ' + range + ' days'], ['Free days (gifts)', p.gifts, 'TestFlight testers: ' + p.sandboxActive]];
  $('#kpis').innerHTML = K.map(([t, v, sub]) => `<div class="card pad kpi"><small>${t}</small><div class="big">${esc(v)}</div><small>${esc(sub)}</small></div>`).join('');
  const days = s.signupsByDay, max = Math.max(1, ...days.map(d => d.count)), w = 320 / Math.max(1, range);
  const at = Object.fromEntries(days.map(d => [d.day, d.count])); let bars = '';
  for (let i = 0; i < range; i++) { const dd = new Date(Date.now() - (range - 1 - i) * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' }), n = at[dd] || 0;
    bars += `<rect x="${(i * w + 0.5).toFixed(1)}" y="${130 - n / max * 120}" width="${Math.max(1, w - 1).toFixed(1)}" height="${n / max * 120}" fill="#7c8cff" rx="1.5"><title>${dd}: ${n}</title></rect>`; }
  $('#chart').innerHTML = bars + '<line x1="0" y1="130" x2="320" y2="130" stroke="#2a3446"/>';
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
  const spark = h.failsByHour.map(x => `<i title="${new Date(x.hour).toLocaleTimeString([], { hour: '2-digit' })}: ${x.fails} failed of ${x.total}" style="height:${4 + Math.min(22, x.fails * 4)}px;${x.fails ? 'background:#ef4444' : ''}"></i>`).join('');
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
let serverServices = null;
async function loadServices() {
  const [db, ext] = await Promise.all([rpc('filgyb_console_services'), call('/functions/v1/filgyb-console', { body: { action: 'services' } }).catch(() => ({}))]);
  serverServices = ext;
  const o = db.openai, ai = ext.openai || {};
  $('#aiKpis').innerHTML = [['Spend today', ai.configured && !ai.error ? money(ai.today) : '—', 'from OpenAI'], ['This month', ai.configured && !ai.error ? money(ai.month) : '—', 'from OpenAI'],
    ['Bank messages today', o.bankToday + ' / ' + o.bankLimit, 'daily limit'], ['Filo today', o.filoToday + ' / ' + o.filoLimit, 'daily limit']]
    .map(([t, v, s]) => `<div class="card pad kpi"><small>${t}</small><div class="big">${esc(v)}</div><small>${s}</small></div>`).join('');
  const days = ai.days || [], max = Math.max(0.01, ...days.map(d => d.usd)), w = 320 / Math.max(1, days.length);
  $('#aiChart').innerHTML = days.map((d, i) => `<rect x="${(i * w + 0.5).toFixed(1)}" y="${80 - d.usd / max * 72}" width="${Math.max(1, w - 1).toFixed(1)}" height="${d.usd / max * 72}" fill="#a26bff" rx="1.5"><title>${d.day}: ${money(d.usd)}</title></rect>`).join('') + '<line x1="0" y1="80" x2="320" y2="80" stroke="#2a3446"/>';
  $('#aiModels').innerHTML = !ai.configured ? '<span>Add the OPENAI_ADMIN_KEY secret to see spend</span>' : ai.error ? `<span>OpenAI didn't answer the usage check (${esc(ai.error)}). Check the admin key.</span>`
    : (ai.models || []).map(m => `<span>${esc(m.model)}: ${m.requests.toLocaleString()} requests · ${Math.round((m.input + m.output) / 1000).toLocaleString()}k tokens (30 days)</span>`).join('') || '<span>No requests in 30 days</span>';
  badge($('#aiBadge'), o.failures24h > 5 ? 'r' : o.failures24h || o.bankToday > o.bankLimit * 0.8 ? 'a' : 'g', o.failures24h ? o.failures24h + ' failures in 24 h' : o.bankToday > o.bankLimit * 0.8 ? 'Near the daily limit' : 'Working');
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
  $('#alerts').innerHTML = db.alerts.map(a => `<div class="li">⚠️ ${esc(a.title)}<span style="color:#6b7788">${ago(a.lastSent)}${a.times > 1 ? ' · ' + a.times + ' times' : ''}</span></div>`).join('') || '<div class="empty">No alerts in the last 7 days. ✓</div>';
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
const TITLES = { services: ['Services', () => 'OpenAI, metal prices and exchange rates.'], today: ['Needs you', () => hello() + ' Here’s what needs attention.'], customer: ['Customers', () => 'Search anyone by email to see everything that happened.'],
  stats: ['Stats', () => 'Accounts, plans, renewals and downloads.'], health: ['Health', () => 'Is every part of FilGyb working right now?'], live: ['Live', () => 'Everything happening across FilGyb, as it happens.'] };
function tab(id) {
  $('#ptitle').textContent = TITLES[id][0]; $('#psub').textContent = TITLES[id][1]();
  document.querySelectorAll('nav button').forEach(x => x.classList.toggle('on', x.dataset.tab === id));
  ['today', 'customer', 'stats', 'services', 'health', 'live'].forEach(s => $('#' + s).hidden = s !== id);
  if (id === 'services') loadServices().catch(showError);
  if (id === 'live') drawLive(); if (id === 'stats') loadStats().catch(showError); if (id === 'health') loadHealth().catch(showError); if (id === 'today') loadToday().catch(showError);
}
const showError = e => toast(/not_allowed/.test(e.message) ? 'Please sign in again.' : "Couldn't load: " + e.message);
document.querySelectorAll('nav button').forEach(b => b.onclick = () => tab(b.dataset.tab));
const shell = document.querySelector('.shell');
if (localStorage.getItem('fg-console-pinned') === '1') { shell.classList.add('pinned'); $('#pin span').textContent = ' Collapse menu'; }
$('#pin').onclick = () => { const on = shell.classList.toggle('pinned'); localStorage.setItem('fg-console-pinned', on ? '1' : '0'); $('#pin span').textContent = on ? ' Collapse menu' : ' Keep menu open'; };

async function start() {
  signedIn = true; left = IDLE; gate.hidden = true; toast('Welcome back, Basem');
  markRange('[data-hours]', hours); markRange('[data-range]', range);
  tab('today'); openSocket(); loadLive().catch(() => {});
}
// Reopening the tab within the session: keep going only if the server still says admin + 2-step.
(async () => {
  if (S) { try { if (await rpc('filgyb_is_console_admin') === true) return start(); } catch { /* fall through */ } }
  save(null); $('#user').focus();
})();
