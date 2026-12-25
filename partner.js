(function () {
  'use strict';
  const { h, api, money, toast, dateTime, readImage, readImageCrop, stars } = FE;
  const app = document.getElementById('app'), logoutBtn = document.getElementById('logout'), who = document.getElementById('who'), bell = document.getElementById('bell'), appsBtn = document.getElementById('apps');
  const P = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const ICONS = {
    orders: '<path d="M7 3h10a1 1 0 0 1 1 1v17l-3-2-3 2-3-2-3 2V4a1 1 0 0 1 1-1z"/><path d="M9 8h6M9 12h6"/>',
    menu: '<path d="M6 3v7a2 2 0 0 0 2 2v9M10 3v7a2 2 0 0 1-2 2M18 3c-2 2-3 5-3 8h3v10"/>',
    bookings: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    promos: '<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    reviews: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>',
    settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    customers: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/>',
    performance: '<path d="M4 20v-5M10 20v-8M16 20v-6"/><path d="M4 10l5-4 4 3 6-5"/><path d="M15 4h4v4"/>',
    clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 3h6M4 5l2 2"/>',
    eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 6.2A9.5 9.5 0 0 1 12 6c5 0 8.5 4.5 9.5 6-.5.8-1.5 2-2.8 3.1M6.7 7.7C4.6 9 3.3 10.8 2.5 12c1 1.5 4.5 6 9.5 6 1.4 0 2.700-.3 3.8-.8"/><path d="M9.9 10a3 3 0 0 0 4.100 4.100"/>',
    refund: '<circle cx="12" cy="6" r="3"/><path d="M5 20c1-4 3-6 7-6M3 17l5 2.500c1 .5 2 .5 3 0l8-4a1.500 1.500 0 0 0-1.400-2.600L15 13.500"/>',
    invoice: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    offer: '<path d="M12 2l2.200 2.300 3.100-.5.900 3 2.800 1.500-1 3 1 3-2.800 1.500-.9 3-3.100-.5L12 22l-2.200-2.200-3.100.5-.900-3L3 15.700l1-3-1-3 2.800-1.500.9-3 3.100.5L12 2z"/><path d="M9 15l6-6M9.500 9.500h.1M14.500 14.500h.1"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    payments: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
    marketing: '<path d="M4 10v4h3l8 4V6L7 10H4z"/><path d="M18 9a4 4 0 0 1 0 6M8 14l1 6h3l-1-5"/>',
    management: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    delivery: '<circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><path d="M8.5 17h7M15 17l-1.5-9H17M4 13h6l1 4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>',
    tips: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    basket: '<path d="M4 9h16l-1.6 9.1a2 2 0 0 1-2 1.9H7.6a2 2 0 0 1-2-1.9L4 9z"/><path d="M8 9l3-5M16 9l-3-5"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2V5z"/><path d="M4 20a2 2 0 0 1 2-2h13v3H6a2 2 0 0 1-2-1z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
    apps: '<rect x="4" y="4" width="4" height="4" rx="1"/><rect x="10" y="4" width="4" height="4" rx="1"/><rect x="16" y="4" width="4" height="4" rx="1"/><rect x="4" y="10" width="4" height="4" rx="1"/><rect x="10" y="10" width="4" height="4" rx="1"/><rect x="16" y="10" width="4" height="4" rx="1"/><rect x="4" y="16" width="4" height="4" rx="1"/><rect x="10" y="16" width="4" height="4" rx="1"/><rect x="16" y="16" width="4" height="4" rx="1"/>',
    bell: '<path d="M6 17V11a6 6 0 1 1 12 0v6l2 2H4l2-2zM10 21h4"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    store: '<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M10 20v-6h4v6"/>'
  };
  function icon(name, size = 26) { const e = h('span', { class: 'ico', 'aria-hidden': 'true' }); e.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" ${P}>${ICONS[name]}</svg>`; return e; }
  const setTop = on => [logoutBtn, who, bell, appsBtn].forEach(el => el.classList.toggle('hidden', !on));
  function updateTop() {
    const mine = data.stats.newOrders + data.reservations.filter(x => x.status === 'Pending').length, n = mine + otherNew.reduce((s, x) => s + x.count, 0);
    who.replaceChildren(icon('store', 18), h('span', { class: 'who-name' }, data.restaurant.name), h('span', { class: 'who-caret', 'aria-hidden': 'true' }, '▾'));
    who.setAttribute('role', 'button'); who.setAttribute('tabindex', '0'); who.setAttribute('aria-haspopup', 'menu'); who.classList.add('clickable');
    appsBtn.replaceChildren(icon('apps', 20), h('span', { class: 'hide-sm' }, 'More from First Eat'));
    bell.replaceChildren(icon('bell', 22), n ? h('span', { class: 'bell-badge' }, String(n)) : ''); bell.setAttribute('aria-label', n ? `${n} item${n > 1 ? 's' : ''} need attention` : 'No new alerts');
    const oc = otherNew.reduce((s, x) => s + x.count, 0), caret = who.querySelector('.who-caret'); if (caret) caret.textContent = oc ? ' ▾ (' + oc + ' new elsewhere)' : '▾';
  }
  let otherNew = [], alertsKnown = null, alertsTimer = null;
  bell.addEventListener('click', () => { if (!data) return; const mine = data.stats.newOrders + data.reservations.filter(x => x.status === 'Pending').length; if (!mine && otherNew.length) { appMode = 'hub'; goTab('restaurants'); return; } goTab(data.stats.newOrders ? 'orders' : 'bookings'); });
  /* Group accounts: watch new orders at the OTHER restaurants on this login */
  async function checkAlerts() {
    if (!data || document.hidden) return;
    let a; try { a = await api('api/partner/alerts', { token }); } catch { return; }
    if (a.restaurants < 2) { if (otherNew.length) { otherNew = []; updateTop(); } return; }
    const others = a.newOrders.filter(x => x.id !== data.restaurant.id), prev = alertsKnown;
    alertsKnown = Object.fromEntries(others.map(x => [x.id, x.count]));
    if (prev) { const fresh = others.filter(x => x.count > (prev[x.id] || 0)); if (fresh.length) { toast('🔔 New order at ' + fresh.map(x => x.name).join(', '), 'ok'); try { beep(); } catch {} } }
    const changed = JSON.stringify(others) !== JSON.stringify(otherNew); otherNew = others; if (changed) updateTop();
  }
  function startAlerts() { if (alertsTimer) return; checkAlerts(); alertsTimer = setInterval(checkAlerts, 20000); }
  let token = localStorage.getItem('fe_ptoken') || '', data = null, tab = 'home', timer = null, knownNew = new Set(), firstLoad = true, orderFilter = 'active';
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const err = m => h('div', { class: 'alert err', role: 'alert' }, m);
  const call = (path, opts = {}) => api(path, { token, ...opts }).catch(e => { if (e.status === 401) signOut(true, e.seen); throw e; });
  function signOut(expired, seen) { clearInterval(alertsTimer); alertsTimer = null; alertsKnown = null; otherNew = []; appMode = 'hub'; closeAppMenu(); clearInterval(timer); token = ''; localStorage.removeItem('fe_ptoken'); data = null; setTop(false); auth(expired ? 'Your session expired. Please sign in again.' + (seen ? ` (debug: server saw header=${seen.header}, auth=${seen.auth}, query=${seen.query})` : '') : ''); }
  logoutBtn.addEventListener('click', async () => { try { await api('api/partner/logout', { method: 'POST', token }); } catch {} signOut(); });

  /* ---------- sign in / register ---------- */
  function auth(notice) {
    let mode = 'login'; const box = h('div', { class: 'narrow' });
    function draw() {
      const f = { email: '', password: '', restaurantName: '', cuisine: '', category: 'Other', phone: '', address: '' }, out = h('div', null, notice ? h('div', { class: 'alert info' }, notice) : null);
      const inp = (k, label, attrs = {}) => h('label', { class: 'f' }, label, h('input', { required: true, oninput: e => { f[k] = e.target.value; }, ...attrs }));
      box.replaceChildren(h('h1', null, mode === 'login' ? 'Partner sign in' : 'Join First Eat'), h('p', { class: 'muted' }, mode === 'login' ? 'Manage your menu, orders and opening hours.' : 'Create your restaurant account and start taking orders in minutes.'),
        h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren();
          try { const r = await api(mode === 'login' ? 'api/partner/login' : 'api/partner/register', { method: 'POST', body: f }); token = r.token; localStorage.setItem('fe_ptoken', token); firstLoad = true; load(true); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
          mode === 'register' ? [inp('restaurantName', 'Restaurant name', { maxlength: 100 }), inp('cuisine', 'Cuisine (e.g. Pizza, Indian, Burgers)', { maxlength: 80 }),
            h('label', { class: 'f' }, 'Category', h('select', { onchange: e => { f.category = e.target.value; } }, ['Other', 'Takeaway', 'Restaurant', 'Cafe', 'Fast food', 'Dessert', 'Grocery'].map(c => h('option', null, c)))),
            h('label', { class: 'f' }, 'Phone', h('input', { type: 'tel', oninput: e => { f.phone = e.target.value; } })), h('label', { class: 'f' }, 'Address', h('input', { oninput: e => { f.address = e.target.value; } }))] : null,
          inp('email', 'Email', { type: 'email', autocomplete: 'email' }), inp('password', mode === 'register' ? 'Password (10+ characters)' : 'Password', { type: 'password', minlength: mode === 'register' ? 10 : 1, autocomplete: mode === 'login' ? 'current-password' : undefined }),
          out, h('button', { class: 'btn block', style: 'margin-top:12px' }, mode === 'login' ? 'Sign in' : 'Create restaurant account')),
        h('p', { class: 'muted', style: 'text-align:center' }, mode === 'login' ? 'New restaurant? ' : 'Already a partner? ', h('a', { href: '#', onclick: e => { e.preventDefault(); notice = ''; mode = mode === 'login' ? 'register' : 'login'; draw(); } }, mode === 'login' ? 'Join First Eat' : 'Sign in')));
    }
    draw(); app.replaceChildren(box);
  }

  /* ---------- load + shell ---------- */
  async function load(render) {
    try {
      const d = await call('api/partner'); data = d; setTop(true); updateTop();
      const fresh = d.orders.filter(o => o.status === 'New').map(o => o.id);
      const brandNew = fresh.filter(id => !knownNew.has(id)); fresh.forEach(id => knownNew.add(id));
      if (!firstLoad && brandNew.length) { toast(`🔔 ${brandNew.length} new order${brandNew.length > 1 ? 's' : ''}!`, 'ok'); try { beep(); } catch {} document.title = '(' + fresh.length + ') New order – First Eat Partner Hub'; }
      else if (!fresh.length) document.title = 'First Eat Partner Hub';
      firstLoad = false; startAlerts();
      if (render || (appMode === 'hub' && (tab === 'orders' || tab === 'bookings' || tab === 'courier'))) draw();
      clearInterval(timer); timer = setInterval(() => { if (!document.hidden && appMode === 'hub' && (tab === 'orders' || tab === 'bookings' || (tab === 'courier' && sub === 'dashboard'))) load(false); }, 10000);
    } catch (e) { if (e.status !== 401) app.replaceChildren(err(e.message), h('button', { class: 'btn', onclick: () => load(true) }, 'Try again')); }
  }
  function beep() { const ctx = new (window.AudioContext || window.webkitAudioContext)(), o = ctx.createOscillator(), g = ctx.createGain(); o.connect(g); g.connect(ctx.destination); o.frequency.value = 880; g.gain.value = 0.08; o.start(); o.stop(ctx.currentTime + 0.25); }
  /* ---------- navigation: sidebar sections with hover menus (like the Just Eat Partner Hub) ---------- */
  let sub = null;
  const NAV = [
    { key: 'home', label: 'Home', icon: 'home' },
    { key: 'orders', label: 'Orders', icon: 'orders', badge: () => data.stats.newOrders },
    { key: 'management', label: 'Management', icon: 'management', desc: 'Everything you need to run your restaurant day to day.', also: ['menu'], links: [['Menu/Items', '=menu'], ['Item availability', 'availability'], ['Orders', '=orders'], ['History', 'history'], ['Refunds', 'refunds'], ['Invoices', 'invoices'], ['Opening hours', 'hours'], ['Order time', 'ordertime'], ['Area', 'area'], ['Charges', 'charges'], ['Areas and charges', 'areacharges'], ['Delivery Method', 'method', 'New'], ['Bag fees', 'bagfees']] },
    { key: 'reviews', label: 'Reviews', icon: 'reviews', links: [['All reviews', '=reviews']] },
    { key: 'analytics', label: 'Analytics', icon: 'performance', desc: 'Understand how your restaurant is doing.', links: [['Score', 'score'], ['Partner status', 'status'], ['Orders', 'orders'], ['Customers', 'customers'], ['Delivery and items', 'items'], ['Order issues', 'issues'], ['Year in Review', 'review', 'New']] },
    { key: 'marketing', label: 'Marketing', icon: 'marketing', desc: 'Your storefront pictures, offers that apply automatically, and promo codes.', links: [['Customise storefront', 'storefront', 'New'], ['Offers', 'offers'], ['Promo codes', 'codes'], ['Campaigns', 'campaigns', 'New']] },
    { key: 'payments', label: 'Payments', icon: 'payments', desc: 'Your weekly First Eat statements, fees and how to pay.', links: [['Statements', 'statements'], ['Fees and rates', 'fees'], ['Bank details', 'bank']] },
    { key: 'bookings', label: 'Bookings', icon: 'bookings', badge: () => data.reservations.filter(x => x.status === 'Pending').length },
    { key: 'courier', label: 'Courier App', icon: 'delivery', desc: 'Manage your own delivery drivers.', links: [['Manage Couriers', 'couriers'], ['Delivery Dashboard', 'dashboard', 'New'], ['Delivery Statistics', 'stats']] }];
  const NAV_BOTTOM = [
    { key: 'settings', label: 'Settings', icon: 'settings', desc: 'Your account, business, tax and bank details.', links: [['Users and permissions', 'users'], ['Account settings', 'account'], ['Business details', 'business'], ['Tax details', 'tax'], ['Bank details', 'bank'], ['Log out', '@logout']] },
    { key: 'support', label: 'Support', icon: 'help', desc: 'Get answers or ask us for help.', links: [['Help centre', 'help'], ['Support requests', 'requests']] },
    { key: 'howto', label: 'How-to', icon: 'tips', desc: 'Guides to get the most out of First Eat.', links: [['Essentials', 'essentials'], ['Account security', 'security'], ['FAQs', 'faqs'], ['Tips to grow', 'tips']] }];
  const ROUTES = {
    home: ['Home', 'What needs your attention today, and how your restaurant is doing.', () => homeTab()],
    orders: ['Orders', 'Accept new orders and follow them through to completion.', () => ordersTab()],
    menu: ['Menu/Items', 'Manage your categories, dishes, photos and prices, then publish them so customers see them.', () => menuTab()],
    reviews: ['Ratings and reviews', 'Track review scores over time to see what is working, what needs fixing, and how to better connect with your customers.', () => reviewsTab()],
    bookings: ['Bookings', 'Confirm or decline table requests from customers.', () => bookingsTab()],
    restaurants: ['All restaurants', 'Every restaurant on this login: switch between them and compare today.', () => restaurantsTab()],
    'management:availability': ['Item availability', 'Mark dishes as available or sold out in one tap.', () => availabilityTab()],
    'management:history': ['History', 'Search past orders, filter by date and export them.', () => historyTab()],
    'management:refunds': ['Refunds', 'Record refunds you have given to customers.', () => refundsTab()],
    'management:invoices': ['Invoices', 'Monthly statement of your sales, discounts and refunds.', () => invoicesTab()],
    'management:hours': ['Opening hours', 'Customers can only order while you are open.', () => hoursTab()],
    'management:ordertime': ['Order time', 'Preparation time, last order cut-off and a quick pause for busy moments.', () => orderTimeTab()],
    'management:area': ['Area', 'Where you deliver to.', () => areaTab()],
    'management:charges': ['Charges', 'Your delivery fee and minimum order.', () => chargesTab()],
    'management:areacharges': ['Areas and charges', 'Set a different delivery fee for each area you deliver to.', () => areaChargesTab()],
    'management:method': ['Delivery Method', 'Choose whether you deliver, offer collection, or both.', () => methodTab()],
    'management:bagfees': ['Bag fees', 'A small fee on each order to cover bags and packaging.', () => bagFeesTab()],
    'analytics:score': ['Score', 'The numbers behind a good restaurant, for the last 30 days.', () => scoreTab()],
    'analytics:status': ['Partner status', 'Is your restaurant ready to receive orders right now?', () => statusTab()],
    'analytics:orders': ['Orders', 'Your sales, orders and busiest times over the last 30 days.', () => analyticsOrdersTab()],
    'analytics:customers': ['Customers', 'People who have ordered from you, how often, and how much they spend.', () => customersTab()],
    'analytics:items': ['Delivery and items', 'Delivery versus collection, and which dishes sell (or do not).', () => itemsTab()],
    'analytics:issues': ['Order issues', 'Rejected orders, refunds and low reviews that need a look.', () => issuesTab()],
    'analytics:review': ['Year in Review', 'Your orders, customers and best sellers for the year, in quick highlights.', () => yearTab()],
    'marketing:storefront': ['Customise storefront', 'Your main picture and dish photos: the first thing customers see.', () => storefrontTab()],
    'marketing:campaigns': ['Campaigns', 'Get your restaurant shown first on the customer site.', () => campaignsTab()],
    'payments:statements': ['Statements', 'Your weekly statement: sales, First Eat fees and what to pay.', () => { payState.sel = null; return statementsTab(); }],
    'payments:fees': ['Fees and rates', 'How First Eat charges, and how to pay by bank transfer.', () => feesTab()],
    'payments:bank': ['Bank details', 'Used when First Eat pays you a credit by bank transfer. Only the last 4 digits of your account number are stored.', () => bankTab()],
    'marketing:offers': ['Offers', 'Deals that show on your restaurant card and apply automatically in the basket.', () => offersTab()],
    'marketing:codes': ['Promo codes', 'Discount codes your customers can type in at the basket.', () => promosTab()],
    'courier:couriers': ['Manage Couriers', 'Add the drivers who deliver for you.', () => couriersTab()],
    'courier:dashboard': ['Delivery Dashboard', 'Deliveries in progress: assign a courier and mark them delivered.', () => courierDashboardTab()],
    'courier:stats': ['Delivery Statistics', 'How many deliveries each courier has completed in the last 30 days.', () => courierStatsTab()],
    'settings:users': ['Users and permissions', 'Who can sign in to this Partner Hub, and your password.', () => usersTab()],
    'settings:account': ['Account settings', 'Your restaurant profile and switches.', () => settingsTab()],
    'settings:business': ['Business details', 'Your legal business name and contact.', () => businessTab()],
    'settings:tax': ['Tax details', 'VAT and tax information for your records.', () => taxTab()],
    'settings:bank': ['Bank details', 'Used when First Eat pays you a credit by bank transfer. Only the last 4 digits of your account number are stored.', () => bankTab()],
    'support:help': ['Help centre', 'Answers to common questions about running your restaurant on First Eat.', () => faqList(true)],
    'support:requests': ['Support requests', 'Tell us about a problem. Your messages are saved here.', () => requestsTab()],
    'howto:essentials': ['Essentials', 'Everything to set up before your first order.', () => essentialsTab()],
    'howto:security': ['Account security', 'Keep your Partner Hub safe.', () => securityTab()],
    'howto:faqs': ['FAQs', 'Answers to common questions.', () => faqList(false)],
    'howto:tips': ['Tips to grow', 'Simple things you can do to get more orders, based on your restaurant today.', () => tipsTab()] };
  for (const it of [...NAV, ...NAV_BOTTOM]) if (it.links && it.links.length > 1) ROUTES[it.key] = [it.label, it.desc || '', () => hubPage(it)];
  const goTab = (k, s = null) => { closeFly(); appMode = 'hub'; tab = k; sub = s; draw(); window.scrollTo(0, 0); };
  const goLink = (it, link) => { const t = link[1]; if (t === '@logout') { closeFly(); logoutBtn.click(); } else if (t.startsWith('=')) goTab(t.slice(1)); else goTab(it.key, t); };
  const goItem = it => (it.links && it.links.length === 1 ? goLink(it, it.links[0]) : goTab(it.key));
  function hubPage(it) {
    return h('div', { class: 'mgrid' }, it.links.filter(l => l[1] !== '@logout').map(l => { const key = l[1].startsWith('=') ? l[1].slice(1) : it.key + ':' + l[1], rt = ROUTES[key] || [l[0], '', null];
      return h('button', { class: 'mcard', onclick: () => goLink(it, l) }, h('b', null, l[0], l[2] ? h('span', { class: 'pill new' }, l[2]) : null), h('span', null, rt[1]), h('em', null, 'Open ›')); }));
  }
  /* hover menu */
  let fly = null, flyTimer = null;
  const isTouch = () => window.matchMedia && window.matchMedia('(hover: none)').matches;
  function closeFly() { clearTimeout(flyTimer); if (fly) { fly.remove(); fly = null; } }
  function openFly(it, btn) {
    clearTimeout(flyTimer); if (fly && fly._item === it) return; closeFly();
    fly = h('div', { class: 'flyout', role: 'menu', 'aria-label': it.label, onmouseenter: () => clearTimeout(flyTimer), onmouseleave: () => scheduleClose() },
      h('button', { class: 'fly-h', type: 'button', onclick: () => goItem(it) }, it.label), it.links.map(l => h('button', { class: 'fly-link' + (l[1] === '@logout' ? ' out' : ''), role: 'menuitem', type: 'button', onclick: () => goLink(it, l) }, l[0], l[2] ? h('span', { class: 'pill new' }, l[2]) : null)));
    fly._item = it; document.body.append(fly);
    const rb = btn.getBoundingClientRect(), sb = btn.closest('.side').getBoundingClientRect(), fh = fly.offsetHeight;
    fly.style.left = Math.round(sb.right) + 'px'; fly.style.top = Math.max(8, Math.min(rb.top, window.innerHeight - fh - 8)) + 'px';
  }
  const scheduleClose = () => { clearTimeout(flyTimer); flyTimer = setTimeout(closeFly, 220); };
  document.addEventListener('click', e => { if (fly && !e.target.closest('.flyout') && !e.target.closest('.navitem')) closeFly(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeFly(); });
  function draw() {
    closeFly();
    if (appMode === 'shop') return drawShop();
    if (appMode === 'kc') return drawKc();
    const r = data.restaurant, scroll = window.scrollY;
    updateTop();
    const key = sub ? tab + ':' + sub : tab, route = ROUTES[key] || ROUTES.home, all = [...NAV, ...NAV_BOTTOM], section = all.find(i => i.key === tab || (i.also || []).includes(tab));
    const navBtn = it => {
      const on = !!section && section.key === it.key, n = it.badge ? it.badge() : 0, multi = it.links && it.links.length > 1;
      const btn = h('button', { class: on ? 'on' : '', title: it.label, 'aria-label': it.label, 'aria-current': on ? 'page' : null, 'aria-haspopup': multi ? 'menu' : null, onclick: () => { if (multi && isTouch()) { fly && fly._item === it ? closeFly() : openFly(it, btn); } else goItem(it); } }, icon(it.icon), h('span', null, it.label), n ? h('span', { class: 'dot-badge' }, String(n)) : null);
      const wrap = h('div', { class: 'navitem' }, btn);
      if (multi) { wrap.addEventListener('mouseenter', () => { if (!isTouch()) openFly(it, btn); }); wrap.addEventListener('mouseleave', () => { if (!isTouch()) scheduleClose(); }); btn.addEventListener('focus', () => { if (!isTouch()) openFly(it, btn); }); }
      return wrap;
    };
    const side = h('nav', { class: 'side', 'aria-label': 'Partner Hub sections' }, NAV.map(navBtn), h('div', { class: 'grow' }), NAV_BOTTOM.map(navBtn));
    const crumbs = h('div', { class: 'crumbs noprint' }, h('a', { href: '#', onclick: e => { e.preventDefault(); goTab('home'); } }, 'Home'), h('span', { class: 'sep' }, '›'),
      section && tab !== 'home' && (sub || tab === 'menu') ? [h('a', { href: '#', onclick: e => { e.preventDefault(); goTab(section.key); } }, section.label), h('span', { class: 'sep' }, '›'), route[0]] : (tab === 'home' ? 'Home' : route[0]));
    const pill = r.paused ? h('span', { class: 'pill warn' }, 'Paused until ' + new Date(r.pausedUntil).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })) : r.online ? (r.openNow ? h('span', { class: 'pill open' }, 'Open for orders') : h('span', { class: 'pill warn' }, 'Online · not taking orders now')) : h('span', { class: 'pill closed' }, 'Offline');
    const head = h('div', { class: 'pcard head noprint' }, h('div', { style: 'flex:1;min-width:220px' }, h('h1', null, route[0]), h('p', { class: 'muted' }, route[1])), tab === 'restaurants' ? null : pill,
      tab === 'restaurants' ? null : h('button', { class: 'btn small ' + (r.online ? 'secondary' : 'good'), onclick: async () => { try { await call('api/restaurant', { method: 'PUT', body: settingsBody({ online: !r.online }) }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, r.online ? 'Go offline' : 'Go online'), tab !== 'restaurants' && data.menuPublish.dirty ? h('button', { class: 'btn small', type: 'button', onclick: publishMenu }, 'Publish menu') : null);
    app.replaceChildren(h('div', { class: 'shell' }, side, h('div', { class: 'content' + (tab === 'home' && !sub ? ' wide' : '') }, ...(tab === 'home' && !sub ? [route[2]()] : tab === 'menu' && !sub ? [crumbs, route[2]()] : [crumbs, head, route[2]()]), siteFooter())));
    window.scrollTo(0, scroll);
  }
  const settingsBody = (over = {}) => { const r = data.restaurant; return { name: r.name, cuisine: r.cuisine, category: r.category, description: r.description, service: r.service, deliveryFee: r.deliveryFee, minimum: r.minimum, preparationTime: r.preparationTime, online: r.online, openingHours: r.openingHours, image: r.image, address: r.address, phone: r.phone, deliveryAreas: r.deliveryAreas, takesBookings: r.takesBookings, ...over }; };

  /* ---------- orders ---------- */
  function ordersTab() {
    const s = data.stats, active = ['New', 'Accepted', 'Preparing', 'Ready'];
    const list = data.orders.filter(o => orderFilter === 'active' ? active.includes(o.status) : !active.includes(o.status));
    const next = { New: [['Accept', 'Accepted', 'good'], ['Reject', 'Rejected', 'danger']], Accepted: [['Start preparing', 'Preparing', '']], Preparing: [['Mark ready', 'Ready', 'good']], Ready: [['Complete', 'Completed', 'good']] };
    return h('div', null, h('h2', { class: 'sec' }, 'Summary'), h('p', { class: 'muted small', style: 'margin:-4px 0 12px' }, 'Today'), h('div', { class: 'pgrid' }, stat(s.ordersToday, 'Orders today'), stat(money(s.salesToday), 'Sales today'), stat(money(s.averageOrder), 'Average order'), stat(data.ratings.rating == null ? '–' : '★ ' + data.ratings.rating.toFixed(1), `Rating (${data.ratings.reviews} reviews)`)),
      h('div', { class: 'seg', style: 'max-width:340px' }, [['active', 'Active'], ['past', 'Completed / rejected']].map(([k, t]) => h('button', { class: orderFilter === k ? 'on' : '', onclick: () => { orderFilter = k; draw(); } }, t))),
      !r_has_menu() && orderFilter === 'active' ? h('div', { class: 'alert info' }, 'Your restaurant is hidden from customers until you publish a menu with at least one available dish. Open Menu/Items to get started.') : null,
      list.length ? list.map(o => h('div', { class: 'ocard ' + o.status }, h('div', { class: 'top' }, h('div', null, h('b', null, o.id), ' · ', h('span', { class: 'pill ' + (o.orderType === 'Delivery' ? 'warn' : 'open') }, o.orderType), ' ', h('span', { class: 'muted small' }, dateTime(o.createdAt))), h('b', null, money(o.total) + ' · ' + o.status)),
        h('ul', null, o.items.map(i => h('li', null, `${i.quantity} × ${i.name}`, FE.lineDetails(i) ? h('div', { class: 'muted small' }, FE.lineDetails(i)) : null))), o.notes ? h('div', { class: 'alert info' }, '📝 ' + o.notes) : null,
        h('div', { class: 'small' }, h('b', null, o.customerName), ' · ', h('a', { href: 'tel:' + o.phone.replace(/[^\d+]/g, '') }, o.phone), o.orderType === 'Delivery' ? ' · ' + o.address + ', ' + o.postcode : ''),
        o.scheduledFor ? h('div', { class: 'alert warn', style: 'margin:6px 0' }, '⏰ Scheduled for ' + new Date(o.scheduledFor).toLocaleString('en-GB', { timeZone: 'Europe/London', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) : null,
        h('div', { class: 'muted small' }, (o.paymentMethod === 'Card' ? '💳 Card machine: ' : '💷 Cash: ') + 'customer pays ' + money(o.total) + ' on ' + (o.orderType === 'Delivery' ? 'delivery' : 'collection') + (o.offerTitle ? ` · offer: ${o.offerTitle}` : '') + (o.discount ? ` (promo ${o.promoCode} −${money(o.discount)})` : '')),
        h('div', { class: 'actions' }, (next[o.status] || []).map(([label, status, cls]) => h('button', { class: 'btn small ' + cls, onclick: async e => { if (status === 'Rejected' && !(await FE.confirm('Reject this order? The customer will be told.', { ok: 'Reject order', danger: true }))) return; e.target.disabled = true; try { await call('api/orders/' + o.id, { method: 'PATCH', body: { status } }); await load(true); } catch (ex) { toast(ex.message, 'err'); e.target.disabled = false; } } }, label))))) : h('div', { class: 'empty' }, orderFilter === 'active' ? 'No active orders. New orders appear here automatically.' : 'No past orders yet.'));
  }
  const r_has_menu = () => data.menuPublish.liveItems > 0;
  /* ---------- publish the menu (draft -> live, like Just Eat) ---------- */
  const changeText = m => [m.added ? `${m.added} new dish${m.added > 1 ? 'es' : ''}` : '', m.changed ? `${m.changed} edited` : '', m.removed ? `${m.removed} removed` : '', m.orderChanged ? 'dishes reordered' : '', m.categoriesChanged ? 'categories changed' : ''].filter(Boolean).join(', ');
  async function publishMenu() {
    const m = data.menuPublish;
    if (!data.menu.some(x => x.available)) return toast('Add at least one available dish before you publish.', 'err');
    if (!(await FE.confirm('Publish your menu? Customers will see these changes straight away.' + (m.dirty ? ' (' + changeText(m) + ')' : ''), { ok: 'Publish menu' }))) return;
    try { await call('api/menu/publish', { method: 'POST' }); toast('Menu published. Customers can see it now.', 'ok'); await load(true); } catch (e) { toast(e.message, 'err'); }
  }
  async function discardMenu() {
    if (!(await FE.confirm('Discard your unpublished changes? Your menu goes back to the version customers see now.', { ok: 'Discard changes', danger: true }))) return;
    try { await call('api/menu/discard', { method: 'POST' }); toast('Changes discarded', 'ok'); await load(true); } catch (e) { toast(e.message, 'err'); }
  }
  function publishBar() {
    const m = data.menuPublish, when = m.publishedAt ? new Date(m.publishedAt).toLocaleString('en-GB', { timeZone: 'Europe/London', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    if (!m.everPublished) return h('div', { class: 'pubbar warn' }, h('div', null, h('b', null, 'Your menu is not published yet'), h('div', { class: 'small' }, 'Add your categories and dishes, then press Publish menu. Customers cannot see your restaurant until you do.')), h('button', { class: 'btn', type: 'button', disabled: !data.menu.some(x => x.available), onclick: publishMenu }, 'Publish menu'));
    if (m.dirty) return h('div', { class: 'pubbar warn sticky' }, h('div', null, h('b', null, 'You have unpublished changes'), h('div', { class: 'small' }, changeText(m) + '. Customers still see the menu from ' + when + '.')), h('div', { class: 'actions', style: 'margin:0' }, h('button', { class: 'btn secondary', type: 'button', onclick: discardMenu }, 'Discard changes'), h('button', { class: 'btn', type: 'button', onclick: publishMenu }, 'Publish menu')));
    return h('div', { class: 'pubbar ok' }, h('div', null, h('b', null, '✓ Your menu is live'), h('div', { class: 'small' }, 'Last published ' + when + '. Item availability (sold out) always applies straight away.')));
  }
  const stat = (v, l) => h('div', { class: 'stat' }, h('b', null, v), h('span', null, l));

  /* ---------- main picture (header) ---------- */
  function mainPicturePanel(compact) {
    const box = h('div', { class: 'panel mainpic-panel' });
    let busy = false;
    const save = async image => { await call('api/restaurant', { method: 'PUT', body: settingsBody({ image }) }); await load(true); };
    function draw() {
      const r = data.restaurant;
      const pick = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', class: 'hidden', onchange: async e => {
        const file = e.target.files[0]; if (!file) return; busy = true; draw();
        try { const im = await readImageCrop(file, 2, 1, 2400); const u = await call('api/upload', { method: 'POST', body: { data: im.data } }); await save(u.url); toast(im.small ? 'Main picture saved. Tip: 2400 × 1200 px or bigger looks sharper.' : 'Main picture saved', 'ok'); }
        catch (ex) { toast(ex.message, 'err'); busy = false; draw(); } } });
      box.replaceChildren(h('h2', { style: 'margin:0 0 4px' }, 'Main picture'),
        h('p', { class: 'muted small', style: 'margin:0 0 10px' }, 'The big picture at the top of your restaurant page and on your card in the list. Landscape 2:1, best size 2400 × 1200 px (JPG, PNG or WebP). Show your best dishes, with no people or text. The picture is cropped to fit.'),
        h('div', { class: 'mainpic', style: r.image ? `background-image:url('${r.image}')` : '' }, r.image ? '' : h('div', { class: 'mainpic-empty' }, icon('camera', 34), h('span', null, 'No main picture yet'))),
        h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn small', disabled: busy, onclick: () => pick.click() }, busy ? 'Uploading…' : (r.image ? 'Change main picture' : '📷 Add main picture')),
          r.image ? h('button', { type: 'button', class: 'btn secondary small', disabled: busy, onclick: async () => { if (!(await FE.confirm('Remove your main picture?', { ok: 'Remove', danger: true }))) return; busy = true; draw(); try { await save(''); toast('Main picture removed', 'ok'); } catch (ex) { toast(ex.message, 'err'); busy = false; draw(); } } }, 'Remove') : null,
          null), pick);
    }
    draw(); return box;
  }
  function storefrontTab() {
    return h('div', null, mainPicturePanel(),
      h('div', { class: 'panel' }, h('h2', { style: 'margin:0 0 6px' }, 'Dish photos'), h('p', { class: 'muted small', style: 'margin:0 0 10px' }, 'Every dish can have its own photo. Landscape 4:3, best size 1024 × 768 px. Add them in Menu/Items: press the small photo box next to a dish.'), h('button', { class: 'btn secondary small', type: 'button', onclick: () => goTab('menu') }, 'Open Menu/Items')));
  }

  /* ---------- menu ---------- */
  /* ---------- Menu/Items page (Just Eat style: categories on the left, dishes on the right) ---------- */
  let menuUi = { cat: '', q: '', reorder: false, catReorder: false, tab: 'overview', about: false };
  document.addEventListener('click', e => { if (!e.target.closest('.jkebab') && !e.target.closest('.jpop')) document.querySelectorAll('.jpop').forEach(x => x.remove()); });
  async function addCategory() {
    const n = await FE.promptText('New category name, for example Starters', ''); if (!n || !n.trim()) return;
    try { await call('api/menu/categories', { method: 'POST', body: { name: n } }); menuUi.cat = n.trim(); await load(true); } catch (e) { toast(e.message, 'err'); }
  }
  async function renameCategory(c) {
    const n = await FE.promptText('Rename category', c.name); if (!n || n.trim() === c.name) return;
    try { await call('api/menu/categories/' + c.id, { method: 'PUT', body: { name: n } }); if (menuUi.cat === c.name) menuUi.cat = n.trim(); await load(true); } catch (e) { toast(e.message, 'err'); }
  }
  async function deleteCategory(c) {
    if (!(await FE.confirm(`Delete category "${c.name}"?`, { ok: 'Delete category', danger: true }))) return;
    try { await call('api/menu/categories/' + c.id, { method: 'DELETE' }); menuUi.cat = ''; await load(true); } catch (e) { toast(e.message, 'err'); }
  }
  async function moveCategory(idx, d) {
    const ids = data.categories.map(c => c.id), [x] = ids.splice(idx, 1); ids.splice(idx + d, 0, x);
    try { await call('api/menu/categories/reorder', { method: 'PUT', body: { ids } }); await load(true); } catch (e) { toast('Could not reorder categories. ' + e.message + ' (If this keeps happening, update server.js to the latest version.)', 'err'); }
  }
  const itemPrice = m => ((m.variations || []).length ? 'From ' : '') + money(m.price) + (m.collectionPrice != null && !(m.variations || []).length ? ` · Col ${money(m.collectionPrice)}` : '');
  function itemRow(m, siblings, idx) {
    const row = h('div', { class: 'jmi' + (m.available ? '' : ' off'), 'data-name': (m.name + ' ' + (m.description || '')).toLowerCase() });
    const kebab = h('button', { type: 'button', class: 'jkebab', 'aria-label': 'More actions for ' + m.name, 'aria-haspopup': 'menu', onclick: e => {
      e.stopPropagation(); const had = row.querySelector('.jpop'); document.querySelectorAll('.jpop').forEach(x => x.remove()); if (had) return;
      const act = (label, fn, cls) => h('button', { type: 'button', role: 'menuitem', class: cls || '', onclick: () => { document.querySelectorAll('.jpop').forEach(x => x.remove()); fn(); } }, label);
      row.querySelector('.jmi-side').append(h('div', { class: 'jpop', role: 'menu' }, act('Edit', () => itemDialog(m)), act(m.available ? 'Mark as sold out' : 'Mark as available', () => setAvail(m, !m.available)), act(m.photo ? 'Change photo' : 'Add photo', () => quickPhoto(m)),
        act('Delete', async () => { if (!(await FE.confirm(`Delete "${m.name}" from your menu?`, { ok: 'Delete item', danger: true }))) return; try { await call('api/menu/' + m.id, { method: 'DELETE' }); await load(true); } catch (er) { toast(er.message, 'err'); } }, 'danger')));
    } }, '⋮');
    const sw = h('button', { type: 'button', class: 'hswitch jsmall' + (m.available ? ' on' : ''), role: 'switch', 'aria-checked': m.available ? 'true' : 'false', 'aria-label': (m.available ? 'Available: ' : 'Sold out: ') + m.name, title: m.available ? 'Available. Press to mark sold out (applies straight away)' : 'Sold out. Press to make available', onclick: () => setAvail(m, !m.available) }, h('i', null));
    row.append(h('button', { type: 'button', class: 'jmi-thumb', 'aria-label': (m.photo ? 'Change photo of ' : 'Add photo for ') + m.name, onclick: () => quickPhoto(m) }, m.photo ? h('img', { src: m.photo, alt: '' }) : h('span', { class: 'ph' }, icon('camera', 22))),
      h('div', { class: 'jmi-body' }, h('div', { class: 'jmi-name' }, m.name, m.available ? null : h('span', { class: 'pill closed' }, 'Sold out')), m.description ? h('div', { class: 'muted small jmi-desc' }, m.description) : null,
        h('div', { class: 'jmi-price' }, itemPrice(m), ((m.variations || []).length || (m.optionGroups || []).length) ? h('span', { class: 'pill', style: 'margin-left:8px' }, [(m.variations || []).length ? `${m.variations.length} size${m.variations.length > 1 ? 's' : ''}` : '', (m.optionGroups || []).length ? `${m.optionGroups.length} option group${m.optionGroups.length > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ')) : null)),
      h('div', { class: 'jmi-side' }, menuUi.reorder ? [h('button', { type: 'button', class: 'btn secondary small', disabled: idx === 0, 'aria-label': 'Move up', onclick: () => move(siblings, idx, -1) }, '↑'), h('button', { type: 'button', class: 'btn secondary small', disabled: idx === siblings.length - 1, 'aria-label': 'Move down', onclick: () => move(siblings, idx, 1) }, '↓')] : [sw, kebab]));
    return row;
  }
  async function setAvail(m, available) { try { await call('api/menu/' + m.id, { method: 'PUT', body: { ...m, available } }); await load(true); } catch (e) { toast(e.message, 'err'); } }
  /* save a changed list of option groups on several dishes at once (used by the Option groups and Options tabs) */
  async function saveGroupsOn(changes) {
    if (!changes.length) return toast('Nothing to change.', 'ok');
    toast(`Saving ${changes.length} dish${changes.length > 1 ? 'es' : ''}…`);
    try { for (const [m, optionGroups] of changes) await call('api/menu/' + m.id, { method: 'PUT', body: { ...m, optionGroups } }); toast('Saved. Remember to publish.', 'ok'); await load(true); }
    catch (e) { toast(e.message, 'err'); await load(true); }
  }
  const groupSig = g => JSON.stringify([g.required, g.max, g.choices.map(c => [c.name, c.price])]);
  function groupIndex() {
    const map = new Map();
    for (const m of data.menu) for (const g of m.optionGroups || []) { if (!map.has(g.name)) map.set(g.name, { name: g.name, required: g.required, max: g.max, choices: g.choices, items: [], sigs: new Set() }); const e = map.get(g.name); e.items.push(m); e.sigs.add(groupSig(g)); }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }
  function groupDialog(orig) {
    const f = orig ? { name: orig.name, required: !!orig.required, max: orig.max || 1, choices: orig.choices.map(c => ({ name: c.name, price: c.price })) } : { name: '', required: false, max: 1, choices: [{ name: '', price: '' }] };
    const used = new Set(orig ? orig.items.map(m => m.id) : []), dlg = h('dialog', { class: 'odlg' }), out = h('div'), ch = h('div'), pick = h('div', { class: 'jchecks' });
    let find = '';
    function drawChoices() { ch.replaceChildren(...f.choices.map((c, i) => h('div', { class: 'optline' }, h('input', { class: 'in', placeholder: 'Option, e.g. Extra cheese', maxlength: 60, value: c.name, 'aria-label': 'Option name', oninput: e => { c.name = e.target.value; } }), h('input', { class: 'in', type: 'number', step: '0.01', min: '0', placeholder: 'Extra £ (0 = free)', value: c.price ?? '', 'aria-label': 'Extra price', oninput: e => { c.price = e.target.value; } }), h('button', { type: 'button', class: 'btn secondary small', 'aria-label': 'Remove option', onclick: () => { f.choices.splice(i, 1); drawChoices(); } }, '✕')))); }
    function drawPick() { pick.replaceChildren(...data.menu.filter(m => !find || m.name.toLowerCase().includes(find)).map(m => h('label', { class: 'jcheck' }, h('input', { type: 'checkbox', checked: used.has(m.id), onchange: e => { e.target.checked ? used.add(m.id) : used.delete(m.id); } }), h('span', null, m.name, h('span', { class: 'muted small' }, ' · ' + m.category))))); }
    drawChoices(); drawPick();
    dlg.append(h('form', { style: 'padding:20px;width:min(640px,92vw);max-height:88vh;overflow:auto', onsubmit: async e => {
      e.preventDefault(); out.replaceChildren();
      const name = f.name.trim(); if (!name) return out.replaceChildren(h('div', { class: 'alert err' }, 'Give the option group a name.'));
      const choices = f.choices.filter(c => c.name.trim()).map(c => ({ name: c.name.trim(), price: Number(c.price) || 0 })); if (!choices.length) return out.replaceChildren(h('div', { class: 'alert err' }, 'Add at least one option.'));
      if (new Set(choices.map(c => c.name.toLowerCase())).size !== choices.length) return out.replaceChildren(h('div', { class: 'alert err' }, 'Two options have the same name.'));
      const max = Math.max(1, Math.min(Number(f.max) || 1, choices.length)), def = { name, required: !!f.required, max, choices }, changes = [];
      for (const m of data.menu) {
        const groups = m.optionGroups || [], idx = orig ? groups.findIndex(g => g.name === orig.name) : -1, want = used.has(m.id);
        if (groups.some((g, i) => i !== idx && g.name === name)) { if (want) return out.replaceChildren(h('div', { class: 'alert err' }, `"${m.name}" already has a different group called "${name}". Choose another name or untick that dish.`)); continue; }
        if (want) { const next = idx >= 0 ? groups.map((g, i) => i === idx ? def : g) : [...groups, def]; if (JSON.stringify(next) !== JSON.stringify(groups)) changes.push([m, next]); }
        else if (idx >= 0) changes.push([m, groups.filter((g, i) => i !== idx)]);
      }
      dlg.close(); dlg.remove(); await saveGroupsOn(changes);
    } },
      h('h2', { style: 'margin:0 0 8px' }, orig ? 'Edit option group' : 'New option group'), h('p', { class: 'muted small', style: 'margin:0 0 6px' }, 'An option group is a set of choices customers can add to a dish, for example "Choose your sauce". Set it up once and tick every dish that should have it.'),
      h('div', { class: 'row2' }, h('label', { class: 'f' }, 'Group name', h('input', { class: 'in', required: true, maxlength: 60, value: f.name, oninput: e => { f.name = e.target.value; } })),
        h('label', { class: 'f' }, 'Customer can choose up to', h('input', { class: 'in', type: 'number', min: '1', max: '30', value: f.max, oninput: e => { f.max = e.target.value; } }))),
      h('label', { class: 'switch', style: 'margin:10px 0' }, h('input', { type: 'checkbox', checked: f.required, onchange: e => { f.required = e.target.checked; } }), 'Required (the customer must choose)'),
      h('b', null, 'Options'), ch, h('button', { type: 'button', class: 'btn secondary small', style: 'margin-top:6px', onclick: () => { f.choices.push({ name: '', price: '' }); drawChoices(); } }, '+ Add option'),
      h('div', { style: 'margin-top:16px' }, h('b', null, 'Dishes that use this group'), h('input', { class: 'in', style: 'margin:6px 0', type: 'search', placeholder: 'Search dishes', oninput: e => { find = e.target.value.toLowerCase(); drawPick(); } }), pick),
      out, h('div', { class: 'actions', style: 'margin-top:14px' }, h('button', { class: 'btn je-add-orange' }, 'Save'), h('button', { class: 'btn secondary', type: 'button', onclick: () => { dlg.close(); dlg.remove(); } }, 'Cancel'))));
    document.body.append(dlg); dlg.showModal();
  }
  function groupsTab() {
    const list = groupIndex();
    return h('div', { class: 'jpanelbox' }, h('div', { class: 'jhead' }, h('div', null, h('h3', { style: 'margin:0' }, 'Option groups'), h('div', { class: 'muted small' }, 'Sets of choices you can add to your dishes, such as sauces or toppings.')), h('div', { class: 'spacer' }), h('button', { class: 'btn je-add-orange', type: 'button', onclick: () => groupDialog(null) }, '+ New option group')),
      list.length ? list.map(g => h('div', { class: 'jgcard' }, h('div', { class: 'jgtop' }, h('div', { style: 'min-width:0' }, h('b', null, g.name), ' ', h('span', { class: 'pill ' + (g.required ? 'warn' : '') }, g.required ? 'Required' : 'Optional'), ' ', h('span', { class: 'pill' }, 'Up to ' + g.max), g.sigs.size > 1 ? h('span', { class: 'pill closed', style: 'margin-left:6px' }, 'Different on some dishes') : null),
          h('div', { class: 'actions', style: 'margin:0' }, h('button', { class: 'btn secondary small', type: 'button', onclick: () => groupDialog(g) }, 'Edit'), h('button', { class: 'btn secondary small', type: 'button', onclick: async () => { if (!(await FE.confirm(`Remove "${g.name}" from all ${g.items.length} dish${g.items.length > 1 ? 'es' : ''}?`, { ok: 'Remove group', danger: true }))) return; await saveGroupsOn(g.items.map(m => [m, (m.optionGroups || []).filter(x => x.name !== g.name)])); } }, 'Delete'))),
        h('div', { class: 'muted small', style: 'margin-top:6px' }, g.choices.slice(0, 6).map(c => c.name + (c.price > 0 ? ' (+' + money(c.price) + ')' : '')).join(' · ') + (g.choices.length > 6 ? ` · +${g.choices.length - 6} more` : '')),
        h('div', { class: 'small', style: 'margin-top:6px' }, `Used by ${g.items.length} dish${g.items.length > 1 ? 'es' : ''}: `, h('span', { class: 'muted' }, g.items.slice(0, 5).map(m => m.name).join(', ') + (g.items.length > 5 ? ` and ${g.items.length - 5} more` : ''))))) : h('div', { class: 'jempty muted' }, 'No option groups yet. Create one, then choose the dishes that use it.'));
  }
  function optionsTab() {
    const map = new Map();
    for (const g of groupIndex()) for (const c of g.choices) { if (!map.has(c.name)) map.set(c.name, { name: c.name, prices: new Set(), groups: [] }); const e = map.get(c.name); e.prices.add(Number(c.price)); e.groups.push(g.name); }
    const list = [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
    async function edit(o) {
      const dlg = h('dialog', { class: 'odlg' }), f = { name: o.name, price: [...o.prices][0] }, out = h('div');
      dlg.append(h('form', { style: 'padding:20px;min-width:min(420px,88vw)', onsubmit: async e => {
        e.preventDefault(); const name = f.name.trim(), price = Number(f.price); if (!name || !Number.isFinite(price) || price < 0) return out.replaceChildren(h('div', { class: 'alert err' }, 'Enter a name and a price of 0 or more.'));
        const changes = [];
        for (const m of data.menu) {
          let touched = false; const next = [];
          for (const g of m.optionGroups || []) {
            if (!g.choices.some(c => c.name === o.name)) { next.push(g); continue; }
            if (name !== o.name && g.choices.some(c => c.name === name)) return out.replaceChildren(h('div', { class: 'alert err' }, `Group "${g.name}" on "${m.name}" already has an option called "${name}".`));
            touched = true; next.push({ ...g, choices: g.choices.map(c => c.name === o.name ? { name, price } : c) });
          }
          if (touched) changes.push([m, next]);
        }
        dlg.close(); dlg.remove(); await saveGroupsOn(changes);
      } }, h('h2', { style: 'margin:0 0 6px' }, 'Edit option'), h('p', { class: 'muted small', style: 'margin:0 0 6px' }, 'The change applies everywhere this option is used.'),
        h('label', { class: 'f' }, 'Name', h('input', { class: 'in', required: true, maxlength: 60, value: f.name, oninput: e => { f.name = e.target.value; } })), h('label', { class: 'f' }, 'Extra price (£, 0 = free)', h('input', { class: 'in', type: 'number', step: '0.01', min: '0', required: true, value: f.price, oninput: e => { f.price = e.target.value; } })),
        out, h('div', { class: 'actions', style: 'margin-top:14px' }, h('button', { class: 'btn je-add-orange' }, 'Save'), h('button', { class: 'btn secondary', type: 'button', onclick: () => { dlg.close(); dlg.remove(); } }, 'Cancel'))));
      document.body.append(dlg); dlg.showModal();
    }
    return h('div', { class: 'jpanelbox' }, h('div', { class: 'jhead' }, h('div', null, h('h3', { style: 'margin:0' }, 'Options'), h('div', { class: 'muted small' }, 'Every option used in your option groups. Editing one changes it everywhere.'))),
      list.length ? h('div', { style: 'overflow:auto' }, h('table', { class: 'tbl' }, h('thead', null, h('tr', null, ['Option', 'Extra price', 'In option groups', ''].map(x => h('th', null, x)))),
        h('tbody', null, list.map(o => h('tr', null, h('td', null, h('b', null, o.name)), h('td', null, [...o.prices].length > 1 ? 'Varies' : Number([...o.prices][0]) > 0 ? '+' + money([...o.prices][0]) : 'Free'), h('td', { class: 'muted small' }, [...new Set(o.groups)].join(', ')), h('td', null, h('button', { class: 'btn secondary small', type: 'button', onclick: () => edit(o) }, 'Edit'))))))) : h('div', { class: 'jempty muted' }, 'No options yet. Create an option group first.'));
  }
  const shareIcon = () => { const el = h('span', { class: 'ico', 'aria-hidden': 'true' }); el.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>'; return el; };
  const circleBtn = (label, svg, fn) => { const b = h('button', { type: 'button', class: 'jcircle', 'aria-label': label, title: label, onclick: fn }); b.innerHTML = svg; return b; };
  function menuTab() {
    const m0 = data.menuPublish, cats = data.categories;
    if (!cats.some(c => c.name === menuUi.cat)) menuUi.cat = cats[0] ? cats[0].name : '';
    const selCat = cats.find(c => c.name === menuUi.cat), when = m0.publishedAt ? new Date(m0.publishedAt).toLocaleString('en-GB', { timeZone: 'Europe/London', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    const canPublish = data.menu.some(x => x.available) && (!m0.everPublished || m0.dirty);
    const statusLine = !m0.everPublished ? h('div', { class: 'jstatus warn' }, h('b', null, 'Not published yet. '), 'Customers cannot see your restaurant until you publish your menu.')
      : m0.dirty ? h('div', { class: 'jstatus warn' }, h('b', null, 'Unpublished changes: '), changeText(m0) + '. Customers still see the menu published on ' + when + '.')
      : h('div', { class: 'jstatus ok' }, h('b', null, '✓ Your menu is live. '), 'Last published ' + when + '.');
    const notice = h('div', { class: 'jnotice' },
      h('div', { class: 'jnotice-row' }, h('div', { style: 'min-width:0;flex:1' }, h('h3', null, 'Happy with all your changes?'), h('p', null, 'Make all your changes and Publish them to your customers.')),
        h('div', { class: 'actions', style: 'margin:0;align-items:center' }, m0.dirty && m0.everPublished ? h('button', { class: 'linkbtn', type: 'button', style: 'margin:0 6px', onclick: discardMenu }, 'Discard changes') : null,
          h('button', { class: 'jpublish', type: 'button', disabled: !canPublish, onclick: publishMenu }, shareIcon(), 'Publish'))),
      statusLine,
      h('button', { type: 'button', class: 'je-about-toggle', 'aria-expanded': menuUi.about ? 'true' : 'false', onclick: () => { menuUi.about = !menuUi.about; draw(); } }, h('span', null, 'ⓘ  About menu changes'), h('span', null, menuUi.about ? '⌃' : '⌄')),
      menuUi.about ? h('div', { class: 'je-about-body muted' }, 'Changes you make here are saved as a draft. Customers keep seeing the last published menu until you press Publish. Marking a dish as sold out (the switch on each dish) always applies straight away. Dish photos are 4:3 landscape, best 1024 × 768 px.') : null);
    const tabsRow = h('div', { class: 'je-menu-tabs', role: 'tablist' }, [['overview', 'Overview'], ['groups', 'Option groups'], ['options', 'Options'], ['picture', 'Main picture']].map(([k, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': menuUi.tab === k ? 'true' : 'false', class: 'je-tab-btn' + (menuUi.tab === k ? ' on' : ''), onclick: () => { menuUi.tab = k; draw(); } }, t)));
    const addWrap = h('div', { class: 'jaddwrap' }, h('button', { type: 'button', class: 'btn je-add-orange', 'aria-haspopup': 'menu', onclick: e => {
      e.stopPropagation(); const had = addWrap.querySelector('.jpop'); document.querySelectorAll('.jpop').forEach(x => x.remove()); if (had) return;
      const act = (label, fn) => h('button', { type: 'button', role: 'menuitem', onclick: () => { document.querySelectorAll('.jpop').forEach(x => x.remove()); fn(); } }, label);
      addWrap.append(h('div', { class: 'jpop left', role: 'menu' }, act('Item', () => { if (!cats.length) return addCategory(); menuUi.tab = 'overview'; itemDialog(null, selCat ? selCat.name : ''); }), act('Category', addCategory), act('Option group', () => groupDialog(null))));
    } }, '+ Add new'));
    const head = h('div', { class: 'je-menu-wrap' }, h('h1', { class: 'jtitle' }, 'Your menu'), notice, tabsRow, h('div', { style: 'margin:16px 0' }, addWrap));
    if (menuUi.tab === 'groups') return h('div', { class: 'je-menu-wrap' }, ...head.childNodes, groupsTab());
    if (menuUi.tab === 'options') return h('div', { class: 'je-menu-wrap' }, ...head.childNodes, optionsTab());
    if (menuUi.tab === 'picture') return h('div', { class: 'je-menu-wrap' }, ...head.childNodes, mainPicturePanel());
    if (!cats.length) return h('div', { class: 'je-menu-wrap' }, ...head.childNodes, h('div', { class: 'panel', style: 'text-align:center' }, h('h3', null, 'Start with a category'), h('p', { class: 'muted' }, 'Categories group your dishes, for example Starters, Mains and Drinks.'), h('button', { class: 'btn je-add-orange', type: 'button', onclick: addCategory }, '+ Add your first category')));
    const side = h('aside', { class: 'je-cat-side', 'aria-label': 'Categories' }, h('div', { class: 'je-cat-head' }, h('b', { style: 'font-size:1.05rem' }, 'Categories'), h('button', { type: 'button', class: 'jreorder' + (menuUi.catReorder ? ' on' : ''), 'aria-pressed': menuUi.catReorder ? 'true' : 'false', onclick: () => { menuUi.catReorder = !menuUi.catReorder; draw(); } }, menuUi.catReorder ? '✓ Done' : '☰ Reorder')),
      h('button', { type: 'button', class: 'btn secondary small je-add-cat-btn', onclick: addCategory }, '+ Add category'),
      ...cats.map((c, i) => h('div', { class: 'jcatrow' }, h('button', { type: 'button', class: 'je-cat-item' + (menuUi.cat === c.name ? ' on' : ''), onclick: () => { menuUi.cat = c.name; menuUi.q = ''; draw(); } }, c.name),
        menuUi.catReorder ? h('span', { class: 'jcatmv' }, h('button', { type: 'button', class: 'btn secondary small', disabled: i === 0, 'aria-label': 'Move category up', onclick: () => moveCategory(i, -1) }, '↑'), h('button', { type: 'button', class: 'btn secondary small', disabled: i === cats.length - 1, 'aria-label': 'Move category down', onclick: () => moveCategory(i, 1) }, '↓')) : null)));
    const listBox = h('div', { class: 'jlist' });
    function renderList() {
      const q = menuUi.q.trim().toLowerCase();
      if (q) {
        const groups = cats.map(c => [c, data.menu.filter(m => m.category === c.name && (m.name + ' ' + (m.description || '')).toLowerCase().includes(q))]).filter(([, l]) => l.length);
        listBox.replaceChildren(...(groups.length ? groups.map(([c, l]) => h('section', { class: 'jgroup' }, h('h3', { class: 'jgroup-title' }, c.name), l.map((m, i) => itemRow(m, l, i)))) : [h('div', { class: 'jempty muted' }, 'No dishes match your search.')]));
        return;
      }
      const list = data.menu.filter(m => m.category === selCat.name);
      listBox.replaceChildren(h('div', { class: 'jcathead' }, h('h2', { style: 'margin:0' }, selCat.name), h('div', { class: 'spacer' }),
        circleBtn('Rename category', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16v4zM13.500 6.500l4 4"/></svg>', () => renameCategory(selCat)),
        circleBtn('Delete category', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>', () => deleteCategory(selCat))),
        h('div', { class: 'jrow2' }, h('button', { type: 'button', class: 'btn secondary small', onclick: () => itemDialog(null, selCat.name) }, '+ Add new'), h('div', { class: 'spacer' }), h('button', { type: 'button', class: 'jreorder' + (menuUi.reorder ? ' on' : ''), 'aria-pressed': menuUi.reorder ? 'true' : 'false', onclick: () => { menuUi.reorder = !menuUi.reorder; draw(); } }, menuUi.reorder ? '✓ Done' : '☰ Reorder')),
        ...(list.length ? list.map((m, i) => itemRow(m, list, i)) : [h('div', { class: 'jempty muted' }, 'No dishes in this category yet. Press "+ Add new" to add the first one.')]));
    }
    const search = h('div', { class: 'je-search-wrap' }, h('span', { class: 'je-search-ico', 'aria-hidden': 'true' }, '🔍'), h('input', { class: 'in', style: 'padding-left:40px', type: 'search', placeholder: 'Search your menu…', 'aria-label': 'Search your menu', value: menuUi.q, oninput: e => { menuUi.q = e.target.value; renderList(); } }));
    renderList();
    return h('div', { class: 'je-menu-wrap' }, ...head.childNodes, h('div', { class: 'je-menu-grid' }, side, h('div', { class: 'jmain' }, search, listBox)));
  }
  function quickPhoto(m) {
    const pick = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', onchange: async e => {
      const file = e.target.files[0]; if (!file) return; toast('Uploading photo…');
      try { const im = await readImageCrop(file, 4, 3, 1024); const u = await call('api/upload', { method: 'POST', body: { data: im.data } }); await call('api/menu/' + m.id, { method: 'PUT', body: { ...m, photo: u.url } }); toast(im.small ? 'Photo saved. Tip: 1024 × 768 px or bigger looks sharper.' : 'Photo saved', 'ok'); await load(true); }
      catch (ex) { toast(ex.message, 'err'); } } });
    pick.click();
  }
  async function move(items, idx, d) {
    const order = items.map(i => i.id), [x] = order.splice(idx, 1); order.splice(idx + d, 0, x);
    const rest = data.menu.filter(m => !order.includes(m.id)).map(m => m.id);
    try { await call('api/menu/reorder', { method: 'PUT', body: { ids: [...order, ...rest] } }); await load(true); } catch (e) { toast(e.message, 'err'); }
  }
  function itemDialog(item, presetCat) {
    const f = { name: '', description: '', price: '', collectionPrice: '', category: data.categories[0]?.name || '', allergens: '', photo: '', available: true, ...(item || {}) };
    if (!item && presetCat) f.category = presetCat;
    if (f.collectionPrice == null) f.collectionPrice = '';
    f.variations = (f.variations || []).map(x => ({ name: x.name, price: x.price, collectionPrice: x.collectionPrice ?? '' }));
    f.optionGroups = (f.optionGroups || []).map(g => ({ name: g.name, required: !!g.required, max: g.max || 1, choices: g.choices.map(c => ({ name: c.name, price: c.price })) }));
    const dlg = h('dialog'), out = h('div'), photoBox = h('div', { class: 'photobox' });
    let uploading = false, saveBtn = null;
    function drawPhoto() {
      const pick = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', class: 'hidden', onchange: async e => {
        const file = e.target.files[0]; if (!file) return; uploading = true; if (saveBtn) saveBtn.disabled = true; drawPhoto();
        try { const im = await readImageCrop(file, 4, 3, 1024); const r = await call('api/upload', { method: 'POST', body: { data: im.data } }); f.photo = r.url; out.replaceChildren(im.small ? h('div', { class: 'alert info small' }, 'Saved, but this photo is small. 1024 × 768 px or bigger looks sharper.') : ''); } catch (ex) { out.replaceChildren(err(ex.message)); }
        uploading = false; if (saveBtn) saveBtn.disabled = false; drawPhoto(); } });
      photoBox.replaceChildren(f.photo ? h('img', { src: f.photo, alt: 'Dish photo', class: 'pimg' }) : h('div', { class: 'pimg ph-empty' }, icon('camera', 34), h('span', null, 'No photo yet')),
        h('div', null, h('b', null, 'Dish photo'), h('div', { class: 'muted small' }, uploading ? 'Uploading… please wait' : 'Landscape 4:3, best size 1024 × 768 px (JPG, PNG or WebP). The photo is cropped to fit. Dishes with photos sell better.'),
          h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn small', disabled: uploading, onclick: () => pick.click() }, f.photo ? 'Change photo' : '📷 Add photo'), f.photo ? h('button', { type: 'button', class: 'btn secondary small', disabled: uploading, onclick: () => { f.photo = ''; drawPhoto(); } }, 'Remove photo') : null)), pick);
    }
    drawPhoto();
    const inp = (k, label, attrs = {}) => h('label', { class: 'f' }, label, h('input', { value: f[k] ?? '', oninput: e => { f[k] = e.target.value; }, ...attrs }));
    const priceRow = h('div', { class: 'row2' }, inp('price', 'Delivery price (£)', { type: 'number', step: '0.01', min: '0', required: true }), inp('collectionPrice', 'Collection price (£, optional)', { type: 'number', step: '0.01', min: '0' }));
    const priceNote = h('div', { class: 'muted small', style: 'margin:-4px 0 6px' });
    /* ----- Variations (sizes) ----- */
    const varBox = h('div', { class: 'optpanel' });
    function syncPrice() {
      const has = f.variations.length > 0;
      priceRow.querySelectorAll('input').forEach((el, i) => { el.disabled = has; if (i === 0) el.required = !has; });
      priceNote.textContent = has ? 'The price comes from the variations below. Customers see "From" the lowest price.' : '';
    }
    function drawVars() {
      const num = (obj, k, ph) => h('input', { class: 'in', type: 'number', step: '0.01', min: '0', placeholder: ph, value: obj[k] ?? '', 'aria-label': ph, oninput: e => { obj[k] = e.target.value; } });
      varBox.replaceChildren(h('h3', { style: 'margin:0 0 2px' }, 'Variations'), h('div', { class: 'muted small', style: 'margin-bottom:8px' }, 'For sizes such as Small, Medium and Large. The customer must choose one, and each one has its own price.'),
        ...f.variations.map((v, i) => h('div', { class: 'optline' }, h('input', { class: 'in', placeholder: 'Name, e.g. Large', maxlength: 60, value: v.name, 'aria-label': 'Variation name', oninput: e => { v.name = e.target.value; } }), num(v, 'price', 'Delivery £'), num(v, 'collectionPrice', 'Collection £ (optional)'),
          h('button', { type: 'button', class: 'btn secondary small', 'aria-label': 'Remove variation', onclick: () => { f.variations.splice(i, 1); drawVars(); } }, '✕'))),
        h('div', { class: 'actions', style: 'margin:6px 0 0' }, h('button', { type: 'button', class: 'btn secondary small', onclick: () => { f.variations.push({ name: '', price: '', collectionPrice: '' }); drawVars(); } }, '+ Add variation'),
          f.variations.length ? null : h('button', { type: 'button', class: 'btn secondary small', onclick: () => { f.variations = ['Small', 'Medium', 'Large'].map(n => ({ name: n, price: f.price === '' ? '' : f.price, collectionPrice: '' })); drawVars(); } }, 'Quick start: Small / Medium / Large')));
      syncPrice();
    }
    /* ----- Option groups (extras, toppings, sauces) ----- */
    const groupBox = h('div', { class: 'optpanel' });
    function drawGroups() {
      groupBox.replaceChildren(h('h3', { style: 'margin:0 0 2px' }, 'Options'), h('div', { class: 'muted small', style: 'margin-bottom:8px' }, 'Extras, toppings, sauces or sides the customer can add. Each group has a limit, and can be required.'),
        ...f.optionGroups.map((g, gi) => h('div', { class: 'optgroup' },
          h('div', { class: 'optline' }, h('input', { class: 'in', placeholder: 'Group name, e.g. Extra toppings', maxlength: 60, value: g.name, 'aria-label': 'Option group name', oninput: e => { g.name = e.target.value; } }),
            h('button', { type: 'button', class: 'btn danger small', onclick: () => { f.optionGroups.splice(gi, 1); drawGroups(); } }, 'Remove group')),
          h('div', { class: 'optline', style: 'grid-template-columns:auto auto 1fr' }, h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: g.required, onchange: e => { g.required = e.target.checked; } }), 'Required'),
            h('label', { class: 'small', style: 'display:flex;gap:6px;align-items:center' }, 'Choose up to', h('input', { class: 'in', type: 'number', min: '1', max: '30', value: g.max, style: 'width:70px', oninput: e => { g.max = e.target.value; } })), h('span', { class: 'muted small' }, '1 = pick one, more = pick several')),
          g.choices.map((c, ci) => h('div', { class: 'optline' }, h('input', { class: 'in', placeholder: 'Choice, e.g. Extra cheese', maxlength: 60, value: c.name, 'aria-label': 'Choice name', oninput: e => { c.name = e.target.value; } }),
            h('input', { class: 'in', type: 'number', step: '0.01', min: '0', placeholder: 'Extra £ (0 = free)', value: c.price ?? '', 'aria-label': 'Extra price', oninput: e => { c.price = e.target.value; } }),
            h('button', { type: 'button', class: 'btn secondary small', 'aria-label': 'Remove choice', onclick: () => { g.choices.splice(ci, 1); drawGroups(); } }, '✕'))),
          h('button', { type: 'button', class: 'btn secondary small', onclick: () => { g.choices.push({ name: '', price: '' }); drawGroups(); } }, '+ Add choice'))),
        h('div', { class: 'actions', style: 'margin:6px 0 0' }, h('button', { type: 'button', class: 'btn secondary small', onclick: () => { f.optionGroups.push({ name: '', required: false, max: 1, choices: [{ name: '', price: '' }] }); drawGroups(); } }, '+ Add option group')));
    }
    drawVars(); drawGroups();
    dlg.append(h('form', { method: 'dialog', onsubmit: async e => { e.preventDefault(); out.replaceChildren();
      if (!f.category) { out.replaceChildren(err('Add a menu category first.')); return; }
      try { await call(item ? 'api/menu/' + item.id : 'api/menu', { method: item ? 'PUT' : 'POST', body: f }); dlg.close(); dlg.remove(); await load(true); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
      h('h2', null, item ? 'Edit item' : 'Add menu item'), photoBox, inp('name', 'Name', { required: true, maxlength: 100 }), h('label', { class: 'f' }, 'Description', h('textarea', { rows: 2, maxlength: 300, oninput: e => { f.description = e.target.value; } }, f.description)),
      priceRow, priceNote, varBox, groupBox,
      h('label', { class: 'f' }, 'Category', h('select', { onchange: e => { f.category = e.target.value; } }, data.categories.map(c => h('option', { value: c.name, selected: c.name === f.category }, c.name)))),
      inp('allergens', 'Allergens (e.g. milk, gluten, nuts)', { maxlength: 240 }),
      h('label', { class: 'switch', style: 'margin-top:10px' }, h('input', { type: 'checkbox', checked: f.available, onchange: e => { f.available = e.target.checked; } }), 'Available to order'), out,
      h('div', { class: 'actions', style: 'margin-top:14px' }, saveBtn = h('button', { class: 'btn' }, 'Save item'), h('button', { class: 'btn secondary', type: 'button', onclick: () => { dlg.close(); dlg.remove(); } }, 'Cancel'))));
    document.body.append(dlg); dlg.showModal();
  }


  /* ---------- payments: statements, fees, campaigns ---------- */
  const fmtDay = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const weekText = (a, b) => `${fmtDay(a)} – ${fmtDay(b)}`;
  const payPill = w => h('span', { class: 'pill ' + (w.due === 0 ? '' : w.status === 'Paid' ? 'open' : w.status === 'Marked paid' ? 'warn' : 'closed') }, w.due === 0 ? 'Nothing to pay' : w.direction === 'receive' ? (w.status === 'Paid' ? 'Paid to you' : 'First Eat will pay you') : w.status === 'Paid' ? 'Paid' : w.status === 'Marked paid' ? 'Payment reported' : 'To pay');
  const bankBox = (b, ref) => h('div', { class: 'bankbox' }, [['Account holder', b.holder], ['Bank', b.bank], ['Sort code', b.sortCode], ['Account number', b.accountNumber], ['IBAN', b.iban], ['Payment reference', ref]].filter(x => x[1]).map(([l, v]) => h('div', null, h('span', null, l), h('b', null, v))));
  let payState = { sel: null };
  const put = (box, ...n) => box.replaceChildren(...n.flat().filter(Boolean));
  function statementsTab() {
    const box = h('div');
    async function list() {
      put(box, h('p', { class: 'muted' }, 'Loading…'));
      try {
        const d = await call('api/payments'), unpaid = d.weeks.filter(w => w.direction === 'pay' && w.status !== 'Paid' && !w.current);
        put(box, 
          h('div', { class: 'panel' }, h('h2', { style: 'margin:0 0 6px' }, 'How payments work'), h('p', { class: 'muted small', style: 'margin:0' }, `Customers pay you directly, in cash or by card machine. Each week (Monday to Sunday) First Eat adds up your completed orders and charges its fees (${d.rates.commission}% commission${d.rates.perOrderFee ? ', ' + money(d.rates.perOrderFee) + ' per order' : ''}${d.rates.vat ? ', plus ' + d.rates.vat + '% VAT' : ''}, and any campaigns). You pay that statement by bank transfer within ${d.rates.termsDays} days.`)),
          unpaid.length ? h('div', { class: 'alert err' }, `${unpaid.length} statement${unpaid.length > 1 ? 's' : ''} to pay: ${money(unpaid.reduce((x, w) => x + w.due, 0))} in total.`) : null,
          h('div', { class: 'panel' }, h('h2', { style: 'margin:0 0 8px' }, 'Weekly statements'), h('div', { style: 'overflow:auto' }, h('table', { class: 'tbl' }, h('thead', null, h('tr', null, ['Week', 'Orders', 'Customers paid you', 'Amount', 'Status', ''].map(x => h('th', null, x)))),
            h('tbody', null, d.weeks.map(w => h('tr', null, h('td', null, weekText(w.start, w.end), w.current ? h('span', { class: 'pill warn', style: 'margin-left:6px' }, 'this week') : null), h('td', null, w.orders), h('td', null, money(w.customerPaid)), h('td', null, w.direction === 'receive' ? '+' + money(-w.due) : money(w.due)), h('td', null, payPill(w)),
              h('td', null, h('button', { class: 'btn secondary small', onclick: () => { payState.sel = w.start; open(); } }, 'Open')))))))));
      } catch (e) { put(box, err(e.message), h('button', { class: 'btn', onclick: list }, 'Try again')); }
    }
    async function open() {
      put(box, h('p', { class: 'muted' }, 'Loading…'));
      try {
        const d = await call('api/payments/' + payState.sel), s = d.statement, pay = s.direction === 'pay';
        put(box, h('a', { href: '#', class: 'small', onclick: e => { e.preventDefault(); list(); } }, '← All statements'), h('h2', { style: 'margin:6px 0' }, 'Statement ' + weekText(s.start, s.end), s.current ? h('span', { class: 'pill warn', style: 'margin-left:8px' }, 'in progress') : null),
          h('p', { class: 'muted small' }, `Reference ${s.reference} · pay by ${fmtDay(s.dueDate)}`), FE.statementTable(s),
          pay ? h('div', { class: 'panel' }, h('h2', { style: 'margin:0 0 6px' }, 'Pay by bank transfer'), s.status === 'Paid' ? h('div', { class: 'alert ok' }, 'First Eat has received this payment' + (s.paidOn ? ' on ' + s.paidOn : '') + '. Thank you!') :
              [h('p', { class: 'muted small', style: 'margin:0' }, 'Transfer ' + money(s.due) + ' to First Eat and use this reference so we can match your payment.'),
                d.bank.holder || d.bank.accountNumber || d.bank.iban ? bankBox(d.bank, s.reference) : h('div', { class: 'alert info' }, 'First Eat has not added its bank details yet. We will contact you with payment details.'),
                d.bank.note ? h('p', { class: 'muted small' }, d.bank.note) : null,
                s.status === 'Marked paid' ? h('div', { class: 'alert info' }, 'You told us you paid' + (s.paymentReference ? ` (${s.paymentReference})` : '') + '. First Eat will confirm when the money arrives.') :
                  h('button', { class: 'btn', onclick: async () => { const ref = await FE.promptText('When did you send the transfer? Type the date or your bank reference.', ''); if (!ref) return; try { await call(`api/payments/${s.start}/paid`, { method: 'POST', body: { reference: ref } }); toast('Thanks! We will confirm when it arrives.', 'ok'); open(); } catch (e) { toast(e.message, 'err'); } } }, 'I have paid')]) : null,
          s.direction === 'receive' ? h('div', { class: 'panel' }, h('h2', { style: 'margin:0 0 6px' }, 'First Eat pays you'), h('p', null, `First Eat owes you ${money(-s.due)} this week (credits). It is paid to your bank account` + (d.payoutBank.accountLast4 ? ` ending ${d.payoutBank.accountLast4}` : '') + '.'),
            s.status === 'Paid' ? h('div', { class: 'alert ok' }, 'Paid' + (s.paidOn ? ' on ' + s.paidOn : '') + '.') : d.payoutBank.accountLast4 ? h('div', { class: 'alert info' }, 'Payment is pending. First Eat may contact you for your full account number.') : h('div', { class: 'alert err' }, 'Add your bank details so First Eat can pay you.'), h('button', { class: 'btn secondary', onclick: () => goTab('payments', 'bank') }, 'Bank details')) : null);
      } catch (e) { put(box, err(e.message), h('button', { class: 'btn', onclick: list }, 'Back')); }
    }
    if (payState.sel) open(); else list();
    return box;
  }
  function feesTab() {
    const box = h('div');
    call('api/payments').then(d => {
      const r = d.rates, ex = 100, fee = Math.round(ex * r.commission) / 100;
      put(box, 
        h('div', { class: 'panel' }, h('h2', { style: 'margin:0 0 8px' }, 'Your First Eat fees'),
          h('div', { class: 'strow' }, h('div', null, 'Commission', h('div', { class: 'muted small' }, 'On the food value of completed orders, after offers, promo codes and refunds. Delivery and bag fees are not charged.')), h('b', null, r.commission + '%')),
          r.perOrderFee ? h('div', { class: 'strow' }, h('div', null, 'Fee per completed order'), h('b', null, money(r.perOrderFee))) : null,
          r.vat ? h('div', { class: 'strow' }, h('div', null, 'VAT added to fees'), h('b', null, r.vat + '%')) : null,
          h('div', { class: 'strow' }, h('div', null, 'Featured listing campaign', h('div', { class: 'muted small' }, 'Optional. Shown first on the customer site with a "Sponsored" label.')), h('b', null, money(r.campaignPerDay) + ' / day')),
          h('div', { class: 'strow' }, h('div', null, 'Payment terms'), h('b', null, r.termsDays + ' days after the week ends'))),
        h('div', { class: 'panel' }, h('h2', { style: 'margin:0 0 6px' }, 'Example'), h('p', { class: 'muted', style: 'margin:0' }, `If you sell ${money(ex)} of food in a week (after offers and refunds), First Eat's ${r.commission}% commission is ${money(fee)}.${r.perOrderFee ? ' Add ' + money(r.perOrderFee) + ' for each order.' : ''} You keep the rest, because customers pay you directly.`)),
        h('div', { class: 'panel' }, h('h2', { style: 'margin:0 0 6px' }, 'Where do I pay?'), h('p', { class: 'muted small', style: 'margin:0' }, 'Pay each weekly statement by bank transfer to First Eat. Use the statement reference so we can match your payment.'),
          d.bank.holder || d.bank.accountNumber || d.bank.iban ? bankBox(d.bank, '') : h('div', { class: 'alert info' }, 'First Eat has not added its bank details yet.'), d.bank.note ? h('p', { class: 'muted small' }, d.bank.note) : null,
          h('div', { class: 'actions' }, h('button', { class: 'btn', onclick: () => { payState.sel = null; goTab('payments', 'statements'); } }, 'See my statements'))));
    }).catch(e => put(box, err(e.message)));
    return box;
  }
  function campaignsTab() {
    const box = h('div');
    async function draw() {
      try {
        const d = await call('api/campaigns'), active = d.campaigns.find(c => c.status === 'Active' && new Date(c.ends_at) > new Date());
        const until = d.featuredUntil ? new Date(d.featuredUntil).toLocaleString('en-GB', { timeZone: 'Europe/London', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
        put(box, 
          h('div', { class: 'panel' }, h('h2', { style: 'margin:0 0 6px' }, 'Featured listing'), h('p', { class: 'muted small', style: 'margin:0 0 10px' }, `Your restaurant is shown first on the customer site, with a "Sponsored" label. It costs ${money(d.pricePerDay)} per day and is added to your next weekly statement. A campaign that is cancelled early is not refunded.`),
            d.active ? h('div', { class: 'alert ok' }, '⭐ Your campaign is running until ' + until + '.') : null,
            d.active && active ? h('button', { class: 'btn danger small', onclick: async () => { if (!(await FE.confirm('Stop your campaign now? The money already charged is not refunded.', { ok: 'Stop campaign', danger: true }))) return; try { await call(`api/campaigns/${active.id}/cancel`, { method: 'POST' }); toast('Campaign stopped', 'ok'); draw(); } catch (e) { toast(e.message, 'err'); } } }, 'Stop campaign') :
              h('div', { class: 'pgrid' }, [3, 7, 14, 30].map(n => h('div', { class: 'stat' }, h('b', null, n + ' days'), h('span', null, money(n * d.pricePerDay)), h('button', { class: 'btn small', style: 'margin-top:8px', onclick: async () => { if (!(await FE.confirm(`Start a ${n}-day featured listing for ${money(n * d.pricePerDay)}? It is added to your next statement.`, { ok: 'Start campaign' }))) return; try { await call('api/campaigns', { method: 'POST', body: { days: n } }); toast('Campaign started', 'ok'); draw(); } catch (e) { toast(e.message, 'err'); } } }, 'Start'))))),
          d.campaigns.length ? h('div', { class: 'panel' }, h('h2', { style: 'margin:0 0 6px' }, 'Past campaigns'), d.campaigns.map(c => h('div', { class: 'line' }, h('div', { class: 'nm' }, `${c.days}-day featured listing`, h('div', { class: 'muted small' }, new Date(c.created_at).toLocaleDateString('en-GB') + ' · ' + c.status)), h('b', null, money(c.price))))) : null);
      } catch (e) { put(box, err(e.message)); }
    }
    draw(); return box;
  }

  /* ---------- bookings ---------- */
  function bookingsTab() {
    const r = data.restaurant;
    if (!r.takesBookings) return h('div', { class: 'panel' }, h('h2', null, 'Table bookings are off'), h('p', { class: 'muted' }, 'Turn on bookings so customers can request a table from your restaurant page.'),
      h('button', { class: 'btn', onclick: async () => { try { await call('api/restaurant', { method: 'PUT', body: settingsBody({ takesBookings: true }) }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, 'Turn on table bookings'));
    const open = ['Pending', 'Confirmed'], today = new Date().toLocaleDateString('en-CA');
    const upcoming = data.reservations.filter(x => open.includes(x.status) && x.date >= today), past = data.reservations.filter(x => !upcoming.includes(x)).reverse();
    const card = x => {
      const next = x.status === 'Pending' ? [['Confirm', 'Confirmed', 'good'], ['Decline', 'Declined', 'danger']] : x.status === 'Confirmed' ? [['Mark completed', 'Completed', 'good'], ['No-show', 'No-show', 'secondary']] : [];
      return h('div', { class: 'ocard ' + x.status }, h('div', { class: 'top' }, h('div', null, h('b', null, x.id), ' · ', h('b', null, `${x.date} at ${x.time}`), ' · ', `${x.partySize} ${x.partySize === 1 ? 'guest' : 'guests'}`), h('b', null, x.status)),
        h('div', { class: 'small' }, h('b', null, x.customerName), ' · ', h('a', { href: 'tel:' + x.phone.replace(/[^\d+]/g, '') }, x.phone)), x.notes ? h('div', { class: 'alert info' }, '📝 ' + x.notes) : null,
        next.length ? h('div', { class: 'actions' }, next.map(([label, status, cls]) => h('button', { class: 'btn small ' + cls, onclick: async e => { if (status === 'Declined' && !(await FE.confirm('Decline this booking?', { ok: 'Decline', danger: true }))) return; e.target.disabled = true; try { await call('api/reservations/' + x.id, { method: 'PATCH', body: { status } }); await load(true); } catch (ex) { toast(ex.message, 'err'); e.target.disabled = false; } } }, label))) : null);
    };
    return h('div', null, h('h2', null, 'Upcoming bookings'), upcoming.length ? upcoming.map(card) : h('div', { class: 'empty' }, 'No upcoming bookings yet.'), past.length ? [h('h2', { style: 'margin-top:22px' }, 'Past and closed'), past.map(card)] : null);
  }

  /* ---------- promo codes ---------- */
  function promosTab() {
    const f = { code: '', kind: 'percent', value: '10', minOrder: '0', maxUses: '', expiresOn: '' }, out = h('div');
    const inp = (k, label, attrs = {}) => h('label', { class: 'f' }, label, h('input', { value: f[k], oninput: e => { f[k] = e.target.value; }, ...attrs }));
    return h('div', null, h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren(); try { await call('api/promos', { method: 'POST', body: f }); toast('Promo code created', 'ok'); await load(true); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
      h('h2', null, 'Create a promo code'), h('p', { class: 'muted small' }, 'Customers type the code in their basket. The discount comes off the food total, not the delivery fee.'),
      h('div', { class: 'row2' }, inp('code', 'Code (e.g. WELCOME10)', { required: true, maxlength: 20, style: 'text-transform:uppercase' }), h('label', { class: 'f' }, 'Type', h('select', { onchange: e => { f.kind = e.target.value; } }, h('option', { value: 'percent' }, 'Percent off (%)'), h('option', { value: 'amount' }, 'Money off (£)')))),
      h('div', { class: 'row3' }, inp('value', 'Discount amount', { type: 'number', step: '0.01', min: '0.01', required: true }), inp('minOrder', 'Minimum order (£)', { type: 'number', step: '0.01', min: '0' }), inp('maxUses', 'Max uses (optional)', { type: 'number', min: '1', step: '1' })),
      inp('expiresOn', 'Last valid day (optional)', { type: 'date' }), out, h('button', { class: 'btn', style: 'margin-top:12px' }, 'Create code')),
      data.promos.length ? data.promos.map(p => h('div', { class: 'panel', style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' },
        h('div', { style: 'flex:1;min-width:200px' }, h('b', null, p.code), ' ', p.active ? h('span', { class: 'pill open' }, 'Active') : h('span', { class: 'pill closed' }, 'Paused'),
          h('div', { class: 'small' }, (p.kind === 'percent' ? p.value + '% off' : money(p.value) + ' off') + (p.minOrder ? ` · min order ${money(p.minOrder)}` : '')),
          h('div', { class: 'muted small' }, `Used ${p.uses}${p.maxUses ? ' of ' + p.maxUses : ''} times` + (p.expiresOn ? ` · valid until ${p.expiresOn}` : ''))),
        h('button', { class: 'btn secondary small', onclick: async () => { try { await call('api/promos/' + p.id, { method: 'PATCH', body: { active: !p.active } }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, p.active ? 'Pause' : 'Resume'),
        h('button', { class: 'btn danger small', onclick: async () => { if (!(await FE.confirm(`Delete promo code ${p.code}?`, { ok: 'Delete code', danger: true }))) return; try { await call('api/promos/' + p.id, { method: 'DELETE' }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, 'Delete'))) : h('div', { class: 'empty' }, 'No promo codes yet.'));
  }

  /* ---------- home ---------- */
  /* ---------- home (like the Just Eat Partner Hub home) ---------- */
  const shiftDay = (ymd, n) => { const d = new Date(ymd + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const londonDay = iso => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
  const ddmm = ymd => ymd.slice(8) + '/' + ymd.slice(5, 7);
  /* Performance score out of 100, from the last 30 days: orders accepted 40, orders completed 20, rating 25, replies to reviews 15.
     Parts with no data yet are left out and the rest are scaled up. Returns null when there is nothing to measure. */
  function perfScore() {
    const sc = data.performance.statusCounts || {}, total = Object.values(sc).reduce((a, n) => a + n, 0), rt = data.ratings, parts = [];
    if (total) { parts.push(['Orders accepted', 40, (total - (sc.Rejected || 0)) / total], ['Orders completed', 20, (sc.Completed || 0) / total]); }
    if (rt.rating != null) parts.push(['Customer rating', 25, rt.rating / 5]);
    if (data.reviews.length) parts.push(['Reviews with a reply', 15, data.reviews.filter(v => v.reply).length / data.reviews.length]);
    const w = parts.reduce((a, x) => a + x[1], 0);
    return w ? { score: Math.round(parts.reduce((a, x) => a + x[2] * x[1], 0) / w * 100), parts } : null;
  }
  function homeTab() {
    const r = data.restaurant, s = data.stats, today = data.performance.today, last = shiftDay(today, -7), ps = perfScore(), rt = data.ratings;
    const pendingB = data.reservations.filter(x => x.status === 'Pending').length, unreplied = data.reviews.filter(v => !v.reply).length, todo = [];
    const day = d => { const os = data.orders.filter(o => londonDay(o.createdAt) === d); return { earned: os.filter(o => o.status !== 'Rejected').reduce((a, o) => a + o.total, 0), accepted: os.filter(o => ['Accepted', 'Preparing', 'Ready', 'Completed'].includes(o.status)).length, rejected: os.filter(o => o.status === 'Rejected').length }; };
    const t = day(today), l = day(last);
    if (!r_has_menu()) todo.push([data.menuPublish.everPublished ? 'Your restaurant is hidden from customers because no published dish is available.' : 'Your restaurant is hidden from customers until you publish your menu.', 'Open menu', () => goTab('menu')]);
    else if (data.menuPublish.dirty) todo.push(['You have unpublished menu changes: ' + changeText(data.menuPublish) + '.', 'Publish menu', publishMenu]);
    if (r.paused) todo.push(['New orders are paused for a short while.', 'Resume orders', async () => { try { await call('api/restaurant', { method: 'PUT', body: settingsBody({ pauseMinutes: 0 }) }); await load(true); } catch (e) { toast(e.message, 'err'); } }]);
    if (s.newOrders) todo.push([`${s.newOrders} new order${s.newOrders > 1 ? 's' : ''} waiting for you`, 'View orders', () => goTab('orders')]);
    if (pendingB) todo.push([`${pendingB} table booking${pendingB > 1 ? 's' : ''} to confirm`, 'View bookings', () => goTab('bookings')]);
    if (unreplied) todo.push([`${unreplied} review${unreplied > 1 ? 's' : ''} without a reply`, 'Reply', () => goTab('reviews')]);
    const chev = () => icon('chevron', 20);
    const delta = (cur, prev, pct) => { if (pct && !prev) return null; const d = pct ? Math.round((cur - prev) / prev * 100) : cur - prev; if (!d) return null; return h('span', { class: 'hdelta ' + (d > 0 ? 'up' : 'down') }, (d > 0 ? '↑' : '↓') + Math.abs(d) + (pct ? '%' : '')); };
    const toggle = h('button', { type: 'button', class: 'hswitch' + (r.online ? ' on' : ''), role: 'switch', 'aria-checked': r.online ? 'true' : 'false', 'aria-label': 'Taking orders', onclick: async () => { try { await call('api/restaurant', { method: 'PUT', body: settingsBody({ online: !r.online }) }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, h('i', null, r.online ? '✓' : ''));
    const metric = (label, value, d, prevText) => h('div', { class: 'hmetric' }, h('div', { class: 'hlabel' }, label), h('div', { class: 'hval' }, value, d), h('div', { class: 'hprev' }, `vs ${ddmm(last)}: `, h('b', null, prevText)));
    const link = (ic, title, desc, fn) => h('button', { type: 'button', class: 'hlink', onclick: fn }, icon(ic, 34), h('div', null, h('b', null, title), h('span', null, desc)), chev());
    const tip = (title, fn) => h('button', { type: 'button', class: 'htip', onclick: fn }, h('div', null, h('span', { class: 'hbadge' }, 'Guide'), h('b', null, title)), chev());
    const val = rt.rating == null ? 0 : Math.round(rt.rating);
    return h('div', { class: 'homejt' },
      h('section', { class: 'hhero' },
        h('div', { class: 'hhead' }, h('div', null, h('h1', null, 'Welcome back'), h('div', { class: 'hname', tabindex: '0' }, r.name, h('span', { class: 'hpop' }, h('b', null, r.name), r.address || 'Add your address in Settings'))),
          h('div', { class: 'hcards' }, h('button', { type: 'button', class: 'hcard', onclick: () => goTab('analytics', 'score') }, h('div', null, h('span', null, 'Performance score'), h('b', null, ps ? ps.score + '/100' : '–/100')), chev()),
            h('div', { class: 'hcard' }, h('span', { class: r.online ? 'ok' : 'off' }, r.paused ? 'Orders paused' : r.online ? 'Taking orders' : 'Not taking orders'), toggle))),
        todo.length ? h('div', { class: 'hattn' }, todo.map(([txt, label, fn]) => h('div', { class: 'hattnrow' }, h('span', null, txt), h('button', { class: 'btn small', type: 'button', onclick: fn }, label)))) : null,
        h('div', { class: 'htoday' }, h('h2', null, 'Today'), h('span', { class: 'hdate' }, '📅 ' + new Date(today + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })), h('div', { class: 'spacer' }), h('a', { href: '#', onclick: e => { e.preventDefault(); goTab('analytics', 'orders'); } }, 'More analytics')),
        h('div', { class: 'hgrid' },
          h('div', { class: 'hbox hstats' }, metric('Earned today', money(t.earned), delta(t.earned, l.earned, true), money(l.earned)), metric('Orders accepted', String(t.accepted), delta(t.accepted, l.accepted, false), String(l.accepted)), metric('Orders rejected', String(t.rejected), delta(t.rejected, l.rejected, false), String(l.rejected))),
          h('button', { type: 'button', class: 'hbox hrating', onclick: () => goTab('reviews') }, h('div', null, h('h3', null, 'Your overall rating'), h('div', { class: 'hscore' }, h('b', null, rt.rating == null ? '–' : String(Math.round(rt.rating * 10) / 10)), h('span', { class: 'hstars' }, [1, 2, 3, 4, 5].map(n => h('span', null, n <= val ? '★' : '☆')))), h('div', { class: 'muted' }, `Based on ${rt.reviews} review${rt.reviews === 1 ? '' : 's'}`)), chev()))),
      yearBanner(),
      h('div', { class: 'hlower' },
        h('section', null, h('h2', null, 'Useful links'), h('div', { class: 'hlinks' },
          link('clock', 'Order time', 'Set the time you need to prepare orders.', () => goTab('management', 'ordertime')),
          link('eyeoff', 'Item availability', 'Remove items from sale for today only, if you\u2019ve run out of stock.', () => goTab('management', 'availability')),
          link('refund', 'Customer refunds', 'Record refunds you have given to customers.', () => goTab('management', 'refunds')),
          link('invoice', 'Invoices', 'View your monthly statement, and your First Eat fee statements under Payments.', () => goTab('management', 'invoices')),
          link('offer', 'Offers', 'Boost sales with custom offers.', () => goTab('marketing', 'offers')),
          link('marketing', 'Campaigns', 'Get shown first on the customer site.', () => goTab('marketing', 'campaigns')))),
        h('section', null, h('h2', null, 'Tips for your business'), h('div', { class: 'htips' }, tip('Make the most of your menu', () => openGuide('add-dish')), tip('Understanding your performance score', () => openGuide('performance-score'))),
          h('button', { type: 'button', class: 'hhelp', onclick: () => setMode('kc') }, icon('help', 30), h('div', null, h('b', null, 'Need help?'), h('span', null, 'Check out our Knowledge Centre.')), chev()))));
  }
  const openGuide = id => { setMode('kc'); kcArt(id); };
  function legalDialog(title, paras) {
    const dlg = h('dialog', { class: 'odlg' });
    dlg.append(h('div', { style: 'padding:20px;max-width:min(560px,90vw)' }, h('h2', { style: 'margin:0 0 10px' }, title), ...paras.map(p => h('p', { class: 'muted', style: 'margin:8px 0' }, p)),
      h('p', { class: 'muted small' }, 'This is plain starter text written for this version of First Eat, not legal advice. Replace it with your own legal text before you open to the public.'),
      h('div', { class: 'actions', style: 'margin-top:12px' }, h('button', { class: 'btn', type: 'button', onclick: () => { dlg.close(); dlg.remove(); } }, 'Close'))));
    document.body.append(dlg); dlg.showModal();
  }
  function siteFooter() {
    const L = {
      'Terms and conditions': ['First Eat is a marketplace that lets customers order from independent restaurants.', 'Each restaurant is responsible for its menu, prices, allergen information, food safety and for completing the orders it accepts.', 'Customers pay the restaurant directly, in cash or by card machine. Restaurants pay First Eat the fees shown under Payments, by bank transfer.', 'First Eat can pause or remove a restaurant that breaks these rules.'],
      'Privacy statement': ['First Eat stores the details needed to run orders: restaurant owner email and a scrambled (hashed) password, restaurant details, and for customers their name, phone, address and order history.', 'Bank details are limited to the last 4 digits of an account number. Details are used only to run the service, are not sold, and no advertising trackers are used.', 'To have personal data removed, contact the restaurant or First Eat support.'],
      'Cookies statement': ['First Eat does not use advertising or tracking cookies.', 'Your browser keeps a small sign-in token, your basket and your postcode in local storage so the site works. They are removed when you sign out or clear your browser data.'],
      'Cookie preferences': ['There are no optional cookies to switch on or off. Only the storage needed to sign in and keep your basket is used.'] };
    return h('footer', { class: 'hfoot noprint' }, h('span', { class: 'hbrand' }, h('img', { src: 'logo.png', alt: '', width: 26, height: 26 }), h('span', { class: 'word' }, 'first', h('em', null, ' eat'))),
      Object.keys(L).map(k => h('a', { href: '#', onclick: e => { e.preventDefault(); legalDialog(k, L[k]); } }, k)), h('div', { class: 'spacer' }), h('span', null, '© ' + new Date().getFullYear() + ' First Eat'));
  }

  /* ---------- customers ---------- */
  function customersTab() {
    const list = data.customers, returning = list.filter(c => c.orders > 1).length;
    return h('div', null, h('div', { class: 'pgrid' }, stat(list.length, 'Customers'), stat(returning, 'Returning customers'), stat(list.length ? Math.round(returning / list.length * 100) + '%' : '–', 'Come back for more')),
      list.length ? h('div', { class: 'pcard', style: 'overflow-x:auto' }, h('table', { class: 'ptable' }, h('thead', null, h('tr', null, ['Customer', 'Phone', 'Orders', 'Spent', 'Last order'].map(t => h('th', null, t)))),
        h('tbody', null, list.map(c => h('tr', null, h('td', null, h('b', null, c.name)), h('td', null, h('a', { href: 'tel:' + c.phone.replace(/[^\d+]/g, '') }, c.phone)), h('td', null, c.orders), h('td', null, money(c.spent)), h('td', null, dateTime(c.last))))))) : h('div', { class: 'empty' }, 'No customers yet. They appear here after their first order.'));
  }

  /* ---------- performance ---------- */
  function performanceTab() {
    const p = data.performance, byDate = new Map(p.daily.map(d => [d.date, d]));
    const days = Array.from({ length: 14 }, (_, i) => { const dt = new Date(p.today + 'T12:00:00Z'); dt.setUTCDate(dt.getUTCDate() - (13 - i)); const k = dt.toISOString().slice(0, 10); return byDate.get(k) || { date: k, orders: 0, sales: 0 }; });
    const orders30 = p.daily.reduce((a, d) => a + d.orders, 0), sales30 = p.daily.reduce((a, d) => a + d.sales, 0), maxS = Math.max(1, ...days.map(d => d.sales)), maxQ = Math.max(1, ...p.topItems.map(x => x.qty));
    return h('div', null, h('div', { class: 'pgrid' }, stat(orders30, 'Orders (30 days)'), stat(money(sales30), 'Sales (30 days)'), stat(orders30 ? money(sales30 / orders30) : '–', 'Average order'), stat(p.rejected, 'Rejected orders (30 days)')),
      h('div', { class: 'pcard' }, h('h2', { style: 'margin:0 0 4px' }, 'Sales per day'), h('p', { class: 'muted small', style: 'margin:0 0 10px' }, 'Last 14 days'),
        h('div', { class: 'chart' }, days.map(d => h('div', { class: 'col', title: `${d.date}: ${money(d.sales)} · ${d.orders} order${d.orders === 1 ? '' : 's'}` }, h('i', { style: `height:${Math.max(2, Math.round(d.sales / maxS * 100))}%` }), h('span', null, d.date.slice(8)))))),
      h('div', { class: 'pcard bars' }, h('h2', { style: 'margin:0 0 8px' }, 'Best sellers'), p.topItems.length ? p.topItems.map(x => h('div', { class: 'brow' }, h('span', { class: 'lbl', style: 'width:auto;min-width:120px;max-width:40%' }, x.name), h('div', { class: 'bar' }, h('i', { style: `width:${Math.round(x.qty / maxQ * 100)}%` })), h('span', { class: 'n' }, String(x.qty)))) : h('p', { class: 'muted' }, 'Best sellers appear here after your first orders.')));
  }

  function offersTab() {
    const f = { title: '', kind: 'percent', value: '10', minOrder: '0', orderType: 'Any', startsOn: '', endsOn: '' }, out = h('div');
    const inp = (k, label, attrs = {}) => h('label', { class: 'f' }, label, h('input', { value: f[k], oninput: e => { f[k] = e.target.value; }, ...attrs }));
    const valueBox = h('div', null, inp('value', 'Discount amount', { type: 'number', step: '0.01', min: '0.01' }));
    const typeSel = h('select', { onchange: e => { f.kind = e.target.value; valueBox.style.display = f.kind === 'free_delivery' ? 'none' : ''; } }, [['percent', 'Percent off the order (%)'], ['amount', 'Money off the order (£)'], ['free_delivery', 'Free delivery']].map(([v, t]) => h('option', { value: v }, t)));
    return h('div', null, h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren(); try { await call('api/offers', { method: 'POST', body: f }); toast('Offer created', 'ok'); await load(true); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
      h('h2', null, 'Create an offer'), h('p', { class: 'muted small' }, 'Offers show on your restaurant card and apply automatically in the basket. Customers get the best offer they qualify for.'),
      h('div', { class: 'row2' }, h('label', { class: 'f' }, 'Type', typeSel), valueBox),
      h('div', { class: 'row2' }, inp('minOrder', 'Minimum order (£)', { type: 'number', step: '0.01', min: '0' }), h('label', { class: 'f' }, 'Applies to', h('select', { onchange: e => { f.orderType = e.target.value; } }, [['Any', 'Delivery and collection'], ['Delivery', 'Delivery only'], ['Collection', 'Collection only']].map(([v, t]) => h('option', { value: v }, t))))),
      h('div', { class: 'row2' }, inp('startsOn', 'Starts (optional)', { type: 'date' }), inp('endsOn', 'Ends (optional)', { type: 'date' })),
      inp('title', 'Name shown to customers (optional, e.g. Weekend special)', { maxlength: 60 }), out, h('button', { class: 'btn', style: 'margin-top:12px' }, 'Create offer')),
      data.offers.length ? data.offers.map(o => h('div', { class: 'panel', style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' },
        h('div', { style: 'flex:1;min-width:200px' }, h('b', null, '🏷 ' + o.label), ' ', o.active ? h('span', { class: 'pill open' }, 'Active') : h('span', { class: 'pill closed' }, 'Paused'),
          h('div', { class: 'muted small' }, (o.orderType === 'Any' ? 'Delivery and collection' : o.orderType + ' only') + (o.startsOn ? ` · from ${o.startsOn}` : '') + (o.endsOn ? ` · until ${o.endsOn}` : ''))),
        h('button', { class: 'btn secondary small', onclick: async () => { try { await call('api/offers/' + o.id, { method: 'PATCH', body: { active: !o.active } }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, o.active ? 'Pause' : 'Resume'),
        h('button', { class: 'btn danger small', onclick: async () => { if (!(await FE.confirm('Delete this offer?', { ok: 'Delete offer', danger: true }))) return; try { await call('api/offers/' + o.id, { method: 'DELETE' }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, 'Delete'))) : h('div', { class: 'empty' }, 'No offers yet. Create your first one above.'));
  }

  /* ---------- help + tips ---------- */
  function tipsTab() {
    const r = data.restaurant, tips = [], noPhoto = data.menu.filter(m => !m.photo).length, unreplied = data.reviews.filter(v => !v.reply).length;
    if (noPhoto) tips.push(['📷', `${noPhoto} dish${noPhoto > 1 ? 'es have' : ' has'} no photo`, 'Dishes with photos get more orders. Add photos in Menu.', () => goTab('menu')]);
    if (!data.offers.some(o => o.active)) tips.push(['🏷', 'You have no active offer', 'A simple offer such as 10% off or free delivery over a set amount shows on your card and attracts new customers.', () => goTab('marketing', 'offers')]);
    if (unreplied) tips.push(['💬', `${unreplied} review${unreplied > 1 ? 's' : ''} without a reply`, 'A friendly public reply shows customers you care, even for bad reviews.', () => goTab('reviews')]);
    if (!r.takesBookings) tips.push(['📅', 'Table bookings are off', 'If you have seating, turn on bookings in Settings so customers can reserve a table.', () => goTab('settings', 'account')]);
    if (!r.description) tips.push(['✍️', 'Add a short description', 'Tell customers what you are known for. Add it in Settings.', () => goTab('settings', 'account')]);
    if (!r.image) tips.push(['🖼', 'Add a main picture', 'A good main picture makes your restaurant stand out in the list. Add it in Marketing > Customise storefront.', () => goTab('marketing', 'storefront')]);
    if (!r.address || !r.phone) tips.push(['📍', 'Add your address and phone number', 'Customers want to know where you are and how to reach you. Add them in Settings.', () => goTab('settings', 'account')]);
    if (!tips.length) return h('div', { class: 'pcard' }, '🎉 Nothing to improve right now. Great work!');
    return h('div', null, tips.map(([ic, t, d, fn]) => h('div', { class: 'pcard', style: 'display:flex;gap:14px;align-items:center;flex-wrap:wrap' }, h('span', { style: 'font-size:1.8rem' }, ic), h('div', { style: 'flex:1;min-width:200px' }, h('b', null, t), h('div', { class: 'muted' }, d)), h('button', { class: 'btn small secondary', onclick: fn }, 'Open'))));
  }

  /* ---------- item availability ---------- */
  function availabilityTab() {
    if (!data.categories.length) return h('div', { class: 'empty' }, 'No dishes yet. Add your first dish in Menu.');
    return h('div', null, h('p', { class: 'muted' }, 'Switch a dish off when you run out. Customers will not be able to order it until you switch it back on. This applies straight away, you do not need to publish.'),
      data.categories.map(c => { const items = data.menu.filter(m => m.category === c.name);
        return h('div', { class: 'panel' }, h('h2', { style: 'margin:0 0 6px' }, c.name), items.length ? items.map(m => h('label', { class: 'avail' }, h('span', { style: 'flex:1;min-width:0' }, h('b', null, m.name), ' ', h('span', { class: 'muted' }, money(m.price))),
          h('span', { class: 'pill ' + (m.available ? 'open' : 'closed') }, m.available ? 'Available' : 'Sold out'),
          h('input', { type: 'checkbox', class: 'tgl', checked: m.available, 'aria-label': m.name + ' available', onchange: async e => { const box = e.target; try { await call('api/menu/' + m.id, { method: 'PUT', body: { ...m, available: box.checked } }); await load(true); } catch (ex) { toast(ex.message, 'err'); box.checked = !box.checked; } } }))) : h('p', { class: 'muted' }, 'No dishes in this category.')); }));
  }

  /* ---------- history ---------- */
  const hist = { from: '', to: '', status: '', q: '', rows: null, loading: false };
  async function fetchHistory() {
    hist.loading = true;
    try { const p = new URLSearchParams(); for (const k of ['from', 'to', 'status', 'q']) if (hist[k]) p.set(k, hist[k]); hist.rows = (await call('api/history?' + p.toString())).orders; }
    catch (e) { hist.rows = []; toast(e.message, 'err'); }
    hist.loading = false; if (tab === 'management' && sub === 'history') draw();
  }
  const csvCell = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  function downloadCsv(name, header, rows) {
    const text = [header, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n'), a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv' })), download: name }); document.body.append(a); a.click(); a.remove();
  }
  function historyTab() {
    if (hist.rows === null && !hist.loading) fetchHistory();
    const f = h('form', { class: 'panel filters2', onsubmit: e => { e.preventDefault(); hist.rows = null; draw(); } },
      h('label', { class: 'f' }, 'From', h('input', { type: 'date', value: hist.from, oninput: e => { hist.from = e.target.value; } })), h('label', { class: 'f' }, 'To', h('input', { type: 'date', value: hist.to, oninput: e => { hist.to = e.target.value; } })),
      h('label', { class: 'f' }, 'Status', h('select', { onchange: e => { hist.status = e.target.value; } }, [['', 'All'], ['Completed', 'Completed'], ['Rejected', 'Rejected'], ['New', 'New'], ['Accepted', 'Accepted'], ['Preparing', 'Preparing'], ['Ready', 'Ready']].map(([v, t]) => h('option', { value: v, selected: v === hist.status }, t)))),
      h('label', { class: 'f' }, 'Search (order no., name or phone)', h('input', { value: hist.q, maxlength: 60, oninput: e => { hist.q = e.target.value; } })), h('button', { class: 'btn' }, 'Search'));
    const rows = hist.rows || [], done = rows.filter(o => o.status === 'Completed');
    return h('div', null, f, hist.rows === null ? h('div', { class: 'empty' }, 'Loading…') : h('div', null,
      h('div', { class: 'pgrid' }, stat(rows.length, 'Orders found'), stat(money(done.reduce((a, o) => a + o.total, 0)), 'Completed sales'), stat(money(rows.reduce((a, o) => a + (o.refunded || 0), 0)), 'Refunded')),
      rows.length ? h('div', null, h('div', { class: 'actions', style: 'margin:0 0 10px' }, h('button', { class: 'btn secondary small', onclick: () => downloadCsv('first-eat-orders.csv', ['Order', 'Date', 'Customer', 'Phone', 'Type', 'Status', 'Items', 'Subtotal', 'Offer discount', 'Promo discount', 'Delivery fee', 'Total', 'Refunded'], rows.map(o => [o.id, o.createdAt, o.customerName, o.phone, o.orderType, o.status, o.items.map(i => i.quantity + 'x ' + i.name + (FE.lineDetails(i) ? ' (' + FE.lineDetails(i) + ')' : '')).join('; '), o.subtotal, o.offerDiscount, o.discount, o.deliveryFee, o.total, o.refunded || 0])) }, '⬇ Download CSV'), rows.length >= 300 ? h('span', { class: 'muted small' }, 'Showing the latest 300 orders. Narrow the dates to see others.') : null),
        rows.map(o => h('details', { class: 'pcard hrow' }, h('summary', null, h('b', null, o.id), ' · ', dateTime(o.createdAt), ' · ', o.customerName, ' · ', h('span', { class: 'pill ' + (o.status === 'Completed' ? 'open' : o.status === 'Rejected' ? 'closed' : 'warn') }, o.status), h('span', { style: 'float:right', class: 'hsum' }, money(o.total) + (o.refunded ? ` (refunded ${money(o.refunded)})` : ''))),
          h('div', { class: 'small', style: 'margin-top:10px' }, h('div', null, o.orderType + ' · ' + o.phone + (o.orderType === 'Delivery' ? ' · ' + o.address + ', ' + o.postcode : '')), h('ul', null, o.items.map(i => h('li', null, `${i.quantity} × ${i.name}${FE.lineDetails(i) ? ' (' + FE.lineDetails(i) + ')' : ''} (${money(i.price * i.quantity)})`))),
            h('div', null, `Subtotal ${money(o.subtotal)}` + (o.offerDiscount ? ` · offer −${money(o.offerDiscount)}` : '') + (o.discount ? ` · promo ${o.promoCode} −${money(o.discount)}` : '') + ` · delivery ${o.deliveryFee ? money(o.deliveryFee) : 'free'} · total ${money(o.total)}`), o.notes ? h('div', null, '📝 ' + o.notes) : null)))) : h('div', { class: 'empty' }, 'No orders match your search.')));
  }

  /* ---------- refunds ---------- */
  const refundState = { rows: null, loading: false };
  async function fetchRefunds() {
    refundState.loading = true;
    try { refundState.rows = (await call('api/refunds')).refunds; } catch (e) { refundState.rows = []; toast(e.message, 'err'); }
    refundState.loading = false; if ((tab === 'management' && sub === 'refunds') || (tab === 'analytics' && sub === 'issues')) draw();
  }
  function refundsTab() {
    if (refundState.rows === null && !refundState.loading) fetchRefunds();
    const f = { orderId: '', amount: '', reason: '' }, out = h('div'), eligible = data.orders.filter(o => o.status !== 'Rejected');
    const amountIn = h('input', { type: 'number', step: '0.01', min: '0.01', required: true, oninput: e => { f.amount = e.target.value; } });
    const orderIn = h('input', { required: true, list: 'refund-orders', placeholder: 'FE-XXXXXXXX', maxlength: 11, oninput: e => { f.orderId = e.target.value.trim().toUpperCase(); const o = eligible.find(x => x.id === f.orderId); if (o && !amountIn.value) { amountIn.value = f.amount = String(o.total); } } });
    const form = h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren();
      try { await call('api/refunds', { method: 'POST', body: f }); toast('Refund recorded', 'ok'); refundState.rows = null; hist.rows = null; await load(true); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
      h('h2', null, 'Record a refund'), h('div', { class: 'alert info' }, 'Customers pay you directly (cash or card), so First Eat does not move money. Return the money to the customer yourself, then record it here so your invoices stay correct.'),
      h('div', { class: 'row3' }, h('label', { class: 'f' }, 'Order number', orderIn, h('datalist', { id: 'refund-orders' }, eligible.slice(0, 60).map(o => h('option', { value: o.id }, `${o.customerName} · ${money(o.total)}`)))),
        h('label', { class: 'f' }, 'Amount (£)', amountIn), h('label', { class: 'f' }, 'Reason (optional)', h('input', { maxlength: 200, oninput: e => { f.reason = e.target.value; } }))),
      out, h('button', { class: 'btn', style: 'margin-top:12px' }, 'Record refund'));
    return h('div', null, form, h('h2', { class: 'sec' }, 'Refund history'), refundState.rows === null ? h('div', { class: 'empty' }, 'Loading…') : refundState.rows.length ? h('div', { class: 'pcard', style: 'overflow-x:auto' }, h('table', { class: 'ptable' }, h('thead', null, h('tr', null, ['Date', 'Order', 'Customer', 'Amount', 'Reason'].map(t => h('th', null, t)))),
      h('tbody', null, refundState.rows.map(x => h('tr', null, h('td', null, dateTime(x.createdAt)), h('td', null, x.orderId), h('td', null, x.customerName), h('td', null, h('b', null, money(x.amount))), h('td', null, x.reason || '–')))))) : h('div', { class: 'empty' }, 'No refunds recorded.'));
  }
  /* ---------- invoices ---------- */
  const inv = { month: '', data: null, loading: false };
  async function fetchInvoice() {
    inv.loading = true;
    try { inv.data = await call('api/invoice?month=' + inv.month); } catch (e) { inv.data = { error: e.message }; toast(e.message, 'err'); }
    inv.loading = false; if (tab === 'management' && sub === 'invoices') draw();
  }
  function invoicesTab() {
    const today = data.performance.today; if (!inv.month) inv.month = today.slice(0, 7);
    if (inv.data === null && !inv.loading) fetchInvoice();
    const months = Array.from({ length: 12 }, (_, i) => { const d = new Date(today.slice(0, 7) + '-15T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() - i); return d.toISOString().slice(0, 7); });
    const label = m => new Date(m + '-15T12:00:00Z').toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    const sel = h('label', { class: 'f noprint', style: 'max-width:260px' }, 'Month', h('select', { onchange: e => { inv.month = e.target.value; inv.data = null; draw(); } }, months.map(m => h('option', { value: m, selected: m === inv.month }, label(m)))));
    const d = inv.data;
    if (!d || d.error) return h('div', null, sel, d && d.error ? err(d.error) : h('div', { class: 'empty' }, 'Loading…'));
    const s = d.summary, row = (t, v, cls) => h('tr', { class: cls || '' }, h('td', null, t), h('td', { style: 'text-align:right' }, v));
    return h('div', null, sel, h('div', { class: 'pcard invoice' },
      h('div', { style: 'display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap' }, h('div', null, h('h2', { style: 'margin:0' }, 'Statement · ' + label(d.month)), h('div', { class: 'muted' }, d.restaurant.name), d.restaurant.address ? h('div', { class: 'muted small' }, d.restaurant.address) : null), h('div', { class: 'actions noprint', style: 'margin:0' }, h('button', { class: 'btn secondary small', onclick: () => window.print() }, '🖨 Print / Save as PDF'),
        h('button', { class: 'btn secondary small', onclick: () => downloadCsv(`first-eat-${d.month}.csv`, ['Order', 'Date', 'Customer', 'Type', 'Subtotal', 'Offer discount', 'Promo discount', 'Delivery fee', 'Total'], d.orders.map(o => [o.id, o.at, o.customerName, o.orderType, o.subtotal, o.offerDiscount, o.promoDiscount, o.deliveryFee, o.total])) }, '⬇ Download CSV'))),
      h('table', { class: 'ptable', style: 'margin-top:14px;max-width:520px' }, h('tbody', null, row('Completed orders', String(s.orders)), row('Food sales', money(s.foodSales)), row('Offer discounts', '−' + money(s.offerDiscounts)), row('Promo code discounts', '−' + money(s.promoDiscounts)), row('Delivery fees', money(s.deliveryFees)), row('Total taken from customers', money(s.gross), 'tot'), row(`Refunds recorded (${s.refundCount})`, '−' + money(s.refunds)), row('Net sales', money(s.net), 'tot'))),
      h('p', { class: 'muted small' }, 'Customers pay you directly. This statement lists completed orders only and reflects what you recorded in Refunds.')),
      d.orders.length ? h('div', { class: 'pcard', style: 'overflow-x:auto' }, h('h3', { style: 'margin-top:0' }, 'Orders in this statement'), h('table', { class: 'ptable' }, h('thead', null, h('tr', null, ['Order', 'Date', 'Customer', 'Type', 'Total'].map(t => h('th', null, t)))),
        h('tbody', null, d.orders.map(o => h('tr', null, h('td', null, o.id), h('td', null, o.at), h('td', null, o.customerName), h('td', null, o.orderType), h('td', null, money(o.total))))))) : h('div', { class: 'empty' }, 'No completed orders in this month.'));
  }

  /* ---------- opening hours ---------- */
  function hoursTab() {
    const r = data.restaurant, hrs = r.openingHours.map(d => ({ ...d })), out = h('div');
    const rows = h('div'); 
    function drawRows() {
      rows.replaceChildren(...hrs.map((d, i) => h('div', { class: 'hours' }, h('b', null, DAYS[i].slice(0, 3)), h('input', { class: 'in', type: 'time', value: d.open, style: 'margin:0', 'aria-label': DAYS[i] + ' opens', oninput: e => { d.open = e.target.value; } }), h('input', { class: 'in', type: 'time', value: d.close, style: 'margin:0', 'aria-label': DAYS[i] + ' closes', oninput: e => { d.close = e.target.value; } }),
        h('label', { class: 'switch small' }, h('input', { type: 'checkbox', checked: d.closed, onchange: e => { d.closed = e.target.checked; } }), 'Closed'))));
    }
    drawRows();
    return h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren(); try { await call('api/restaurant', { method: 'PUT', body: settingsBody({ openingHours: hrs }) }); toast('Opening hours saved', 'ok'); await load(true); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
      h('h2', null, 'Opening hours (UK time)'), h('p', { class: 'muted small' }, 'If closing time is earlier than opening time, the shift runs past midnight. Use Order time to stop taking orders a little before you close.'), rows,
      h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn secondary small', onclick: () => { for (let i = 1; i < 7; i++) hrs[i] = { ...hrs[0] }; drawRows(); } }, 'Copy Monday to every day')), out, h('div', { style: 'margin-top:14px' }, h('button', { class: 'btn' }, 'Save opening hours')));
  }

  /* ---------- order time ---------- */
  function orderTimeTab() {
    const r = data.restaurant, f = { preparationTime: r.preparationTime, lastOrderMins: String(r.lastOrderMins) }, out = h('div');
    const pause = async m => { try { await call('api/restaurant', { method: 'PUT', body: settingsBody({ pauseMinutes: m }) }); toast(m ? `Orders paused for ${m} minutes` : 'Orders resumed', 'ok'); await load(true); } catch (e) { toast(e.message, 'err'); } };
    return h('div', null,
      h('div', { class: 'panel' }, h('h2', null, 'Pause new orders'), h('p', { class: 'muted small' }, 'Too busy? Stop new orders for a short while. Orders you already accepted are not affected, and your restaurant shows as paused to customers.'),
        r.paused ? h('div', null, h('div', { class: 'alert info' }, 'Paused until ' + new Date(r.pausedUntil).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + '.'), h('button', { class: 'btn good', onclick: () => pause(0) }, 'Resume orders now'))
          : h('div', { class: 'actions' }, [15, 30, 60].map(m => h('button', { class: 'btn secondary', onclick: () => pause(m) }, `Pause ${m} min`)))),
      h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren(); try { await call('api/restaurant', { method: 'PUT', body: settingsBody({ preparationTime: f.preparationTime, lastOrderMins: Number(f.lastOrderMins) }) }); toast('Order time saved', 'ok'); await load(true); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
        h('h2', null, 'Preparation time and last orders'), h('label', { class: 'f' }, 'Estimated time shown to customers (e.g. 30–45 min)', h('input', { value: f.preparationTime, maxlength: 30, oninput: e => { f.preparationTime = e.target.value; } })),
        h('label', { class: 'f' }, 'Stop taking orders before closing', h('select', { onchange: e => { f.lastOrderMins = e.target.value; } }, [[0, 'At closing time'], [15, '15 minutes before closing'], [30, '30 minutes before closing'], [45, '45 minutes before closing'], [60, '1 hour before closing']].map(([v, t]) => h('option', { value: String(v), selected: String(v) === f.lastOrderMins }, t)))),
        out, h('div', { style: 'margin-top:14px' }, h('button', { class: 'btn' }, 'Save'))));
  }

  /* ---------- delivery: method, area, charges, areas and charges ---------- */
  function savePage(over, okMsg) { return async () => { await call('api/restaurant', { method: 'PUT', body: settingsBody(over) }); toast(okMsg, 'ok'); await load(true); }; }
  function methodTab() {
    const r = data.restaurant; let svc = r.service; const out = h('div'), box = h('div', { class: 'mgrid' });
    const opts = [['Delivery & collection', 'Delivery and collection', 'Customers choose: you bring it to them, or they pick it up.'], ['Delivery', 'Delivery only', 'You deliver to customers. No collection.'], ['Collection', 'Collection only', 'Customers pick up from your restaurant. No delivery.']];
    function drawOpts() { box.replaceChildren(...opts.map(([v, t, d]) => h('button', { type: 'button', class: 'mcard' + (svc === v ? ' sel' : ''), onclick: () => { svc = v; drawOpts(); } }, h('b', null, (svc === v ? '● ' : '○ ') + t), h('span', null, d)))); }
    drawOpts();
    return h('div', { class: 'panel' }, h('h2', null, 'How do customers get their food?'), h('p', { class: 'muted small' }, 'You deliver with your own drivers. Charges, areas and minimum order are in the Delivery pages.'), box, out,
      h('div', { style: 'margin-top:14px' }, h('button', { class: 'btn', onclick: async () => { out.replaceChildren(); try { await savePage({ service: svc }, 'Delivery method saved')(); } catch (ex) { out.replaceChildren(err(ex.message)); } } }, 'Save delivery method')));
  }
  const areaList = text => String(text || '').toUpperCase().split(/[,;\n]/).map(x => x.replace(/[^A-Z0-9]/g, '')).filter(Boolean);
  function areaTab() {
    const r = data.restaurant; let areas = [...new Set(areaList(r.deliveryAreas))]; const out = h('div'), list = h('div'), stats = h('div', { class: 'ar-stats' }), add = h('input', { class: 'in', placeholder: 'e.g. M1 or M', maxlength: 6, 'aria-label': 'Postcode area' });
    function draw() {
      list.replaceChildren(...(areas.length ? areas.map(a => h('div', { class: 'ar-row' }, h('b', null, a), h('button', { type: 'button', 'aria-label': 'Remove ' + a, class: 'xbtn', onclick: () => { areas = areas.filter(x => x !== a); draw(); } }, '×'))) : [h('div', { class: 'ar-empty' }, 'No areas listed: you deliver anywhere.')]));
      stats.replaceChildren(h('div', { class: 'ar-stat' }, h('b', null, areas.length ? String(areas.length) : 'Anywhere'), h('span', null, areas.length ? 'Delivery areas' : 'No limit set')), h('div', { class: 'ar-stat' }, h('b', null, money(r.deliveryFee)), h('span', null, 'Standard delivery fee')), h('div', { class: 'ar-stat' }, h('b', null, money(r.minimum)), h('span', null, 'Minimum order')));
    }
    const addArea = () => { const v = add.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!/^[A-Z]{1,2}(\d[A-Z\d]?)?$/.test(v)) { out.replaceChildren(err('Enter a postcode area such as M1, M14 or just M.')); return; } out.replaceChildren(); if (!areas.includes(v)) areas.push(v); add.value = ''; draw(); };
    add.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addArea(); } });
    draw();
    return h('div', { class: 'je-menu-wrap' }, h('div', { class: 'ar-grid' },
      h('div', { class: 'ar-side' }, h('h3', null, 'Your areas'), h('div', { class: 'ar-add' }, add, h('button', { type: 'button', class: 'btn secondary small', onclick: addArea }, '+ Add')), list),
      h('div', { class: 'ar-main' }, h('div', { class: 'ar-top' }, h('h3', null, 'Where do you deliver?'), h('button', { class: 'btn je-add-orange', type: 'button', onclick: async () => { out.replaceChildren(); try { await savePage({ deliveryAreas: areas.join(', ') }, 'Delivery areas saved')(); } catch (ex) { out.replaceChildren(err(ex.message)); } } }, 'Save areas')),
        h('p', { class: 'muted' }, 'Add the first part of the postcode (for example M1 or SW1A), or just the letters (M) to cover a whole area. Leave the list empty to deliver anywhere.'),
        stats, h('p', { class: 'muted small' }, 'Want a different fee for some areas? Open Areas and charges.'), h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn secondary small', onclick: () => goTab('management', 'areacharges') }, 'Areas and charges')), out)));
  }
  function chargesTab() {
    const r = data.restaurant, f = { deliveryFee: r.deliveryFee, minimum: r.minimum }, out = h('div');
    return h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren(); try { await savePage(f, 'Charges saved')(); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
      h('h2', null, 'Delivery fee and minimum order'), h('div', { class: 'row2' }, h('label', { class: 'f' }, 'Delivery fee (£)', h('input', { type: 'number', step: '0.01', min: '0', max: '100', value: f.deliveryFee, oninput: e => { f.deliveryFee = e.target.value; } })), h('label', { class: 'f' }, 'Minimum order (£)', h('input', { type: 'number', step: '0.01', min: '0', max: '1000', value: f.minimum, oninput: e => { f.minimum = e.target.value; } }))),
      h('p', { class: 'muted small' }, 'Want a different fee for some areas? Use Areas and charges. Want free delivery over a certain amount? Create an offer in Marketing.'), out, h('div', { style: 'margin-top:14px' }, h('button', { class: 'btn' }, 'Save charges')));
  }
  function areaChargesTab() {
    const r = data.restaurant, areas = [...new Set([...areaList(r.deliveryAreas)])], fees = {}, out = h('div');
    areas.forEach(a => { fees[a] = r.areaFees[a] ?? ''; });
    if (!areas.length) return h('div', { class: 'panel' }, h('h2', null, 'Areas and charges'), h('p', { class: 'muted' }, 'You deliver anywhere at the standard fee of ' + money(r.deliveryFee) + '. Add the areas you deliver to first, then you can set a different fee for each.'), h('button', { class: 'btn', onclick: () => goTab('management', 'area') }, 'Go to Area'));
    return h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren(); try { await savePage({ areaFees: fees }, 'Area charges saved')(); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
      h('h2', null, 'Delivery fee for each area'), h('p', { class: 'muted small' }, `Leave a box empty to use your standard fee (${money(r.deliveryFee)}). Enter 0 for free delivery to that area. If a customer's postcode matches both M1 and M, the more exact one (M1) is used.`),
      h('div', { class: 'pcard', style: 'padding:6px 16px' }, areas.map(a => h('div', { class: 'avail' }, h('b', { style: 'flex:1' }, a), h('span', { class: 'muted' }, '£'), h('input', { class: 'in', type: 'number', step: '0.01', min: '0', max: '100', placeholder: String(r.deliveryFee), value: fees[a], style: 'width:110px;margin:0', 'aria-label': 'Delivery fee for ' + a, oninput: e => { fees[a] = e.target.value; } })))),
      out, h('div', { style: 'margin-top:14px' }, h('button', { class: 'btn' }, 'Save area charges')));
  }

  /* ---------- settings ---------- */
  function settingsTab() {
    const r = data.restaurant, f = { name: r.name, cuisine: r.cuisine, category: r.category, description: r.description, phone: r.phone, address: r.address, image: r.image, takesBookings: r.takesBookings, online: r.online }, out = h('div'), cover = h('img', { alt: '', style: 'width:100%;max-width:360px;height:140px;object-fit:cover;border-radius:12px;' + (f.image ? '' : 'display:none') });
    if (f.image) cover.src = f.image;
    const inp = (k, label, attrs = {}) => h('label', { class: 'f' }, label, h('input', { value: f[k] ?? '', oninput: e => { f[k] = e.target.value; }, ...attrs }));
    return h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren();
      try { await call('api/restaurant', { method: 'PUT', body: settingsBody(f) }); toast('Settings saved', 'ok'); await load(true); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
      h('h2', null, 'Restaurant profile'), h('div', { class: 'row2' }, inp('name', 'Name', { required: true, maxlength: 100 }), inp('cuisine', 'Cuisine', { required: true, maxlength: 80 })),
      h('label', { class: 'f' }, 'Description', h('textarea', { rows: 2, maxlength: 400, oninput: e => { f.description = e.target.value; } }, f.description)),
      h('div', { class: 'row2' }, inp('phone', 'Phone', { type: 'tel', maxlength: 40 }), inp('address', 'Address', { maxlength: 240 })), inp('category', 'Category', { maxlength: 60 }),
      h('div', { class: 'f' }, 'Main picture', h('div', { class: 'small muted' }, 'Change it in Marketing > Customise storefront (2:1, 2400 × 1200 px).'), h('button', { type: 'button', class: 'btn secondary small', style: 'margin-top:6px', onclick: () => goTab('marketing', 'storefront') }, 'Open Customise storefront')),
      h('label', { class: 'switch', style: 'margin-top:14px' }, h('input', { type: 'checkbox', checked: f.takesBookings, onchange: e => { f.takesBookings = e.target.checked; } }), 'Accept table bookings'),
      h('label', { class: 'switch', style: 'margin-top:14px' }, h('input', { type: 'checkbox', checked: f.online, onchange: e => { f.online = e.target.checked; } }), 'Online (taking orders)'),
      h('p', { class: 'muted small' }, 'Opening hours, delivery and charges are in Management.'), out,
      h('div', { style: 'margin-top:14px' }, h('button', { class: 'btn' }, 'Save settings')));
  }

  /* ---------- bag fees ---------- */
  function bagFeesTab() {
    const r = data.restaurant, f = { bagFee: String(r.bagFee), bagFeeFor: r.bagFeeFor }, out = h('div');
    return h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren(); try { await savePage({ bagFee: Number(f.bagFee || 0), bagFeeFor: f.bagFeeFor }, 'Bag fee saved')(); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
      h('h2', null, 'Bag fee'), h('p', { class: 'muted small' }, 'A small fee added to each order to cover bags and packaging. Customers see it as "Bag fee" in their basket. Set it to 0 to turn it off.'),
      h('div', { class: 'row2' }, h('label', { class: 'f' }, 'Bag fee per order (£)', h('input', { type: 'number', step: '0.01', min: '0', max: '5', value: f.bagFee, oninput: e => { f.bagFee = e.target.value; } })),
        h('label', { class: 'f' }, 'Applies to', h('select', { onchange: e => { f.bagFeeFor = e.target.value; } }, [['Any', 'Delivery and collection'], ['Delivery', 'Delivery only'], ['Collection', 'Collection only']].map(([v, t]) => h('option', { value: v, selected: v === f.bagFeeFor }, t))))),
      r.bagFee > 0 ? h('div', { class: 'alert info' }, `Currently ${money(r.bagFee)} per order (${r.bagFeeFor === 'Any' ? 'delivery and collection' : r.bagFeeFor.toLowerCase() + ' only'}).`) : h('div', { class: 'alert info' }, 'No bag fee is being charged.'), out, h('div', { style: 'margin-top:14px' }, h('button', { class: 'btn' }, 'Save bag fee')));
  }

  /* ---------- analytics ---------- */
  const pctText = (a, b) => (b ? Math.round(a / b * 100) + '%' : '–');
  function scoreTab() {
    const p = data.performance, sc = p.statusCounts, total = Object.values(sc).reduce((a, n) => a + n, 0), rejected = sc.Rejected || 0, completed = sc.Completed || 0, rt = data.ratings, replied = data.reviews.filter(v => v.reply).length;
    const advice = [];
    if (total && rejected / total > 0.1) advice.push(`You rejected ${pctText(rejected, total)} of orders. If you run out of something, mark the dish "sold out" in Item availability instead of rejecting orders.`);
    if (rt.rating != null && rt.rating < 4) advice.push('Your rating is below 4. Read your recent reviews and reply to them, then fix the problems customers mention.');
    if (data.reviews.length && replied < data.reviews.length) advice.push(`${data.reviews.length - replied} review${data.reviews.length - replied > 1 ? 's' : ''} still need a reply.`);
    if (!total) advice.push('No orders in the last 30 days yet. Turn on an offer in Marketing and make sure your restaurant is online and has dishes with photos.');
    const ps = perfScore(), perfPanel = h('div', { class: 'pcard' }, h('h2', { style: 'margin:0 0 6px' }, 'Performance score: ', ps ? ps.score + '/100' : '–'), h('p', { class: 'muted small', style: 'margin:0 0 8px' }, 'Worked out from your last 30 days. Parts without data yet (no orders or reviews) are left out.'),
      ps ? ps.parts.map(([name, weight, v]) => h('div', { class: 'strow' }, h('div', null, name, h('div', { class: 'muted small' }, 'Counts for ' + weight + ' of 100 points')), h('b', null, Math.round(v * 100) + '%'))) : h('p', { class: 'muted' }, 'Your score appears after your first orders and reviews.'));
    return h('div', null, perfPanel, h('div', { class: 'pgrid' }, stat(rt.rating == null ? '–' : '★ ' + rt.rating.toFixed(1), `Rating (${rt.reviews} reviews)`), stat(pctText(total - rejected, total), 'Orders accepted (30 days)'), stat(pctText(completed, total), 'Orders completed (30 days)'), stat(data.reviews.length ? pctText(replied, data.reviews.length) : '–', 'Reviews with a reply')),
      h('div', { class: 'pcard' }, h('h2', { style: 'margin:0 0 8px' }, 'What to improve'), advice.length ? h('ul', { style: 'margin:0;padding-left:20px' }, advice.map(a => h('li', null, a))) : h('p', { class: 'muted', style: 'margin:0' }, '🎉 Everything looks healthy. Keep it up!')),
      h('p', { class: 'muted small' }, `Based on ${total} order${total === 1 ? '' : 's'} in the last 30 days (${rejected} rejected, ${completed} completed).`));
  }
  function statusTab() {
    const r = data.restaurant, hrs = r.openingHours, now = new Date(), dayIdx = (now.getDay() + 6) % 7, today = hrs[dayIdx];
    const checks = [
      [r.online, 'Restaurant is online', 'Turn it on with "Go online" at the top.', null],
      [!r.paused, 'Orders are not paused', 'You paused new orders for a short while.', () => goTab('management', 'ordertime')],
      [r_has_menu(), 'Menu is published with an available dish', 'Customers cannot see a restaurant until its menu is published.', () => goTab('menu')],
      [!today.closed, `Open today (${today.closed ? 'closed' : today.open + '–' + today.close})`, 'Today is marked as closed in your opening hours.', () => goTab('management', 'hours')],
      [r.openNow, 'Taking orders right now', 'Outside opening hours, past the last-order cut-off, paused or offline.', () => goTab('management', 'ordertime')],
      [!!(r.phone && r.address), 'Phone and address filled in', 'Customers need to know where you are and how to reach you.', () => goTab('settings', 'account')],
      [!!r.description, 'Description added', 'A short description helps customers choose you.', () => goTab('settings', 'account')]];
    const critical = checks.slice(0, 5), ready = critical.every(c => c[0]);
    return h('div', null, h('div', { class: 'pcard', style: 'border-left:6px solid ' + (ready ? 'var(--ok)' : 'var(--bad)') }, h('h2', { style: 'margin:0 0 4px' }, ready ? '✅ Ready to receive orders' : '⚠️ Not receiving orders right now'), h('p', { class: 'muted', style: 'margin:0' }, ready ? 'Customers can find you and place orders.' : 'Fix the items marked below.')),
      h('div', { class: 'pcard' }, checks.map(([okv, t, hint, fn]) => h('div', { class: 'avail' }, h('span', { style: 'font-size:1.2rem' }, okv ? '✅' : '⚠️'), h('span', { style: 'flex:1' }, h('b', null, t), okv ? null : h('div', { class: 'muted small' }, hint)), !okv && fn ? h('button', { class: 'btn small secondary', onclick: fn }, 'Fix') : null))),
      h('div', { class: 'pcard' }, h('h3', { style: 'margin-top:0' }, 'Switches'), h('div', { class: 'small' }, `Table bookings: ${r.takesBookings ? 'on' : 'off'} · Active offers: ${data.offers.filter(o => o.active).length} · Active promo codes: ${data.promos.filter(p => p.active).length} · Couriers: ${data.couriers.filter(c => c.active).length}`)));
  }
  function analyticsOrdersTab() {
    const p = data.performance, maxH = Math.max(1, ...p.byHour), types = ['Delivery', 'Collection'].map(t => [t, p.byType[t] || { orders: 0, sales: 0, fees: 0 }]), totalO = types.reduce((a, [, x]) => a + x.orders, 0);
    return h('div', null, performanceTab(),
      h('div', { class: 'pcard' }, h('h2', { style: 'margin:0 0 4px' }, 'Busiest hours'), h('p', { class: 'muted small', style: 'margin:0 0 10px' }, 'Orders by hour of day (UK time), last 30 days'),
        h('div', { class: 'chart', style: 'height:150px' }, p.byHour.map((n, hr) => h('div', { class: 'col', title: `${String(hr).padStart(2, '0')}:00 · ${n} order${n === 1 ? '' : 's'}` }, h('i', { style: `height:${n ? Math.max(3, Math.round(n / maxH * 100)) : 0}%` }), h('span', null, hr % 3 === 0 ? String(hr) : ''))))),
      h('div', { class: 'pgrid' }, types.map(([t, x]) => h('div', { class: 'stat' }, h('b', null, x.orders), h('span', null, `${t} orders (${pctText(x.orders, totalO)})`), h('span', null, money(x.sales) + ' sales')))));
  }
  function itemsTab() {
    const p = data.performance, d = p.byType.Delivery || { orders: 0, sales: 0, fees: 0 }, c = p.byType.Collection || { orders: 0, sales: 0, fees: 0 }, sold = new Map(p.itemSales.map(x => [x.name, x.qty]));
    const unsold = data.menu.filter(m => m.available && !sold.has(m.name)), maxQ = Math.max(1, ...p.itemSales.slice(0, 10).map(x => x.qty));
    return h('div', null, h('div', { class: 'pgrid' }, stat(d.orders, 'Delivery orders'), stat(c.orders, 'Collection orders'), stat(money(d.fees), 'Delivery fees charged'), stat(d.orders ? money(d.sales / d.orders) : '–', 'Average delivery order')),
      h('div', { class: 'pcard bars' }, h('h2', { style: 'margin:0 0 8px' }, 'Top selling dishes'), p.itemSales.length ? p.itemSales.slice(0, 10).map(x => h('div', { class: 'brow' }, h('span', { class: 'lbl', style: 'width:auto;min-width:120px;max-width:40%' }, x.name), h('div', { class: 'bar' }, h('i', { style: `width:${Math.round(x.qty / maxQ * 100)}%` })), h('span', { class: 'n' }, String(x.qty)))) : h('p', { class: 'muted' }, 'Sales appear here after your first orders.')),
      h('div', { class: 'pcard' }, h('h2', { style: 'margin:0 0 6px' }, 'Not sold in the last 30 days'), unsold.length ? [h('p', { class: 'muted small' }, 'Consider a photo, a better description, an offer, or removing these dishes.'), h('div', { class: 'chips' }, unsold.map(m => h('span', { class: 'chip' }, m.name)))] : h('p', { class: 'muted', style: 'margin:0' }, data.menu.length ? 'Every available dish has sold at least once.' : 'No dishes yet.')));
  }
  function issuesTab() {
    if (refundState.rows === null && !refundState.loading) fetchRefunds();
    const rej = data.orders.filter(o => o.status === 'Rejected'), low = data.reviews.filter(v => v.rating <= 3), refs = refundState.rows || [];
    const list = (title, rows, render, empty) => h('div', { class: 'pcard' }, h('h2', { style: 'margin:0 0 8px' }, title), rows.length ? rows.map(render) : h('p', { class: 'muted', style: 'margin:0' }, empty));
    return h('div', null, h('div', { class: 'pgrid' }, stat(rej.length, 'Rejected orders (recent)'), stat(refs.length, 'Refunds recorded'), stat(low.length, 'Reviews of 3 stars or less')),
      list('Rejected orders', rej, o => h('div', { class: 'avail' }, h('span', { style: 'flex:1' }, h('b', null, o.id), ' · ', o.customerName, h('div', { class: 'muted small' }, dateTime(o.createdAt))), h('b', null, money(o.total))), 'None. 👍'),
      list('Refunds', refs.slice(0, 20), x => h('div', { class: 'avail' }, h('span', { style: 'flex:1' }, h('b', null, x.orderId), ' · ', x.customerName, h('div', { class: 'muted small' }, dateTime(x.createdAt) + (x.reason ? ' · ' + x.reason : ''))), h('b', null, money(x.amount))), refundState.rows === null ? 'Loading…' : 'None. 👍'),
      list('Low reviews', low, v => h('div', { class: 'avail', style: 'align-items:flex-start' }, h('span', { style: 'flex:1' }, h('b', null, v.customerName), ' ', h('span', { class: 'rating' }, '★'.repeat(v.rating)), h('div', null, v.comment || '(No comment)'), v.reply ? h('div', { class: 'muted small' }, 'Your reply: ' + v.reply) : null), v.reply ? null : h('button', { class: 'btn small secondary', onclick: () => goTab('reviews') }, 'Reply')), 'None. 👍'));
  }

  /* ---------- courier app ---------- */
  function couriersTab() {
    const f = { name: '', phone: '' }, out = h('div');
    return h('div', null, h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren(); try { await call('api/couriers', { method: 'POST', body: f }); toast('Courier added', 'ok'); await load(true); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
      h('h2', null, 'Add a courier'), h('div', { class: 'row2' }, h('label', { class: 'f' }, 'Name', h('input', { required: true, maxlength: 80, oninput: e => { f.name = e.target.value; } })), h('label', { class: 'f' }, 'Phone (optional)', h('input', { type: 'tel', maxlength: 40, oninput: e => { f.phone = e.target.value; } }))), out, h('button', { class: 'btn', style: 'margin-top:12px' }, 'Add courier')),
      data.couriers.length ? data.couriers.map(c => h('div', { class: 'panel', style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, h('div', { style: 'flex:1;min-width:180px' }, h('b', null, c.name), ' ', c.active ? h('span', { class: 'pill open' }, 'Active') : h('span', { class: 'pill closed' }, 'Paused'), h('div', { class: 'muted small' }, c.phone || 'No phone')),
        h('button', { class: 'btn secondary small', onclick: async () => { const n = await FE.promptText('Courier name', c.name); if (!n || n.trim() === c.name) return; try { await call('api/couriers/' + c.id, { method: 'PATCH', body: { name: n } }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, 'Rename'),
        h('button', { class: 'btn secondary small', onclick: async () => { try { await call('api/couriers/' + c.id, { method: 'PATCH', body: { active: !c.active } }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, c.active ? 'Pause' : 'Resume'),
        h('button', { class: 'btn danger small', onclick: async () => { if (!(await FE.confirm(`Delete courier ${c.name}? Past deliveries stay in your history.`, { ok: 'Delete courier', danger: true }))) return; try { await call('api/couriers/' + c.id, { method: 'DELETE' }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, 'Delete'))) : h('div', { class: 'empty' }, 'No couriers yet. Add the drivers who deliver for you.'));
  }
  function courierDashboardTab() {
    const active = data.couriers.filter(c => c.active), live = data.orders.filter(o => o.orderType === 'Delivery' && ['Accepted', 'Preparing', 'Ready'].includes(o.status)), waiting = live.filter(o => !o.courierId).length, onRoad = live.filter(o => o.status === 'Ready' && o.courierId).length;
    const next = { Accepted: ['Start preparing', 'Preparing'], Preparing: ['Mark ready', 'Ready'], Ready: ['Delivered', 'Completed'] };
    return h('div', null, h('div', { class: 'pgrid' }, stat(live.length, 'Deliveries in progress'), stat(waiting, 'Waiting for a courier'), stat(onRoad, 'Ready, with a courier'), stat(active.length, 'Active couriers')),
      !active.length ? h('div', { class: 'alert info' }, 'You have no active couriers yet. ', h('a', { href: '#', onclick: e => { e.preventDefault(); goTab('courier', 'couriers'); } }, 'Add a courier')) : null,
      live.length ? live.map(o => h('div', { class: 'ocard ' + o.status }, h('div', { class: 'top' }, h('div', null, h('b', null, o.id), ' · ', dateTime(o.createdAt)), h('b', null, money(o.total) + ' · ' + o.status)),
        h('div', { class: 'small' }, h('b', null, o.customerName), ' · ', h('a', { href: 'tel:' + o.phone.replace(/[^\d+]/g, '') }, o.phone), ' · ', o.address + ', ' + o.postcode), h('ul', null, o.items.map(i => h('li', null, `${i.quantity} × ${i.name}`, FE.lineDetails(i) ? h('div', { class: 'muted small' }, FE.lineDetails(i)) : null))),
        h('div', { class: 'actions' }, h('label', { class: 'small', style: 'display:flex;gap:6px;align-items:center' }, 'Courier', h('select', { class: 'in', style: 'margin:0;width:auto', onchange: async e => { try { await call('api/orders/' + o.id, { method: 'PATCH', body: { courierId: e.target.value ? Number(e.target.value) : null } }); toast('Courier updated', 'ok'); await load(true); } catch (ex) { toast(ex.message, 'err'); } } },
          h('option', { value: '' }, 'Not assigned'), active.concat(data.couriers.filter(c => !c.active && c.id === o.courierId)).map(c => h('option', { value: c.id, selected: c.id === o.courierId }, c.name)))),
          next[o.status] ? h('button', { class: 'btn small good', onclick: async e => { e.target.disabled = true; try { await call('api/orders/' + o.id, { method: 'PATCH', body: { status: next[o.status][1] } }); await load(true); } catch (ex) { toast(ex.message, 'err'); e.target.disabled = false; } } }, next[o.status][0]) : null))) : h('div', { class: 'empty' }, 'No deliveries in progress. Accepted delivery orders appear here.'));
  }
  const courierStats = { data: null, loading: false };
  async function fetchCourierStats() {
    courierStats.loading = true;
    try { courierStats.data = await call('api/courier-stats'); } catch (e) { courierStats.data = { couriers: [], unassigned: 0 }; toast(e.message, 'err'); }
    courierStats.loading = false; if (tab === 'courier' && sub === 'stats') draw();
  }
  function courierStatsTab() {
    if (courierStats.data === null && !courierStats.loading) fetchCourierStats();
    const d = courierStats.data; if (!d) return h('div', { class: 'empty' }, 'Loading…');
    const total = d.couriers.reduce((a, c) => a + c.deliveries, 0), maxN = Math.max(1, ...d.couriers.map(c => c.deliveries));
    return h('div', null, h('div', { class: 'pgrid' }, stat(total, 'Deliveries by couriers (30 days)'), stat(d.unassigned, 'Delivered with no courier assigned'), stat(d.couriers.length, 'Couriers')),
      d.couriers.length ? h('div', { class: 'pcard bars' }, h('h2', { style: 'margin:0 0 8px' }, 'Deliveries per courier'), d.couriers.map(c => h('div', { class: 'brow' }, h('span', { class: 'lbl', style: 'width:auto;min-width:110px;max-width:40%' }, c.name), h('div', { class: 'bar' }, h('i', { style: `width:${Math.round(c.deliveries / maxN * 100)}%` })), h('span', { class: 'n', style: 'width:auto;min-width:90px' }, `${c.deliveries} · ${money(c.value)}`)))) : h('div', { class: 'empty' }, 'No couriers yet.'),
      h('p', { class: 'muted small' }, 'Counts completed delivery orders that had a courier assigned. Assign couriers in the Delivery Dashboard.'));
  }
  /* ---------- settings: users, business, tax, bank ---------- */
  function usersTab() {
    const f = { current: '', password: '', confirm: '', signOutOthers: true }, out = h('div');
    return h('div', null,
      h('div', { class: 'pcard' }, h('h2', { style: 'margin:0 0 8px' }, 'Users'), h('table', { class: 'ptable' }, h('thead', null, h('tr', null, ['Email', 'Role', 'Access'].map(t => h('th', null, t)))), h('tbody', null, h('tr', null, h('td', null, h('b', null, data.account.email), ' ', h('span', { class: 'pill open' }, 'You')), h('td', null, 'Owner'), h('td', null, 'Full access to this restaurant')))),
        h('p', { class: 'muted small', style: 'margin:10px 0 0' }, 'Each restaurant has one login. Separate staff logins are not available yet, so share the password carefully and change it when someone leaves.')),
      h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren(); if (f.password !== f.confirm) { out.replaceChildren(err('The two new passwords do not match.')); return; }
        try { await call('api/partner/password', { method: 'POST', body: { current: f.current, password: f.password, signOutOthers: f.signOutOthers } }); toast('Password changed', 'ok'); e.target.reset(); f.current = f.password = f.confirm = ''; } catch (ex) { out.replaceChildren(err(ex.message)); } } },
        h('h2', null, 'Change password'), h('label', { class: 'f' }, 'Current password', h('input', { type: 'password', required: true, autocomplete: 'current-password', oninput: e => { f.current = e.target.value; } })),
        h('div', { class: 'row2' }, h('label', { class: 'f' }, 'New password (10+ characters)', h('input', { type: 'password', required: true, minlength: 10, autocomplete: 'new-password', oninput: e => { f.password = e.target.value; } })), h('label', { class: 'f' }, 'Repeat new password', h('input', { type: 'password', required: true, minlength: 10, autocomplete: 'new-password', oninput: e => { f.confirm = e.target.value; } }))),
        h('label', { class: 'switch', style: 'margin-top:12px' }, h('input', { type: 'checkbox', checked: true, onchange: e => { f.signOutOthers = e.target.checked; } }), 'Sign out of my other devices'), out, h('div', { style: 'margin-top:14px' }, h('button', { class: 'btn' }, 'Change password'))));
  }
  function detailsForm(section, title, intro, fields, okMsg, extra) {
    const b = data.business, f = {}; fields.forEach(([k]) => { f[k] = b[k]; }); const out = h('div');
    return h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren(); try { await call('api/business', { method: 'PUT', body: { section, ...f } }); toast(okMsg, 'ok'); await load(true); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
      h('h2', null, title), h('p', { class: 'muted small' }, intro), fields.map(([k, label, attrs]) => attrs && attrs.type === 'checkbox' ? h('label', { class: 'switch', style: 'margin:10px 0' }, h('input', { type: 'checkbox', checked: !!f[k], onchange: e => { f[k] = e.target.checked; } }), label) : h('label', { class: 'f' }, label, h('input', { value: f[k] ?? '', oninput: e => { f[k] = e.target.value; }, ...(attrs || {}) }))), extra || null, out, h('div', { style: 'margin-top:14px' }, h('button', { class: 'btn' }, 'Save')));
  }
  const businessTab = () => detailsForm('business', 'Business details', 'The legal details of the business that runs this restaurant.', [['legalName', 'Legal business name', { maxlength: 120 }], ['companyNumber', 'Company number (if registered)', { maxlength: 20 }], ['businessAddress', 'Registered business address', { maxlength: 240 }], ['contactName', 'Contact person', { maxlength: 100 }], ['contactPhone', 'Contact phone', { type: 'tel', maxlength: 40 }], ['contactEmail', 'Contact email', { type: 'email', maxlength: 180 }]], 'Business details saved');
  const taxTab = () => detailsForm('tax', 'Tax details', 'Used for your own records and statements.', [['vatRegistered', 'My business is VAT registered', { type: 'checkbox' }], ['vatNumber', 'VAT number (for example GB123456789)', { maxlength: 20 }], ['taxReference', 'Tax reference (optional)', { maxlength: 30 }]], 'Tax details saved');
  const bankTab = () => detailsForm('bank', 'Bank details', 'Customers pay you directly. These details are used if First Eat owes you money (for example a credit or refund) and pays you by bank transfer. Fees you owe First Eat are paid to First Eat\'s account, shown on your statements. For your safety we never store your full account number: enter only the last 4 digits and First Eat will ask you for the rest when needed.', [['bankHolder', 'Account holder name', { maxlength: 100 }], ['bankName', 'Bank name', { maxlength: 80 }], ['sortCode', 'Sort code (for example 12-34-56)', { maxlength: 8, inputmode: 'numeric' }], ['accountLast4', 'Last 4 digits of the account number', { maxlength: 4, inputmode: 'numeric', pattern: '[0-9]{4}' }]], 'Bank details saved');

  /* ---------- support + how-to ---------- */
  const FAQS = [
    ['How do I receive and handle orders?', 'Open Orders. New orders appear automatically (and the bell shows a count). Press Accept, then Start preparing, Mark ready and Complete. Reject an order only if you cannot make it.'],
    ['Why can customers not see my restaurant?', 'You need at least one available dish in Menu/Items, and the restaurant must be online. Analytics > Partner status shows exactly what is missing.'],
    ['How do I add a photo to a dish?', 'Open Menu/Items and press the photo box next to the dish ("Add photo"), or use Edit and then "Add photo". Best size: landscape 4:3, 1024 × 768 px.'],
    ['What is the difference between an offer and a promo code?', 'An offer (Marketing > Offers) shows on your restaurant card and applies automatically. A promo code is typed in by the customer at the basket.'],
    ['How do table bookings work?', 'Turn them on in Settings > Account settings. Customers request a table; you Confirm or Decline it in Bookings.'],
    ['I am too busy. How do I stop new orders for a while?', 'Management > Order time > Pause orders. Choose 15, 30 or 60 minutes, or resume at any time.'],
    ['How do I change opening hours, delivery fee or delivery areas?', 'Everything is under Management: Opening hours, Charges, Area, and Areas and charges (a different fee per area).'],
    ['How do I charge a bag fee?', 'Management > Bag fees. The fee is added to each order and shown to customers as "Bag fee".'],
    ['How do I use my own delivery drivers?', 'Courier App > Manage Couriers to add them, then Delivery Dashboard to assign a courier to each delivery and mark it delivered.'],
    ['How do I record a refund?', 'Management > Refunds. First Eat does not move money; you return it to the customer yourself and record it here so invoices stay correct.'],
    ['How do customers pay?', 'There is no online payment. Customers pay you by cash or card when the order is delivered or collected.'],
    ['How do I change my password?', 'Settings > Users and permissions > Change password.']];
  const faqState = { q: '' };
  function faqList(searchable) {
    const list = h('div'); const draw2 = () => { const q = searchable ? faqState.q.trim().toLowerCase() : '', rows = FAQS.filter(([a, b]) => !q || (a + ' ' + b).toLowerCase().includes(q)); list.replaceChildren(...(rows.length ? rows.map(([qq, a]) => h('details', { class: 'pcard faq' }, h('summary', null, qq), h('p', { class: 'muted' }, a))) : [h('div', { class: 'empty' }, 'No answers match. Try different words, or send us a support request.')])); };
    draw2();
    return h('div', null, searchable ? h('div', { class: 'pcard', style: 'padding:12px 18px' }, h('input', { class: 'in', type: 'search', placeholder: 'Search the help centre…', value: faqState.q, style: 'margin:0', 'aria-label': 'Search help', oninput: e => { faqState.q = e.target.value; draw2(); } })) : null, list,
      searchable ? h('div', { class: 'pcard', style: 'display:flex;gap:12px;align-items:center;flex-wrap:wrap' }, h('span', { style: 'flex:1;min-width:200px' }, 'Cannot find what you need?'), h('button', { class: 'btn small', onclick: () => goTab('support', 'requests') }, 'Send a support request')) : null);
  }
  function requestsTab() {
    const f = { subject: '', message: '' }, out = h('div');
    return h('div', null, h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren(); try { await call('api/support', { method: 'POST', body: f }); toast('Request sent', 'ok'); await load(true); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
      h('h2', null, 'New support request'), h('label', { class: 'f' }, 'Subject', h('input', { required: true, maxlength: 120, oninput: e => { f.subject = e.target.value; } })), h('label', { class: 'f' }, 'What happened?', h('textarea', { required: true, rows: 4, maxlength: 2000, oninput: e => { f.message = e.target.value; } })), out, h('button', { class: 'btn', style: 'margin-top:12px' }, 'Send request')),
      h('h2', { class: 'sec' }, 'Your requests'), data.support.length ? data.support.map(x => h('div', { class: 'pcard' }, h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between' }, h('b', null, x.subject), h('span', null, h('span', { class: 'pill ' + (x.reply ? 'open' : 'warn') }, x.reply ? 'Answered' : x.status), ' ', h('span', { class: 'muted small' }, dateTime(x.createdAt)))), h('p', { style: 'margin:8px 0 0;white-space:pre-wrap' }, x.message), x.reply ? h('div', { class: 'alert info', style: 'white-space:pre-wrap' }, 'Reply: ' + x.reply) : null)) : h('div', { class: 'empty' }, 'No requests yet.'));
  }
  function essentialsTab() {
    const r = data.restaurant, hoursSet = r.openingHours.some(d => d.open !== '12:00' || d.close !== '22:00' || d.closed);
    const steps = [[!!(r.name && r.phone && r.address && r.description), 'Complete your profile', 'Name, phone, address and a short description.', () => goTab('settings', 'account')], [!!r.image, 'Add a main picture', 'It makes your card stand out.', () => goTab('marketing', 'storefront')], [data.menu.length > 0 && data.menu.some(m => m.available), 'Add your menu', 'At least one available dish.', () => goTab('menu')],
      [data.menu.length > 0 && data.menu.every(m => m.photo), 'Add photos to every dish', 'Dishes with photos sell better.', () => goTab('menu')], [hoursSet, 'Set your opening hours', 'Customers can only order while you are open.', () => goTab('management', 'hours')], [true, 'Check your delivery method', `Currently: ${r.service}.`, () => goTab('management', 'method')], [r.minimum > 0 || r.deliveryFee > 0, 'Set your charges', 'Delivery fee and minimum order.', () => goTab('management', 'charges')],
      [data.offers.length > 0, 'Create your first offer', 'A deal on your card attracts new customers.', () => goTab('marketing', 'offers')], [r.online, 'Go online', 'Switch your restaurant on to start taking orders.', async () => { try { await call('api/restaurant', { method: 'PUT', body: settingsBody({ online: true }) }); await load(true); } catch (e) { toast(e.message, 'err'); } }]];
    const done = steps.filter(s => s[0]).length;
    return h('div', null, h('div', { class: 'pcard' }, h('b', null, `${done} of ${steps.length} steps done`), h('div', { class: 'bars' }, h('div', { class: 'brow' }, h('div', { class: 'bar' }, h('i', { style: `width:${Math.round(done / steps.length * 100)}%` }))))),
      steps.map(([okv, t, d, fn]) => h('div', { class: 'pcard', style: 'display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:14px 20px' }, h('span', { style: 'font-size:1.3rem' }, okv ? '✅' : '⬜'), h('span', { style: 'flex:1;min-width:200px' }, h('b', null, t), h('div', { class: 'muted small' }, d)), okv ? null : h('button', { class: 'btn small', onclick: fn }, 'Do it'))));
  }
  function securityTab() {
    return h('div', null, h('div', { class: 'pcard' }, h('h2', { style: 'margin:0 0 8px' }, 'Keep your account safe'), h('ul', { style: 'margin:0;padding-left:20px;line-height:1.7' }, ['Use a long password (10+ characters) that you do not use anywhere else.', 'Never share your password in chat or by email. If someone leaves your team, change it.', 'Sign out when you use a shared or public computer.', 'First Eat will never ask for your password. Be careful with messages that do.'].map(t => h('li', null, t)))),
      h('div', { class: 'pcard', style: 'display:flex;gap:10px;flex-wrap:wrap;align-items:center' }, h('span', { style: 'flex:1;min-width:200px' }, h('b', null, 'Your account: ' + data.account.email)), h('button', { class: 'btn small', onclick: () => goTab('settings', 'users') }, 'Change password'),
        h('button', { class: 'btn small danger', onclick: async () => { if (!(await FE.confirm('Sign out of every device, including this one?', { ok: 'Sign out everywhere', danger: true }))) return; try { await call('api/partner/logout-all', { method: 'POST' }); } catch {} signOut(); } }, 'Sign out everywhere')));
  }


  /* ---------- many restaurants on one login ---------- */
  const restUi = { adding: false };
  let restMenu = null;
  function closeRestMenu() { if (restMenu) { restMenu.remove(); restMenu = null; who.setAttribute('aria-expanded', 'false'); } }
  async function switchTo(id) {
    closeRestMenu();
    if (data && id === data.restaurant.id) { appMode = 'hub'; goTab('home'); return; }
    try { await call('api/partner/restaurants/switch', { method: 'POST', body: { id } }); location.reload(); } catch (e) { toast(e.message, 'err'); }
  }
  async function openRestMenu() {
    closeFly(); closeAppMenu(); closeRestMenu();
    const box = h('div', { class: 'appmenu restmenu', role: 'menu', 'aria-label': 'Your restaurants' }, h('p', { class: 'muted small', style: 'padding:8px 12px;margin:0' }, 'Loading…'));
    restMenu = box; document.body.append(box); who.setAttribute('aria-expanded', 'true');
    const rb = who.getBoundingClientRect(); box.style.top = Math.round(rb.bottom + 8) + 'px'; box.style.left = Math.max(8, Math.min(Math.round(rb.left), window.innerWidth - 376)) + 'px';
    let list; try { list = await call('api/partner/restaurants'); } catch (e) { box.replaceChildren(h('p', { class: 'muted small', style: 'padding:8px 12px;margin:0' }, e.message)); return; }
    if (restMenu !== box) return;
    const rows = list.restaurants, listEl = h('div', { class: 'restlist' }), qin = h('input', { class: 'in', type: 'search', placeholder: 'Search your restaurants…', 'aria-label': 'Search your restaurants', style: 'margin:0', oninput: () => drawList() });
    function drawList() {
      const t = qin.value.trim().toLowerCase(), shown = rows.filter(r => !t || (r.name + ' ' + r.address + ' ' + r.cuisine).toLowerCase().includes(t));
      listEl.replaceChildren(...(shown.length ? shown.map(r => h('button', { class: 'restitem' + (r.id === list.current ? ' on' : ''), role: 'menuitem', type: 'button', onclick: () => switchTo(r.id) }, h('span', { class: 'rn' }, h('b', null, r.name), h('small', null, [r.cuisine, r.address].filter(Boolean).join(' · ') || ' ')), r.newOrders ? h('span', { class: 'rbadge', title: 'New orders' }, String(r.newOrders)) : null, r.id === list.current ? h('span', { class: 'rtick' }, '✓') : null)) : [h('p', { class: 'muted small', style: 'padding:8px 12px;margin:0' }, 'No restaurant matches.')]));
    }
    drawList();
    box.replaceChildren(...[rows.length > 6 ? h('div', { style: 'padding:4px 4px 8px' }, qin) : null, listEl, h('div', { class: 'restfoot' }, h('button', { class: 'btn secondary small', type: 'button', onclick: () => { closeRestMenu(); appMode = 'hub'; goTab('restaurants'); } }, 'All restaurants (' + rows.length + ')'), h('button', { class: 'btn small', type: 'button', onclick: () => { closeRestMenu(); restUi.adding = true; appMode = 'hub'; goTab('restaurants'); } }, '+ Add restaurant'))].filter(Boolean));
    if (rows.length > 6) qin.focus();
  }
  who.addEventListener('click', e => { e.stopPropagation(); restMenu ? closeRestMenu() : openRestMenu(); });
  who.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); restMenu ? closeRestMenu() : openRestMenu(); } });
  document.addEventListener('click', e => { if (restMenu && !e.target.closest('.restmenu')) closeRestMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeRestMenu(); });
  function restaurantsTab() {
    const f = { restaurantName: '', cuisine: '', category: 'Other', phone: '', address: '' }, out = h('div'), listBox = h('div', null, h('p', { class: 'muted' }, 'Loading your restaurants…'));
    const inp = (k, label, attrs = {}) => h('label', { class: 'f' }, label, h('input', { oninput: e => { f[k] = e.target.value; }, ...attrs }));
    const form = h('form', { class: 'panel' + (restUi.adding ? '' : ' hidden'), onsubmit: async e => {
      e.preventDefault(); out.replaceChildren();
      try { await call('api/partner/restaurants', { method: 'POST', body: f }); restUi.adding = false; toast('Restaurant created. Opening it now…', 'ok'); setTimeout(() => location.reload(), 600); } catch (ex) { out.replaceChildren(err(ex.message)); }
    } }, h('h2', null, 'Add a restaurant'), h('p', { class: 'muted small' }, 'It is added to this login. You can set its menu, hours and fees after you open it.'),
      h('div', { class: 'row2' }, inp('restaurantName', 'Restaurant name', { required: true, maxlength: 100 }), inp('cuisine', 'Cuisine (e.g. Pizza, Indian)', { maxlength: 80 })),
      h('div', { class: 'row2' }, inp('phone', 'Phone', { type: 'tel' }), inp('address', 'Address')), out,
      h('div', { class: 'actions', style: 'margin-top:12px' }, h('button', { class: 'btn' }, 'Create restaurant'), h('button', { type: 'button', class: 'btn secondary', onclick: () => { restUi.adding = false; form.classList.add('hidden'); } }, 'Cancel')));
    const addBtn = h('button', { class: 'btn je-add-orange', type: 'button', onclick: () => { restUi.adding = true; form.classList.remove('hidden'); form.querySelector('input').focus(); } }, '+ Add restaurant');
    call('api/partner/restaurants').then(d => {
      const rows = d.restaurants, tot = k => rows.reduce((s, r) => s + r[k], 0), tbody = h('tbody'), qin = h('input', { class: 'in', type: 'search', placeholder: 'Search restaurants…', 'aria-label': 'Search restaurants', style: 'max-width:320px;margin:0', oninput: () => drawRows() });
      function drawRows() {
        const t = qin.value.trim().toLowerCase(), shown = rows.filter(r => !t || (r.name + ' ' + r.address + ' ' + r.cuisine).toLowerCase().includes(t));
        tbody.replaceChildren(...(shown.length ? shown.map(r => h('tr', null, h('td', null, h('b', null, r.name), h('div', { class: 'muted small' }, [r.cuisine, r.address].filter(Boolean).join(' · '))), h('td', null, h('span', { class: 'pill ' + (r.online ? 'open' : 'closed') }, r.online ? 'Online' : 'Offline')), h('td', null, r.newOrders ? h('b', { style: 'color:var(--brand-dark)' }, String(r.newOrders)) : '0'), h('td', null, String(r.ordersToday)), h('td', null, money(r.salesToday)), h('td', null, r.rating == null ? '–' : r.rating + ' ★ (' + r.reviews + ')'),
          h('td', null, h('button', { type: 'button', class: r.id === d.current ? 'btn secondary small' : 'btn small', onclick: () => switchTo(r.id) }, r.id === d.current ? 'Open (current)' : 'Open')))) : [h('tr', null, h('td', { colspan: 7, class: 'muted' }, 'No restaurant matches.'))]));
      }
      drawRows();
      listBox.replaceChildren(h('div', { class: 'pgrid' }, [[String(rows.length), 'Restaurants'], [String(tot('newOrders')), 'New orders waiting'], [String(tot('ordersToday')), 'Orders today'], [money(tot('salesToday')), 'Sales today']].map(([v, l]) => h('div', { class: 'stat' }, h('b', null, v), h('span', null, l)))),
        h('div', { class: 'panel' }, h('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px' }, h('h2', { style: 'margin:0' }, 'Your restaurants'), h('div', { class: 'spacer' }), rows.length > 6 ? qin : null, addBtn),
          h('div', { style: 'overflow:auto' }, h('table', { class: 'ptable' }, h('thead', null, h('tr', null, ['Restaurant', 'Status', 'New orders', 'Orders today', 'Sales today', 'Rating', ''].map(x => h('th', null, x)))), tbody))));
    }).catch(e => listBox.replaceChildren(err(e.message)));
    return h('div', null, form, listBox);
  }

  /* ---------- more from First Eat: Partner Hub / First Eat Shop / Knowledge Centre ---------- */
  let appMode = 'hub', shopPage = 'products';
  const kc = { view: 'home', cat: null, id: null, q: '' };
  const MODES = [['hub', 'Partner Hub', 'store', 'Run your restaurant'], ['shop', 'First Eat Shop', 'basket', 'Packaging and supplies'], ['kc', 'Knowledge Centre', 'book', 'Guides and how-tos']];
  let appMenu = null;
  function closeAppMenu() { if (appMenu) { appMenu.remove(); appMenu = null; appsBtn.setAttribute('aria-expanded', 'false'); } }
  function openAppMenu() {
    closeFly(); closeAppMenu();
    appMenu = h('div', { class: 'appmenu', role: 'menu', 'aria-label': 'More from First Eat' }, MODES.map(([k, label, ic, d]) => h('button', { class: 'appitem' + (appMode === k ? ' on' : ''), role: 'menuitem', type: 'button', onclick: () => setMode(k) }, h('span', { class: 'aic' }, icon(ic, 24)), h('span', null, h('b', null, label), h('small', null, d)))));
    appMenu.append(h('a', { class: 'appitem', role: 'menuitem', href: './', id: 'site-link' }, h('span', { class: 'aic' }, icon('globe', 24)), h('span', null, h('b', null, 'Customer site'), h('small', null, 'See what your customers see'))));
    document.body.append(appMenu); appsBtn.setAttribute('aria-expanded', 'true');
    const rb = appsBtn.getBoundingClientRect(); appMenu.style.top = Math.round(rb.bottom + 8) + 'px'; appMenu.style.right = Math.max(8, Math.round(window.innerWidth - rb.right)) + 'px';
  }
  appsBtn.addEventListener('click', e => { e.stopPropagation(); appMenu ? closeAppMenu() : openAppMenu(); });
  document.addEventListener('click', e => { if (appMenu && !e.target.closest('.appmenu')) closeAppMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAppMenu(); });
  function setMode(m, opts = {}) {
    closeAppMenu(); closeFly(); appMode = m;
    if (m === 'shop') { shopPage = opts.page || 'products'; shop.orders = null; } if (m === 'kc') Object.assign(kc, { view: 'home', cat: null, id: null, q: '' }, opts.kc || {});
    if (!data) return; draw(); window.scrollTo(0, 0);
  }
  /* open a hub page from a Knowledge Centre button: [label, mode, tab, sub] */
  const kcGo = (mode, t, s) => { if (mode === 'shop') return setMode('shop'); appMode = 'hub'; goTab(t, s); };
  function modeShell(side, crumbParts, title, desc, body) {
    const crumbs = h('div', { class: 'crumbs noprint' }, crumbParts.map((c, i) => [i ? h('span', { class: 'sep' }, '›') : null, c.go ? h('a', { href: '#', onclick: e => { e.preventDefault(); c.go(); } }, c.t) : c.t]));
    app.replaceChildren(h('div', { class: 'shell' }, side, h('div', { class: 'content' }, crumbs, h('div', { class: 'pcard head noprint' }, h('div', { style: 'flex:1;min-width:220px' }, h('h1', null, title), h('p', { class: 'muted' }, desc))), body)));
  }
  const sideBtn = (label, ic, on, fn, n) => h('div', { class: 'navitem' }, h('button', { class: on ? 'on' : '', title: label, 'aria-label': label, 'aria-current': on ? 'page' : null, onclick: fn }, icon(ic), h('span', null, label), n ? h('span', { class: 'dot-badge' }, String(n)) : null));

  /* ----- First Eat Shop ----- */
  const shop = { products: null, orders: null, loading: false, loadingOrders: false, cat: 'All', q: '', notes: '', basket: (() => { try { return JSON.parse(localStorage.getItem('fe_shop_basket') || '{}'); } catch { return {}; } })() };
  const saveBasket = () => { try { localStorage.setItem('fe_shop_basket', JSON.stringify(shop.basket)); } catch {} };
  const basketCount = () => Object.values(shop.basket).reduce((a, n) => a + n, 0);
  async function fetchShopProducts() { shop.loading = true; try { shop.products = (await call('api/shop/products')).products; } catch (e) { shop.products = []; toast(e.message, 'err'); } shop.loading = false; if (appMode === 'shop') draw(); }
  async function fetchShopOrders() { shop.loadingOrders = true; try { shop.orders = (await call('api/shop/orders')).orders; } catch (e) { shop.orders = []; toast(e.message, 'err'); } shop.loadingOrders = false; if (appMode === 'shop') draw(); }
  const shopGo = p => () => { shopPage = p; if (p === 'orders') shop.orders = null; draw(); window.scrollTo(0, 0); };
  function drawShop() {
    closeFly(); const scroll = window.scrollY; updateTop();
    if (shop.products === null && !shop.loading) fetchShopProducts();
    if (shopPage === 'orders' && shop.orders === null && !shop.loadingOrders) fetchShopOrders();
    const side = h('nav', { class: 'side', 'aria-label': 'First Eat Shop' }, sideBtn('Products', 'store', shopPage === 'products', shopGo('products')), sideBtn('Basket', 'basket', shopPage === 'basket', shopGo('basket'), basketCount()), sideBtn('My orders', 'orders', shopPage === 'orders', shopGo('orders')), h('div', { class: 'grow' }), sideBtn('Partner Hub', 'home', false, () => setMode('hub')));
    const T = { products: ['Products', 'Packaging, cutlery and supplies for your restaurant.'], basket: ['Basket', 'Check your items and send us your order request.'], orders: ['My orders', 'Your supply requests and their status.'] }[shopPage];
    modeShell(side, [{ t: 'First Eat Shop', go: shopGo('products') }, { t: T[0] }], T[0], T[1], shopPage === 'products' ? shopProductsView() : shopPage === 'basket' ? shopBasketView() : shopOrdersView());
    window.scrollTo(0, scroll);
  }
  function shopProductsView() {
    if (shop.products === null) return h('div', { class: 'empty' }, 'Loading…');
    const cats = ['All', ...new Set(shop.products.map(p => p.category))], q = shop.q.trim().toLowerCase(), grid = h('div', { class: 'mgrid prodgrid' });
    const paint = () => { const rows = shop.products.filter(p => (shop.cat === 'All' || p.category === shop.cat) && (!q || (p.name + ' ' + p.description).toLowerCase().includes(q)));
      grid.replaceChildren(...(rows.length ? rows.map(p => { const n = shop.basket[p.id] || 0;
        return h('div', { class: 'prod' }, h('div', { class: 'pimgbox' }, icon('basket', 34)), h('div', { style: 'flex:1' }, h('b', null, p.name), p.sample ? h('span', { class: 'pill warn', style: 'margin-left:6px' }, 'Sample') : null, h('div', { class: 'muted small' }, p.description), h('div', { class: 'muted small' }, p.category + ' · ' + p.unit)),
          h('div', { class: 'prodfoot' }, h('b', null, money(p.price)), n ? h('span', { class: 'qty' }, h('button', { 'aria-label': 'Remove one ' + p.name, onclick: () => { shop.basket[p.id] = n - 1; if (!shop.basket[p.id]) delete shop.basket[p.id]; saveBasket(); draw(); } }, '−'), h('b', null, n), h('button', { 'aria-label': 'Add one ' + p.name, onclick: () => { shop.basket[p.id] = Math.min(100, n + 1); saveBasket(); draw(); } }, '+')) : h('button', { class: 'btn small', onclick: () => { shop.basket[p.id] = Math.max(1, p.minQty); saveBasket(); draw(); } }, 'Add to basket'))); }) : [h('div', { class: 'empty', style: 'grid-column:1/-1' }, shop.products.length ? 'No products match your search.' : 'No products are available yet.')])); };
    paint();
    return h('div', null, shop.products.some(p => p.sample) ? h('div', { class: 'alert info' }, 'The products and prices shown are samples for illustration. The real catalogue will replace them.') : null,
      h('div', { class: 'filters' }, h('input', { class: 'in', type: 'search', placeholder: 'Search products…', value: shop.q, style: 'max-width:280px;margin:0', 'aria-label': 'Search products', oninput: e => { shop.q = e.target.value; draw2(); } })),
      h('div', { class: 'chips' }, cats.map(c => h('button', { class: 'chip' + (shop.cat === c ? ' on' : ''), onclick: () => { shop.cat = c; draw(); } }, c))), grid);
    function draw2() { const keep = shop.q; draw(); const el = document.querySelector('.content input[type=search]'); if (el) { el.focus(); el.setSelectionRange(keep.length, keep.length); } }
  }
  function shopBasketView() {
    if (shop.products === null) return h('div', { class: 'empty' }, 'Loading…');
    const byId = new Map(shop.products.map(p => [p.id, p])); for (const k of Object.keys(shop.basket)) if (!byId.has(Number(k))) delete shop.basket[k]; saveBasket();
    const lines = Object.entries(shop.basket).map(([k, n]) => [byId.get(Number(k)), n]), total = lines.reduce((a, [p, n]) => a + p.price * n, 0), out = h('div');
    if (!lines.length) return h('div', { class: 'empty' }, 'Your basket is empty. ', h('a', { href: '#', onclick: e => { e.preventDefault(); shopGo('products')(); } }, 'Browse products'));
    return h('div', { class: 'panel' }, lines.map(([p, n]) => h('div', { class: 'line' }, h('div', { class: 'nm' }, h('b', null, p.name), h('div', { class: 'muted small' }, `${money(p.price)} · ${p.unit}`)),
      h('div', { class: 'qty' }, h('button', { 'aria-label': 'Remove one ' + p.name, onclick: () => { shop.basket[p.id] = n - 1; if (!shop.basket[p.id]) delete shop.basket[p.id]; saveBasket(); draw(); } }, '−'), h('b', null, n), h('button', { 'aria-label': 'Add one ' + p.name, onclick: () => { shop.basket[p.id] = Math.min(100, n + 1); saveBasket(); draw(); } }, '+')), h('b', { style: 'min-width:70px;text-align:right' }, money(p.price * n)),
      h('button', { class: 'btn secondary small', 'aria-label': 'Remove ' + p.name, onclick: () => { delete shop.basket[p.id]; saveBasket(); draw(); } }, '✕'))),
      h('div', { class: 'totals' }, h('div', { class: 'grand' }, h('span', null, 'Total'), h('span', null, money(total)))),
      h('label', { class: 'f' }, 'Notes (optional)', h('textarea', { rows: 2, maxlength: 300, oninput: e => { shop.notes = e.target.value; } }, shop.notes)),
      h('div', { class: 'alert info' }, 'No payment is taken now. After you send your request we confirm availability, delivery and payment with you.'), out,
      h('div', { class: 'actions' }, h('button', { class: 'btn', onclick: async e => { e.target.disabled = true; out.replaceChildren(); try { const r = await call('api/shop/orders', { method: 'POST', body: { notes: shop.notes, items: lines.map(([p, n]) => ({ productId: p.id, quantity: n })) } }); shop.basket = {}; shop.notes = ''; saveBasket(); toast('Order request ' + r.id + ' sent', 'ok'); shopPage = 'orders'; shop.orders = null; draw(); } catch (ex) { out.replaceChildren(err(ex.message)); e.target.disabled = false; } } }, 'Request order · ' + money(total)),
        h('button', { class: 'btn secondary', onclick: shopGo('products') }, 'Keep shopping')));
  }
  function shopOrdersView() {
    if (shop.orders === null) return h('div', { class: 'empty' }, 'Loading…');
    if (!shop.orders.length) return h('div', { class: 'empty' }, 'No supply orders yet. ', h('a', { href: '#', onclick: e => { e.preventDefault(); shopGo('products')(); } }, 'Browse products'));
    return h('div', null, shop.orders.map(o => h('div', { class: 'pcard' }, h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between' }, h('div', null, h('b', null, o.id), ' ', h('span', { class: 'muted small' }, dateTime(o.createdAt))), h('span', null, h('span', { class: 'pill ' + (o.status === 'Delivered' || o.status === 'Confirmed' ? 'open' : o.status === 'Cancelled' ? 'closed' : 'warn') }, o.status), ' ', h('b', null, money(o.subtotal)))),
      h('ul', { style: 'margin:10px 0' }, o.items.map(i => h('li', null, `${i.quantity} × ${i.name} (${i.unit}) · ${money(i.price * i.quantity)}`))), o.notes ? h('div', { class: 'muted small' }, '📝 ' + o.notes) : null,
      o.status === 'Requested' ? h('div', { class: 'actions' }, h('button', { class: 'btn danger small', onclick: async () => { if (!(await FE.confirm(`Cancel order ${o.id}?`, { ok: 'Cancel order', cancel: 'Keep order', danger: true }))) return; try { await call(`api/shop/orders/${o.id}/cancel`, { method: 'POST' }); shop.orders = null; draw(); } catch (e) { toast(e.message, 'err'); } } }, 'Cancel order')) : null)));
  }

  /* ----- Knowledge Centre ----- */
  const KC = window.FE_KC || { cats: [], articles: [] };
  const kcHome = () => { Object.assign(kc, { view: 'home', cat: null, id: null, q: '' }); draw(); window.scrollTo(0, 0); };
  const kcCat = c => { Object.assign(kc, { view: 'cat', cat: c, id: null }); draw(); window.scrollTo(0, 0); };
  const kcArt = id => { const a = KC.articles.find(x => x.id === id); Object.assign(kc, { view: 'article', cat: a.cat, id }); draw(); window.scrollTo(0, 0); };
  function drawKc() {
    closeFly(); const scroll = window.scrollY; updateTop();
    const side = h('nav', { class: 'side', 'aria-label': 'Knowledge Centre' }, sideBtn('Home', 'home', kc.view === 'home' || kc.view === 'search', kcHome), KC.cats.map(c => sideBtn(c[3], 'book', kc.cat === c[0] && kc.view !== 'home' && kc.view !== 'search', () => kcCat(c[0]))), h('div', { class: 'grow' }), sideBtn('Partner Hub', 'store', false, () => setMode('hub')));
    const cat = KC.cats.find(c => c[0] === kc.cat), art = KC.articles.find(a => a.id === kc.id);
    let title = 'Knowledge Centre', desc = 'Guides and how-tos for running your restaurant on First Eat.', crumbs = [{ t: 'Knowledge Centre', go: kcHome }];
    if (kc.view === 'cat') { title = cat[1]; desc = cat[2]; crumbs = [{ t: 'Knowledge Centre', go: kcHome }, { t: cat[1] }]; }
    if (kc.view === 'article') { title = art.title; desc = art.summary; crumbs = [{ t: 'Knowledge Centre', go: kcHome }, { t: cat[1], go: () => kcCat(cat[0]) }, { t: art.title }]; }
    if (kc.view === 'search') { title = 'Search results'; desc = `Guides matching "${kc.q}".`; crumbs = [{ t: 'Knowledge Centre', go: kcHome }, { t: 'Search' }]; }
    modeShell(side, crumbs, title, desc, kc.view === 'article' ? kcArticleView(art, cat) : kc.view === 'cat' ? kcListView(KC.articles.filter(a => a.cat === kc.cat)) : kc.view === 'search' ? kcSearchView() : kcHomeView());
    window.scrollTo(0, scroll);
  }
  const artText = a => [a.title, a.summary, (a.steps || []).join(' '), a.tip || ''].join(' ').toLowerCase();
  function kcSearchBox() {
    const results = h('div', { class: 'kcres' }); const run = () => { const q = kc.q.trim().toLowerCase(); if (!q) { results.replaceChildren(); return; } const rows = KC.articles.filter(a => q.split(/\s+/).every(w => artText(a).includes(w))).slice(0, 8);
      results.replaceChildren(...(rows.length ? rows.map(a => h('button', { class: 'kcrow', onclick: () => kcArt(a.id) }, h('b', null, a.title), h('span', null, a.summary))) : [h('div', { class: 'muted', style: 'padding:10px' }, 'No guides match. Try different words, or send a support request.')])); };
    const input = h('input', { class: 'in', type: 'search', placeholder: 'Search the Knowledge Centre… (for example "refund", "photo", "bag fee")', value: kc.q, style: 'margin:0', 'aria-label': 'Search guides', oninput: e => { kc.q = e.target.value; run(); } });
    run(); return h('div', { class: 'pcard' }, input, results);
  }
  function kcHomeView() {
    return h('div', null, kcSearchBox(), h('h2', { class: 'sec' }, 'Browse by topic'),
      h('div', { class: 'mgrid' }, KC.cats.map(c => h('button', { class: 'mcard', onclick: () => kcCat(c[0]) }, h('b', null, c[1]), h('span', null, c[2]), h('em', null, `${KC.articles.filter(a => a.cat === c[0]).length} guide${KC.articles.filter(a => a.cat === c[0]).length === 1 ? '' : 's'} ›`)))),
      h('h2', { class: 'sec' }, 'Popular guides'), kcListView(KC.articles.filter(a => a.pop)));
  }
  const kcListView = rows => h('div', null, rows.map(a => h('button', { class: 'pcard kcitem', onclick: () => kcArt(a.id) }, h('b', null, a.title), h('span', { class: 'muted' }, a.summary), h('em', null, 'Read guide ›'))));
  const kcSearchView = () => kcSearchBox();
  function kcArticleView(a, cat) {
    const idx = KC.articles.filter(x => x.cat === a.cat), more = idx.filter(x => x.id !== a.id).slice(0, 4);
    return h('div', null, h('div', { class: 'pcard kcart' }, h('h2', { style: 'margin:0 0 10px' }, 'Steps'), h('ol', null, (a.steps || []).map(s => h('li', null, s))), a.tip ? h('div', { class: 'alert info' }, '💡 ' + a.tip) : null,
      a.go && a.go.length ? h('div', { class: 'actions noprint' }, a.go.map(([label, mode, t, s]) => h('button', { class: 'btn small', onclick: () => kcGo(mode, t, s) }, label + ' ›'))) : null),
      more.length ? [h('h2', { class: 'sec' }, 'More in ' + cat[1]), kcListView(more)] : null);
  }

  /* ---------- Year in Review (story-style highlights, like the Just Eat Partner Hub) ---------- */
  const yearState = { year: null, data: null, loading: false, err: '' };
  const fInt = n => Number(n).toLocaleString('en-GB');
  const fMoney = n => '£' + Number(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fBig = n => (n >= 10000 ? '£' + Math.round(n / 1000).toLocaleString('en-GB') + 'k' : fMoney(n));
  const plural = (n, one, many) => (n === 1 ? one : many);
  const fDay = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const curYear = () => data.performance.today.slice(0, 4);
  async function fetchYear(y) { return call('api/year-review?year=' + encodeURIComponent(y)); }
  async function loadYear() {
    yearState.loading = true; yearState.err = '';
    try { yearState.data = await fetchYear(yearState.year); } catch (e) { yearState.err = e.message; yearState.data = null; }
    yearState.loading = false; if (appMode === 'hub' && tab === 'analytics' && sub === 'review') draw();
  }
  function yearSlides(d) {
    const o = d.orders, y = d.year, S = [], P = (cls, ...kids) => S.push({ cls, kids });
    const line = (small, big, unit) => [small ? h('div', { class: 'st-small' }, small) : null, h('div', { class: 'st-num' }, big), unit ? h('div', { class: 'st-unit' }, unit) : null];
    P('g1', h('img', { class: 'st-logo', src: 'logo.png', alt: '' }), h('div', { class: 'st-small' }, 'Welcome to'), h('div', { class: 'st-title' }, 'your highlights'), h('div', { class: 'st-year', 'aria-label': y }, h('span', null, y.slice(0, 2)), h('span', null, y.slice(2))));
    P('g2', d.restaurant.image ? h('div', { class: 'st-photo', style: `background-image:url('${d.restaurant.image}')` }) : h('div', { class: 'st-photo ph' }, '🍽'), h('div', { class: 'st-title' }, "Let's take a look at"), h('div', { class: 'st-title' }, 'your year'));
    if (!o.completed) P('g3', h('div', { class: 'st-title' }, `No completed orders in ${y} yet`), h('div', { class: 'st-small', style: 'margin-top:10px' }, 'When customers order from you and you complete their orders, your highlights will appear here.'));
    else {
      P('g3', ...line('You took orders on', fInt(o.daysWithOrders), plural(o.daysWithOrders, 'day', 'days')));
      P('g4', h('div', { class: 'st-small' }, 'You fulfilled'), h('div', { class: 'st-num' }, fInt(o.completed)), h('div', { class: 'st-unit' }, plural(o.completed, 'order', 'orders')),
        h('div', { class: 'st-row' }, h('div', null, h('div', { class: 'st-small' }, 'You delivered'), h('b', { class: 'st-mid' }, fInt(o.delivered)), h('div', { class: 'st-unit' }, plural(o.delivered, 'order', 'orders'))), h('div', null, h('b', { class: 'st-mid' }, fInt(o.collected)), h('div', { class: 'st-unit' }, 'Orders collected'))));
      P('g5', h('div', { class: 'st-small' }, 'Your average order'), h('div', { class: 'st-mid2' }, fMoney(o.average)), h('div', { class: 'st-small' }, 'Your biggest order'), h('div', { class: 'st-mid2' }, fMoney(o.biggest)), h('div', { class: 'st-small' }, 'Your total revenue'), h('div', { class: 'st-mid2' }, fBig(o.revenue)), o.refunds > 0 ? h('div', { class: 'st-small' }, `after ${fMoney(o.refunds)} of refunds`) : null);
      P('g2', ...line('You served a total of', fInt(o.customers), plural(o.customers, 'customer', 'customers')), o.returning ? h('div', { class: 'st-small', style: 'margin-top:12px' }, `${fInt(o.returning)} of them came back for more!`) : null);
      const mk = d.marketing; if (mk.offersCreated || mk.promosCreated || o.withDeals) P('g3', h('div', { class: 'st-small' }, 'You created'), mk.offersCreated ? h('div', { class: 'st-mid2' }, `${fInt(mk.offersCreated)} ${plural(mk.offersCreated, 'offer', 'offers')}`) : null, mk.promosCreated ? h('div', { class: 'st-mid2' }, `${fInt(mk.promosCreated)} promo ${plural(mk.promosCreated, 'code', 'codes')}`) : null, o.withDeals ? h('div', { class: 'st-small' }, `${fInt(o.withDeals)} of your orders used a deal`) : null);
      if (d.topItems.length) P('g4', h('div', { class: 'st-title' }, `Let's see your ${y}`), h('div', { class: 'st-title' }, 'bestsellers:'), h('ol', { class: 'st-list' }, d.topItems.map(t => h('li', null, h('span', null, t.name), h('b', null, `${fInt(t.qty)} sold`)))));
      if (d.busiest) P('g5', h('div', { class: 'st-small' }, 'Your busiest day was'), h('div', { class: 'st-mid2', style: 'font-size:1.6rem' }, fDay(d.busiest.date)), h('div', { class: 'st-unit' }, `${fInt(d.busiest.orders)} ${plural(d.busiest.orders, 'order', 'orders')}`), d.busiestHour ? h('div', { class: 'st-small', style: 'margin-top:14px' }, `Most orders came in around ${String(d.busiestHour.hour).padStart(2, '0')}:00`) : null);
      if (d.reviews.count) P('g2', h('div', { class: 'st-small' }, 'Customers left you'), h('div', { class: 'st-num' }, fInt(d.reviews.count)), h('div', { class: 'st-unit' }, plural(d.reviews.count, 'review', 'reviews')), h('div', { class: 'st-stars', 'aria-label': `Average ${d.reviews.average} out of 5` }, '★ ' + d.reviews.average.toFixed(1)), d.reviews.fiveStar ? h('div', { class: 'st-small' }, `${fInt(d.reviews.fiveStar)} of them gave you 5 stars`) : null);
      if (d.bookings.completed) P('g3', ...line('You welcomed', fInt(d.bookings.completed), plural(d.bookings.completed, 'table booking', 'table bookings')));
    }
    P('g1', h('img', { class: 'st-logo', src: 'logo.png', alt: '' }), h('div', { class: 'st-title', style: 'margin-top:14px' }, d.restaurant.name), h('div', { class: 'st-small', style: 'margin-top:12px;font-size:1.15rem' }, 'Thanks to you and all of your team for being just amazing!'));
    P('g5', h('div', { class: 'st-title' }, 'Get year-round insights'), h('div', { class: 'st-small', style: 'margin:12px 0 18px' }, 'Find out how to boost your business using your personalised performance metrics and tips.'), h('button', { class: 'btn', type: 'button', 'data-act': 'discover' }, 'Discover them now'));
    return S;
  }
  function playStory(d) {
    const slides = yearSlides(d), DUR = 6000, reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    let i = 0, paused = reduced, timer = null, startedAt = 0, remaining = DUR;
    const card = h('div', { class: 'story', 'aria-live': 'polite' }), progress = h('div', { class: 'st-progress', 'aria-hidden': 'true' }), pauseBtn = h('button', { class: 'st-pause', type: 'button' }, 'Pause');
    const prev = h('button', { class: 'btn st-nav', type: 'button', onclick: () => go(i - 1) }, '‹ Previous'), next = h('button', { class: 'btn st-nav', type: 'button', onclick: () => go(i + 1) }, 'Next ›');
    const close = () => { clearTimeout(timer); document.removeEventListener('keydown', onKey, true); back.remove(); };
    const closeBtn = h('button', { class: 'st-x', type: 'button', 'aria-label': 'Close Year in Review', onclick: close }, '✕');
    const side = h('div', { class: 'st-side', 'aria-hidden': 'true' }, h('span', null, '🏠'), h('b', null, 'Year in Review'));
    const back = h('div', { class: 'story-back', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Year in Review ' + d.year }, h('div', { class: 'story-wrap' }, prev, card, next));
    function arm() { clearTimeout(timer); if (!paused && i < slides.length - 1) { startedAt = Date.now(); timer = setTimeout(() => go(i + 1), remaining); } }
    function go(n) {
      if (n < 0) n = 0; if (n >= slides.length) { return; }
      i = n; remaining = DUR; const sl = slides[i];
      progress.replaceChildren(...slides.map((_, k) => h('div', { class: 'st-seg' + (k < i ? ' done' : k === i ? ' cur' : '') }, h('i', { style: k === i ? `animation-duration:${DUR}ms;animation-play-state:${paused || i === slides.length - 1 ? 'paused' : 'running'}` : '' }))));
      card.className = 'story ' + sl.cls; card.replaceChildren(h('div', { class: 'st-body' }, sl.kids), side, closeBtn, pauseBtn, progress);
      prev.disabled = i === 0; next.disabled = i === slides.length - 1; pauseBtn.textContent = paused ? 'Play' : 'Pause'; pauseBtn.style.display = i === slides.length - 1 ? 'none' : '';
      const disc = card.querySelector('[data-act=discover]'); if (disc) disc.addEventListener('click', () => { close(); goTab('analytics', 'score'); });
      arm();
    }
    pauseBtn.addEventListener('click', () => {
      paused = !paused; const cur = progress.querySelector('.st-seg.cur i');
      if (paused) { clearTimeout(timer); remaining = Math.max(300, remaining - (Date.now() - startedAt)); if (cur) cur.style.animationPlayState = 'paused'; } else { if (cur) cur.style.animationPlayState = 'running'; arm(); }
      pauseBtn.textContent = paused ? 'Play' : 'Pause';
    });
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); } };
    document.addEventListener('keydown', onKey, true); document.body.append(back); go(0); next.focus();
    return { close, go, slides };
  }
  async function openYearReview(year) {
    try { const d = await fetchYear(year || curYear()); playStory(d); } catch (e) { toast(e.message, 'err'); }
  }
  function yearBanner() {
    const y = curYear();
    return h('div', { class: 'pcard yrbanner' }, h('div', { style: 'flex:1;min-width:220px' }, h('h2', { style: 'margin:0 0 4px' }, `🎉 Your ${y} Year in Review`), h('div', { class: 'muted' }, 'See your orders, customers and best sellers in a few quick slides.')),
      h('button', { class: 'btn', onclick: () => openYearReview(y) }, '▶ View highlights'));
  }
  function yearTab() {
    const Y = yearState; if (!Y.year) Y.year = curYear();
    if ((!Y.data || Y.data.year !== Y.year) && !Y.loading && !Y.err) loadYear();
    const d = Y.data, years = d ? d.years : [Y.year];
    const sel = h('label', { class: 'f', style: 'max-width:200px' }, 'Year', h('select', { onchange: e => { Y.year = e.target.value; Y.data = null; Y.err = ''; draw(); } }, years.map(v => h('option', { value: v, selected: v === Y.year }, v))));
    if (Y.err) return h('div', null, sel, err(Y.err), h('button', { class: 'btn', onclick: () => { Y.err = ''; draw(); } }, 'Try again'));
    if (!d || d.year !== Y.year) return h('div', null, sel, h('div', { class: 'empty' }, 'Loading…'));
    const o = d.orders, rv = d.reviews;
    return h('div', null, h('div', { style: 'display:flex;gap:14px;align-items:end;flex-wrap:wrap' }, sel, h('button', { class: 'btn', style: 'margin-bottom:2px', onclick: () => playStory(d) }, '▶ Play highlights')),
      h('h2', { class: 'sec' }, `${d.year} at a glance`),
      h('div', { class: 'pgrid' }, stat(fInt(o.completed), 'Orders fulfilled'), stat(fMoney(o.revenue), 'Total revenue' + (o.refunds ? ' (after refunds)' : '')), stat(fMoney(o.average), 'Average order'), stat(fMoney(o.biggest), 'Biggest order'), stat(fInt(o.customers), 'Customers served'), stat(fInt(o.returning), 'Customers who came back'), stat(fInt(o.daysWithOrders), 'Days with orders'), stat(rv.count ? `★ ${rv.average.toFixed(1)} (${rv.count})` : '–', 'Reviews')),
      h('div', { class: 'pgrid' }, stat(fInt(o.delivered), 'Orders delivered'), stat(fInt(o.collected), 'Orders collected'), stat(fInt(o.rejected), 'Orders rejected'), stat(fInt(o.withDeals), 'Orders that used a deal')),
      h('div', { class: 'pcard bars' }, h('h2', { style: 'margin:0 0 8px' }, 'Best sellers'), d.topItems.length ? d.topItems.map(t => h('div', { class: 'brow' }, h('span', { class: 'lbl', style: 'width:auto;min-width:120px;max-width:40%' }, t.name), h('div', { class: 'bar' }, h('i', { style: `width:${Math.round(t.qty / d.topItems[0].qty * 100)}%` })), h('span', { class: 'n', style: 'width:auto;min-width:70px' }, fInt(t.qty) + ' sold'))) : h('p', { class: 'muted' }, 'No completed orders in this year yet.')),
      d.busiest ? h('div', { class: 'pcard' }, h('b', null, 'Busiest day: '), `${fDay(d.busiest.date)} with ${fInt(d.busiest.orders)} ${plural(d.busiest.orders, 'order', 'orders')}`, d.busiestHour ? ` · most orders around ${String(d.busiestHour.hour).padStart(2, '0')}:00` : '') : null,
      h('p', { class: 'muted small' }, 'Figures count completed orders. Revenue is what customers paid you, minus refunds you recorded. Orders still in progress and rejected orders are not included in revenue.'));
  }

  /* ---------- reviews ---------- */
  function reviewsTab() {
    const rt = data.ratings, list = data.reviews, DAY = 864e5, now = Date.now();
    const within = (from, to) => list.filter(v => { const age = now - new Date(v.createdAt).getTime(); return age >= from * DAY && age < to * DAY; }).length;
    const thisW = within(0, 7), lastW = within(7, 14), maxN = Math.max(1, ...[1, 2, 3, 4, 5].map(n => list.filter(v => v.rating === n).length));
    const val = rt.rating == null ? 0 : Math.round(rt.rating);
    return h('div', null,
      h('div', { class: 'pcard' }, h('h2', { style: 'margin:0 0 12px' }, 'Overall score'),
        h('div', { class: 'score' }, h('b', { class: 'big' }, rt.rating == null ? '–' : rt.rating.toFixed(1)), h('span', { class: 'stars-big', 'aria-label': (rt.rating || 0) + ' out of 5' }, [1, 2, 3, 4, 5].map(n => h('span', { class: n <= val ? '' : 'off' }, n <= val ? '★' : '☆')))),
        h('div', { class: 'muted small', style: 'margin-top:8px' }, `${rt.reviews} review${rt.reviews === 1 ? '' : 's'} in total`)),
      h('h2', { class: 'sec' }, 'Summary'), h('p', { class: 'muted small', style: 'margin:-4px 0 12px' }, 'Last 7 days'),
      h('div', { class: 'pgrid' }, h('div', { class: 'stat' }, h('span', null, 'Weekly customer reviews'), h('b', null, thisW), h('span', null, 'vs. last week: ' + lastW))),
      h('div', { class: 'pcard bars' }, h('h2', { style: 'margin:0 0 8px' }, 'Number of reviews by rating'),
        [5, 4, 3, 2, 1].map(n => { const c = list.filter(v => v.rating === n).length; return h('div', { class: 'brow' }, h('span', { class: 'lbl' }, n + ' ★'), h('div', { class: 'bar' }, h('i', { style: `width:${Math.round(c / maxN * 100)}%` })), h('span', { class: 'n' }, String(c))); })),
      reviewReplies());
  }
  let rvFilter = { stars: '0', unreplied: false };
  function orderDialog(orderId) {
    const o = data.orders.find(x => x.id === orderId), dlg = h('dialog', { class: 'odlg' });
    dlg.append(h('div', { style: 'padding:18px;min-width:min(420px,86vw)' }, h('h2', { style: 'margin:0 0 6px' }, 'Order #' + orderId),
      o ? [h('p', { class: 'muted small', style: 'margin:0 0 8px' }, `${o.orderType} · ${dateTime(o.createdAt)} · ${o.status}`), h('ul', { style: 'margin:0 0 8px' }, o.items.map(i => h('li', null, `${i.quantity} × ${i.name}${FE.lineDetails(i) ? ' (' + FE.lineDetails(i) + ')' : ''}`))), h('b', null, money(o.total))] : h('p', { class: 'muted' }, 'This order is too old to show here. Look for it in Management > History.'),
      h('div', { class: 'actions', style: 'margin-top:14px' }, h('button', { class: 'btn', type: 'button', onclick: () => { dlg.close(); dlg.remove(); } }, 'Close'))));
    document.body.append(dlg); dlg.showModal();
  }
  function reviewReplies() {
    const box = h('div');
    const star5 = n => h('span', { class: 'rvstars', 'aria-label': n + ' out of 5' }, h('b', null, n), [1, 2, 3, 4, 5].map(i => h('span', { class: i <= n ? 'on' : '' }, i <= n ? '★' : '☆')));
    function draw() {
      const list = data.reviews.filter(v => (rvFilter.stars === '0' || String(v.rating) === rvFilter.stars) && (!rvFilter.unreplied || !v.reply));
      box.replaceChildren(...[
        h('div', { class: 'rvbar' }, h('h2', { style: 'margin:0' }, 'All reviews'), h('div', { class: 'spacer' }),
          h('select', { class: 'in', style: 'width:auto', 'aria-label': 'Filter by rating', onchange: e => { rvFilter.stars = e.target.value; draw(); } }, [['0', 'All ratings'], ['5', '5 stars'], ['4', '4 stars'], ['3', '3 stars'], ['2', '2 stars'], ['1', '1 star']].map(([v, t]) => h('option', { value: v, selected: rvFilter.stars === v }, t))),
          h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: rvFilter.unreplied, onchange: e => { rvFilter.unreplied = e.target.checked; draw(); } }), 'Needs a reply')),
        ...(list.length ? list.map(v => {
          const editing = { on: false }, replyBox = h('div');
          function drawReply() {
            if (v.reply && !editing.on) return replyBox.replaceChildren(h('div', { class: 'rvreply' }, h('b', null, 'You replied'), h('p', null, v.reply), h('button', { class: 'linkbtn', type: 'button', onclick: () => { editing.on = true; drawReply(); } }, 'Edit reply')));
            const ta = h('textarea', { class: 'in', rows: 3, maxlength: 400, placeholder: 'Write a public reply…' }, v.reply || '');
            replyBox.replaceChildren(h('div', { class: 'rvreply' }, ta, h('div', { class: 'actions', style: 'margin-top:8px' }, h('button', { class: 'btn small', type: 'button', onclick: async () => { try { await call(`api/reviews/${v.id}/reply`, { method: 'POST', body: { reply: ta.value } }); toast('Reply saved', 'ok'); await load(true); } catch (e) { toast(e.message, 'err'); } } }, v.reply ? 'Update reply' : 'Post reply'), v.reply ? h('button', { class: 'btn secondary small', type: 'button', onclick: () => { editing.on = false; drawReply(); } }, 'Cancel') : null)));
          }
          drawReply();
          return h('article', { class: 'rvcard' }, h('div', { class: 'rvtop' }, h('h3', null, v.customerName), h('span', { class: 'muted' }, new Date(v.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }))),
            h('div', { class: 'rvtop' }, star5(v.rating), v.orderId ? h('a', { href: '#', class: 'rvorder', onclick: e => { e.preventDefault(); orderDialog(v.orderId); } }, '🧾 Order #' + v.orderId) : null),
            v.comment ? h('p', { class: 'rvtext' }, v.comment) : h('p', { class: 'muted rvtext' }, '(No comment)'), (v.tags || []).length ? h('div', { class: 'rtags' }, v.tags.map(t => FE.tagChip(t))) : null, replyBox);
        }) : [h('div', { class: 'empty' }, data.reviews.length ? 'No reviews match this filter.' : 'No reviews yet. Customers can review once their order is completed.')]),
        h('div', { class: 'totop' }, h('button', { type: 'button', 'aria-label': 'Back to top', onclick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) }, '↑'))].filter(Boolean));
    }
    draw(); return box;
  }

  if (token) load(true); else auth();
})();
