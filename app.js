(function () {
  'use strict';
  const { h, api, money, stars, toast, dateTime } = FE;
  const app = document.getElementById('app');
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } },
    set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }, del(k) { localStorage.removeItem(k); }
  };
  let token = store.get('fe_ctoken', '');
  let cart = store.get('fe_cart', { restaurantId: null, restaurantName: '', type: 'Delivery', items: {} });
  let pollTimer = null, current = null;
  const saveCart = () => { store.set('fe_cart', cart); renderNav(); };
  const cartCount = () => Object.values(cart.items).reduce((s, i) => s + i.qty, 0);

  /* ---------- First Eat Order Modal (#feOrderModal) ---------- */
  const feOrderModal = (() => {
    const elBack = document.getElementById('feOrderModal');
    const elImg = document.getElementById('feModImg');
    const elTitle = document.getElementById('feModTitle');
    const elPrice = document.getElementById('feModPrice');
    const elDesc = document.getElementById('feModDesc');
    const elKcal = document.getElementById('feModKcal');
    const elOpts = document.getElementById('feModOpts');
    const elQty = document.getElementById('feModQty');
    const elMinus = document.getElementById('feModMinus');
    const elPlus = document.getElementById('feModPlus');
    const elAdd = document.getElementById('feModAdd');
    const elClose = document.getElementById('feModClose');

    let state = { item: null, qty: 1, selectedOpts: new Map(), onAdd: null };

    function missingRequired() {
      const groups = state.item?.optionGroups || [];
      for (let gi = 0; gi < groups.length; gi++) {
        const g = groups[gi];
        if (g.required && !state.selectedOpts.has(gi)) return 'Choose ' + g.name;
      }
      return '';
    }

    function calcTotal() {
      if (!state.item) return 0;
      let extra = 0;
      state.selectedOpts.forEach((v) => { extra += Number(v.price || 0); });
      return (Number(state.item.price || 0) + extra) * state.qty;
    }

    function render() {
      if (!elBack || !state.item) return;
      const it = state.item;
      if (elImg) {
        elImg.src = it.photo || it.image || '';
        elImg.alt = it.name || '';
        elImg.style.display = (it.photo || it.image) ? 'block' : 'none';
      }
      if (elTitle) elTitle.textContent = it.name || '';
      if (elPrice) elPrice.textContent = money(Number(it.price || 0));
      if (elDesc) elDesc.textContent = it.description || '';
      if (elKcal) elKcal.textContent = it.kcal ? `From ${it.kcal} kcal` : '';
      if (elQty) elQty.textContent = String(state.qty);

      if (elOpts) {
        elOpts.innerHTML = (it.optionGroups || []).map((g, gi) => `
          <div class="optsec">
            <div class="opthead">
              <b>${g.name}</b>
              <span class="${g.required ? 'req' : 'opt'}">${g.required ? 'Required' : 'Optional'}</span>
            </div>
            ${(g.choices || g.options || []).map((o, oi) => {
              const checked = state.selectedOpts.get(gi)?.index === oi ? 'checked' : '';
              const price = Number(o.price || 0);
              return `<label class="optrow">
                <input type="${g.multi ? 'checkbox' : 'radio'}" name="fe_og_${gi}" ${checked} data-gi="${gi}" data-oi="${oi}">
                <span class="on">${o.name}</span>
                <span class="op">${price > 0 ? '+' + money(price) : 'Free'}</span>
              </label>`;
            }).join('')}
          </div>
        `).join('');
      }

      const miss = missingRequired();
      if (elAdd) {
        elAdd.disabled = !!miss;
        elAdd.textContent = miss || ('Add ' + money(calcTotal()));
      }
    }

    function open(item, onAdd) {
      if (!elBack || !item || (!item.name && item.price == null)) return;
      state = { item, qty: 1, selectedOpts: new Map(), onAdd };
      render();
      elBack.classList.add('open');
      document.body.classList.add('noscroll');
    }

    function close() {
      if (!elBack) return;
      elBack.classList.remove('open');
      document.body.classList.remove('noscroll');
    }

    elClose?.addEventListener('click', close);
    elBack?.addEventListener('click', (e) => { if (e.target === elBack) close(); });
    elMinus?.addEventListener('click', () => { if (state.qty > 1) { state.qty--; render(); } });
    elPlus?.addEventListener('click', () => { if (state.qty < 30) { state.qty++; render(); } });
    elOpts?.addEventListener('change', (e) => {
      const inp = e.target.closest('input[data-gi]');
      if (!inp || !state.item) return;
      const gi = Number(inp.dataset.gi);
      const oi = Number(inp.dataset.oi);
      const group = state.item.optionGroups?.[gi];
      const opt = (group?.choices || group?.options)?.[oi];
      if (opt) state.selectedOpts.set(gi, { index: oi, group: group.name, choice: opt.name, ...opt });
      render();
    });
    elAdd?.addEventListener('click', () => {
      if (missingRequired() || !state.item) return;
      if (state.onAdd) {
        state.onAdd({
          item: state.item,
          qty: state.qty,
          options: [...state.selectedOpts.values()].map(o => ({ group: o.group, choice: o.choice })),
          total: calcTotal()
        });
      }
      close();
    });

    return { open, close };
  })();
  window.feOrderModal = feOrderModal;

  function renderNav() {
    const c = document.getElementById('navCart'), n = cartCount();
    c.hidden = !n; c.replaceChildren('🛒 Basket ', h('span', { class: 'badge-count' }, n));
    c.setAttribute('href', cart.restaurantId ? '#/restaurant/' + cart.restaurantId : '#/');
    document.getElementById('navAccount').textContent = token ? 'My account' : 'Sign in';
  }
  const setView = (...nodes) => { clearInterval(pollTimer); app.replaceChildren(...nodes); window.scrollTo(0, 0); };
  const loading = () => h('div', { class: 'empty' }, 'Loading…');
  const errBox = msg => h('div', { class: 'alert err', role: 'alert' }, msg);

  /* ---------- home ---------- */
  async function home() {
    const state = { postcode: store.get('fe_postcode', ''), q: '', cuisine: 'All', sort: 'recommended', open: false, offers: false };
    const pcInput = h('input', { type: 'text', placeholder: 'Enter your postcode, e.g. M1 4BT', 'aria-label': 'Postcode', value: state.postcode, autocomplete: 'postal-code' });
    const list = h('div', { class: 'grid' }), chips = h('div', { class: 'chips' }), count = h('p', { class: 'muted' });
    let all = [];
    const hero = h('section', { class: 'hero' }, h('div', { class: 'wrap' },
      h('h1', null, 'Hungry? Order from restaurants near you'),
      h('p', null, 'Delivery or collection from local favourites. Enter your postcode to see who delivers to you.'),
      h('form', { class: 'search-row', onsubmit: e => { e.preventDefault(); state.postcode = pcInput.value.trim(); store.set('fe_postcode', state.postcode); load(); } }, pcInput, h('button', { class: 'btn', type: 'submit' }, 'Find food'))));
    const search = h('input', { type: 'search', placeholder: 'Search restaurants or cuisines', 'aria-label': 'Search', oninput: e => { state.q = e.target.value.toLowerCase(); draw(); } });
    const sort = h('select', { 'aria-label': 'Sort', onchange: e => { state.sort = e.target.value; draw(); } },
      ...[['recommended', 'Recommended'], ['rating', 'Top rated'], ['fee', 'Lowest delivery fee'], ['min', 'Lowest minimum order']].map(([v, t]) => h('option', { value: v }, t)));
    const open = h('label', { class: 'switch small' }, h('input', { type: 'checkbox', onchange: e => { state.open = e.target.checked; draw(); } }), 'Open now only');
    const withOffers = h('label', { class: 'switch small' }, h('input', { type: 'checkbox', onchange: e => { state.offers = e.target.checked; draw(); } }), '🏷 With offers');
    function draw() {
      const cuisines = ['All', ...new Set(all.map(r => r.cuisine))];
      chips.replaceChildren(...cuisines.map(c => h('button', { class: 'chip' + (state.cuisine === c ? ' on' : ''), onclick: () => { state.cuisine = c; draw(); } }, c)));
      let rows = all.filter(r => (state.cuisine === 'All' || r.cuisine === state.cuisine) && (!state.open || r.openNow) && (!state.offers || r.offers.length) && (!state.q || (r.name + ' ' + r.cuisine + ' ' + r.category).toLowerCase().includes(state.q)));
      const s = state.sort;
      rows.sort((a, b) => (b.openNow - a.openNow) || ((b.sponsored ? 1 : 0) - (a.sponsored ? 1 : 0)) || (s === 'rating' ? (b.rating || 0) - (a.rating || 0) : s === 'fee' ? a.deliveryFee - b.deliveryFee : s === 'min' ? a.minimum - b.minimum : a.id - b.id));
      count.textContent = rows.length + (rows.length === 1 ? ' restaurant' : ' restaurants') + (state.postcode ? ' deliver to ' + state.postcode.toUpperCase() : ' available');
      list.replaceChildren(...(rows.length ? rows.map(card) : [h('div', { class: 'empty', style: 'grid-column:1/-1' }, all.length ? 'No restaurants match your filters.' : 'No restaurants here yet. Check back soon!')]));
    }
    async function load() {
      list.replaceChildren(loading());
      try { all = await api('api/restaurants' + (state.postcode ? '?postcode=' + encodeURIComponent(state.postcode) : '')); draw(); }
      catch (e) { list.replaceChildren(errBox(e.message)); }
    }
    setView(hero, h('div', { class: 'wrap' }, h('div', { class: 'filters' }, search, sort, open, withOffers), chips, count, list));
    load();
  }
  function card(r) {
    const initial = (r.name || '?').trim().charAt(0).toUpperCase();
    return h('a', { class: 'rcard' + (r.openNow ? '' : ' is-closed'), href: '#/restaurant/' + r.id },
      h('div', { class: 'rimg', style: r.image ? `background-image:url('${r.image}')` : '' }, r.image ? '' : initial, r.sponsored ? h('span', { class: 'sponsored', style: 'position:absolute;top:8px;left:8px' }, 'Sponsored') : null),
      h('div', { class: 'rbody' }, h('h3', null, r.name), h('div', { class: 'muted small' }, r.cuisine + (r.category && r.category !== 'Other' ? ' · ' + r.category : '')),
        h('div', { class: 'meta' }, stars(r.rating, r.reviews), h('span', null, '⏱ ' + r.time), r.service === 'Collection' ? h('span', null, 'Collection only') : h('span', null, r.deliveryFee ? money(r.deliveryFee) + ' delivery' : 'Free delivery'), r.minimum ? h('span', null, 'Min ' + money(r.minimum)) : null),
        r.offers.length ? h('div', { class: 'offers-strip', style: 'margin:8px 0 0' }, r.offers.slice(0, 2).map(o => h('span', { class: 'pill offer' }, '🏷 ' + o.label)), r.offers.length > 2 ? h('span', { class: 'muted small' }, '+' + (r.offers.length - 2) + ' more') : null) : null,
        h('div', { style: 'margin-top:8px' }, r.openNow ? h('span', { class: 'pill open' }, 'Open · ' + r.todayHours) : h('span', { class: 'pill closed' }, r.online ? (r.paused ? 'Paused for a short while' : 'Closed · ' + r.todayHours) : 'Not taking orders'))));
  }

  /* ---------- restaurant + cart + checkout ---------- */
  async function restaurantPage(id) {
    setView(loading());
    let r, profile = null;
    try {
      r = await api('api/restaurants/' + id + (store.get('fe_postcode', '') ? '?postcode=' + encodeURIComponent(store.get('fe_postcode', '')) : ''));
      if (token) { try { profile = (await api('api/customer/me', { token })).profile; } catch { token = ''; store.del('fe_ctoken'); renderNav(); } }
    } catch (e) { return setView(h('div', { class: 'wrap' }, errBox(e.message), h('a', { href: '#/' }, '← All restaurants'))); }
    let other = null;
    if (cart.restaurantId && cart.restaurantId !== r.id) other = cart;
    if (cart.restaurantId !== r.id) cart = { restaurantId: null, restaurantName: '', type: r.service === 'Collection' ? 'Collection' : 'Delivery', items: {} };
    const save = () => { store.set('fe_cart', (!cart.restaurantId && other) ? other : cart); renderNav(); };
    if (r.service === 'Collection') cart.type = 'Collection'; if (r.service === 'Delivery') cart.type = 'Delivery';
    const byId = new Map(r.menu.map(m => [m.id, m]));
    const priceOf = m => cart.type === 'Collection' && m.collectionPrice != null ? m.collectionPrice : m.price;
    const entryMid = (k, e) => e.mid || Number(k);
    const findVar = (m, name) => (m.variations || []).find(x => x.name === name);
    const findChoice = (m, o) => { const g = (m.optionGroups || []).find(x => x.name === o.group); return g && g.choices.find(x => x.name === o.choice); };
    const hasChoices = m => (m.variations || []).length > 0 || (m.optionGroups || []).length > 0;
    const varPrice = v => cart.type === 'Collection' && v.collectionPrice != null ? v.collectionPrice : v.price;
    const unitOf = (m, e) => { const v = e.variation ? findVar(m, e.variation) : null; let x = v ? varPrice(v) : priceOf(m); for (const o of e.options || []) { const c = findChoice(m, o); if (c) x += c.price; } return Math.round(x * 100) / 100; };
    const fromPrice = m => (m.variations || []).length ? Math.min(...m.variations.map(varPrice)) : priceOf(m);
    const validEntry = (m, e) => !!m && ((m.variations || []).length ? !!findVar(m, e.variation) : !e.variation) && (e.options || []).every(o => findChoice(m, o));
    for (const [k, e] of Object.entries(cart.items)) if (!validEntry(byId.get(entryMid(k, e)), e)) delete cart.items[k];
    save();
    const cartBox = h('aside', { class: 'cart', id: 'cart' });
    async function add(m) {
      if (!r.openNow && !canPreorder) return toast(r.online ? `${r.name} is closed right now (${r.todayHours}).` : `${r.name} is not taking orders right now.`, 'err');
      return openOptions(m);
    }
    async function startBasket() {
      if (other && !(await FE.confirm(`Your basket has items from ${other.restaurantName}. Start a new basket with ${r.name}?`, { ok: 'Start new basket' }))) return false;
      other = null; return true;
    }
    function addLine(m, sel, qty) {
      if (cart.restaurantId !== r.id) cart = { restaurantId: r.id, restaurantName: r.name, type: cart.type, items: {} };
      const opts = sel.options || [], sig = [String(m.id), ...(sel.variation || opts.length ? [sel.variation || '', ...opts.map(o => o.group + '=' + o.choice).sort()] : [])].join('|');
      const e = cart.items[sig] || { mid: m.id, name: m.name, qty: 0, variation: sel.variation || '', options: opts };
      if (e.qty + qty > 30) return toast('You can order up to 30 of the same item.', 'err');
      e.qty += qty; cart.items[sig] = e; save(); drawCart();
    }

    const slots = r.slots || [], canPreorder = r.online && !r.paused && slots.length > 0, canOrder = r.openNow || canPreorder;
    let step = 'basket', form = { name: profile?.name || '', phone: profile?.phone || '', address: profile?.address || '', postcode: profile?.postcode || store.get('fe_postcode', ''), notes: '', courier: '', pay: 'Cash', when: r.openNow ? 'asap' : 'later', slot: r.openNow ? '' : (slots[0]?.value || '') }, busy = false, err = '', promo = null, promoMsg = '', shownFee = 0;
    const r2 = n => Math.round(n * 100) / 100;
    function feeForPostcode(pc) {
      const n = String(pc || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), full = /^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/.exec(n), o = full ? full[1] : (/^[A-Z]{1,2}\d[A-Z\d]?$/.test(n) ? n : null), fees = r.areaFees || {};
      if (!o) return r.deliveryFee;
      const k = [o, o.replace(/\d.*$/, '')].find(x => fees[x] != null);
      return k ? Number(fees[k]) : r.deliveryFee;
    }

    function openPhotoZoom(photoUrl, title) {
      if (!photoUrl) return toast(title || 'No photo available', 'info');
      const z = h('div', { class: 'zoom-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title + ' photo zoom', onclick: () => closeZoom() });
      const closeBtn = h('button', { class: 'zoom-x', type: 'button', 'aria-label': 'Close zoom', onclick: e => { e.stopPropagation(); closeZoom(); } }, '×');
      const img = h('img', { src: photoUrl, alt: title, onclick: e => e.stopPropagation() });
      const closeZoom = () => { z.remove(); document.removeEventListener('keydown', onZoomKey); };
      const onZoomKey = e => { if (e.key === 'Escape') closeZoom(); };
      z.append(closeBtn, img);
      document.body.append(z);
      document.addEventListener('keydown', onZoomKey);
    }

    function openDirectOrder(m, sel, qty) {
      const unit = r2(unitOf(m, sel));
      const subtotal = r2(unit * qty);
      const d = {
        type: r.service === 'Collection' ? 'Collection' : (r.service === 'Delivery' ? 'Delivery' : cart.type),
        name: form.name || '', phone: form.phone || '', address: form.address || '',
        postcode: form.postcode || store.get('fe_postcode', ''), notes: form.notes || '', pay: form.pay || 'Cash', busy: false, err: ''
      };
      const overlay = h('div', { class: 'optmodal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Direct order - ' + m.name });
      const box = h('div', { class: 'optbox' }), body = h('div', { class: 'optbody' }), foot = h('div', { class: 'optfoot' });
      const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey); document.body.classList.remove('noscroll'); };
      const onKey = e => { if (e.key === 'Escape') close(); };
      overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
      const details = FE.lineDetails({ variation: sel.variation, options: sel.options });

      async function submitDirect(e) {
        e.preventDefault();
        if (d.busy) return;
        d.busy = true; d.err = ''; draw();
        const fee = d.type === 'Delivery' ? feeForPostcode(d.postcode) : 0;
        const bag = r.bagFee > 0 && (r.bagFeeFor === 'Any' || r.bagFeeFor === d.type) ? r.bagFee : 0;
        const total = r2(subtotal + fee + bag);
        try {
          const res = await api('api/orders', {
            method: 'POST', token,
            body: {
              restaurantId: r.id, orderType: d.type, customerName: d.name, phone: d.phone, address: d.address, postcode: d.postcode,
              notes: d.notes, paymentMethod: d.pay, scheduledFor: '', promoCode: '',
              items: [{ menuItemId: m.id, quantity: qty, variation: sel.variation || '', options: sel.options || [] }]
            }
          });
          const mine = store.get('fe_orders', {}); mine[res.orderId] = d.phone; store.set('fe_orders', mine);
          store.set('fe_new_order', res.orderId);
          if (d.postcode) store.set('fe_postcode', d.postcode);
          form.name = d.name; form.phone = d.phone; form.address = d.address; form.postcode = d.postcode; form.pay = d.pay;
          close();
          const targetHash = '#/order/' + res.orderId;
          if (typeof window.showOrderPopup === 'function') {
            window.showOrderPopup({ orderId: res.orderId, restaurantName: r.name, eta: r.time || '30–45 min', total: res.total ?? total, trackHref: targetHash });
          } else {
            location.hash = targetHash;
          }
        } catch (ex) { d.err = ex.message; d.busy = false; draw(); }
      }

      function draw() {
        const fee = d.type === 'Delivery' ? feeForPostcode(d.postcode) : 0;
        const bag = r.bagFee > 0 && (r.bagFeeFor === 'Any' || r.bagFeeFor === d.type) ? r.bagFee : 0;
        const total = r2(subtotal + fee + bag);
        const hero = h('div', { class: 'opthero' },
          m.photo ? h('img', { src: m.photo, alt: m.name, title: 'Click to zoom', onclick: () => openPhotoZoom(m.photo, m.name) }) : null,
          m.photo ? h('button', { class: 'zoom-btn', type: 'button', 'aria-label': 'Zoom photo', onclick: () => openPhotoZoom(m.photo, m.name) }, '🔍') : null,
          h('button', { class: 'optx', type: 'button', 'aria-label': 'Close', onclick: close }, '×')
        );
        const summary = h('div', { class: 'optmeta' },
          h('h2', null, 'Direct Order · ' + m.name),
          h('div', { class: 'muted small' }, `${qty} × ${money(unit)}` + (details ? ' · ' + details : '')),
          h('div', { class: 'optprice', style: 'margin-top:6px' }, 'Total: ' + money(total))
        );
        const formEl = h('form', { id: 'directOrderForm', class: 'optsec', onsubmit: submitDirect },
          r.service === 'Both' ? h('div', { class: 'mode', style: 'margin-bottom:10px' },
            ['Delivery', 'Collection'].map(tp => h('button', { type: 'button', class: d.type === tp ? 'on' : '', onclick: () => { d.type = tp; draw(); } }, tp))
          ) : null,
          h('label', { class: 'f' }, 'Full name', h('input', { required: true, value: d.name, oninput: ev => { d.name = ev.target.value; } })),
          h('label', { class: 'f' }, 'Phone number', h('input', { required: true, type: 'tel', value: d.phone, oninput: ev => { d.phone = ev.target.value; } })),
          d.type === 'Delivery' ? h('label', { class: 'f' }, 'Address', h('input', { required: true, value: d.address, oninput: ev => { d.address = ev.target.value; } })) : null,
          d.type === 'Delivery' ? h('label', { class: 'f' }, 'Postcode', h('input', { required: true, value: d.postcode, oninput: ev => { d.postcode = ev.target.value; } })) : null,
          h('label', { class: 'f' }, 'Payment', h('select', { value: d.pay, onchange: ev => { d.pay = ev.target.value; } }, h('option', { value: 'Cash' }, 'Cash'), h('option', { value: 'Card' }, 'Card'))),
          h('label', { class: 'f' }, 'Notes (optional)', h('textarea', { rows: 2, oninput: ev => { d.notes = ev.target.value; } }, d.notes)),
          d.err ? errBox(d.err) : null
        );
        body.replaceChildren(hero, summary, formEl);
        foot.replaceChildren(
          h('button', { class: 'btn secondary', type: 'button', onclick: close }, 'Back'),
          h('button', { class: 'btn', type: 'submit', form: 'directOrderForm', disabled: d.busy }, d.busy ? 'Placing…' : ('Order now · ' + money(total)))
        );
      }
      box.append(body, foot); overlay.append(box); document.body.append(overlay); document.body.classList.add('noscroll'); document.addEventListener('keydown', onKey); draw();
    }

    async function openOptions(m) {
      const sel = { variation: '', picks: {} }, state = { qty: 1 };
      (m.optionGroups || []).forEach(g => { sel.picks[g.name] = []; });
      const overlay = h('div', { class: 'optmodal', role: 'dialog', 'aria-modal': 'true', 'aria-label': m.name });
      const box = h('div', { class: 'optbox' }), body = h('div', { class: 'optbody' }), foot = h('div', { class: 'optfoot' });
      const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey); document.body.classList.remove('noscroll'); };
      const onKey = e => { if (e.key === 'Escape') close(); };
      overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
      const entry = () => ({ variation: sel.variation, options: (m.optionGroups || []).flatMap(g => sel.picks[g.name].map(c => ({ group: g.name, choice: c }))) });
      const missing = () => {
        if ((m.variations || []).length && !sel.variation) return 'Choose a size';
        const g = (m.optionGroups || []).find(x => x.required && !sel.picks[x.name].length);
        return g ? 'Choose ' + g.name : '';
      };

      function draw() {
        const sc = body.scrollTop;
        const hero = h('div', { class: 'opthero' },
          m.photo ? h('img', { src: m.photo, alt: m.name, title: 'Click to zoom', onclick: () => openPhotoZoom(m.photo, m.name) }) : null,
          m.photo ? h('button', { class: 'zoom-btn', type: 'button', 'aria-label': 'Zoom photo', onclick: () => openPhotoZoom(m.photo, m.name) }, '🔍') : null,
          h('button', { class: 'optx', type: 'button', 'aria-label': 'Close', onclick: close }, '×')
        );
        const meta = h('div', { class: 'optmeta' },
          h('h2', null, m.name),
          h('div', { class: 'optprice' }, (m.variations || []).length ? 'From ' + money(fromPrice(m)) : money(priceOf(m))),
          m.description ? h('p', { class: 'muted small', style: 'margin:4px 0 0;white-space:pre-line' }, m.description) : null,
          m.allergens ? h('div', { class: 'allergen', style: 'margin-top:6px' }, '⚠ Allergens: ' + m.allergens) : null
        );
        const sections = [];
        if ((m.variations || []).length) {
          sections.push(h('section', { class: 'optsec' },
            h('div', { class: 'opthead' }, h('b', null, 'Choose a size'), h('span', { class: 'req' }, '1 required')),
            m.variations.map(v => h('label', { class: 'optrow' },
              h('input', { type: 'radio', name: 'variation', checked: sel.variation === v.name, onchange: () => { sel.variation = v.name; draw(); } }),
              h('span', { class: 'on' }, v.name), h('span', { class: 'op' }, money(varPrice(v)))
            ))
          ));
        }
        (m.optionGroups || []).forEach(g => {
          const picked = sel.picks[g.name], single = g.max === 1;
          sections.push(h('section', { class: 'optsec' },
            h('div', { class: 'opthead' }, h('b', null, g.name), h('span', { class: g.required ? 'req' : 'opt' }, g.required ? (single ? '1 required' : 'Required') : 'Optional')),
            h('div', { class: 'muted small' }, single ? 'Choose 1' : 'Choose up to ' + g.max),
            g.choices.map(c => {
              const on = picked.includes(c.name), full = !single && !on && picked.length >= g.max;
              return h('label', { class: 'optrow' + (full ? ' dis' : '') },
                h('input', {
                  type: single ? 'radio' : 'checkbox', name: 'g_' + g.name, checked: on, disabled: full,
                  onclick: single ? (() => { if (on && !g.required) sel.picks[g.name] = []; else sel.picks[g.name] = [c.name]; draw(); }) : undefined,
                  onchange: single ? undefined : (e => { sel.picks[g.name] = e.target.checked ? [...picked, c.name] : picked.filter(x => x !== c.name); draw(); })
                }),
                h('span', { class: 'on' }, c.name), h('span', { class: 'op' }, c.price > 0 ? '+' + money(c.price) : '')
              );
            })
          ));
        });
        body.replaceChildren(hero, meta, ...sections);
        body.scrollTop = sc;
        const miss = missing(), total = r2(unitOf(m, entry()) * state.qty);
        const cantAdd = !!miss || ((m.variations || []).length > 0 && !sel.variation);
        foot.replaceChildren(
          h('div', { class: 'qty' },
            h('button', { type: 'button', 'aria-label': 'One less', disabled: state.qty <= 1, onclick: () => { state.qty--; draw(); } }, '−'),
            h('b', null, state.qty),
            h('button', { type: 'button', 'aria-label': 'One more', disabled: state.qty >= 30, onclick: () => { state.qty++; draw(); } }, '+')
          ),
          h('button', { class: 'btn secondary', type: 'button', disabled: cantAdd, onclick: async () => { if (!(await startBasket())) return; addLine(m, entry(), state.qty); close(); } }, miss || ('Basket ' + money(total))),
          h('button', { class: 'btn', type: 'button', disabled: cantAdd, onclick: () => { const chosen = entry(), q = state.qty; close(); openDirectOrder(m, chosen, q); } }, 'Order now')
        );
      }
      box.append(body, foot); overlay.append(box); document.body.append(overlay); document.body.classList.add('noscroll'); document.addEventListener('keydown', onKey); draw();
    }

    function change(mid, d) { const e = cart.items[mid]; if (!e) return; e.qty += d; if (e.qty <= 0) delete cart.items[mid]; if (!Object.keys(cart.items).length) { cart.restaurantId = null; if (step === 'checkout') { step = 'basket'; drawLeft(); } } save(); drawCart(); }
    function pickOffer(subtotal, fee) {
      let best = null;
      for (const o of r.offers) {
        if (o.orderType !== 'Any' && o.orderType !== cart.type) continue;
        if (subtotal < o.minOrder) continue;
        let discount = 0, free = false, benefit = 0;
        if (o.kind === 'percent') benefit = discount = r2(Math.min(subtotal * o.value / 100, subtotal));
        else if (o.kind === 'amount') benefit = discount = r2(Math.min(o.value, subtotal));
        else if (cart.type === 'Delivery' && fee > 0) { free = true; benefit = fee; } else continue;
        if (benefit > 0 && (!best || benefit > best.benefit)) best = { label: o.label, discount, free, benefit };
      }
      return best;
    }
    function nextOffer(subtotal) {
      return r.offers.filter(o => (o.orderType === 'Any' || o.orderType === cart.type) && o.minOrder > subtotal && (o.kind !== 'free_delivery' || (cart.type === 'Delivery' && r.deliveryFee > 0))).sort((a, b) => a.minOrder - b.minOrder)[0] || null;
    }
    function totals() {
      const subtotal = r2(Object.entries(cart.items).reduce((s, [k, e]) => s + unitOf(byId.get(entryMid(k, e)), e) * e.qty, 0)), fee0 = cart.type === 'Delivery' ? feeForPostcode(form.postcode) : 0;
      const offer = pickOffer(subtotal, fee0), offerDiscount = offer ? offer.discount : 0, fee = offer && offer.free ? 0 : fee0, after = r2(subtotal - offerDiscount);
      let discount = 0;
      if (promo && after >= promo.minOrder) { const raw = promo.kind === 'percent' ? after * promo.value / 100 : promo.value; discount = r2(Math.min(raw, after)); }
      const bag = r.bagFee > 0 && (r.bagFeeFor === 'Any' || r.bagFeeFor === cart.type) ? r.bagFee : 0;
      return { subtotal, fee, offer, offerDiscount, after, discount, bag, total: r2(after - discount + fee + bag) };
    }
    const ICONS = {
      scooter: '<svg viewBox="0 0 32 32" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="23" r="3.2"/><circle cx="25" cy="23" r="3.2"/><path d="M10.2 23h11.6M21 23l-2-9h-5M21.5 8h3.5l1.5 6M5 18h12"/></svg>',
      bag: '<svg viewBox="0 0 32 32" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5-6h12l5 6M5 12h22v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/><path d="M12 17v3M20 17v3"/></svg>',
      basket: '<svg viewBox="0 0 48 48" width="52" height="52" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 6l-6 14M32 6l6 14M4 20h40l-4 20a3 3 0 0 1-3 2.4H11a3 3 0 0 1-3-2.4z"/><path d="M16 27v8M24 27v8M32 27v8"/></svg>'
    };
    const icon = k => { const el = h('span', { class: 'ico', 'aria-hidden': 'true' }); el.innerHTML = ICONS[k]; return el; };
    const collectionTime = () => { const m = String(r.time || '').match(/\d+/); return m ? m[0] + ' min' : 'Ready soon'; };
    const range = a => { const lo = Math.min(...a), hi = Math.max(...a); return lo === hi ? money(lo) : money(lo) + '–' + money(hi); };
    function feeSummary() {
      const parts = [];
      if (cart.type === 'Delivery') parts.push('Delivery ' + range([Number(r.deliveryFee) || 0, ...Object.values(r.areaFees || {}).map(Number).filter(Number.isFinite)]));
      if (r.bagFee > 0 && (r.bagFeeFor === 'Any' || r.bagFeeFor === cart.type)) parts.push('Bag ' + money(r.bagFee));
      const paid = parts.some(x => !/ £0\.00$/.test(x));
      return h('div', { class: 'fee-sum' },
        h('div', null, r.minimum > 0 ? 'Min. order ' + money(r.minimum) : 'No minimum order'),
        parts.length ? h('div', null, h('u', null, 'Fees:'), ' ', parts.join(' • ')) : h('div', null, 'No extra fees'),
        paid ? h('div', { class: 'fine' }, 'Fees apply, add to basket to see total price') : null);
    }
    function drawCart() {
      const entries = Object.entries(cart.items).filter(([k, e]) => byId.has(entryMid(k, e))), t = totals(), nodes = [h('h3', { class: 'cart-title' }, step === 'checkout' ? 'Your order' : 'Basket')]; shownFee = t.fee;
      const modes = r.service === 'Collection' ? ['Collection'] : r.service === 'Delivery' ? ['Delivery'] : ['Delivery', 'Collection'];
      nodes.push(h('div', { class: 'mode' + (modes.length === 1 ? ' single' : '') }, modes.map(x => h('button', { type: 'button', class: cart.type === x ? 'on' : '', 'aria-pressed': cart.type === x ? 'true' : 'false', disabled: modes.length === 1, onclick: () => { cart.type = x; save(); drawCart(); if (step === 'checkout') drawLeft(); else drawMenu(); } },
        icon(x === 'Delivery' ? 'scooter' : 'bag'), h('span', { class: 'mt' }, h('b', null, x), h('small', null, x === 'Delivery' ? (r.time || '') : collectionTime()))))));
      if (!entries.length) { nodes.push(h('div', { class: 'cart-empty' }, icon('basket'), h('h4', null, 'Fill your basket'), h('p', null, 'Your basket is empty')), feeSummary()); cartBox.replaceChildren(...nodes); return; }
      entries.forEach(([k, e]) => { const m = byId.get(entryMid(k, e)), det = FE.lineDetails(e); nodes.push(h('div', { class: 'line' }, h('div', { class: 'nm' }, h('div', null, e.name), det ? h('div', { class: 'muted small' }, det) : null, h('div', { class: 'muted small' }, money(unitOf(m, e)))),
        h('div', { class: 'qty' }, h('button', { 'aria-label': 'Remove one ' + e.name, onclick: () => change(k, -1) }, '−'), h('b', null, e.qty), h('button', { 'aria-label': 'Add one ' + e.name, onclick: () => change(k, 1) }, '+')), h('b', null, money(unitOf(m, e) * e.qty)))); });
      const nx = nextOffer(t.subtotal); if (nx) nodes.push(h('div', { class: 'alert ok' }, `🏷 Spend ${money(nx.minOrder - t.subtotal)} more to get: ${nx.label}`));
      nodes.push(promoRow(t));
      nodes.push(h('div', { class: 'totals' }, h('div', null, h('span', null, 'Subtotal'), h('span', null, money(t.subtotal))), t.offer && t.offerDiscount ? h('div', null, h('span', null, 'Offer: ' + t.offer.label), h('span', null, '−' + money(t.offerDiscount))) : null, t.offer && t.offer.free ? h('div', null, h('span', null, 'Offer: ' + t.offer.label), h('span', null, 'Applied')) : null, t.discount ? h('div', null, h('span', null, 'Promo ' + promo.code), h('span', null, '−' + money(t.discount))) : null, cart.type === 'Delivery' ? h('div', null, h('span', null, 'Delivery fee'), h('span', null, t.fee ? money(t.fee) : 'Free')) : null, t.bag ? h('div', null, h('span', null, 'Bag fee'), h('span', null, money(t.bag))) : null, h('div', { class: 'grand' }, h('span', null, 'Total'), h('span', null, money(t.total)))));
      if (r.minimum && t.subtotal < r.minimum) nodes.push(h('div', { class: 'alert info' }, `Add ${money(r.minimum - t.subtotal)} more to reach the ${money(r.minimum)} minimum.`));
      if (step === 'basket') nodes.push(h('button', { class: 'btn block', style: 'margin-top:10px', disabled: !canOrder || (r.minimum && t.subtotal < r.minimum), onclick: () => { step = 'checkout'; err = ''; drawCart(); drawLeft(); window.scrollTo(0, 0); } }, canOrder ? 'Go to checkout' : 'Restaurant closed'));
      else nodes.push(err ? errBox(err) : null, h('button', { class: 'btn block', type: 'submit', form: 'checkoutForm', style: 'margin-top:10px', disabled: busy }, busy ? 'Placing order…' : `Place order · ${money(t.total)}`),
        h('button', { class: 'btn secondary block', type: 'button', style: 'margin-top:8px', onclick: () => { step = 'basket'; err = ''; drawCart(); drawLeft(); } }, 'Back to menu'), h('p', { class: 'muted small', style: 'text-align:center' }, 'By placing your order you agree to pay the restaurant as chosen.'));
      cartBox.replaceChildren(...nodes.filter(Boolean));
    }
    function promoRow(t) {
      if (promo) return h('div', { class: 'alert info', style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap' }, h('span', null, '🏷 ' + promo.code + ' · ' + promo.label + (t.discount ? '' : ` (add ${money(promo.minOrder - t.after)} more to use it)`)), h('button', { class: 'btn secondary small', type: 'button', onclick: () => { promo = null; promoMsg = ''; drawCart(); } }, 'Remove'));
      const inp = h('input', { class: 'in', placeholder: 'Promo code', maxlength: 30, 'aria-label': 'Promo code', style: 'margin:0;flex:1' });
      return h('div', null, h('form', { style: 'display:flex;gap:6px;margin-top:10px', onsubmit: async e => { e.preventDefault(); if (!inp.value.trim()) return; try { const p = await api('api/promo/check', { method: 'POST', body: { restaurantId: r.id, code: inp.value, subtotal: t.after } }); promo = { code: p.code, kind: p.kind, value: p.value, minOrder: p.minOrder, label: p.label }; promoMsg = ''; } catch (ex) { promoMsg = ex.message; } drawCart(); } }, inp, h('button', { class: 'btn secondary small', type: 'submit' }, 'Apply')), promoMsg ? h('div', { class: 'alert err small' }, promoMsg) : null);
    }
    const fmtSlot = iso => new Date(iso).toLocaleString('en-GB', { timeZone: 'Europe/London', weekday: 'short', hour: '2-digit', minute: '2-digit' });
    async function placeOrder(e) {
      e.preventDefault(); if (busy) return;
      if (form.when === 'later' && !form.slot) { err = 'Choose a time for your order.'; drawCart(); return; }
      busy = true; err = ''; drawCart();
      const notes = [form.notes.trim(), cart.type === 'Delivery' && form.courier.trim() ? 'Courier: ' + form.courier.trim() : ''].filter(Boolean).join(' | ').slice(0, 300);
      const t = totals();
      try {
        const res = await api('api/orders', { method: 'POST', token, body: { restaurantId: r.id, orderType: cart.type, customerName: form.name, phone: form.phone, address: form.address, postcode: form.postcode, notes, paymentMethod: form.pay, scheduledFor: form.when === 'later' ? form.slot : '', promoCode: (promo && t.discount > 0) ? promo.code : '', items: Object.entries(cart.items).map(([k, e]) => ({ menuItemId: entryMid(k, e), quantity: e.qty, variation: e.variation || '', options: e.options || [] })) } });
        const mine = store.get('fe_orders', {}); mine[res.orderId] = form.phone; store.set('fe_orders', mine); store.set('fe_new_order', res.orderId);
        if (form.postcode) store.set('fe_postcode', form.postcode);
        cart = { restaurantId: null, restaurantName: '', type: cart.type, items: {} }; save();
        busy = false;
        const targetHash = '#/order/' + res.orderId;
        if (typeof window.showOrderPopup === 'function') {
          window.showOrderPopup({ orderId: res.orderId, restaurantName: r.name, eta: form.when === 'later' && form.slot ? fmtSlot(form.slot) : (r.time || '30–45 min'), total: res.total ?? t.total, trackHref: targetHash });
        } else {
          location.hash = targetHash;
        }
      } catch (ex) { err = ex.message; busy = false; drawCart(); }
    }
    function checkoutPage() {
      const delivery = cart.type === 'Delivery';
      const inp = (key, label, attrs = {}) => h('label', { class: 'f' }, label, h('input', { value: form[key], oninput: e => { form[key] = e.target.value; }, ...attrs }));
      const choice = (name, value, checked, title, sub, onpick, disabled) => h('label', { class: 'choice' + (checked ? ' on' : '') + (disabled ? ' dis' : '') }, h('input', { type: 'radio', name, checked, disabled, onchange: onpick }), h('div', null, h('b', null, title), sub ? h('div', { class: 'muted small' }, sub) : null));
      const section = (n, title, ...kids) => h('section', { class: 'panel cosec' }, h('h2', { class: 'cotitle' }, h('span', { class: 'conum' }, n), title), ...kids);
      const days = ['Today', 'Tomorrow'].map(d => ({ d, list: slots.filter(x => x.day === d) })).filter(x => x.list.length);
      const sel = h('select', { class: 'in', 'aria-label': 'Choose a time', onchange: e => { form.slot = e.target.value; } }, h('option', { value: '' }, 'Choose a time…'),
        days.map(x => h('optgroup', { label: x.d }, x.list.map(sl => h('option', { value: sl.value, selected: form.slot === sl.value }, sl.label)))));
      const timeBox = h('div');
      const drawTime = () => timeBox.replaceChildren(...[
        choice('when', 'asap', form.when === 'asap', 'As soon as possible', r.openNow ? 'Estimated ' + r.time : 'Not available: the restaurant is closed right now', () => { form.when = 'asap'; drawTime(); }, !r.openNow),
        canPreorder ? choice('when', 'later', form.when === 'later', delivery ? 'Choose a delivery time' : 'Choose a collection time', 'Pre-order for later today or tomorrow', () => { form.when = 'later'; if (!form.slot && slots[0]) form.slot = slots[0].value; sel.value = form.slot; drawTime(); }) : null,
        form.when === 'later' ? h('div', { style: 'margin:6px 0 0 4px' }, sel) : null].filter(Boolean));
      drawTime(); if (form.slot) sel.value = form.slot;
      const payBox = h('div'), drawPay = () => payBox.replaceChildren(
        choice('pay', 'Cash', form.pay === 'Cash', '💷 Cash', 'Pay the ' + (delivery ? 'courier' : 'restaurant') + ' in cash when you ' + (delivery ? 'receive' : 'collect') + ' your order', () => { form.pay = 'Cash'; drawPay(); }),
        choice('pay', 'Card', form.pay === 'Card', '💳 Card', 'Pay by card machine when you ' + (delivery ? 'receive' : 'collect') + ' your order', () => { form.pay = 'Card'; drawPay(); }),
        h('p', { class: 'muted small', style: 'margin:8px 0 0' }, 'You pay the restaurant directly. No online payment is taken.'));
      drawPay();
      return h('form', { id: 'checkoutForm', class: 'checkout', onsubmit: placeOrder },
        h('a', { href: '#', class: 'small', onclick: e => { e.preventDefault(); step = 'basket'; err = ''; drawCart(); drawLeft(); } }, '← Back to ' + r.name), h('h1', { style: 'margin:6px 0 14px' }, 'Checkout'),
        section(1, 'Your details', h('div', { class: 'row2' }, inp('name', 'Full name', { required: true, maxlength: 100, autocomplete: 'name' }), inp('phone', 'Phone number', { required: true, type: 'tel', maxlength: 20, autocomplete: 'tel' })),
          !token ? h('p', { class: 'muted small', style: 'margin:8px 0 0' }, h('a', { href: '#/account' }, 'Sign in'), ' to fill this in automatically next time and see your order history.') : null),
        section(2, delivery ? 'Delivery address' : 'Collection', delivery ? [inp('address', 'Street address and house number', { required: true, maxlength: 240, autocomplete: 'street-address' }), inp('postcode', 'Postcode', { required: true, maxlength: 10, autocomplete: 'postal-code', onchange: () => { if (totals().fee !== shownFee) drawCart(); } }),
          inp('courier', 'Instructions for the courier (optional)', { maxlength: 120, placeholder: 'e.g. Ring the bell twice, leave at the door' })] : h('div', null, h('b', null, r.name), h('div', { class: 'muted' }, r.address || 'Collect from the restaurant'), h('div', { class: 'muted small' }, 'Show your order number when you arrive.'))),
        section(3, delivery ? 'Delivery time' : 'Collection time', timeBox),
        section(4, 'Payment', payBox),
        section(5, 'Order notes', h('label', { class: 'f' }, 'Anything the restaurant should know? Allergies, extra napkins… (optional)', h('textarea', { rows: 3, maxlength: 250, oninput: e => { form.notes = e.target.value; } }, form.notes))));
    }
    const leftCol = h('div');
    function drawLeft() {
      head.hidden = step === 'checkout';
      leftCol.replaceChildren(...(step === 'checkout' ? [checkoutPage()] : [noDeliver, closedNote, menuBox, r.takesBookings ? bookingPanel(r, profile) : null, info, reviews].filter(Boolean)));
    }
    const menuBox = h('div');
    let menuQuery = '';
    let activeCat = 'Highlights';

    function drawMenu() {
      const q = menuQuery.trim().toLowerCase();
      const filteredMenu = q
        ? r.menu.filter(m => (m.name + ' ' + (m.description || '') + ' ' + (m.category || '')).toLowerCase().includes(q))
        : r.menu;

      const cats = r.categories.filter(c => filteredMenu.some(m => m.category === c));
      const pills = ['Highlights', ...cats];

      const validOffers = (r.offers || []).filter(o => o && o.label);
      const promoRow = validOffers.length
        ? h('div', { class: 'fe-promo-row' }, validOffers.map(o => h('div', { class: 'fe-promo-card' }, '🏷 ' + o.label)))
        : null;

      const searchEl = h('div', { class: 'fe-search-box' },
        h('input', {
          type: 'search',
          placeholder: `Search in ${r.name}`,
          value: menuQuery,
          'aria-label': `Search in ${r.name}`,
          oninput: e => { menuQuery = e.target.value; drawMenu(); }
        })
      );

      const nav = h('nav', { class: 'catnav' }, pills.map(c =>
        h('a', {
          href: '#',
          class: activeCat === c ? 'on' : '',
          onclick: e => {
            e.preventDefault();
            activeCat = c;
            drawMenu();
            const targetId = c === 'Highlights' ? 'sec-highlights' : 'cat-' + c.replace(/\W/g, '_');
            document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
          }
        }, c)
      ));

      const highlights = filteredMenu.slice(0, 6);
      const hlSec = highlights.length ? h('section', { class: 'menu-sec', id: 'sec-highlights' },
        h('h2', null, 'Highlights'),
        h('div', { class: 'fe-highlights-grid' }, highlights.map(m =>
          h('div', { class: 'fe-hl-card', onclick: () => canOrder && add(m) },
            m.photo ? h('img', { src: m.photo, alt: m.name, loading: 'lazy' }) : null,
            h('div', { class: 'fe-hl-meta' },
              h('div', { class: 'fe-hl-cat' }, m.category || ''),
              h('div', { class: 'fe-hl-title' }, m.name),
              h('div', { class: 'fe-hl-price' }, (m.variations || []).length ? 'From ' + money(fromPrice(m)) : money(priceOf(m)))
            ),
            h('span', { class: 'fe-hl-plus', 'aria-hidden': 'true' }, '+')
          )
        ))
      ) : null;

      const catSecs = cats.map(c => h('section', { class: 'menu-sec', id: 'cat-' + c.replace(/\W/g, '_') },
        h('h2', null, c),
        h('div', { class: 'fe-sec-grid' }, filteredMenu.filter(m => m.category === c).map(m =>
          h('div', { class: 'item', onclick: () => canOrder && add(m) },
            h('div', { class: 'info' },
              h('div', { class: 'item-top' },
                h('h3', { style: 'margin:0' }, m.name),
                h('div', { class: 'item-actions' },
                  h('button', {
                    type: 'button',
                    class: 'info-btn',
                    'aria-label': 'More info about ' + m.name,
                    onclick: e => {
                      e.stopPropagation();
                      if (m.photo) openPhotoZoom(m.photo, m.name);
                      else if (m.description) toast(m.description, 'info');
                      else openOptions(m);
                    }
                  }, 'ⓘ'),
                  h('span', { class: 'plus-btn', 'aria-hidden': 'true' }, '+')
                )
              ),
              m.description ? h('p', null, m.description) : null,
              m.allergens ? h('div', { class: 'allergen' }, '⚠ Allergens: ' + m.allergens) : null,
              h('div', { class: 'price' }, (m.variations || []).length ? 'From ' + money(fromPrice(m)) : money(priceOf(m)), !(m.variations || []).length && cart.type === 'Collection' && m.collectionPrice != null ? h('span', { class: 'muted small' }, ' (collection price)') : null),
              hasChoices(m) ? h('div', { class: 'muted small' }, 'Choose size / options') : null
            ),
            m.photo ? h('img', { src: m.photo, alt: m.name, loading: 'lazy' }) : null
          )
        ))
      ));

      const menuChildren = [promoRow, searchEl, pills.length ? nav : null, hlSec].filter(Boolean);
      menuBox.replaceChildren(
        ...menuChildren,
        ...(catSecs.length ? catSecs : [h('div', { class: 'empty' }, r.menu.length ? 'No items match your search.' : 'This menu is empty right now.')])
      );
    }

    const noDeliver = r.deliversHere === false && r.service !== 'Collection' ? h('div', { class: 'alert err' }, 'This restaurant does not deliver to ' + store.get('fe_postcode', '').toUpperCase() + '. Collection may still be available.') : null;
    const closedNote = r.paused ? h('div', { class: 'alert err' }, 'This restaurant has paused new orders for a short while. Please try again soon.') : !r.online ? h('div', { class: 'alert err' }, 'This restaurant is not taking orders right now.') : !r.openNow ? (canPreorder ? h('div', { class: 'alert info' }, `Closed right now (today: ${r.todayHours}). You can still pre-order: add your food and choose a time at checkout.`) : h('div', { class: 'alert err' }, `Closed right now. Today's hours: ${r.todayHours}. You can browse the menu, but ordering is paused.`)) : null;
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const info = h('div', { class: 'panel' }, h('h2', null, 'Info'), r.address ? h('p', null, '📍 ' + r.address) : null, r.phone ? h('p', null, '📞 ' + r.phone) : null, r.deliveryAreas ? h('p', { class: 'small muted' }, 'Delivers to: ' + r.deliveryAreas) : null,
      h('div', { class: 'small' }, r.openingHours.map((d, i) => h('div', null, h('b', null, dayNames[i] + ' '), d.closed ? 'Closed' : d.open + '–' + d.close))));
    const reviews = h('div', { class: 'panel' }, h('h2', null, 'Reviews ', stars(r.rating, r.reviews)), r.reviewList.length ? r.reviewList.map(v => h('div', { class: 'review' }, h('div', null, h('b', null, v.customerName), ' ', h('span', { class: 'rating' }, '★'.repeat(v.rating)), ' ', h('span', { class: 'muted small' }, dateTime(v.createdAt))), v.comment ? h('p', { style: 'margin:4px 0' }, v.comment) : null, (v.tags || []).length ? h('div', { class: 'rtags' }, v.tags.map(t => FE.tagChip(t))) : null, v.reply ? h('div', { class: 'reply' }, h('b', null, 'Restaurant reply: '), v.reply) : null)) : h('p', { class: 'muted' }, 'No reviews yet. Order and be the first!'));
    const feeParts = [];
    if (r.service !== 'Collection') feeParts.push('Delivery ' + range([Number(r.deliveryFee) || 0, ...Object.values(r.areaFees || {}).map(Number).filter(Number.isFinite)]));
    if (r.bagFee > 0) feeParts.push('Bag ' + money(r.bagFee));
    const head = h('div', { class: 'rhead' }, h('div', { class: 'cover', style: r.image ? `background-image:url('${r.image}')` : '' }), h('div', { class: 'wrap' }, h('a', { href: '#/', class: 'small' }, '← All restaurants'), h('h1', { style: 'margin:6px 0' }, r.name),
      h('div', { class: 'muted' }, r.cuisine + (r.description ? ' · ' + r.description : '')), h('div', { class: 'meta' }, stars(r.rating, r.reviews), h('span', null, '⏱ ' + r.time), r.minimum ? h('span', null, 'Min order ' + money(r.minimum)) : null, r.service !== 'Collection' ? h('span', null, r.deliveryFee ? money(r.deliveryFee) + ' delivery' : 'Free delivery') : null, r.openNow ? h('span', { class: 'pill open' }, 'Open · ' + r.todayHours) : h('span', { class: 'pill closed' }, 'Closed')),
      feeParts.length ? h('div', { class: 'fe-fees-strip' }, h('u', null, 'Fees:'), ' ', feeParts.join(' • '), ' • Fees apply, add to basket to see total price') : null));
    setView(head, h('div', { class: 'wrap layout' }, leftCol, cartBox),
      h('a', { class: 'btn fab', href: '#', onclick: e => { e.preventDefault(); cartBox.scrollIntoView({ behavior: 'smooth' }); } }, '🛒 View basket'));
    drawMenu(); drawCart(); drawLeft();
  }

  /* ---------- table booking ---------- */
  function bookingPanel(r, profile) {
    const box = h('div', { class: 'panel' }), today = new Date().toLocaleDateString('en-CA'), max = new Date(Date.now() + 60 * 864e5).toLocaleDateString('en-CA');
    let f = { customerName: profile?.name || '', phone: profile?.phone || '', partySize: '2', date: '', time: '19:00', notes: '' }, busy = false, msg = '';
    function showStatus(id, phone, initial) {
      const out = h('div');
      async function refresh(first) {
        try { draw(await api('api/reservations/' + id + '?phone=' + encodeURIComponent(phone), { token })); }
        catch (ex) { if (first) { store.del('fe_lastbooking_' + r.id); drawForm(); } else out.replaceChildren(errBox(ex.message)); }
      }
      function draw(x) {
        const cls = x.status === 'Confirmed' ? 'open' : (['Declined', 'Cancelled', 'No-show'].includes(x.status) ? 'closed' : 'warn');
        out.replaceChildren(h('h2', null, 'Table booking ' + x.id), h('p', null, h('span', { class: 'pill ' + cls }, x.status), ' ', `${x.partySize} ${x.partySize === 1 ? 'guest' : 'guests'} · ${x.date} at ${x.time}`),
          x.status === 'Pending' ? h('div', { class: 'alert info' }, 'Waiting for ' + r.name + ' to confirm. Check back soon' + (r.phone ? ' or call ' + r.phone : '') + '.') : null,
          h('div', { class: 'actions' }, h('button', { class: 'btn secondary small', onclick: () => refresh(false) }, 'Refresh status'),
            ['Pending', 'Confirmed'].includes(x.status) ? h('button', { class: 'btn danger small', onclick: async () => { if (!(await FE.confirm('Cancel this booking?', { ok: 'Cancel booking', cancel: 'Keep booking', danger: true }))) return; try { await api('api/reservations/' + id + '/cancel', { method: 'POST', token, body: { phone } }); refresh(false); } catch (ex) { toast(ex.message, 'err'); } } }, 'Cancel booking') : null,
            h('button', { class: 'btn secondary small', onclick: () => { store.del('fe_lastbooking_' + r.id); drawForm(); } }, 'Make another booking')));
      }
      box.replaceChildren(out); refresh(initial);
    }
    function drawForm() {
      const inp = (k, label, attrs = {}) => h('label', { class: 'f' }, label, h('input', { value: f[k], oninput: e => { f[k] = e.target.value; }, ...attrs }));
      box.replaceChildren(h('h2', null, 'Book a table'), h('p', { class: 'muted small' }, `Request a table at ${r.name}. The restaurant will confirm your booking.`),
        h('form', { onsubmit: async e => { e.preventDefault(); if (busy) return; busy = true; msg = ''; drawForm();
          try { const res = await api('api/reservations', { method: 'POST', token, body: { restaurantId: r.id, ...f } }); store.set('fe_lastbooking_' + r.id, { id: res.reservationId, phone: f.phone }); busy = false; showStatus(res.reservationId, f.phone, false); }
          catch (ex) { msg = ex.message; busy = false; drawForm(); } } },
          inp('customerName', 'Your name', { required: true, maxlength: 100 }), inp('phone', 'Phone number', { required: true, type: 'tel', maxlength: 20 }),
          h('div', { class: 'row2' }, h('label', { class: 'f' }, 'Guests', h('select', { onchange: e => { f.partySize = e.target.value; } }, Array.from({ length: 20 }, (_, i) => h('option', { value: String(i + 1), selected: String(i + 1) === f.partySize }, String(i + 1))))), inp('date', 'Date', { required: true, type: 'date', min: today, max })),
          inp('time', 'Time', { required: true, type: 'time' }), h('label', { class: 'f' }, 'Notes (optional)', h('textarea', { rows: 2, maxlength: 300, oninput: e => { f.notes = e.target.value; } }, f.notes)),
          msg ? errBox(msg) : null, h('button', { class: 'btn block', type: 'submit', disabled: busy }, busy ? 'Sending…' : 'Request booking')));
    }
    const last = store.get('fe_lastbooking_' + r.id, null);
    if (last) showStatus(last.id, last.phone, true); else drawForm();
    return box;
  }

  /* ---------- tracking ---------- */
  const STEPS = ['New', 'Accepted', 'Preparing', 'Ready', 'Completed'];
  const fmtWhen = iso => new Date(iso).toLocaleString('en-GB', { timeZone: 'Europe/London', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  async function orderPage(id, phoneArg) {
    setView(loading());
    const phone = phoneArg || store.get('fe_orders', {})[id] || '';
    const justPlaced = store.get('fe_new_order', '') === id; if (justPlaced) store.del('fe_new_order');
    const box = h('div', { class: 'wrap narrow', style: 'max-width:640px' });
    setView(box);
    async function load(first) {
      try {
        const o = await api('api/orders/' + id + '?phone=' + encodeURIComponent(phone), { token });
        if (phone) { const mine = store.get('fe_orders', {}); mine[id] = phone; store.set('fe_orders', mine); }
        draw(o);
      } catch (e) { if (first) box.replaceChildren(errBox(e.message), h('a', { href: '#/track' }, 'Try tracking with your phone number')); }
    }
    function draw(o) {
      const rejected = o.status === 'Rejected', idx = STEPS.indexOf(o.status), lastLabel = o.orderType === 'Delivery' ? 'Delivered' : 'Collected';
      const stepsEl = rejected ? h('div', { class: 'alert err' }, 'Sorry, the restaurant could not accept this order. Please try another restaurant or call them.') :
        h('div', { class: 'steps' }, STEPS.map((s, i) => h('div', { class: 'step' + (i < idx ? ' done' : i === idx ? ' cur' : '') }, h('div', { class: 'dot' }, i <= idx ? '✓' : i + 1), h('div', null, s === 'New' ? 'Sent' : s === 'Completed' ? lastLabel : s))));
      const review = o.review ? h('div', { class: 'panel' }, h('h3', null, 'Your review'), h('div', { class: 'rating' }, '★'.repeat(o.review.rating)), o.review.comment ? h('p', null, o.review.comment) : null, o.review.reply ? h('div', { class: 'review' }, h('div', { class: 'reply' }, h('b', null, 'Restaurant reply: '), o.review.reply)) : null) : o.status === 'Completed' ? reviewForm(o) : null;
      const when = o.scheduledFor ? fmtWhen(o.scheduledFor) : '', paid = (o.paymentMethod === 'Card' ? '💳 Card' : '💷 Cash') + ' on ' + (o.orderType === 'Delivery' ? 'delivery' : 'collection');
      box.replaceChildren(h('a', { href: '#/', class: 'small' }, '← Back to restaurants'),
        justPlaced && !rejected ? h('div', { class: 'placed' }, h('div', { class: 'tick' }, '✓'), h('h2', { style: 'margin:6px 0 2px' }, 'Thank you, your order is placed!'), h('p', { style: 'margin:0' }, o.restaurantName + ' has received your order' + (when ? ` and will have it ready for ${when}.` : '. We will show it here as soon as they accept it.'))) : null,
        h('h1', { style: 'margin-top:8px' }, 'Order ' + o.id),
        h('p', { class: 'muted' }, o.restaurantName + ' · ' + o.orderType + ' · placed ' + dateTime(o.createdAt)), stepsEl,
        o.courierName && o.orderType === 'Delivery' && !['Completed', 'Rejected'].includes(o.status) ? h('div', { class: 'alert info' }, '🛵 Your courier: ' + o.courierName) : null,
        when ? h('div', { class: 'alert ok' }, '⏰ ' + (o.orderType === 'Delivery' ? 'Delivery' : 'Collection') + ' time: ' + when) : null,
        o.status === 'New' ? h('div', { class: 'alert info' }, 'Waiting for the restaurant to confirm.' + (when ? '' : ' Estimated time once accepted: ' + o.estimate + '.')) : null,
        h('div', { class: 'panel' }, h('h3', null, 'Summary'), o.items.map(i => h('div', { class: 'line' }, h('div', { class: 'nm' }, i.quantity + ' × ' + i.name, FE.lineDetails(i) ? h('div', { class: 'muted small' }, FE.lineDetails(i)) : null), h('b', null, money(i.price * i.quantity)))),
          h('div', { class: 'totals', style: 'margin-top:8px' }, h('div', null, h('span', null, 'Subtotal'), h('span', null, money(o.subtotal))), o.offerDiscount ? h('div', null, h('span', null, 'Offer: ' + o.offerTitle), h('span', null, '−' + money(o.offerDiscount))) : (o.offerTitle ? h('div', null, h('span', null, 'Offer: ' + o.offerTitle), h('span', null, 'Applied')) : null), o.discount ? h('div', null, h('span', null, 'Promo ' + o.promoCode), h('span', null, '−' + money(o.discount))) : null, o.orderType === 'Delivery' ? h('div', null, h('span', null, 'Delivery'), h('span', null, o.deliveryFee ? money(o.deliveryFee) : 'Free')) : null, o.bagFee ? h('div', null, h('span', null, 'Bag fee'), h('span', null, money(o.bagFee))) : null, h('div', { class: 'grand' }, h('span', null, 'Total to pay'), h('span', null, money(o.total)))),
          h('p', { class: 'muted small' }, 'Payment: ' + paid + '. You pay the restaurant directly.'), o.orderType === 'Delivery' ? h('p', { class: 'small' }, '📍 ' + o.address + ', ' + o.postcode) : null, o.notes ? h('p', { class: 'small' }, '📝 ' + o.notes) : null,
          o.restaurantPhone ? h('p', { class: 'small' }, 'Problem with your order? Call ', h('a', { href: 'tel:' + o.restaurantPhone.replace(/[^\d+]/g, '') }, o.restaurantPhone)) : null), review);
    }
    function reviewForm(o) {
      let rating = 0, comment = '', msg = ''; const picked = new Set();
      const stars5 = h('div', { class: 'starpick' }), out = h('div');
      const redraw = () => stars5.replaceChildren(...[1, 2, 3, 4, 5].map(n => h('button', { type: 'button', class: n <= rating ? 'on' : '', 'aria-label': n + ' stars', onclick: () => { rating = n; redraw(); } }, '★')));
      redraw();
      const tagPicker = () => h('div', null, [['What was good?', FE.REVIEW_TAGS.good], ['What went wrong?', FE.REVIEW_TAGS.bad]].map(([title, list]) => h('div', { style: 'margin-top:10px' }, h('div', { class: 'muted small' }, title), h('div', { class: 'rtags' }, list.map(t => { const chip = FE.tagChip(t, 'pick'); chip.setAttribute('role', 'button'); chip.tabIndex = 0; const flip = () => { picked.has(t) ? picked.delete(t) : picked.add(t); chip.classList.toggle('on', picked.has(t)); }; chip.addEventListener('click', flip); chip.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } }); return chip; })))));
      return h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); if (!rating) { out.replaceChildren(errBox('Choose a star rating.')); return; }
        try { await api('api/orders/' + o.id + '/review', { method: 'POST', token, body: { phone, rating, comment, tags: [...picked] } }); toast('Thanks for your review!', 'ok'); load(); } catch (ex) { out.replaceChildren(errBox(ex.message)); } } },
        h('h3', null, 'How was your order?'), stars5, tagPicker(), h('label', { class: 'f' }, 'Comments (optional)', h('textarea', { rows: 3, maxlength: 500, oninput: ev => { comment = ev.target.value; } })), out, h('button', { class: 'btn', style: 'margin-top:10px' }, 'Submit review'));
    }
    await load(true); pollTimer = setInterval(() => { if (document.hidden) return; load(false); }, 15000);
  }
  function trackPage() {
    const known = Object.keys(store.get('fe_orders', {})).reverse().slice(0, 5);
    const idIn = h('input', { required: true, placeholder: 'FE-1A2B3C4D', maxlength: 11, style: 'text-transform:uppercase' }), phIn = h('input', { required: true, type: 'tel', placeholder: 'Phone number used for the order' });
    setView(h('div', { class: 'wrap narrow' }, h('h1', null, 'Track your order'), h('form', { class: 'panel', onsubmit: e => { e.preventDefault(); const id = idIn.value.trim().toUpperCase(); const m = store.get('fe_orders', {}); m[id] = phIn.value.trim(); store.set('fe_orders', m); location.hash = '#/order/' + id; } },
      h('label', { class: 'f' }, 'Order number', idIn), h('label', { class: 'f' }, 'Phone number', phIn), h('button', { class: 'btn block', style: 'margin-top:12px' }, 'Track order')),
      known.length ? h('div', { class: 'panel' }, h('h3', null, 'Recent orders on this device'), known.map(id => h('div', null, h('a', { href: '#/order/' + id }, id)))) : null));
  }

  /* ---------- account ---------- */
  function accountPage() {
    if (!token) return authPage();
    setView(loading());
    api('api/customer/me', { token }).then(({ profile, orders }) => {
      const f = { ...profile }, out = h('div');
      const inp = (k, label, attrs = {}) => h('label', { class: 'f' }, label, h('input', { value: f[k] || '', oninput: e => { f[k] = e.target.value; }, ...attrs }));
      setView(h('div', { class: 'wrap', style: 'padding-top:24px;padding-bottom:30px;max-width:760px' }, h('h1', null, 'My account'),
        h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); try { await api('api/customer/me', { method: 'PUT', token, body: f }); toast('Details saved', 'ok'); } catch (ex) { out.replaceChildren(errBox(ex.message)); } } },
          h('p', { class: 'muted' }, profile.email), inp('name', 'Name', { required: true }), inp('phone', 'Phone', { type: 'tel' }), inp('address', 'Default delivery address'), inp('postcode', 'Postcode'), out, h('div', { class: 'actions' }, h('button', { class: 'btn' }, 'Save details'),
            h('button', { class: 'btn secondary', type: 'button', onclick: async () => { try { await api('api/customer/logout', { method: 'POST', token }); } catch {} token = ''; store.del('fe_ctoken'); renderNav(); location.hash = '#/'; } }, 'Sign out'))),
        h('h2', null, 'Order history'), orders.length ? orders.map(o => h('a', { class: 'panel', href: '#/order/' + o.id, style: 'display:block;text-decoration:none;color:inherit' }, h('div', { style: 'display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap' }, h('b', null, o.restaurantName), h('span', { class: 'pill ' + (o.status === 'Completed' ? 'open' : o.status === 'Rejected' ? 'closed' : 'warn') }, o.status)),
          h('div', { class: 'muted small' }, o.id + ' · ' + dateTime(o.createdAt) + ' · ' + o.orderType), h('div', null, o.items.map(i => i.quantity + '× ' + i.name + (FE.lineDetails(i) ? ' (' + FE.lineDetails(i) + ')' : '')).join(', ')), h('b', null, money(o.total)))) : h('div', { class: 'empty' }, 'No orders yet.')));
    }).catch(() => { token = ''; store.del('fe_ctoken'); renderNav(); authPage(); });
  }
  function authPage() {
    let mode = 'login'; const box = h('div', { class: 'wrap narrow' });
    function draw() {
      const out = h('div'), f = { name: '', email: '', phone: '', password: '' };
      const inp = (k, label, attrs = {}) => h('label', { class: 'f' }, label, h('input', { oninput: e => { f[k] = e.target.value; }, required: true, ...attrs }));
      box.replaceChildren(h('h1', null, mode === 'login' ? 'Sign in' : 'Create your account'), h('form', { class: 'panel', onsubmit: async e => { e.preventDefault();
        try { const r = await api(mode === 'login' ? 'api/customer/login' : 'api/customer/register', { method: 'POST', body: f }); token = r.token; store.set('fe_ctoken', token); renderNav(); accountPage(); } catch (ex) { out.replaceChildren(errBox(ex.message)); } } },
        mode === 'register' ? inp('name', 'Full name', { autocomplete: 'name' }) : null, inp('email', 'Email', { type: 'email', autocomplete: 'email' }), mode === 'register' ? h('label', { class: 'f' }, 'Phone (optional)', h('input', { type: 'tel', oninput: e => { f.phone = e.target.value; } })) : null,
        inp('password', mode === 'register' ? 'Password (8+ characters)' : 'Password', { type: 'password', minlength: mode === 'register' ? 8 : 1, autocomplete: mode === 'login' ? 'current-password' : undefined }), out,
        h('button', { class: 'btn block', style: 'margin-top:12px' }, mode === 'login' ? 'Sign in' : 'Create account')),
        h('p', { class: 'center muted' }, mode === 'login' ? 'New to First Eat? ' : 'Already have an account? ', h('a', { href: '#', onclick: e => { e.preventDefault(); mode = mode === 'login' ? 'register' : 'login'; draw(); } }, mode === 'login' ? 'Create an account' : 'Sign in')),
        h('p', { class: 'muted small' }, 'Accounts are optional — you can order as a guest and track with your phone number.'));
    }
    draw(); setView(box);
  }

  /* ---------- router ---------- */
  function route() {
    const hash = location.hash.replace(/^#/, '') || '/', parts = hash.split('?')[0].split('/').filter(Boolean);
    cart = store.get('fe_cart', { restaurantId: null, restaurantName: '', type: 'Delivery', items: {} });
    renderNav(); current = hash;
    if (!parts.length) return home();
    if (parts[0] === 'restaurant' && /^\d+$/.test(parts[1] || '')) return restaurantPage(Number(parts[1]));
    if (parts[0] === 'order' && /^FE-[A-F0-9]{8}$/i.test(parts[1] || '')) return orderPage(parts[1].toUpperCase());
    if (parts[0] === 'track') return trackPage();
    if (parts[0] === 'account') return accountPage();
    home();
  }
  window.addEventListener('hashchange', route); route();
})();
