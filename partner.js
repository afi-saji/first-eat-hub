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
  function icon(name, size = 26) { const e = h('span', { class: 'ico', 'aria-hidden': 'true' }); e.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" ${P}>${ICONS[name] || ''}</svg>`; return e; }
  const setTop = on => [logoutBtn, who, bell, appsBtn].forEach(el => el && el.classList.toggle('hidden', !on));
  function updateTop() {
    if (!data) return;
    const n = (data.stats?.newOrders || 0) + (data.reservations || []).filter(x => x.status === 'Pending').length;
    who?.replaceChildren(icon('store', 18), data.restaurant?.name || 'Partner');
    appsBtn?.replaceChildren(icon('apps', 20), h('span', { class: 'hide-sm' }, 'More from First Eat'));
    bell?.replaceChildren(icon('bell', 22), n ? h('span', { class: 'bell-badge' }, String(n)) : '');
    bell?.setAttribute('aria-label', n ? `${n} item${n > 1 ? 's' : ''} need attention` : 'No new alerts');
  }

  let appMode = 'hub';
  const closeAppMenu = () => document.querySelector('.appmenu')?.remove();
  const setMode = m => { appMode = m; closeAppMenu(); draw(); };
  const kcArt = id => { toast('Opening guide: ' + id); };
  const drawShop = () => app.replaceChildren(h('div', { class: 'panel' }, h('h2', null, 'First Eat Shop'), h('button', { class: 'btn small', onclick: () => setMode('hub') }, 'Back to Partner Hub')));
  const drawKc = () => app.replaceChildren(h('div', { class: 'panel' }, h('h2', null, 'Knowledge Centre'), h('button', { class: 'btn small', onclick: () => setMode('hub') }, 'Back to Partner Hub')));
  const yearBanner = () => null;
  const comingSoon = title => () => h('div', { class: 'panel' }, h('h2', null, title), h('p', { class: 'muted' }, 'This section is not included in this copy of partner.js yet.'));

  bell?.addEventListener('click', () => { if (!data) return; goTab(data.stats?.newOrders ? 'orders' : 'bookings'); });
  let token = localStorage.getItem('fe_ptoken') || '', data = null, tab = 'home', timer = null, knownNew = new Set(), firstLoad = true, orderFilter = 'active';
  const err = m => h('div', { class: 'alert err', role: 'alert' }, m);
  const call = (path, opts = {}) => api(path, { token, ...opts }).catch(e => { if (e.status === 401) signOut(true, e.seen); throw e; });
  function signOut(expired, seen) { appMode = 'hub'; closeAppMenu(); clearInterval(timer); token = ''; localStorage.removeItem('fe_ptoken'); data = null; setTop(false); auth(expired ? 'Your session expired. Please sign in again.' + (seen ? ` (debug: server saw header=${seen.header}, auth=${seen.auth}, query=${seen.query})` : '') : ''); }
  logoutBtn?.addEventListener('click', async () => { try { await api('api/partner/logout', { method: 'POST', token }); } catch {} signOut(); });

  function auth(notice) {
    let mode = 'login'; const box = h('div', { class: 'narrow' });
    function draw() {
      const f = { email: '', password: '', restaurantName: '', cuisine: '', category: 'Other', phone: '', address: '' }, out = h('div', null, notice ? h('div', { class: 'alert info' }, notice) : null);
      const inp = (k, label, attrs = {}) => h('label', { class: 'f' }, label, h('input', { required: true, oninput: e => { f[k] = e.target.value; }, ...attrs }));
      box.replaceChildren(
        h('h1', null, mode === 'login' ? 'Partner sign in' : 'Join First Eat'),
        h('p', { class: 'muted' }, mode === 'login' ? 'Manage your menu, orders and opening hours.' : 'Create your restaurant account and start taking orders in minutes.'),
        h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren();
          try { const r = await api(mode === 'login' ? 'api/partner/login' : 'api/partner/register', { method: 'POST', body: f }); token = r.token; localStorage.setItem('fe_ptoken', token); firstLoad = true; load(true); } catch (ex) { out.replaceChildren(err(ex.message)); } } },
          mode === 'register' ? [inp('restaurantName', 'Restaurant name', { maxlength: 100 }), inp('cuisine', 'Cuisine (e.g. Pizza, Indian, Burgers)', { maxlength: 80 }),
            h('label', { class: 'f' }, 'Category', h('select', { onchange: e => { f.category = e.target.value; } }, ['Other', 'Takeaway', 'Restaurant', 'Cafe', 'Fast food', 'Dessert', 'Grocery'].map(c => h('option', null, c)))),
            h('label', { class: 'f' }, 'Phone', h('input', { type: 'tel', oninput: e => { f.phone = e.target.value; } })), h('label', { class: 'f' }, 'Address', h('input', { oninput: e => { f.address = e.target.value; } }))] : null,
          inp('email', 'Email', { type: 'email', autocomplete: 'email' }),
          inp('password', mode === 'register' ? 'Password (10+ characters)' : 'Password', { type: 'password', minlength: mode === 'register' ? 10 : 1, autocomplete: mode === 'login' ? 'current-password' : undefined }),
          out, h('button', { class: 'btn block', style: 'margin-top:12px' }, mode === 'login' ? 'Sign in' : 'Create restaurant account')),
        h('p', { class: 'muted', style: 'text-align:center' }, mode === 'login' ? 'New restaurant? ' : 'Already a partner? ', h('a', { href: '#', onclick: e => { e.preventDefault(); notice = ''; mode = mode === 'login' ? 'register' : 'login'; draw(); } }, mode === 'login' ? 'Join First Eat' : 'Sign in'))
      );
    }
    draw(); app.replaceChildren(box);
  }

  async function load(render) {
    try {
      const d = await call('api/partner'); data = d; setTop(true); updateTop();
      const fresh = (d.orders || []).filter(o => o.status === 'New').map(o => o.id);
      const brandNew = fresh.filter(id => !knownNew.has(id)); fresh.forEach(id => knownNew.add(id));
      if (!firstLoad && brandNew.length) { toast(`🔔 ${brandNew.length} new order${brandNew.length > 1 ? 's' : ''}!`, 'ok'); try { beep(); } catch {} document.title = '(' + fresh.length + ') New order – First Eat Partner Hub'; }
      else if (!fresh.length) document.title = 'First Eat Partner Hub';
      firstLoad = false;
      if (render || (appMode === 'hub' && (tab === 'orders' || tab === 'bookings' || tab === 'courier'))) draw();
      clearInterval(timer); timer = setInterval(() => { if (!document.hidden && appMode === 'hub' && (tab === 'orders' || tab === 'bookings' || (tab === 'courier' && sub === 'dashboard'))) load(false); }, 10000);
    } catch (e) { if (e.status !== 401) app.replaceChildren(err(e.message), h('button', { class: 'btn', onclick: () => load(true) }, 'Try again')); }
  }
  function beep() { const ctx = new (window.AudioContext || window.webkitAudioContext)(), o = ctx.createOscillator(), g = ctx.createGain(); o.connect(g); g.connect(ctx.destination); o.frequency.value = 880; g.gain.value = 0.08; o.start(); o.stop(ctx.currentTime + 0.25); }

  let sub = null;
  const NAV = [
    { key: 'home', label: 'Home', icon: 'home' },
    { key: 'orders', label: 'Orders', icon: 'orders', badge: () => data.stats?.newOrders || 0 },
    { key: 'management', label: 'Management', icon: 'management', desc: 'Everything you need to run your restaurant day to day.', also: ['menu'], links: [['Menu/Items', '=menu'], ['Item availability', 'availability'], ['Orders', '=orders'], ['History', 'history'], ['Refunds', 'refunds'], ['Invoices', 'invoices'], ['Opening hours', 'hours'], ['Order time', 'ordertime'], ['Area', 'area'], ['Charges', 'charges'], ['Areas and charges', 'areacharges'], ['Delivery Method', 'method', 'New'], ['Bag fees', 'bagfees']] },
    { key: 'reviews', label: 'Reviews', icon: 'reviews', links: [['All reviews', '=reviews']] },
    { key: 'analytics', label: 'Analytics', icon: 'performance', desc: 'Understand how your restaurant is doing.', links: [['Score', 'score'], ['Partner status', 'status'], ['Orders', 'orders'], ['Customers', 'customers'], ['Delivery and items', 'items'], ['Order issues', 'issues'], ['Year in Review', 'review', 'New']] },
    { key: 'marketing', label: 'Marketing', icon: 'marketing', desc: 'Your storefront pictures, offers that apply automatically, and promo codes.', links: [['Customise storefront', 'storefront', 'New'], ['Offers', 'offers'], ['Promo codes', 'codes'], ['Campaigns', 'campaigns', 'New']] },
    { key: 'payments', label: 'Payments', icon: 'payments', desc: 'Your weekly First Eat statements, fees and how to pay.', links: [['Statements', 'statements'], ['Fees and rates', 'fees'], ['Bank details', 'bank']] },
    { key: 'bookings', label: 'Bookings', icon: 'bookings', badge: () => (data.reservations || []).filter(x => x.status === 'Pending').length },
    { key: 'courier', label: 'Courier App', icon: 'delivery', desc: 'Manage your own delivery drivers.', links: [['Manage Couriers', 'couriers'], ['Delivery Dashboard', 'dashboard', 'New'], ['Delivery Statistics', 'stats']] }
  ];
  const NAV_BOTTOM = [
    { key: 'settings', label: 'Settings', icon: 'settings', desc: 'Your account, business, tax and bank details.', links: [['Users and permissions', 'users'], ['Account settings', 'account'], ['Business details', 'business'], ['Tax details', 'tax'], ['Bank details', 'bank'], ['Log out', '@logout']] },
    { key: 'support', label: 'Support', icon: 'help', desc: 'Get answers or ask us for help.', links: [['Help centre', 'help'], ['Support requests', 'requests']] },
    { key: 'howto', label: 'How-to', icon: 'tips', desc: 'Guides to get the most out of First Eat.', links: [['Essentials', 'essentials'], ['Account security', 'security'], ['FAQs', 'faqs'], ['Tips to grow', 'tips']] }
  ];
  const ROUTES = {
    home: ['Home', 'What needs your attention today, and how your restaurant is doing.', () => homeTab()],
    orders: ['Orders', 'Accept new orders and follow them through to completion.', () => ordersTab()],
    menu: ['Menu/Items', 'Manage your categories, dishes, photos and prices, then publish them so customers see them.', () => menuTab()],
    reviews: ['Ratings and reviews', 'Track review scores over time.', () => comingSoon('Reviews')],
    bookings: ['Bookings', 'Confirm or decline table requests from customers.', () => bookingsTab()],
    'management:availability': ['Item availability', 'Mark dishes as available or sold out in one tap.', () => availabilityTab()],
    'analytics:customers': ['Customers', 'People who have ordered from you.', () => customersTab()],
    'analytics:orders': ['Orders', 'Your sales and orders over the last 30 days.', () => performanceTab()],
    'marketing:storefront': ['Customise storefront', 'Your main picture and dish photos.', () => storefrontTab()],
    'marketing:offers': ['Offers', 'Deals that apply automatically.', () => offersTab()],
    'marketing:codes': ['Promo codes', 'Discount codes.', () => promosTab()],
    'marketing:campaigns': ['Campaigns', 'Featured listing.', () => campaignsTab()],
    'payments:statements': ['Statements', 'Weekly statements.', () => statementsTab()],
    'payments:fees': ['Fees and rates', 'How First Eat charges.', () => feesTab()],
    'howto:tips': ['Tips to grow', 'Simple things you can do to get more orders.', () => tipsTab()]
  };
  for (const it of [...NAV, ...NAV_BOTTOM]) if (it.links && it.links.length > 1) ROUTES[it.key] = [it.label, it.desc || '', () => hubPage(it)];
  const goTab = (k, s = null) => { closeFly(); appMode = 'hub'; tab = k; sub = s; draw(); window.scrollTo(0, 0); };
  const goLink = (it, link) => { const t = link[1]; if (t === '@logout') { closeFly(); logoutBtn?.click(); } else if (t.startsWith('=')) goTab(t.slice(1)); else goTab(it.key, t); };
  const goItem = it => (it.links && it.links.length === 1 ? goLink(it, it.links[0]) : goTab(it.key));
  function hubPage(it) {
    return h('div', { class: 'mgrid' }, it.links.filter(l => l[1] !== '@logout').map(l => {
      const key = l[1].startsWith('=') ? l[1].slice(1) : it.key + ':' + l[1], rt = ROUTES[key] || [l[0], '', null];
      return h('button', { class: 'mcard', onclick: () => goLink(it, l) }, h('b', null, l[0], l[2] ? h('span', { class: 'pill new' }, l[2]) : null), h('span', null, rt[1]), h('em', null, 'Open ›'));
    }));
  }

  let fly = null, flyTimer = null;
  const isTouch = () => window.matchMedia && window.matchMedia('(hover: none)').matches;
  function closeFly() { clearTimeout(flyTimer); if (fly) { fly.remove(); fly = null; } }
  function openFly(it, btn) {
    clearTimeout(flyTimer); if (fly && fly._item === it) return; closeFly();
    fly = h('div', { class: 'flyout', role: 'menu', 'aria-label': it.label, onmouseenter: () => clearTimeout(flyTimer), onmouseleave: () => scheduleClose() },
      h('button', { class: 'fly-h', type: 'button', onclick: () => goItem(it) }, it.label),
      it.links.map(l => h('button', { class: 'fly-link' + (l[1] === '@logout' ? ' out' : ''), role: 'menuitem', type: 'button', onclick: () => goLink(it, l) }, l[0], l[2] ? h('span', { class: 'pill new' }, l[2]) : null))
    );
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
    const key = sub ? tab + ':' + sub : tab, route = ROUTES[key] || ROUTES[tab] || [sub || 'Section', '', comingSoon(sub || tab)], all = [...NAV, ...NAV_BOTTOM], section = all.find(i => i.key === tab || (i.also || []).includes(tab));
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
    const pill = r.paused ? h('span', { class: 'pill warn' }, 'Paused') : r.online ? (r.openNow ? h('span', { class: 'pill open' }, 'Open for orders') : h('span', { class: 'pill warn' }, 'Online')) : h('span', { class: 'pill closed' }, 'Offline');
    const head = h('div', { class: 'pcard head noprint' }, h('div', { style: 'flex:1;min-width:220px' }, h('h1', null, route[0]), h('p', { class: 'muted' }, route[1])), pill,
      h('button', { class: 'btn small ' + (r.online ? 'secondary' : 'good'), onclick: async () => { try { await call('api/restaurant', { method: 'PUT', body: settingsBody({ online: !r.online }) }); await load(true); } catch (e) { toast(e.message, 'err'); } } }, r.online ? 'Go offline' : 'Go online'),
      data.menuPublish?.dirty ? h('button', { class: 'btn small', type: 'button', onclick: publishMenu }, 'Publish menu') : null);
    app.replaceChildren(h('div', { class: 'shell' }, side, h('div', { class: 'content' }, ...(tab === 'home' && !sub ? [route[2]()] : [crumbs, head, route[2]()]), siteFooter())));
    window.scrollTo(0, scroll);
  }

  const settingsBody = (over = {}) => {
    const r = data.restaurant;
    return {
      name: r.name, cuisine: r.cuisine, category: r.category, description: r.description,
      service: r.service, deliveryFee: r.deliveryFee, minimum: r.minimum, preparationTime: r.preparationTime,
      online: r.online, openingHours: r.openingHours, image: r.image, address: r.address, phone: r.phone,
      deliveryAreas: r.deliveryAreas, deliveryLimitEnabled: r.deliveryLimitEnabled,
      deliveryRadiusMiles: r.deliveryRadiusMiles, deliveryPostcodes: r.deliveryPostcodes,
      takesBookings: r.takesBookings, ...over
    };
  };

  function availabilityTab() {
    if (!data.categories?.length) return h('div', { class: 'empty' }, 'No dishes yet.');
    return h('div', null, data.categories.map(c => {
      const items = data.menu.filter(m => m.category === c.name);
      return h('div', { class: 'panel' },
        h('h2', { style: 'margin:0 0 6px' }, c.name),
        items.length ? items.map(m => h('label', { class: 'avail' },
          h('span', { style: 'flex:1;min-width:0' }, h('b', null, m.name), ' ', h('span', { class: 'muted' }, money(m.price))),
          h('span', { class: 'pill ' + (m.available ? 'open' : 'closed') }, m.available ? 'Available' : 'Sold out'),
          h('input', {
            type: 'checkbox',
            class: 'tgl',
            checked: !!m.available,
            onchange: async e => {
              const box = e.target;
              try {
                await call('api/menu/' + m.id, { method: 'PUT', body: { ...m, available: box.checked } });
                await load(true);
              } catch (ex) {
                toast(ex.message, 'err');
                box.checked = !box.checked;
              }
            }
          })
        )) : h('p', { class: 'muted small' }, 'No items in this category.')
      );
    }));
  }

  const r_has_menu = () => (data.menuPublish?.liveItems || 0) > 0;
  const stat = (v, l) => h('div', { class: 'stat' }, h('b', null, v), h('span', null, l));
  const changeText = m => !m ? '' : [m.added ? `${m.added} new dish${m.added > 1 ? 'es' : ''}` : '', m.changed ? `${m.changed} edited` : '', m.removed ? `${m.removed} removed` : '', m.orderChanged ? 'dishes reordered' : '', m.categoriesChanged ? 'categories changed' : ''].filter(Boolean).join(', ');
  async function publishMenu() {
    const m = data.menuPublish;
    if (!data.menu.some(x => x.available)) return toast('Add at least one available dish before you publish.', 'err');
    if (!(await FE.confirm('Publish your menu? Customers will see these changes straight away.' + (m.dirty ? ' (' + changeText(m) + ')' : ''), { ok: 'Publish menu' }))) return;
    try { await call('api/menu/publish', { method: 'POST' }); toast('Menu published.', 'ok'); await load(true); } catch (e) { toast(e.message, 'err'); }
  }
  async function discardMenu() {
    if (!(await FE.confirm('Discard your unpublished changes?', { ok: 'Discard changes', danger: true }))) return;
    try { await call('api/menu/discard', { method: 'POST' }); toast('Changes discarded', 'ok'); await load(true); } catch (e) { toast(e.message, 'err'); }
  }
  function publishBar() {
    const m = data.menuPublish || {};
    if (!m.everPublished) return h('div', { class: 'pubbar warn' }, h('div', null, h('b', null, 'Menu not published yet')), h('button', { class: 'btn', type: 'button', disabled: !data.menu.some(x => x.available), onclick: publishMenu }, 'Publish menu'));
    if (m.dirty) return h('div', { class: 'pubbar warn sticky' }, h('div', null, h('b', null, 'Unpublished changes'), h('div', { class: 'small' }, changeText(m))), h('div', { class: 'actions', style: 'margin:0' }, h('button', { class: 'btn secondary', type: 'button', onclick: discardMenu }, 'Discard'), h('button', { class: 'btn', type: 'button', onclick: publishMenu }, 'Publish menu')));
    return h('div', { class: 'pubbar ok' }, h('b', null, '✓ Menu is live'));
  }

  function ordersTab() {
    const s = data.stats, active = ['New', 'Accepted', 'Preparing', 'Ready'];
    const list = (data.orders || []).filter(o => orderFilter === 'active' ? active.includes(o.status) : !active.includes(o.status));
    return h('div', null,
      h('div', { class: 'pgrid' }, stat(s.ordersToday, 'Orders today'), stat(money(s.salesToday), 'Sales today'), stat(money(s.averageOrder), 'Average order')),
      list.length ? list.map(o => h('div', { class: 'ocard ' + o.status }, h('b', null, o.id), ' · ', money(o.total), ' · ', o.status)) : h('div', { class: 'empty' }, 'No orders.')
    );
  }

  const menuHub = { view: 'overview', catIndex: 0, q: '', reorder: false };
  function menuTab() {
    const cats = data.categories || [], activeCat = cats[menuHub.catIndex] || null;
    const catItems = activeCat ? data.menu.filter(m => m.category === activeCat.name) : [];
    return h('div', { class: 'je-menu-wrap' }, publishBar(),
      h('div', { class: 'je-menu-grid' },
        h('aside', { class: 'je-cat-side' }, cats.map((c, i) => h('button', { type: 'button', class: 'je-cat-btn' + (i === menuHub.catIndex ? ' on' : ''), onclick: () => { menuHub.catIndex = i; draw(); } }, c.name))),
        h('div', { class: 'je-cat-main' }, catItems.length ? catItems.map(m => h('article', { class: 'je-card' }, h('div', null, h('h3', null, m.name), h('div', null, money(m.price))))) : h('div', { class: 'empty' }, 'No items.'))
      )
    );
  }

  function storefrontTab() { return h('div', { class: 'panel' }, h('h2', null, 'Storefront'), h('p', { class: 'muted' }, 'Manage photos in Menu/Items.')); }
  function bookingsTab() { return h('div', { class: 'panel' }, h('h2', null, 'Bookings'), h('p', { class: 'muted' }, `${(data.reservations || []).length} bookings.`)); }
  function offersTab() { return h('div', { class: 'panel' }, h('h2', null, 'Offers'), h('p', { class: 'muted' }, `${(data.offers || []).length} offers.`)); }
  function promosTab() { return h('div', { class: 'panel' }, h('h2', null, 'Promo codes'), h('p', { class: 'muted' }, `${(data.promos || []).length} promos.`)); }
  function campaignsTab() { return h('div', { class: 'panel' }, h('h2', null, 'Campaigns')); }
  function statementsTab() { return h('div', { class: 'panel' }, h('h2', null, 'Statements')); }
  function feesTab() { return h('div', { class: 'panel' }, h('h2', null, 'Fees and rates')); }
  function customersTab() { return h('div', { class: 'panel' }, h('h2', null, 'Customers'), h('p', { class: 'muted' }, `${(data.customers || []).length} customers.`)); }
  function performanceTab() { return h('div', { class: 'panel' }, h('h2', null, 'Analytics')); }
  function tipsTab() { return h('div', { class: 'panel' }, h('h2', null, 'Tips to grow')); }
  function homeTab() { return h('div', { class: 'panel' }, h('h1', null, 'Welcome back'), h('p', { class: 'muted' }, data.restaurant.name)); }
  function siteFooter() { return h('footer', { class: 'hfoot noprint' }, '© ' + new Date().getFullYear() + ' First Eat'); }

  if (token) load(true); else auth();
})();
