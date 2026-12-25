/* First Eat platform admin: fee settings, restaurant statements and payments. */
(function () {
  'use strict';
  const { h, api, money, toast } = FE;
  const app = document.getElementById('app'), logoutBtn = document.getElementById('alogout');
  let token = localStorage.getItem('fe_atoken') || '', view = { page: 'overview', week: '', id: null, start: null };
  const show = (...n) => app.replaceChildren(...n.flat().filter(Boolean));
  const call = (path, opts = {}) => api(path, { ...opts, token });
  const errBox = m => h('div', { class: 'alert err' }, m);
  const fmtDay = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const weekLabel = (s, e) => `${fmtDay(s)} – ${fmtDay(e)}`;
  const endOf = s => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 6); return d.toISOString().slice(0, 10); };
  const statusPill = (s, due) => h('span', { class: 'pill ' + (s === 'Paid' ? 'open' : s === 'Marked paid' ? 'warn' : due === 0 ? '' : 'closed') }, due === 0 ? 'Nothing due' : s);
  const dueText = (due, dir) => dir === 'pay' ? money(due) + ' due from restaurant' : dir === 'receive' ? money(-due) + ' to pay restaurant' : '£0.00';
  function signOut() { token = ''; localStorage.removeItem('fe_atoken'); logoutBtn.classList.add('hidden'); loginPage(); }
  logoutBtn.addEventListener('click', async () => { try { await call('api/admin/logout', { method: 'POST' }); } catch {} signOut(); });
  const guard = fn => async (...a) => { try { return await fn(...a); } catch (e) { if (e.status === 401) return signOut(); toast(e.message, 'err'); } };

  async function loginPage() {
    let state = { hasAdmin: true, setupAvailable: false };
    try { state = await api('api/admin/state'); } catch {}
    const secretType = ['pass', 'word'].join(''), out = h('div'), f = { email: '', pw: '', code: '' }, setup = state.setupAvailable;
    const inp = (k, label, attrs = {}) => h('label', { class: 'f' }, label, h('input', { oninput: e => { f[k] = e.target.value; }, required: true, ...attrs }));
    show(h('div', { class: 'narrow', style: 'max-width:420px;margin:30px auto' }, h('h1', null, setup ? 'Create the admin account' : 'Admin sign in'),
      h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); out.replaceChildren();
        try { const r = await api(setup ? 'api/admin/setup' : 'api/admin/login', { method: 'POST', body: { email: f.email, password: f.pw, code: f.code } }); token = r.token; localStorage.setItem('fe_atoken', token); start(); } catch (ex) { out.replaceChildren(errBox(ex.message)); } } },
        setup ? inp('code', 'Set-up code', { type: secretType, autocomplete: 'off' }) : null, inp('email', 'Email', { type: 'email', autocomplete: 'username' }), inp('pw', setup ? 'Password (10+ characters)' : 'Password', { type: secretType, minlength: setup ? 10 : 1, autocomplete: (setup ? 'new-' : 'current-') + secretType }), out, h('button', { class: 'btn block', style: 'margin-top:12px' }, setup ? 'Create admin' : 'Sign in')),
      !setup && !state.hasAdmin ? h('p', { class: 'muted small' }, 'No admin account exists yet. Add the environment variable ADMIN_SETUP_CODE to the app, redeploy, then open this page again to create one.') : null));
  }

  const tabs = () => h('div', { class: 'seg', style: 'max-width:360px;margin-bottom:14px' }, [['overview', 'Overview'], ['settings', 'Fees and bank details']].map(([k, t]) => h('button', { class: view.page === k ? 'on' : '', onclick: () => { view.page = k; view.id = null; draw(); } }, t)));
  function draw() { if (view.page === 'settings') return settingsPage(); if (view.page === 'restaurant') return restaurantPage(); if (view.page === 'statement') return statementPage(); return overviewPage(); }


  /* One email can own many restaurants: create the account and all its restaurants in one go */
  function accountsPanel() {
    const f = { email: '', pw: '', names: '' }, out = h('div');
    return h('details', { class: 'panel' }, h('summary', { style: 'cursor:pointer;font-weight:800;font-size:1.05rem' }, 'Add restaurants to an email account (groups)'),
      h('p', { class: 'muted small' }, 'One email can run any number of restaurants. Type the email, then one restaurant per line (optional: "Name | Cuisine"). If the email already has an account, the restaurants are added to it and the password box is ignored.'),
      h('form', { onsubmit: guard(async e => { e.preventDefault(); out.replaceChildren();
        const restaurants = f.names.split('\n').map(x => x.trim()).filter(Boolean).map(x => { const [name, cuisine] = x.split('|').map(s => s.trim()); return { name, cuisine: cuisine || '' }; });
        try { const r = await call('api/admin/accounts', { method: 'POST', body: { email: f.email, password: f.pw, restaurants } }); toast((r.created ? 'Account created. ' : '') + r.added + ' restaurant' + (r.added === 1 ? '' : 's') + ' added to ' + r.email, 'ok'); overviewPage(); } catch (ex) { out.replaceChildren(errBox(ex.message)); } }) },
        h('label', { class: 'f' }, 'Account email', h('input', { class: 'in', type: 'email', required: true, autocomplete: 'off', oninput: e => { f.email = e.target.value; } })),
        h('label', { class: 'f' }, 'Password (only for a new account, 10+ characters)', h('input', { class: 'in', type: ['pass', 'word'].join(''), autocomplete: 'new-' + ['pass', 'word'].join(''), oninput: e => { f.pw = e.target.value; } })),
        h('label', { class: 'f' }, 'Restaurants (one per line)', h('textarea', { class: 'in', rows: 8, required: true, placeholder: 'Spice World | Indian\nPizza Corner | Pizza\nBurger Barn', oninput: e => { f.names = e.target.value; } })),
        out, h('button', { class: 'btn', style: 'margin-top:12px' }, 'Create / add restaurants')));
  }

  const overviewPage = guard(async () => {
    const d = await call('api/admin/overview' + (view.week ? '?week=' + view.week : '')); view.week = d.week;
    const sel = h('select', { class: 'in', style: 'max-width:240px', onchange: e => { view.week = e.target.value; overviewPage(); } }, d.weeks.map(w => h('option', { value: w, selected: w === d.week }, 'Week ' + weekLabel(w, endOf(w)))));
    show(h('h1', null, 'Payments overview'), tabs(),
      h('div', { class: 'pgrid' }, [[d.totals.orders, 'Completed orders'], [money(d.totals.sales), 'Customer sales'], [money(d.totals.toCollect), 'Fees to collect'], [money(d.totals.toPay), 'Credits to pay out']].map(([v, l]) => h('div', { class: 'stat' }, h('b', null, v), h('span', null, l)))),
      accountsPanel(),
      h('div', { class: 'panel' }, h('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, h('h2', { style: 'margin:0' }, 'Restaurants'), h('div', { class: 'spacer' }), sel),
        h('p', { class: 'muted small' }, 'Customers pay the restaurants directly. Each week the restaurant owes First Eat its fees (commission, per-order fee, campaigns, VAT) and pays by bank transfer using the reference shown.'),
        d.rows.length ? h('div', { style: 'overflow:auto' }, h('table', { class: 'tbl' }, h('thead', null, h('tr', null, ['Restaurant', 'Orders', 'Customer sales', 'Commission', 'Amount', 'Status', ''].map(x => h('th', null, x)))),
          h('tbody', null, d.rows.map(r => h('tr', null, h('td', null, h('b', null, r.name), h('div', { class: 'muted small' }, r.email)), h('td', null, r.orders), h('td', null, money(r.customerPaid)), h('td', null, r.rate + '%' + (r.customRate ? ' (custom)' : '')), h('td', null, dueText(r.due, r.direction)), h('td', null, statusPill(r.status, r.due)),
            h('td', null, h('button', { class: 'btn small', onclick: () => { view = { ...view, page: 'restaurant', id: r.id }; draw(); } }, 'Open'))))))) : h('div', { class: 'empty' }, 'No restaurants yet.')));
  });

  const settingsPage = guard(async () => {
    const { settings: st } = await call('api/admin/settings'), f = { ...st }, out = h('div');
    const inp = (k, label, attrs = {}) => h('label', { class: 'f' }, label, h('input', { class: 'in', value: f[k] ?? '', oninput: e => { f[k] = e.target.value; }, ...attrs }));
    show(h('h1', null, 'Fees and bank details'), tabs(), h('form', { class: 'panel', onsubmit: guard(async e => { e.preventDefault(); out.replaceChildren(); try { await call('api/admin/settings', { method: 'PUT', body: f }); toast('Settings saved', 'ok'); } catch (ex) { out.replaceChildren(errBox(ex.message)); } }) },
      h('h2', null, 'Fees charged to restaurants'), h('p', { class: 'muted small' }, 'Used for every restaurant unless you set a custom commission on that restaurant.'),
      h('div', { class: 'row2' }, inp('commission_percent', 'Commission (% of food value after offers and refunds)', { type: 'number', step: '0.01', min: '0', max: '100', required: true }), inp('per_order_fee', 'Fee per completed order (£)', { type: 'number', step: '0.01', min: '0', max: '50', required: true })),
      h('div', { class: 'row2' }, inp('vat_percent', 'VAT added to fees (%)', { type: 'number', step: '0.01', min: '0', max: '100', required: true }), inp('payment_terms_days', 'Payment terms (days after the week ends)', { type: 'number', step: '1', min: '0', max: '90', required: true })),
      inp('campaign_price_per_day', 'Featured listing campaign price per day (£)', { type: 'number', step: '0.01', min: '0', max: '1000', required: true }),
      h('h2', { style: 'margin-top:18px' }, 'First Eat bank account (restaurants pay their fees here)'), h('p', { class: 'muted small' }, 'Shown to every restaurant on its statements, with a payment reference.'),
      h('div', { class: 'row2' }, inp('bank_holder', 'Account holder', { maxlength: 80 }), inp('bank_name', 'Bank name', { maxlength: 80 })),
      h('div', { class: 'row2' }, inp('bank_sort_code', 'Sort code', { maxlength: 20, placeholder: '00-00-00' }), inp('bank_account_number', 'Account number', { maxlength: 20 })), inp('bank_iban', 'IBAN (optional)', { maxlength: 40 }),
      h('label', { class: 'f' }, 'Note for restaurants (optional)', h('textarea', { class: 'in', rows: 2, maxlength: 300, oninput: e => { f.payment_note = e.target.value; } }, f.payment_note)),
      out, h('div', { style: 'margin-top:14px' }, h('button', { class: 'btn' }, 'Save settings'))));
  });

  const restaurantPage = guard(async () => {
    const d = await call('api/admin/restaurants/' + view.id), r = d.restaurant, f = { rate: r.commissionPercent == null ? '' : String(r.commissionPercent), kind: 'adjustment', description: '', amount: '' }, out = h('div');
    f.owner = ''; const moveInp = h('input', { class: 'in', type: 'email', placeholder: 'other-account@email.com', style: 'max-width:320px', oninput: e => { f.owner = e.target.value; } });
    const rateInp = h('input', { class: 'in', type: 'number', step: '0.01', min: '0', max: '100', placeholder: 'Default ' + r.defaultRate + '%', value: f.rate, style: 'max-width:200px', oninput: e => { f.rate = e.target.value; } });
    show(h('a', { href: '#', class: 'small', onclick: e => { e.preventDefault(); view.page = 'overview'; draw(); } }, '← All restaurants'), h('h1', { style: 'margin:6px 0' }, r.name), h('p', { class: 'muted' }, [r.email, r.phone, r.address].filter(Boolean).join(' · ')),
      h('div', { class: 'panel' }, h('h2', null, 'Commission'), h('p', { class: 'muted small' }, 'Leave empty to use the default (' + r.defaultRate + '%).'), h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, rateInp, h('span', { style: 'align-self:center' }, '%'),
        h('button', { class: 'btn small', onclick: guard(async () => { await call('api/admin/restaurants/' + r.id, { method: 'PUT', body: { commissionPercent: f.rate } }); toast('Commission saved', 'ok'); restaurantPage(); }) }, 'Save'))),
      h('div', { class: 'panel' }, h('h2', null, 'Account (login email)'), h('p', { class: 'muted small' }, 'This restaurant is run from the login ' + r.email + '. Type another partner email to move it to that account (for example to put it in a group).'),
        h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, moveInp, h('button', { class: 'btn small', onclick: guard(async () => { if (!f.owner.trim()) return toast('Type the account email first', 'err'); await call('api/admin/restaurants/' + r.id, { method: 'PUT', body: { ownerEmail: f.owner } }); toast('Moved to ' + f.owner.trim().toLowerCase(), 'ok'); restaurantPage(); }) }, 'Move restaurant'))),
      h('div', { class: 'panel' }, h('h2', null, 'Restaurant bank details (for credits we pay out)'), d.bank.holder || d.bank.bank || d.bank.sortCode || d.bank.accountLast4 ? h('div', null, h('div', null, 'Account holder: ', h('b', null, d.bank.holder || '–')), h('div', null, 'Bank: ', h('b', null, d.bank.bank || '–')), h('div', null, 'Sort code: ', h('b', null, d.bank.sortCode || '–')), h('div', null, 'Account number: ', h('b', null, d.bank.accountLast4 ? '•••• ' + d.bank.accountLast4 : '–')), h('p', { class: 'muted small' }, 'Only the last 4 digits are stored. Ask the restaurant for the full number when you need to pay it.')) : h('p', { class: 'muted' }, 'The restaurant has not added bank details yet.')),
      h('div', { class: 'panel' }, h('h2', null, 'Weekly statements'), h('div', { style: 'overflow:auto' }, h('table', { class: 'tbl' }, h('thead', null, h('tr', null, ['Week', 'Orders', 'Customer sales', 'Amount', 'Status', ''].map(x => h('th', null, x)))),
        h('tbody', null, d.weeks.map(w => h('tr', null, h('td', null, weekLabel(w.start, w.end), w.current ? h('span', { class: 'pill warn', style: 'margin-left:6px' }, 'in progress') : null), h('td', null, w.orders), h('td', null, money(w.customerPaid)), h('td', null, dueText(w.due, w.direction)), h('td', null, statusPill(w.status, w.due)),
          h('td', null, h('button', { class: 'btn secondary small', onclick: () => { view = { ...view, page: 'statement', start: w.start }; draw(); } }, 'Open')))))))),
      h('form', { class: 'panel', onsubmit: guard(async e => { e.preventDefault(); out.replaceChildren(); try { await call('api/admin/restaurants/' + r.id + '/charges', { method: 'POST', body: f }); toast('Added', 'ok'); restaurantPage(); } catch (ex) { out.replaceChildren(errBox(ex.message)); } }) },
        h('h2', null, 'Add a charge or a credit'), h('p', { class: 'muted small' }, 'It appears on the statement for the week it is added. A credit lowers what the restaurant owes (or becomes a payout to the restaurant).'),
        h('div', { class: 'row3' }, h('label', { class: 'f' }, 'Type', h('select', { class: 'in', onchange: e => { f.kind = e.target.value; } }, [['adjustment', 'Charge'], ['campaign', 'Campaign / advert charge'], ['credit', 'Credit']].map(([v, t]) => h('option', { value: v }, t)))),
          h('label', { class: 'f' }, 'Description', h('input', { class: 'in', required: true, maxlength: 160, placeholder: 'e.g. Homepage banner, 1 week', oninput: e => { f.description = e.target.value; } })), h('label', { class: 'f' }, 'Amount (£)', h('input', { class: 'in', required: true, type: 'number', step: '0.01', min: '0.01', oninput: e => { f.amount = e.target.value; } }))), out, h('button', { class: 'btn', style: 'margin-top:10px' }, 'Add')),
      d.charges.length ? h('div', { class: 'panel' }, h('h2', null, 'Recent charges and credits'), d.charges.map(c => h('div', { class: 'line' }, h('div', { class: 'nm' }, c.description, h('div', { class: 'muted small' }, c.kind + ' · ' + new Date(c.created_at).toLocaleDateString('en-GB'))), h('b', null, c.amount < 0 ? '−' + money(-c.amount) : money(c.amount))))) : null);
  });

  const statementPage = guard(async () => {
    const d = await call(`api/admin/restaurants/${view.id}/statement/${view.start}`), s = d.statement, f = { reference: s.paymentReference, note: s.note }, set = guard(async status => { await call(`api/admin/restaurants/${view.id}/statement/${view.start}/status`, { method: 'POST', body: { ...f, status } }); toast('Saved', 'ok'); statementPage(); });
    show(h('a', { href: '#', class: 'small', onclick: e => { e.preventDefault(); view.page = 'restaurant'; draw(); } }, '← Back to restaurant'), h('h1', { style: 'margin:6px 0' }, 'Statement ' + weekLabel(s.start, s.end)), h('p', { class: 'muted' }, 'Reference ' + s.reference + ' · due ' + fmtDay(s.dueDate)),
      FE.statementTable(s), h('div', { class: 'panel' }, h('h2', null, 'Payment status: ', statusPill(s.status, s.due)), s.status === 'Paid' ? h('p', { class: 'muted small' }, 'Marked paid' + (s.paidOn ? ' on ' + s.paidOn : '') + (s.recordedAmount != null ? ' (' + money(s.recordedAmount) + ')' : '') + '.') : null,
        h('div', { class: 'row2' }, h('label', { class: 'f' }, 'Bank transfer reference', h('input', { class: 'in', value: f.reference, maxlength: 80, oninput: e => { f.reference = e.target.value; } })), h('label', { class: 'f' }, 'Note', h('input', { class: 'in', value: f.note, maxlength: 200, oninput: e => { f.note = e.target.value; } }))),
        h('div', { class: 'actions' }, h('button', { class: 'btn good', onclick: () => set('Paid') }, s.direction === 'receive' ? 'Mark payout as sent' : 'Mark as received'), h('button', { class: 'btn secondary', onclick: () => set('Unpaid') }, 'Mark as unpaid'))));
  });

  function start() { logoutBtn.classList.remove('hidden'); draw(); }
  if (token) start(); else loginPage();
})();
