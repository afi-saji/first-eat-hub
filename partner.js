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
    const n = data.stats.newOrders + data.reservations.filter(x => x.status === 'Pending').length;
    who.replaceChildren(icon('store', 18), data.restaurant.name);
    appsBtn.replaceChildren(icon('apps', 20), h('span', { class: 'hide-sm' }, 'More from First Eat'));
    bell.replaceChildren(icon('bell', 22), n ? h('span', { class: 'bell-badge' }, String(n)) : ''); bell.setAttribute('aria-label', n ? `${n} item${n > 1 ? 's' : ''} need attention` : 'No new alerts');
  }
  bell.addEventListener('click', () => { if (!data) return; goTab(data.stats.newOrders ? 'orders' : 'bookings'); });
  let token = localStorage.getItem('fe_ptoken') || '', data = null, tab = 'home', timer = null, knownNew = new Set(), firstLoad = true, orderFilter = 'active';
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const err = m => h('div', { class: 'alert err', role: 'alert' }, m);
  const call = (path, opts = {}) => api(path, { token, ...opts }).catch(e => { if (e.status === 401) signOut(true, e.seen); throw e; });
  function signOut(expired, seen) { appMode = 'hub'; closeAppMenu(); clearInterval(timer); token = ''; localStorage.removeItem('fe_ptoken'); data = null; setTop(false); auth(expired ? 'Your session expired. Please sign in again.' + (seen ? ` (debug: server saw header=${seen.header}, auth=${seen.auth}, query=${seen.query})` : '') : ''); }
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
      firstLoad = false;
      if (render || (appMode === 'hub' && (tab === 'orders' || tab === 'bookings' || tab === 'courier'))) draw();
      clearInterval(timer); timer = setInterval(() => { if (!document.hidden && appMode === 'hub' && (tab === 'orders' || tab === 'bookings' || (tab === 'courier' && sub === 'dashboard'))) load(false); }, 10000);
    } catch (e) { if (e.status !== 401) app.replaceChildren(err(e.message), h('button', { class: 'btn', onclick: () => load(true) }, 'Try again')); }
  }
  function beep() { const ctx = new (window.AudioContext || window.webkitAudioContext)(), o = ctx.createOscillator(), g = ctx.createGain(); o.connect(g); g.connect(ctx.destination); o.frequency.value = 880; g.gain.value = 0.08; o.start(); o.stop(ctx.currentTime + 0.25); }

  /* ---------- navigation ---------- */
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
  const goTab = (k, s = null) => { closeFly(); appMode = 'hub'; tab = k; sub = s; draw(); window.scrollTo(0, 0); const sideEl = document.querySelector('nav.side'); if (sideEl) sideEl.scrollTop = 0; };
  const goLink = (it, link) => { const t = link[1]; if (t === '@logout') { closeFly(); logoutBtn.click(); } else if (t.startsWith('=')) goTab(t.slice(1)); else goTab(it.key, t); };
  const goItem = it => (it.links && it.links.length === 1 ? goLink(it, it.links[0]) : goTab(it.key));
  function hubPage(it) {
    return h('div', { class: 'mgrid' }, it.links.filter(l => l[1] !== '@logout').map(l => { const key = l[1].startsWith('=') ? l[1].slice(1) : it.key + ':' + l[1], rt = ROUTES[key] || [l[0], '', null];
      return h('button', { class: 'mcard', onclick: () => goLink(it, l) }, h('b', null, l[0], l[2] ? h('span', { class: 'pill new' }, l[2]) : null), h('span', null, rt[1]), h('em', null, 'Open ›')); }));
  }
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
    const head = h('div', { class: 'pcard head noprint' }, h('div', { style: 'flex:1;min-width:220px' }, h('h1', null, route[0]), h('p', { class: 'muted' }, route[1])), pill,
      h('button', { class: 'btn small ' + (r.online ? 'secondary' : 'good'), onclick: async () => { try { await call('api/restaurant', { method: 'PUT', body: settingsBody({ online: !r.online }) }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, r.online ? 'Go offline' : 'Go online'), data.menuPublish.dirty ? h('button', { class: 'btn small', type: 'button', onclick: publishMenu }, 'Publish menu') : null);
    app.replaceChildren(h('div', { class: 'shell' }, side, h('div', { class: 'content' }, ...(tab === 'home' && !sub ? [route[2]()] : [crumbs, head, route[2]()]), siteFooter())));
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
  function mainPicturePanel() {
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
          r.image ? h('button', { type: 'button', class: 'btn secondary small', disabled: busy, onclick: async () => { if (!(await FE.confirm('Remove your main picture?', { ok: 'Remove', danger: true }))) return; busy = true; draw(); try { await save(''); toast('Main picture removed', 'ok'); } catch (ex) { toast(ex.message, 'err'); busy = false; draw(); } } }, 'Remove') : null), pick);
    }
    draw(); return box;
  }
  function storefrontTab() {
    return h('div', null, mainPicturePanel(),
      h('div', { class: 'panel' }, h('h2', { style: 'margin:0 0 6px' }, 'Dish photos'), h('p', { class: 'muted small', style: 'margin:0 0 10px' }, 'Every dish can have its own photo. Landscape 4:3, best size 1024 × 768 px. Add them in Menu/Items: press the small photo box next to a dish.'), h('button', { class: 'btn secondary small', type: 'button', onclick: () => goTab('menu') }, 'Open Menu/Items')));
  }

  /* ---------- menu (Just Eat Partner Hub layout) ---------- */
  const menuHub = { view: 'overview', catIndex: 0, q: '', reorder: false };
  function menuTab() {
    const cats = data.categories || [];
    if (menuHub.catIndex >= cats.length) menuHub.catIndex = 0;
    const activeCat = cats[menuHub.catIndex] || null;
    const newCat = h('input', { class: 'in', placeholder: 'New category, e.g. Starters', maxlength: 60, style: 'max-width:240px;margin:0' });

    const tabBar = h('div', { class: 'je-subtabs' },
      ...[['overview', 'Overview'], ['groups', 'Option groups'], ['options', 'Options']].map(([k, lbl]) =>
        h('button', { type: 'button', class: 'je-subtab' + (menuHub.view === k ? ' on' : ''), onclick: () => { menuHub.view = k; draw(); } }, lbl)
      )
    );

    const topBar = h('div', { class: 'je-menu-top' },
      h('button', { type: 'button', class: 'btn je-add-orange', onclick: () => itemDialog() }, '+ Add new'),
      h('div', { class: 'spacer' }),
      publishBar()
    );

    if (menuHub.view === 'groups') {
      const groups = [];
      for (const m of data.menu) {
        for (const g of (m.optionGroups || [])) {
          groups.push({ item: m.name, group: g.name, required: !!g.required, max: g.max || 1, choices: (g.choices || []).length });
        }
      }
      return h('div', null, tabBar, topBar,
        h('div', { class: 'panel' },
          h('h2', { style: 'margin:0 0 6px' }, 'Option groups'),
          h('p', { class: 'muted small' }, 'Groups attached to your dishes (edit any dish to add or change groups).'),
          groups.length ? groups.map(x => h('div', { class: 'je-meta-row' },
            h('div', null, h('b', null, x.group), h('div', { class: 'muted small' }, 'Dish: ' + x.item)),
            h('span', { class: 'pill' }, (x.required ? 'Required' : 'Optional') + ' · max ' + x.max + ' · ' + x.choices + ' choices')
          )) : h('p', { class: 'muted' }, 'No option groups yet.')
        )
      );
    }

    if (menuHub.view === 'options') {
      const rows = [];
      for (const m of data.menu) {
        for (const v of (m.variations || [])) rows.push({ kind: 'Size', dish: m.name, name: v.name, price: money(v.price) });
        for (const g of (m.optionGroups || [])) {
          for (const c of (g.choices || [])) rows.push({ kind: g.name, dish: m.name, name: c.name, price: c.price > 0 ? '+' + money(c.price) : 'Free' });
        }
      }
      return h('div', null, tabBar, topBar,
        h('div', { class: 'panel' },
          h('h2', { style: 'margin:0 0 6px' }, 'Options & variations'),
          rows.length ? rows.map(x => h('div', { class: 'je-meta-row' },
            h('div', null, h('b', null, x.name), h('div', { class: 'muted small' }, x.dish + ' · ' + x.kind)),
            h('b', null, x.price)
          )) : h('p', { class: 'muted' }, 'No options or variations yet.')
        )
      );
    }

    const catSidebar = h('aside', { class: 'je-cat-side' },
      h('div', { class: 'je-cat-head' },
        h('h3', null, 'Categories'),
        h('button', { type: 'button', class: 'btn secondary small', onclick: () => { menuHub.reorder = !menuHub.reorder; draw(); } }, menuHub.reorder ? 'Done' : '☰ Reorder')
      ),
      h('form', { class: 'je-cat-add', onsubmit: async e => { e.preventDefault(); if (!newCat.value.trim()) return; try { await call('api/menu/categories', { method: 'POST', body: { name: newCat.value } }); newCat.value = ''; await load(true); } catch (ex) { toast(ex.message, 'err'); } } },
        newCat,
        h('button', { type: 'button', class: 'btn secondary small', onclick: async () => { if (!newCat.value.trim()) return; try { await call('api/menu/categories', { method: 'POST', body: { name: newCat.value } }); newCat.value = ''; await load(true); } catch (ex) { toast(ex.message, 'err'); } } }, '+ Add category')
      ),
      h('div', { class: 'je-cat-list' },
        cats.map((c, idx) => h('button', {
          type: 'button',
          class: 'je-cat-btn' + (idx === menuHub.catIndex ? ' on' : ''),
          onclick: () => { menuHub.catIndex = idx; draw(); }
        }, c.name))
      )
    );

    const q = menuHub.q.trim().toLowerCase();
    const catItems = activeCat
      ? data.menu.filter(m => m.category === activeCat.name && (!q || (m.name + ' ' + (m.description || '')).toLowerCase().includes(q)))
      : [];

    const rightCol = h('div', { class: 'je-cat-main' },
      h('input', {
        class: 'je-search',
        type: 'search',
        placeholder: 'Search your menu...',
        value: menuHub.q,
        oninput: e => { menuHub.q = e.target.value; draw(); }
      }),
      activeCat ? h('div', { class: 'je-cat-banner' },
        h('h2', null, activeCat.name),
        h('button', { type: 'button', class: 'btn secondary small', onclick: async () => { const n = await FE.promptText('Rename category', activeCat.name); if (!n || n.trim() === activeCat.name) return; try { await call('api/menu/categories/' + activeCat.id, { method: 'PUT', body: { name: n } }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, '✎'),
        h('button', { type: 'button', class: 'btn secondary small', onclick: async () => { if (!(await FE.confirm(`Delete category "${activeCat.name}"?`, { ok: 'Delete category', danger: true }))) return; try { await call('api/menu/categories/' + activeCat.id, { method: 'DELETE' }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, '🗑')
      ) : null,
      activeCat ? h('div', { class: 'je-cat-actions' },
        h('button', { type: 'button', class: 'btn secondary small', onclick: () => itemDialog({ category: activeCat.name }) }, '+ Add new'),
        h('button', { type: 'button', class: 'btn secondary small', onclick: () => { menuHub.reorder = !menuHub.reorder; draw(); } }, menuHub.reorder ? 'Done' : '☰ Reorder')
      ) : null,
      catItems.length ? catItems.map((m, idx) => {
        const varNames = (m.variations || []).map(v => v.name).join(', ');
        const menuPop = h('details', { class: 'je-kebab' },
          h('summary', { 'aria-label': 'More actions for ' + m.name }, '⋮'),
          h('div', { class: 'je-kebab-menu' },
            h('button', { type: 'button', onclick: () => itemDialog(m) }, 'Edit item'),
            h('button', { type: 'button', onclick: async () => { try { await call('api/menu/' + m.id, { method: 'PUT', body: { ...m, available: !m.available } }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, m.available ? 'Mark sold out' : 'Mark available'),
            menuHub.reorder ? h('button', { type: 'button', disabled: idx === 0, onclick: () => move(catItems, idx, -1) }, 'Move up') : null,
            menuHub.reorder ? h('button', { type: 'button', disabled: idx === catItems.length - 1, onclick: () => move(catItems, idx, 1) }, 'Move down') : null,
            h('button', { type: 'button', class: 'danger', onclick: async () => { if (!(await FE.confirm(`Delete "${m.name}" from your menu?`, { ok: 'Delete item', danger: true }))) return; try { await call('api/menu/' + m.id, { method: 'DELETE' }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, 'Delete')
          )
        );
        return h('article', { class: 'je-card' },
          h('button', { type: 'button', class: 'je-thumb', onclick: () => quickPhoto(m) },
            m.photo ? h('img', { src: m.photo, alt: m.name }) : h('span', { class: 'ph' }, icon('camera', 24)),
            !m.available ? h('span', { class: 'je-badge closed' }, 'Sold out') : (data.menuPublish.dirty ? h('span', { class: 'je-badge pending' }, 'Pending review') : null)
          ),
          h('div', { class: 'je-card-body' },
            h('div', { class: 'je-card-top' },
              h('div', null,
                h('h3', null, m.name),
                m.description ? h('p', { class: 'je-desc' }, m.description) : null
              ),
              menuPop
            ),
            h('div', { class: 'je-price-box' },
              h('span', null, ((m.variations || []).length ? 'From ' : '') + money(m.price) + (m.collectionPrice != null ? ` · collection ${money(m.collectionPrice)}` : '')),
              h('button', { type: 'button', class: 'je-edit-btn', 'aria-label': 'Edit ' + m.name, onclick: () => itemDialog(m) }, '✎')
            ),
            varNames ? h('div', { class: 'je-var-strip' }, varNames) : null
          )
        );
      }) : h('div', { class: 'empty' }, cats.length ? 'No dishes in this category match.' : 'Add a category on the left to start.')
    );

    return h('div', { class: 'je-menu-wrap' }, tabBar, topBar, h('div', { class: 'je-menu-grid' }, catSidebar, rightCol));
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
  function itemDialog(item) {
    const f = { name: '', description: '', price: '', collectionPrice: '', category: data.categories[0]?.name || '', allergens: '', photo: '', available: true, ...(item || {}) };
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

  /* ---------- payments, bookings, promos, home, analytics, courier, settings, shop, kc, year, reviews ---------- */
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

  const shiftDay = (ymd, n) => { const d = new Date(ymd + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const londonDay = iso => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
  const ddmm = ymd => ymd.slice(8) + '/' + ymd.slice(5, 7);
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

  function customersTab() {
    const list = data.customers, returning = list.filter(c => c.orders > 1).length;
    return h('div', null, h('div', { class: 'pgrid' }, stat(list.length, 'Customers'), stat(returning, 'Returning customers'), stat(list.length ? Math.round(returning / list.length * 100) + '%' : '–', 'Come back for more')),
      list.length ? h('div', { class: 'pcard', style: 'overflow-x:auto' }, h('table', { class: 'ptable' }, h('thead', null, h('tr', null, ['Customer', 'Phone', 'Orders', 'Spent', 'Last order'].map(t => h('th', null, t)))),
        h('tbody', null, list.map(c => h('tr', null, h('td', null, h('b', null, c.name)), h('td', null, h('a', { href: 'tel:' + c.phone.replace(/[^\d+]/g, '') }, c.phone)), h('td', null, c.orders), h('td', null, money(c.spent)), h('td', null, dateTime(c.last))))))) : h('div', { class: 'empty' }, 'No customers yet.'));
  }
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
      h('h2', null, 'Create an offer'), h('p', { class: 'muted small' }, 'Offers show on your restaurant card and apply automatically in the basket.'),
      h('div', { class: 'row2' }, h('label', { class: 'f' }, 'Type', typeSel), valueBox),
      h('div', { class: 'row2' }, inp('minOrder', 'Minimum order (£)', { type: 'number', step: '0.01', min: '0' }), h('label', { class: 'f' }, 'Applies to', h('select', { onchange: e => { f.orderType = e.target.value; } }, [['Any', 'Delivery and collection'], ['Delivery', 'Delivery only'], ['Collection', 'Collection only']].map(([v, t]) => h('option', { value: v }, t))))),
      h('div', { class: 'row2' }, inp('startsOn', 'Starts (optional)', { type: 'date' }), inp('endsOn', 'Ends (optional)', { type: 'date' })),
      inp('title', 'Name shown to customers (optional)', { maxlength: 60 }), out, h('button', { class: 'btn', style: 'margin-top:12px' }, 'Create offer')),
      data.offers.length ? data.offers.map(o => h('div', { class: 'panel', style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' },
        h('div', { style: 'flex:1;min-width:200px' }, h('b', null, '🏷 ' + o.label), ' ', o.active ? h('span', { class: 'pill open' }, 'Active') : h('span', { class: 'pill closed' }, 'Paused')),
        h('button', { class: 'btn secondary small', onclick: async () => { try { await call('api/offers/' + o.id, { method: 'PATCH', body: { active: !o.active } }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, o.active ? 'Pause' : 'Resume'),
        h('button', { class: 'btn danger small', onclick: async () => { if (!(await FE.confirm('Delete this offer?', { ok: 'Delete offer', danger: true }))) return; try { await call('api/offers/' + o.id, { method: 'DELETE' }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, 'Delete'))) : h('div', { class: 'empty' }, 'No offers yet.'));
  }
  function tipsTab() {
    const r = data.restaurant, tips = [], noPhoto = data.menu.filter(m => !m.photo).length, unreplied = data.reviews.filter(v => !v.reply).length;
    if (noPhoto) tips.push(['📷', `${noPhoto} dish${noPhoto > 1 ? 'es have' : ' has'} no photo`, 'Add photos in Menu/Items.', () => goTab('menu')]);
    if (!data.offers.some(o => o.active)) tips.push(['🏷', 'You have no active offer', 'Create an offer in Marketing.', () => goTab('marketing', 'offers')]);
    if (unreplied) tips.push(['💬', `${unreplied} review${unreplied > 1 ? 's' : ''} without a reply`, 'Reply to reviews.', () => goTab('reviews')]);
    if (!tips.length) return h('div', { class: 'pcard' }, '🎉 Nothing to improve right now.');
    return h('div', null, tips.map(([ic, t, d, fn]) => h('div', { class: 'pcard', style: 'display:flex;gap:14px;align-items:center;flex-wrap:wrap' }, h('span', { style: 'font-size:1.8rem' }, ic), h('div', { style: 'flex:1;min-width:200px' }, h('b', null, t), h('div', { class: 'muted' }, d)), h('button', { class: 'btn small secondary', onclick: fn }, 'Open'))));
  }
  function availabilityTab() {
    if (!data.categories.length) return h('div', { class: 'empty' }, 'No dishes yet.');
    return h('div', null, data.categories.map(c => { const items = data.menu.filter(m => m.category === c.name);
      return h('div', { class: 'panel' }, h('h2', { style: 'margin:0 0 6px' }, c.name), items.length ? items.map(m => h('label', { class: 'avail' }, h('span', { style: 'flex:1;min-width:0' }, h('b', null, m.name), ' ', h('span', { class: 'muted' }, money(m.price))),
        h('span', { class: 'pill ' + (m.available ? 'open' : 'closed') }, m.available ? 'Available' : 'Sold out'),
        h('input', { type: 'checkbox', class: 'tgl', checked: m.available, onchange: async e => { const box = e.target; try { await call('api/menu/' + m.id, { method: 'PUT', body: { ...m, available: box.checked } }); await load(true); } catch (ex) { toast(ex.message, 'err'); box.checked = !box.checked; } } }))) : h('p', { class: 'muted' }, 'No dishes.')); }));
  }
  const hist = { from: '', to: '', status: '', q: '', rows: null, loading: false };
  async function fetchHistory() { hist.loading = true; try { const p = new URLSearchParams(); for (const k of ['from', 'to', 'status', 'q']) if (hist[k]) p.set(k, hist[k]); hist.rows = (await call('api/history?' + p.toString())).orders; } catch (e) { hist.rows = []; toast(e.message, 'err'); } hist.loading = false; if (tab === 'management' && sub === 'history') draw(); }
  const csvCell = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  function downloadCsv(name, header, rows) { const text = [header, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n'), a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv' })), download: name }); document.body.append(a); a.click(); a.remove(); }
  function historyTab() {
    if (hist.rows === null && !hist.loading) fetchHistory();
    const rows = hist.rows || [], done = rows.filter(o => o.status === 'Completed');
    return h('div', null, h('div', { class: 'pgrid' }, stat(rows.length, 'Orders found'), stat(money(done.reduce((a, o) => a + o.total, 0)), 'Completed sales'), stat(money(rows.reduce((a, o) => a + (o.refunded || 0), 0)), 'Refunded')),
      rows.map(o => h('details', { class: 'pcard hrow' }, h('summary', null, h('b', null, o.id), ' · ', dateTime(o.createdAt), ' · ', o.customerName, ' · ', h('span', { class: 'pill ' + (o.status === 'Completed' ? 'open' : o.status === 'Rejected' ? 'closed' : 'warn') }, o.status), h('span', { style: 'float:right' }, money(o.total))), h('div', { class: 'small', style: 'margin-top:8px' }, o.orderType + ' · ' + o.phone))));
  }
  const refundState = { rows: null, loading: false };
  async function fetchRefunds() { refundState.loading = true; try { refundState.rows = (await call('api/refunds')).refunds; } catch (e) { refundState.rows = []; toast(e.message, 'err'); } refundState.loading = false; if ((tab === 'management' && sub === 'refunds') || (tab === 'analytics' && sub === 'issues')) draw(); }
  function refundsTab() { if (refundState.rows === null && !refundState.loading) fetchRefunds(); return h('div', { class: 'empty' }, refundState.rows === null ? 'Loading…' : `${refundState.rows.length} refunds recorded.`); }
  const inv = { month: '', data: null, loading: false };
  async function fetchInvoice() { inv.loading = true; try { inv.data = await call('api/invoice?month=' + inv.month); } catch (e) { inv.data = { error: e.message }; } inv.loading = false; if (tab === 'management' && sub === 'invoices') draw(); }
  function invoicesTab() { const today = data.performance.today; if (!inv.month) inv.month = today.slice(0, 7); if (inv.data === null && !inv.loading) fetchInvoice(); return h('div', { class: 'empty' }, inv.data ? 'Statement for ' + inv.month : 'Loading…'); }
  function hoursTab() {
    const r = data.restaurant, hrs = r.openingHours.map(d => ({ ...d })), rows = h('div');
    const drawRows = () => rows.replaceChildren(...hrs.map((d, i) => h('div', { class: 'hours' }, h('b', null, DAYS[i].slice(0, 3)), h('input', { class: 'in', type: 'time', value: d.open, oninput: e => { d.open = e.target.value; } }), h('input', { class: 'in', type: 'time', value: d.close, oninput: e => { d.close = e.target.value; } }), h('label', { class: 'switch small' }, h('input', { type: 'checkbox', checked: d.closed, onchange: e => { d.closed = e.target.checked; } }), 'Closed'))));
    drawRows();
    return h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); try { await call('api/restaurant', { method: 'PUT', body: settingsBody({ openingHours: hrs }) }); toast('Opening hours saved', 'ok'); await load(true); } catch (ex) { toast(ex.message, 'err'); } } }, rows, h('button', { class: 'btn', style: 'margin-top:14px' }, 'Save opening hours'));
  }
  function orderTimeTab() { const r = data.restaurant, f = { preparationTime: r.preparationTime, lastOrderMins: String(r.lastOrderMins) }; return h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); try { await call('api/restaurant', { method: 'PUT', body: settingsBody({ preparationTime: f.preparationTime, lastOrderMins: Number(f.lastOrderMins) }) }); toast('Saved', 'ok'); await load(true); } catch (ex) { toast(ex.message, 'err'); } } }, h('label', { class: 'f' }, 'Prep time', h('input', { value: f.preparationTime, oninput: e => { f.preparationTime = e.target.value; } })), h('button', { class: 'btn' }, 'Save')); }
  const savePage = (over, okMsg) => async () => {
    try {
      await call('api/restaurant', { method: 'PUT', body: settingsBody(over) });
      toast(okMsg, 'ok');
      await load(true);
    } catch (e) { toast(e.message, 'err'); }
  };
  function methodTab() {
    const r = data.restaurant;
    let svc = r.service;
    return h('div', { class: 'panel' },
      h('select', { class: 'in', onchange: e => { svc = e.target.value; } }, ['Delivery & collection', 'Delivery', 'Collection'].map(v => h('option', { selected: v === svc }, v))),
      h('button', { class: 'btn', style: 'margin-top:12px', onclick: savePage({ service: svc }, 'Saved') }, 'Save')
    );
  }
  const areaList = text => String(text || '').toUpperCase().split(/[,;\n]/).map(x => x.replace(/[^A-Z0-9]/g, '')).filter(Boolean);
  function areaTab() {
    const r = data.restaurant;
    let val = r.deliveryAreas || '';
    return h('div', { class: 'panel' },
      h('input', { class: 'in', value: val, oninput: e => { val = e.target.value; } }),
      h('button', { class: 'btn', style: 'margin-top:12px', onclick: savePage({ deliveryAreas: val }, 'Saved') }, 'Save')
    );
  }
  function chargesTab() {
    const r = data.restaurant, f = { deliveryFee: r.deliveryFee, minimum: r.minimum };
    return h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); await savePage(f, 'Saved')(); } },
      h('input', { class: 'in', type: 'number', step: '0.01', value: f.deliveryFee, oninput: e => { f.deliveryFee = e.target.value; } }),
      h('button', { class: 'btn', style: 'margin-top:12px' }, 'Save')
    );
  }
  function areaChargesTab() { return h('div', { class: 'panel' }, h('h2', null, 'Areas and charges'), h('p', { class: 'muted' }, 'Manage delivery areas and charges.')); }
  function settingsTab() {
    const r = data.restaurant, f = { name: r.name, cuisine: r.cuisine, phone: r.phone, address: r.address };
    return h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); await savePage(f, 'Saved')(); } },
      h('input', { class: 'in', value: f.name, oninput: e => { f.name = e.target.value; } }),
      h('button', { class: 'btn', style: 'margin-top:12px' }, 'Save')
    );
  }
  function bagFeesTab() {
    const r = data.restaurant, f = { bagFee: String(r.bagFee ?? 0), bagFeeFor: r.bagFeeFor || 'All' };
    return h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); await savePage({ bagFee: Number(f.bagFee || 0), bagFeeFor: f.bagFeeFor }, 'Saved')(); } },
      h('input', { class: 'in', value: f.bagFee, oninput: e => { f.bagFee = e.target.value; } }),
      h('button', { class: 'btn', style: 'margin-top:12px' }, 'Save')
    );
  }
  const pctText = (a, b) => (b ? Math.round(a / b * 100) + '%' : '–');
  function scoreTab() { const ps = perfScore(); return h('div', { class: 'pcard' }, 'Performance score: ' + (ps ? ps.score + '/100' : '–')); }
  function statusTab() { return h('div', { class: 'pcard' }, data.restaurant.online ? 'Online' : 'Offline'); }
  function analyticsOrdersTab() { return performanceTab(); }
  function itemsTab() { return h('div', { class: 'pcard' }, 'Items analytics'); }
  function issuesTab() { return h('div', { class: 'pcard' }, 'Issues'); }
  function couriersTab() { return h('div', { class: 'pcard' }, `${data.couriers.length} couriers`); }
  function courierDashboardTab() { return h('div', { class: 'pcard' }, 'Delivery dashboard'); }
  const courierStats = { data: null, loading: false };
  async function fetchCourierStats() { courierStats.loading = true; try { courierStats.data = await call('api/courier-stats'); } catch {} courierStats.loading = false; }
  function courierStatsTab() { if (courierStats.data === null && !courierStats.loading) fetchCourierStats(); return h('div', { class: 'pcard' }, 'Courier stats'); }
  function usersTab() { return h('div', { class: 'pcard' }, data.account.email); }
  function businessTab() { return h('div', { class: 'pcard' }, data.business.legalName || 'Business details'); }
  function taxTab() { return h('div', { class: 'pcard' }, 'Tax details'); }
  function bankTab() { return h('div', { class: 'pcard' }, 'Bank details'); }
  function faqList() { return h('div', { class: 'pcard' }, 'Help centre'); }
  function requestsTab() { return h('div', { class: 'pcard' }, 'Support requests'); }
  function essentialsTab() { return h('div', { class: 'pcard' }, 'Essentials'); }
  function securityTab() { return h('div', { class: 'pcard' }, 'Security'); }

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
  }
  appsBtn.addEventListener('click', e => { e.stopPropagation(); appMenu ? closeAppMenu() : openAppMenu(); });
  document.addEventListener('click', e => { if (appMenu && !e.target.closest('.appmenu')) closeAppMenu(); });
  function setMode(m, opts = {}) { closeAppMenu(); closeFly(); appMode = m; if (data) draw(); }
  const sideBtn = (label, ic, on, fn, n) => h('div', { class: 'navitem' }, h('button', { class: on ? 'on' : '', onclick: fn }, icon(ic), h('span', null, label), n ? h('span', { class: 'dot-badge' }, String(n)) : null));
  function drawShop() { setMode('hub'); }
  function drawKc() { setMode('hub'); }
  const yearState = { year: null, data: null, loading: false, err: '' };
  const curYear = () => data.performance.today.slice(0, 4);
  function yearBanner() { const y = curYear(); return h('div', { class: 'pcard yrbanner' }, h('h2', { style: 'margin:0' }, `🎉 Your ${y} Year in Review`)); }
  function yearTab() { return yearBanner(); }
  function reviewsTab() { return h('div', { class: 'pcard' }, `${data.ratings.reviews} reviews`); }

  if (token) load(true); else auth();
})();
