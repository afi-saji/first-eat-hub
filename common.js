(function () {
  'use strict';
  const money = n => '£' + Number(n || 0).toFixed(2);
  // Safe DOM builder: text is always inserted as text, never as HTML.
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked' || k === 'disabled' || k === 'selected') el[k] = !!v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat(Infinity)) { if (c == null || c === false) continue; el.append(c.nodeType ? c : document.createTextNode(String(c))); }
    return el;
  }
  async function api(path, { method = 'GET', body, token } = {}) {
    const headers = {};
    if (token) path += (path.includes('?') ? '&' : '?') + 'st=' + encodeURIComponent(token);
    if (method !== 'GET') { headers['Content-Type'] = 'application/json'; if (body === undefined) body = {}; }
    if (token) { headers.Authorization = 'Bearer ' + token; headers['X-Session-Token'] = token; }
    let res;
    try { res = await fetch(path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined }); }
    catch { const e = new Error('Cannot reach the server. Check your connection.'); e.status = 0; throw e; }
    let data = {}; try { data = await res.json(); } catch {}
    if (!res.ok) { const e = new Error(data.error || 'Something went wrong. Please try again.'); e.status = res.status; e.seen = data.seen; throw e; }
    return data;
  }
  function stars(rating, reviews) {
    if (rating == null) return h('span', { class: 'muted' }, 'New');
    return h('span', { class: 'rating', title: rating + ' out of 5' }, '★ ', rating.toFixed(1), reviews ? h('span', { class: 'muted' }, ` (${reviews})`) : null);
  }
  let toastTimer;
  function toast(message, kind) {
    let box = document.getElementById('toast');
    if (!box) { box = h('div', { id: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(box); }
    box.className = 'show ' + (kind || ''); box.textContent = message;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { box.className = ''; }, 3800);
  }
  const dateTime = iso => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  // Downscale a chosen photo in the browser, return a JPEG data URL (keeps uploads small).
  function readImage(file, maxSide = 1280) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) return reject(new Error('Choose a JPG, PNG or WebP photo.'));
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height)), canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url); resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file could not be read as an image.')); };
      img.src = url;
    });
  }
  /* Crop to an exact aspect ratio (centre crop) and resize, like the Just Eat photo uploader.
     Dish photos: 4:3 landscape, ideal 1024x768. Main picture (header): 2:1 landscape, ideal 2400x1200. */
  function readImageCrop(file, ratioW, ratioH, outW) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) return reject(new Error('Choose a JPG, PNG or WebP photo.'));
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const ratio = ratioW / ratioH; let sw = img.width, sh = img.height, sx = 0, sy = 0;
        if (sw / sh > ratio) { const nw = Math.round(sh * ratio); sx = Math.round((sw - nw) / 2); sw = nw; } else { const nh = Math.round(sw / ratio); sy = Math.round((sh - nh) / 2); sh = nh; }
        const w = Math.min(outW, sw), hgt = Math.round(w / ratio), canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = hgt;
        const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, hgt); ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, hgt);
        URL.revokeObjectURL(url); resolve({ data: canvas.toDataURL('image/jpeg', 0.88), width: w, height: hgt, small: sw < outW * 0.75 });
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file could not be read as an image.')); };
      img.src = url;
    });
  }
  // "Large · Extra cheese, Ham": the variation and options of an ordered line
  const lineDetails = i => [i.variation, (i.options || []).map(o => typeof o === 'string' ? o : o.choice).join(', ')].filter(Boolean).join(' · ');
  /* Review tags (same names as the server). Good = green thumbs up, bad = yellow thumbs down. */
  const REVIEW_TAGS = { good: ['Tasty food', 'Great service', 'Fast delivery', 'Good value', 'Well packaged', 'Generous portions'], bad: ['Late delivery', 'Cold/Melted food', 'Bad service', 'Wrong or missing items', 'Poor quality', 'Not worth the price'] };
  const THUMB_UP = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11v9H4v-9h3zM7 11l4-8c1.5 0 2.5 1 2.5 2.5V9H19a2 2 0 0 1 2 2.3l-1 6.5A2 2 0 0 1 18 19.5H7"/></svg>';
  const THUMB_DOWN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 13V4h3v9h-3zM17 13l-4 8c-1.5 0-2.5-1-2.5-2.5V15H5a2 2 0 0 1-2-2.3l1-6.5A2 2 0 0 1 6 4.5h11"/></svg>';
  function tagChip(t, extra) { const good = REVIEW_TAGS.good.includes(t), el = h('span', { class: 'rtag ' + (good ? 'good' : 'bad') + (extra ? ' ' + extra : '') }); el.innerHTML = good ? THUMB_UP : THUMB_DOWN; el.append(document.createTextNode(' ' + t)); return el; } // icons are static markup, tag text is added as text
  /* Weekly statement of fees (shared by the Partner Hub and the admin) */
  function statementTable(s) {
    const row = (label, value, cls, sub) => h('div', { class: 'strow' + (cls ? ' ' + cls : '') }, h('div', null, label, sub ? h('div', { class: 'muted small' }, sub) : null), h('b', null, value));
    const neg = n => '−' + money(n);
    const lines = [];
    lines.push(h('h3', { class: 'sthead' }, 'Your sales'));
    lines.push(row('Completed orders', String(s.orders)), row('Food sales (before offers)', money(s.foodSales)));
    if (s.offers) lines.push(row('Offers you funded', neg(s.offers), 'minus', 'Discounts customers got automatically'));
    if (s.promos) lines.push(row('Promo codes you funded', neg(s.promos), 'minus'));
    if (s.refunds) lines.push(row('Refunds you gave', neg(s.refunds), 'minus'));
    lines.push(row('Food value used for fees', money(s.commissionBase), 'sub'));
    lines.push(row('Delivery and bag fees collected by you', money(s.deliveryFees + s.bagFees), 'info', 'Not charged commission'));
    lines.push(row('Customers paid you in total', money(s.customerPaid), 'info', 'Paid to you directly, in cash or by card machine'));
    lines.push(h('h3', { class: 'sthead' }, 'First Eat fees'));
    lines.push(row(`Commission (${s.rate}% of ${money(s.commissionBase)})`, money(s.commission)));
    if (s.perOrderFee > 0) lines.push(row(`Fee per order (${s.orders} × ${money(s.perOrderFee)})`, money(s.perOrder)));
    for (const c of s.charges) lines.push(row(c.description, c.amount < 0 ? neg(-c.amount) : money(c.amount), c.amount < 0 ? 'minus' : '', c.kind === 'campaign' ? 'Campaign / advert' : c.kind === 'credit' ? 'Credit' : 'Adjustment'));
    if (s.vatPercent > 0) lines.push(row(`VAT (${s.vatPercent}% on fees)`, money(s.vat)));
    lines.push(row(s.direction === 'receive' ? 'First Eat will pay you' : s.direction === 'pay' ? 'Amount you owe First Eat' : 'Nothing to pay this week', money(Math.abs(s.due)), 'total'));
    return h('div', { class: 'panel statement' }, ...lines);
  }
  /* In-page dialogs. The browser's confirm()/prompt() are silently blocked when the app runs inside a sandboxed frame, so never use them. */
  function confirmBox(message, { ok = 'OK', cancel = 'Cancel', danger = false } = {}) {
    return new Promise(resolve => {
      const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); done(false); } };
      const done = v => { document.removeEventListener('keydown', onKey, true); back.remove(); resolve(v); };
      const okBtn = h('button', { class: 'btn' + (danger ? ' danger' : ''), type: 'button', onclick: () => done(true) }, ok), noBtn = h('button', { class: 'btn secondary', type: 'button', onclick: () => done(false) }, cancel);
      const back = h('div', { class: 'modal-back', onclick: e => { if (e.target === back) done(false); } }, h('div', { class: 'modal-box', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': message }, h('p', { class: 'modal-msg' }, message), h('div', { class: 'actions', style: 'justify-content:flex-end;margin-top:16px' }, noBtn, okBtn)));
      document.body.append(back); document.addEventListener('keydown', onKey, true); (danger ? noBtn : okBtn).focus();
    });
  }
  function promptBox(title, value = '', { ok = 'Save' } = {}) {
    return new Promise(resolve => {
      const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); done(null); } };
      const done = v => { document.removeEventListener('keydown', onKey, true); back.remove(); resolve(v); };
      const input = h('input', { class: 'in', value, maxlength: 60, style: 'margin-top:10px' });
      const back = h('div', { class: 'modal-back', onclick: e => { if (e.target === back) done(null); } }, h('form', { class: 'modal-box', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, onsubmit: e => { e.preventDefault(); done(input.value); } },
        h('p', { class: 'modal-msg' }, title), input, h('div', { class: 'actions', style: 'justify-content:flex-end;margin-top:16px' }, h('button', { class: 'btn secondary', type: 'button', onclick: () => done(null) }, 'Cancel'), h('button', { class: 'btn', type: 'submit' }, ok))));
      document.body.append(back); document.addEventListener('keydown', onKey, true); input.focus(); input.select();
    });
  }
  window.FE = { confirm: confirmBox, promptText: promptBox, money, h, api, stars, toast, dateTime, readImage, readImageCrop, lineDetails, statementTable, REVIEW_TAGS, tagChip };
})();
