/* First Eat Orders: the tablet inside the restaurant. New orders ring until they are accepted. */
(function () {
  'use strict';
  const { h, api, money, lineDetails } = FE;
  const root = document.getElementById('app'), ticketBox = document.getElementById('ticket');
  const K = { token: 'fe_ttoken', sound: 'fe_t_sound', vol: 'fe_t_vol', print: 'fe_t_autoprint' };
  let token = localStorage.getItem(K.token) || '', state = null, started = false;
  let soundOn = localStorage.getItem(K.sound) !== 'off', vol = Number(localStorage.getItem(K.vol) || 0.8), autoPrint = localStorage.getItem(K.print) === 'on';
  let pollTimer = null, clockTimer = null, alarmTimer = null, titleTimer = null, audio = null, wake = null, fails = 0, sig = '', deferredInstall = null, modal = null;
  const LATE_MIN = 3, ACTIVE = ['New', 'Accepted', 'Preparing', 'Ready'];

  const call = (path, opts = {}) => api(path, { token, ...opts }).catch(e => { if (e.status === 401) signOut('Your session ended. Please sign in again.'); throw e; });
  const london = (iso, o) => new Date(iso).toLocaleString('en-GB', Object.assign({ timeZone: 'Europe/London' }, o));
  const hhmm = iso => london(iso, { hour: '2-digit', minute: '2-digit' });
  function toast(msg, bad) { document.querySelectorAll('.toast').forEach(x => x.remove()); const t = h('div', { class: 'toast' + (bad ? ' bad' : ''), role: 'status' }, msg); document.body.append(t); setTimeout(() => t.remove(), 3500); }
  function closeModal() { if (modal) { modal.remove(); modal = null; } }
  function openModal(title, body, onClose) {
    closeModal();
    modal = h('div', { class: 'ov', onclick: e => { if (e.target === modal) { closeModal(); onClose && onClose(); } } }, h('div', { class: 'modal', role: 'dialog', 'aria-label': title }, h('h2', null, title, h('button', { class: 'x', 'aria-label': 'Close', onclick: () => { closeModal(); onClose && onClose(); } }, '×')), h('div', { class: 'body' }, body)));
    document.body.append(modal); return modal;
  }
  function confirmBox(text, okLabel, danger) {
    return new Promise(res => {
      const done = v => { closeModal(); res(v); };
      openModal('Please confirm', [h('p', { style: 'font-size:1.15rem;margin:0 0 6px' }, text),
        h('div', { class: 'acts' }, h('button', { class: 'act', onclick: () => done(false) }, 'Cancel'), h('button', { class: 'act ' + (danger ? 'bad' : 'good'), style: danger ? 'flex:1;background:var(--bad);color:#fff' : '', onclick: () => done(true) }, okLabel))], () => res(false));
    });
  }

  /* ---------- sound, screen-on, fullscreen ---------- */
  function ring() {
    if (!audio) return; const t = audio.currentTime;
    [[880, 0], [660, 0.3], [880, 0.6], [660, 0.9]].forEach(([f, d]) => { const o = audio.createOscillator(), g = audio.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + d); g.gain.linearRampToValueAtTime(Math.max(0.05, vol), t + d + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.27); o.connect(g); g.connect(audio.destination); o.start(t + d); o.stop(t + d + 0.3); });
    try { navigator.vibrate && navigator.vibrate([250, 120, 250]); } catch {}
  }
  function updateAlarm() {
    const n = state ? state.orders.filter(o => o.status === 'New').length : 0, shouldRing = started && soundOn && n > 0;
    if (shouldRing && !alarmTimer) { ring(); alarmTimer = setInterval(ring, 5000); } else if (!shouldRing && alarmTimer) { clearInterval(alarmTimer); alarmTimer = null; }
    if (n && !titleTimer) { let f = false; titleTimer = setInterval(() => { f = !f; document.title = f ? `(${n}) NEW ORDER!` : 'First Eat Orders'; }, 900); } else if (!n && titleTimer) { clearInterval(titleTimer); titleTimer = null; document.title = 'First Eat Orders'; }
  }
  async function keepAwake() { try { if ('wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch { wake = null; } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && started) { keepAwake(); poll(); } });
  function fullscreen() { try { const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen(); else if (document.fullscreenElement) document.exitFullscreen(); } catch {} }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; });
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

  /* ---------- sign in ---------- */
  function signOut(msg) {
    clearInterval(pollTimer); clearInterval(clockTimer); clearInterval(alarmTimer); clearInterval(titleTimer); pollTimer = clockTimer = alarmTimer = titleTimer = null;
    token = ''; localStorage.removeItem(K.token); state = null; started = false; sig = ''; closeModal(); document.title = 'First Eat Orders'; login(msg);
  }
  function login(msg) {
    const f = { email: '', password: '' }, out = h('div');
    const form = h('form', { class: 'card', onsubmit: async e => {
      e.preventDefault(); out.replaceChildren(); btn.disabled = true;
      try { const r = await api('api/partner/login', { method: 'POST', body: { email: f.email, password: f.password, tablet: true } }); token = r.token; localStorage.setItem(K.token, token); await begin(); }
      catch (ex) { out.replaceChildren(h('div', { class: 'err' }, ex.message)); btn.disabled = false; }
    } }, h('img', { class: 'logo', src: 'icon-192.png', alt: '' }), h('h1', null, 'First Eat Orders'), h('p', { class: 'sub' }, 'Sign in with your restaurant account'),
      msg ? h('div', { class: 'err', style: 'margin:0 0 10px' }, msg) : null,
      h('label', null, 'Email', h('input', { type: 'email', required: true, autocomplete: 'username', oninput: e => { f.email = e.target.value; } })),
      h('label', null, 'Password', h('input', { type: 'password', required: true, autocomplete: 'current-password', oninput: e => { f.password = e.target.value; } })), out);
    const btn = h('button', { class: 'big' }, 'Sign in'); form.append(btn, h('p', { class: 'muted', style: 'text-align:center;margin:14px 0 0;font-size:.9rem' }, 'This tablet stays signed in for 30 days.'));
    root.replaceChildren(h('div', { class: 'center' }, form));
  }

  /* ---------- start screen (needed so the browser allows sound) ---------- */
  async function begin() {
    root.replaceChildren(h('p', { class: 'loading' }, 'Loading…'));
    try { await fetchState(); } catch (e) { if (e.status === 401) return; root.replaceChildren(h('div', { class: 'center' }, h('div', { class: 'card' }, h('div', { class: 'err', style: 'margin:0 0 12px' }, e.message), h('button', { class: 'big', onclick: begin }, 'Try again')))); return; }
    startScreen();
  }
  function startScreen() {
    const waiting = state.orders.filter(o => o.status === 'New').length;
    root.replaceChildren(h('div', { class: 'center' }, h('div', { class: 'card' }, h('img', { class: 'logo', src: 'icon-192.png', alt: '' }), h('p', { class: 'sub', style: 'margin:0' }, 'Taking orders for'), h('div', { class: 'startname' }, state.restaurant.name),
      waiting ? h('div', { class: 'err', style: 'text-align:center;font-weight:800' }, `${waiting} new order${waiting > 1 ? 's' : ''} waiting!`) : null,
      h('button', { class: 'big', onclick: go }, 'Start taking orders'),
      state.restaurants > 1 ? h('button', { class: 'big secondary', onclick: () => chooseRestaurant(true) }, 'Choose another restaurant') : null,
      h('button', { class: 'big secondary', onclick: () => signOut() }, 'Sign out'),
      h('p', { class: 'muted', style: 'text-align:center;margin:14px 0 0;font-size:.9rem' }, 'Tapping Start turns the sound on and keeps the screen awake.'))));
  }
  async function go() {
    try { const AC = window.AudioContext || window.webkitAudioContext; if (AC) { audio = audio || new AC(); await audio.resume(); } } catch {}
    started = true; keepAwake(); try { if (!document.fullscreenElement && document.documentElement.requestFullscreen && window.matchMedia && !matchMedia('(display-mode: standalone)').matches) document.documentElement.requestFullscreen().catch(() => {}); } catch {}
    drawBoard(); updateAlarm(); clearInterval(pollTimer); pollTimer = setInterval(poll, 5000);
    clearInterval(clockTimer); clockTimer = setInterval(tick, 20000);
  }

  /* ---------- data ---------- */
  async function fetchState() { const s = await call('api/tablet/orders'); state = s; fails = 0; return s; }
  let polling = false;
  async function poll() {
    if (polling || !token) return; polling = true;
    try { await fetchState(); if (started) { render(); updateAlarm(); } } catch (e) { if (e.status !== 401) { fails++; if (started) banner(); } }
    finally { polling = false; }
  }
  const signature = () => state ? JSON.stringify([state.restaurant, state.today, state.orders.map(o => o.id + o.status)]) : '';
  function ago(o) { const m = Math.max(0, Math.round((Date.now() - new Date(o.createdAt).getTime()) / 60000)); return m < 1 ? 'just now' : m + ' min ago'; }
  function tick() { document.querySelectorAll('.o[data-t]').forEach(c => { const o = state && state.orders.find(x => x.id === c.dataset.id); if (!o) return; const a = c.querySelector('.ago'); a.textContent = ago(o); a.classList.toggle('late', o.status === 'New' && (Date.now() - new Date(o.createdAt).getTime()) / 60000 >= LATE_MIN); }); const ck = document.getElementById('clock'); if (ck) ck.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit' }); }

  /* ---------- actions ---------- */
  async function setStatus(o, status, btn) {
    if (btn) btn.disabled = true;
    try {
      if (status === 'Preparing' && o.status === 'New') { await call('api/orders/' + o.id, { method: 'PATCH', body: { status: 'Accepted' } }); }
      await call('api/orders/' + o.id, { method: 'PATCH', body: { status } });
      if (status === 'Preparing' && autoPrint) printOrder(o);
    } catch (e) { toast(e.message, true); }
    await poll();
  }
  async function reject(o, btn) { if (!(await confirmBox(`Reject order ${shortNo(o)}? The customer will be told.`, 'Reject order', true))) return; await setStatus(o, 'Rejected', btn); }
  const shortNo = o => '#' + o.id.slice(-4);

  /* ---------- printing ---------- */
  function printOrder(o) {
    const line = (a, b) => h('div', { style: 'display:flex;justify-content:space-between;gap:8px' }, h('span', null, a), h('span', null, b));
    const t = h('div', null, h('h1', null, state.restaurant.name), h('div', { class: 'c' }, london(o.createdAt, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })), h('div', { class: 'tno' }, shortNo(o)), h('div', { class: 'c' }, o.id),
      h('div', { class: 'tno' }, o.orderType.toUpperCase()), o.scheduledFor ? h('div', { class: 'c it' }, 'PRE-ORDER for ' + london(o.scheduledFor, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) : null, h('hr'),
      o.items.map(i => h('div', { class: 'it' }, `${i.quantity} x ${i.name}`, lineDetails(i) ? h('small', null, lineDetails(i)) : null)), h('hr'),
      o.notes ? h('div', { class: 'it' }, 'NOTE: ' + o.notes) : null, o.notes ? h('hr') : null,
      h('div', null, o.customerName), h('div', null, o.phone), o.orderType === 'Delivery' ? h('div', null, o.address + ', ' + o.postcode) : null, h('hr'),
      o.discount ? line('Promo ' + o.promoCode, '-' + money(o.discount)) : null, o.offerDiscount ? line('Offer', '-' + money(o.offerDiscount)) : null, line('Delivery', money(o.deliveryFee)), line('TOTAL', money(o.total)),
      h('div', { class: 'c it' }, (o.paymentMethod === 'Card' ? 'CARD MACHINE' : 'CASH') + ': customer pays ' + money(o.total)));
    ticketBox.replaceChildren(...t.childNodes);
    setTimeout(() => window.print(), 50);
  }

  /* ---------- board ---------- */
  function banner() {
    const b = document.getElementById('banner'); if (!b) return;
    const n = state ? state.orders.filter(o => o.status === 'New').length : 0;
    if (fails >= 2) { b.className = 'banner offline'; b.textContent = 'No connection to First Eat. Retrying… new orders may not show until it is back.'; }
    else if (n) { b.className = 'banner neworders'; b.textContent = `${n} NEW ORDER${n > 1 ? 'S' : ''}: tap Accept`; }
    else { b.className = 'banner hidden'; b.textContent = ''; }
  }
  function card(o) {
    const col = o.status === 'New' ? 'New' : o.status === 'Ready' ? 'Ready' : 'Prep';
    const del = o.orderType === 'Delivery';
    const acts = o.status === 'New' ? [h('button', { class: 'act bad', onclick: e => reject(o, e.currentTarget) }, 'Reject'), h('button', { class: 'act good', onclick: e => setStatus(o, 'Preparing', e.currentTarget) }, 'Accept')]
      : col === 'Prep' ? [h('button', { class: 'act print', 'aria-label': 'Print', onclick: () => printOrder(o) }, '🖨'), h('button', { class: 'act blue', onclick: e => setStatus(o, 'Ready', e.currentTarget) }, del ? 'Ready for driver' : 'Ready to collect')]
      : [h('button', { class: 'act print', 'aria-label': 'Print', onclick: () => printOrder(o) }, '🖨'), h('button', { class: 'act good', onclick: e => setStatus(o, 'Completed', e.currentTarget) }, del ? 'Delivered' : 'Collected')];
    const late = o.status === 'New' && (Date.now() - new Date(o.createdAt).getTime()) / 60000 >= LATE_MIN;
    return h('div', { class: 'o ' + o.status, 'data-t': '1', 'data-id': o.id },
      h('div', { class: 'top' }, h('span', { class: 'num' }, shortNo(o)), h('span', { class: 'type ' + o.orderType }, o.orderType), h('span', { class: 'ago' + (late ? ' late' : '') }, ago(o))),
      o.scheduledFor ? h('div', { class: 'sched' }, '⏰ Pre-order for ' + london(o.scheduledFor, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) : null,
      h('div', { class: 'who' }, o.customerName, ' ', h('small', null, o.phone), del ? h('small', { style: 'display:block' }, o.address + ', ' + o.postcode) : null),
      h('ul', null, o.items.map(i => h('li', null, `${i.quantity} × ${i.name}`, lineDetails(i) ? h('small', null, lineDetails(i)) : null))),
      o.notes ? h('div', { class: 'note' }, '📝 ' + o.notes) : null,
      h('div', { class: 'pay' }, (o.paymentMethod === 'Card' ? '💳 Card machine' : '💷 Cash'), ': customer pays ', h('b', null, money(o.total)), ' on ', del ? 'delivery' : 'collection', o.offerTitle ? ' · ' + o.offerTitle : '', o.discount ? ` · promo ${o.promoCode}` : ''),
      h('div', { class: 'acts' }, acts));
  }
  function drawBoard() {
    root.replaceChildren(h('div', { class: 'shell' }, h('div', { class: 'tb', id: 'topbar' }), h('div', { id: 'banner', class: 'banner hidden' }), h('div', { class: 'cols' },
      ...[['new', 'New orders'], ['prep', 'Preparing'], ['ready', 'Ready']].map(([k, t]) => h('section', { class: 'col ' + k }, h('h2', null, t, h('span', { class: 'n', id: 'n-' + k }, '0')), h('div', { class: 'list', id: 'l-' + k }))))));
    sig = ''; render(true);
  }
  function topbar() {
    const r = state.restaurant, st = r.paused ? ['paused', 'Paused until ' + hhmm(r.pausedUntil)] : !r.online ? ['off', 'Offline: not taking orders'] : r.openNow ? ['on', 'Taking orders'] : ['paused', 'Online (outside opening hours)'];
    return [h('img', { src: 'icon-192.png', alt: '' }), h('button', { class: 'nm' + (state.restaurants > 1 ? ' sw' : ''), onclick: () => state.restaurants > 1 && chooseRestaurant(false) }, r.name + (state.restaurants > 1 ? ' ▾' : '')), h('span', { class: 'pill ' + st[0] }, st[1]), h('div', { class: 'spacer' }),
      h('div', { class: 'stat' }, h('b', null, String(state.today.orders)), h('span', null, 'orders today')), h('div', { class: 'stat' }, h('b', null, money(state.today.sales)), h('span', null, 'sales today')),
      r.paused ? h('button', { class: 'tbtn warn', onclick: () => doStatus({ pauseMinutes: 0 }, 'Orders resumed') }, 'Resume') : h('button', { class: 'tbtn', onclick: pauseMenu }, '⏸ Pause'),
      r.online ? h('button', { class: 'tbtn bad', onclick: async () => { if (await confirmBox('Go offline? Customers cannot order until you go online again.', 'Go offline', true)) doStatus({ online: false }, 'You are offline'); } }, 'Go offline') : h('button', { class: 'tbtn', style: 'background:var(--ok);color:#fff;border-color:var(--ok)', onclick: () => doStatus({ online: true }, 'You are online') }, 'Go online'),
      h('button', { class: 'tbtn', onclick: soldOut }, '🚫 Sold out'), h('button', { class: 'tbtn', onclick: recent }, '🕘 Recent'), h('button', { class: 'tbtn', onclick: settings, 'aria-label': 'Settings' }, '⚙'), h('span', { class: 'clock', id: 'clock' }, '')];
  }
  function render(force) {
    if (!state || !document.getElementById('topbar')) return;
    const s = signature(); banner();
    if (s === sig && !force) { tick(); return; } sig = s;
    document.getElementById('topbar').replaceChildren(...topbar());
    const by = { new: [], prep: [], ready: [] };
    state.orders.filter(o => ACTIVE.includes(o.status)).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).forEach(o => by[o.status === 'New' ? 'new' : o.status === 'Ready' ? 'ready' : 'prep'].push(o));
    const empty = { new: 'No new orders', prep: 'Nothing being prepared', ready: 'Nothing waiting' };
    for (const k of ['new', 'prep', 'ready']) { document.getElementById('n-' + k).textContent = by[k].length; document.getElementById('l-' + k).replaceChildren(...(by[k].length ? by[k].map(card) : [h('div', { class: 'empty' }, empty[k])])); }
    tick();
  }
  async function doStatus(body, msg) { try { await call('api/tablet/status', { method: 'POST', body }); toast(msg); } catch (e) { toast(e.message, true); } await poll(); }
  function pauseMenu() {
    const go = async m => { closeModal(); await doStatus({ pauseMinutes: m }, 'Paused for ' + m + ' minutes'); };
    openModal('Pause new orders', [h('p', { class: 'muted', style: 'margin:0 0 8px' }, 'Customers will see that you are busy. Orders already accepted are not affected.'), h('div', { class: 'list2' }, [[15, '15 minutes'], [30, '30 minutes'], [60, '1 hour'], [240, '4 hours (until I resume)']].map(([m, t]) => h('button', { class: 'pick', onclick: () => go(m) }, '⏸ ' + t)))]);
  }

  /* ---------- sold out, recent, restaurants, settings ---------- */
  async function soldOut() {
    const box = h('div', null, h('p', { class: 'muted' }, 'Loading dishes…'));
    openModal('Sold-out dishes', box);
    let items; try { items = (await call('api/tablet/menu')).items; } catch (e) { box.replaceChildren(h('p', null, e.message)); return; }
    let q = '', only = false;
    const list = h('div'), search = h('input', { type: 'search', placeholder: 'Search dishes…', style: 'width:100%;font-size:1.1rem;padding:12px;border:1px solid #cfd3da;border-radius:12px;user-select:text', oninput: e => { q = e.target.value.toLowerCase(); draw(); } });
    const only_ = h('button', { class: 'tbtn', style: 'margin:10px 0', onclick: e => { only = !only; e.currentTarget.textContent = only ? 'Showing sold-out only (tap to show all)' : 'Show sold-out only'; draw(); } }, 'Show sold-out only');
    function draw() {
      const shown = items.filter(i => (!q || i.name.toLowerCase().includes(q)) && (!only || !i.available)), cats = [...new Set(shown.map(i => i.category))];
      list.replaceChildren(...(shown.length ? cats.map(c => h('div', null, h('div', { class: 'cat' }, c), shown.filter(i => i.category === c).map(i => h('div', { class: 'row' }, h('div', { class: 't' }, i.name, i.available ? null : h('small', { style: 'color:var(--bad);font-weight:700' }, 'SOLD OUT')),
        h('button', { class: 'sw2' + (i.available ? ' on' : ''), 'aria-label': i.name + (i.available ? ' available' : ' sold out'), onclick: async e => { const b = e.currentTarget; b.disabled = true; try { await call('api/tablet/availability', { method: 'POST', body: { id: i.id, available: !i.available } }); i.available = !i.available; draw(); } catch (ex) { toast(ex.message, true); b.disabled = false; } } }))))) : [h('div', { class: 'empty' }, 'No dishes found')]));
    }
    draw(); box.replaceChildren(search, only_, h('p', { class: 'muted', style: 'margin:0' }, 'Switch OFF a dish when it runs out. It stops showing to customers straight away.'), list);
  }
  function recent() {
    const done = state.orders.filter(o => !ACTIVE.includes(o.status)).slice(0, 30);
    openModal('Recent orders (last 12 hours)', done.length ? done.map(o => h('div', { class: 'row' }, h('div', { class: 't' }, h('b', null, shortNo(o) + ' · ' + o.customerName), h('small', null, `${hhmm(o.createdAt)} · ${o.orderType} · ${o.items.map(i => i.quantity + '× ' + i.name).join(', ')}`)), h('b', { style: o.status === 'Rejected' ? 'color:var(--bad)' : '' }, o.status === 'Rejected' ? 'Rejected' : money(o.total)), h('button', { class: 'tbtn', onclick: () => printOrder(o) }, '🖨'))) : [h('div', { class: 'empty' }, 'No finished orders yet')]);
  }
  async function chooseRestaurant(fromStart) {
    const box = h('div', { class: 'list2' }, h('p', { class: 'muted' }, 'Loading…')); openModal('Choose restaurant', box);
    try {
      const d = await call('api/partner/restaurants');
      box.replaceChildren(...d.restaurants.map(r => h('button', { class: 'pick', onclick: async () => { try { await call('api/partner/restaurants/switch', { method: 'POST', body: { id: r.id } }); closeModal(); sig = ''; await fetchState(); if (fromStart) startScreen(); else { render(true); updateAlarm(); } } catch (e) { toast(e.message, true); } } }, r.name + (r.id === d.current ? '  ✓' : ''), r.newOrders ? h('span', { class: 'badge' }, r.newOrders + ' new') : null)));
    } catch (e) { box.replaceChildren(h('p', null, e.message)); }
  }
  function settings() {
    const save = () => { localStorage.setItem(K.sound, soundOn ? 'on' : 'off'); localStorage.setItem(K.vol, String(vol)); localStorage.setItem(K.print, autoPrint ? 'on' : 'off'); };
    const tg = (get, set) => { const b = h('button', { class: 'sw2' + (get() ? ' on' : ''), onclick: () => { set(!get()); b.classList.toggle('on', get()); save(); updateAlarm(); } }); return b; };
    const awake = 'wakeLock' in navigator;
    const body = [
      h('div', { class: 'row' }, h('div', { class: 't' }, 'New order sound', h('small', null, 'Rings every 5 seconds until the order is accepted')), tg(() => soundOn, v => { soundOn = v; })),
      h('div', { class: 'row' }, h('div', { class: 't' }, 'Volume', h('small', null, 'Also turn the tablet volume up')), h('input', { type: 'range', min: '0.1', max: '1', step: '0.05', value: String(vol), oninput: e => { vol = Number(e.target.value); save(); } }), h('button', { class: 'tbtn', onclick: async () => { try { const AC = window.AudioContext || window.webkitAudioContext; audio = audio || new AC(); await audio.resume(); } catch {} ring(); } }, 'Test')),
      h('div', { class: 'row' }, h('div', { class: 't' }, 'Print ticket when I accept', h('small', null, 'Opens the print window for your receipt printer')), tg(() => autoPrint, v => { autoPrint = v; })),
      h('div', { class: 'row' }, h('div', { class: 't' }, 'Keep screen on', h('small', null, awake ? (wake ? 'Active' : 'Will start when you tap Start') : 'Not supported by this browser: set the tablet screen timeout to Never')), h('span', { class: 'pill ' + (awake ? 'on' : 'paused') }, awake ? 'OK' : 'Manual')),
      h('div', { class: 'row' }, h('div', { class: 't' }, 'Full screen'), h('button', { class: 'tbtn', onclick: fullscreen }, 'Toggle')),
      h('div', { class: 'row' }, h('div', { class: 't' }, 'Install as an app', h('small', null, deferredInstall ? 'Adds First Eat Orders to this tablet' : 'Chrome menu ⋮ then Install app (iPad: Share, Add to Home Screen)')), deferredInstall ? h('button', { class: 'tbtn', onclick: () => { const p = deferredInstall; deferredInstall = null; p.prompt(); closeModal(); } }, 'Install') : null),
      h('div', { class: 'row' }, h('div', { class: 't' }, 'Refresh'), h('button', { class: 'tbtn', onclick: () => location.reload() }, 'Reload')),
      h('button', { class: 'big secondary', onclick: async () => { if (await confirmBox('Sign out of this tablet?', 'Sign out', true)) { try { await api('api/partner/logout', { method: 'POST', token }); } catch {} signOut(); } } }, 'Sign out')];
    openModal('Settings', body);
  }

  if (token) begin(); else login();
})();
