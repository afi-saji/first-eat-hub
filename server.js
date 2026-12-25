'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { Pool, types } = require('pg');

const HOST = process.env.HOST || '0.0.0.0';
const PORT = Number(process.env.PORT || 8080);

function resolvePublicDir() {
  const candidates = [
    path.join(__dirname, 'public'),
    __dirname,
    path.join(process.cwd(), 'public'),
    process.cwd(),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'index.html'))) return dir;
  }
  return path.join(__dirname, 'public');
}

const PUBLIC_DIR = resolvePublicDir();
const SESSION_TTL = 12 * 60 * 60 * 1000;
if (!process.env.DATABASE_URL) console.error('WARNING: DATABASE_URL is not set yet. Attach a database to this app; API calls fail until then.');

types.setTypeParser(20, v => Number(v));   // bigint (COUNT etc.)
types.setTypeParser(1700, v => Number(v)); // numeric (money)
const needsSsl = !!(process.env.DATABASE_URL && !/localhost|127\.0\.0\.1|sslmode=disable/i.test(process.env.DATABASE_URL));
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 8,
  ...(needsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
});
pool.on('error', e => console.error('Postgres pool error:', e.message));
const conv = sql => { let i = 0; return sql.replace(/\?/g, () => '$' + (++i)); };
const q = async (sql, params = [], c = pool) => (await c.query(conv(sql), params)).rows;
const one = async (sql, params, c) => (await q(sql, params, c))[0];
const run = async (sql, params = [], c = pool) => (await c.query(conv(sql), params)).rowCount;
async function tx(fn) {
  const c = await pool.connect();
  try { await c.query('BEGIN'); const r = await fn(c); await c.query('COMMIT'); return r; }
  catch (e) { try { await c.query('ROLLBACK'); } catch {} throw e; }
  finally { c.release(); }
}
const isUnique = e => e && e.code === '23505';

/* ---------- helpers ---------- */
const now = () => new Date().toISOString();
const sha = v => crypto.createHash('sha256').update(v).digest('hex');
const hashPassword = (password, salt) => new Promise((res, rej) => crypto.scrypt(password, salt, 64, (e, k) => e ? rej(e) : res(k.toString('hex'))));
const safeEqual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const validText = (v, max = 160) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max;
const parseJsonList = v => { try { const a = typeof v === 'string' ? JSON.parse(v || '[]') : v; return Array.isArray(a) ? a : []; } catch { return []; } };
/* Item variations (e.g. sizes: each has its own price) and option groups (extras, toppings, sauces). */
function cleanVariations(v) {
  if (!Array.isArray(v) || v.length > 12) return { error: 'You can add up to 12 variations (for example sizes).' };
  const out = [], seen = new Set();
  for (const x of v) {
    const name = String(x && x.name || '').trim(), price = Number(x && x.price), cp = x && (x.collectionPrice === '' || x.collectionPrice == null) ? null : Number(x && x.collectionPrice);
    if (!name || name.length > 60 || !Number.isFinite(price) || price < 0 || price > 10000 || (cp != null && (!Number.isFinite(cp) || cp < 0 || cp > 10000))) return { error: 'Each variation needs a name and a valid price.' };
    if (seen.has(name.toLowerCase())) return { error: `Two variations are called "${name}". Use different names.` };
    seen.add(name.toLowerCase()); out.push({ name, price: money2(price), collectionPrice: cp == null ? null : money2(cp) });
  }
  return { list: out };
}
function cleanGroups(g) {
  if (!Array.isArray(g) || g.length > 12) return { error: 'You can add up to 12 option groups.' };
  const out = [], seenG = new Set();
  for (const x of g) {
    const name = String(x && x.name || '').trim(), choicesIn = Array.isArray(x && x.choices) ? x.choices : [];
    if (!name || name.length > 60) return { error: 'Each option group needs a name, for example "Extra toppings".' };
    if (seenG.has(name.toLowerCase())) return { error: `Two option groups are called "${name}". Use different names.` };
    seenG.add(name.toLowerCase());
    if (!choicesIn.length || choicesIn.length > 30) return { error: `Option group "${name}" needs between 1 and 30 choices.` };
    const choices = [], seenC = new Set();
    for (const c of choicesIn) {
      const cn = String(c && c.name || '').trim(), cp = c && (c.price === '' || c.price == null) ? 0 : Number(c && c.price);
      if (!cn || cn.length > 60 || !Number.isFinite(cp) || cp < 0 || cp > 1000) return { error: `Check the choices in "${name}": each needs a name and a price of £0 to £1000.` };
      if (seenC.has(cn.toLowerCase())) return { error: `"${name}" has two choices called "${cn}".` };
      seenC.add(cn.toLowerCase()); choices.push({ name: cn, price: money2(cp) });
    }
    const required = !!(x && x.required);
    let max = Math.floor(Number(x && x.max)); if (!Number.isFinite(max) || max < 1) max = 1; max = Math.min(max, choices.length);
    out.push({ name, required, max, choices });
  }
  return { list: out };
}
/* Work out the unit price of one ordered line from the CURRENT menu (never trust prices sent by the browser). */
function priceLine(item, orderType, entry) {
  const vars = parseJsonList(item.variations), groups = parseJsonList(item.option_groups), bad = msg => ({ error: msg });
  let base, variation = '';
  if (vars.length) {
    const v = vars.find(x => x.name === String(entry.variation || ''));
    if (!v) return bad(`Choose a size/variation for ${item.name}.`);
    variation = v.name; base = orderType === 'Collection' && v.collectionPrice != null ? Number(v.collectionPrice) : Number(v.price);
  } else {
    if (entry.variation) return bad(`${item.name} has changed. Refresh the menu and try again.`);
    base = orderType === 'Collection' && item.collection_price != null ? Number(item.collection_price) : Number(item.price);
  }
  const sel = Array.isArray(entry.options) ? entry.options : [];
  if (sel.length > 80) return bad('Too many options selected.');
  const counts = new Map(), chosen = [], seen = new Set(); let extra = 0;
  for (const o of sel) {
    const g = groups.find(x => x.name === String(o && o.group || '')), c = g && g.choices.find(x => x.name === String(o && o.choice || ''));
    if (!g || !c) return bad(`An option for ${item.name} is no longer available. Refresh the menu and try again.`);
    const key = g.name + '\u0000' + c.name; if (seen.has(key)) return bad('An option was selected twice.'); seen.add(key);
    counts.set(g.name, (counts.get(g.name) || 0) + 1); extra += Number(c.price); chosen.push({ group: g.name, choice: c.name, price: Number(c.price) });
  }
  for (const g of groups) {
    const n = counts.get(g.name) || 0;
    if (g.required && n < 1) return bad(`Choose an option for "${g.name}" on ${item.name}.`);
    if (n > g.max) return bad(`Choose at most ${g.max} for "${g.name}" on ${item.name}.`);
  }
  return { unit: money2(base + extra), variation, options: chosen };
}
const validEmail = v => validText(v, 180) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const digits = v => String(v || '').replace(/\D/g, '');
const cleanPhoto = v => { const s = String(v || '').replace(/^\//, ''); return /^uploads\/[a-f0-9]{32}\.(?:jpg|png|webp)$/.test(s) ? s : ''; };
const outPhoto = v => (v ? String(v).replace(/^\//, '') : '');

function send(res, status, data, extra = {}) {
  const payload = Buffer.from(JSON.stringify(data));
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': payload.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra });
  res.end(payload);
}
function readBody(req, maxBytes = 1_000_000) {
  return new Promise((resolve, reject) => {
    let raw = '', size = 0;
    req.on('data', chunk => { size += chunk.length; if (size > maxBytes) { reject(Object.assign(new Error('Request is too large.'), { status: 413 })); req.destroy(); return; } raw += chunk; });
    req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(Object.assign(new Error('Please send valid JSON.'), { status: 400 })); } });
    req.on('error', reject);
  });
}

/* sessions: random bearer tokens, only the SHA-256 is stored */
async function createSession(kind, userId, ttl = SESSION_TTL) {
  const token = crypto.randomBytes(32).toString('hex');
  await run('INSERT INTO sessions(token_hash,kind,user_id,expires) VALUES(?,?,?,?)', [sha(token), kind, userId, Date.now() + ttl]);
  return token;
}
/* The token can arrive three ways, because some gateways rewrite or drop headers: X-Session-Token, Authorization: Bearer, or the ?st= query parameter. */
const TOKEN_RE = /^[a-f0-9]{64}$/;
function tokensOf(req) {
  const list = [req.headers['x-session-token'], (/^Bearer (.+)$/.exec(req.headers.authorization || '') || [])[1]];
  try { list.push(new URL(req.url, 'http://x').searchParams.get('st')); } catch {}
  return [...new Set(list.map(v => String(v || '')).filter(v => TOKEN_RE.test(v)))];
}
const seenAuth = req => { let q = false; try { q = new URL(req.url, 'http://x').searchParams.has('st'); } catch {} return { header: !!req.headers['x-session-token'], auth: !!req.headers.authorization, query: q }; };
async function getSession(req, kind) {
  for (const token of tokensOf(req)) {
    const row = await one('SELECT * FROM sessions WHERE token_hash=? AND kind=?', [sha(token), kind]);
    if (!row) continue;
    if (Number(row.expires) < Date.now()) { await run('DELETE FROM sessions WHERE token_hash=?', [row.token_hash]); continue; }
    return row;
  }
  return null;
}
const endSession = async req => { for (const t of tokensOf(req)) await run('DELETE FROM sessions WHERE token_hash=?', [sha(t)]); };

/* simple in-memory rate limits */
const buckets = new Map();
function hit(key, windowMs) { const n = Date.now(); let b = buckets.get(key); if (!b || n - b.start > windowMs) { b = { count: 0, start: n, windowMs }; buckets.set(key, b); } b.count++; return b.count; }
function peek(key, windowMs) { const b = buckets.get(key); return b && Date.now() - b.start <= windowMs ? b.count : 0; }
setInterval(() => { const n = Date.now(); for (const [k, b] of buckets) if (n - b.start > b.windowMs) buckets.delete(k); run('DELETE FROM sessions WHERE expires < ?', [n]).catch(() => {}); }, 10 * 60 * 1000).unref();
const clientIp = req => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || 'local';

/* opening hours (UK time). Index 0 = Monday ... 6 = Sunday */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function londonParts(date = new Date()) {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit' });
  const p = Object.fromEntries(f.formatToParts(date).map(x => [x.type, x.value]));
  return { day: DAYS.indexOf(p.weekday), minutes: Number(p.hour) * 60 + Number(p.minute), date: `${p.year}-${p.month}-${p.day}` };
}
const toMin = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : 0; };
const defaultHours = () => Array.from({ length: 7 }, () => ({ closed: false, open: '12:00', close: '22:00' }));
function readHours(text) {
  try { const v = JSON.parse(text); if (Array.isArray(v) && v.length === 7) return v.map(d => ({ closed: !!d.closed, open: String(d.open || '12:00').slice(0, 5), close: String(d.close || '22:00').slice(0, 5) })); } catch {}
  return defaultHours();
}
function parseHours(value) {
  if (!Array.isArray(value) || value.length !== 7) return JSON.stringify(defaultHours());
  const ok = s => /^\d{1,2}:\d{2}$/.test(String(s));
  return JSON.stringify(value.map(d => ({ closed: !!d.closed, open: ok(d.open) ? String(d.open).padStart(5, '0') : '12:00', close: ok(d.close) ? String(d.close).padStart(5, '0') : '22:00' })));
}
function isInHours(hours, t = londonParts(), cutoff = 0) {
  const today = hours[t.day], yesterday = hours[(t.day + 6) % 7];
  if (!today.closed) { const o = toMin(today.open), c = toMin(today.close); if (o < c ? t.minutes >= o && t.minutes < c - cutoff : t.minutes >= o) return true; }
  if (!yesterday.closed) { const o = toMin(yesterday.open), c = toMin(yesterday.close); if (c <= o && t.minutes < c - cutoff) return true; }
  return false;
}
const isPaused = r => !!r.paused_until && new Date(r.paused_until).getTime() > Date.now();
const isOpenNow = r => !!r.is_online && !isPaused(r) && isInHours(readHours(r.opening_hours), londonParts(), Number(r.last_order_mins) || 0);
/* Delivery / collection time slots (UK time): every 15 minutes, today and tomorrow, inside opening hours */
const prepLead = r => Math.max(30, Number((/\d+/.exec(r.preparation_time || '') || [30])[0]) || 30);
function londonToDate(ymd, mins) {
  const [y, mo, d] = ymd.split('-').map(Number), base = Date.UTC(y, mo - 1, d, 0, 0) / 60000; let t = (base + mins) * 60000;
  for (let i = 0; i < 2; i++) { const p = londonParts(new Date(t)), [gy, gm, gd] = p.date.split('-').map(Number); t += (base + mins - (Date.UTC(gy, gm - 1, gd, 0, 0) / 60000 + p.minutes)) * 60000; }
  return new Date(t);
}
function orderSlots(r) {
  if (!r.is_online) return [];
  const hours = readHours(r.opening_hours), now = londonParts(), cutoff = Number(r.last_order_mins) || 0, lead = prepLead(r), out = [];
  for (let off = 0; off < 2; off++) {
    const t = off === 0 ? now : londonParts(new Date(Date.now() + 24 * 3600e3)), d = hours[t.day]; if (d.closed) continue;
    const o = toMin(d.open); let c = toMin(d.close); if (c <= o) c = 1440;
    const end = c - cutoff; let m = Math.max(o + lead, off === 0 ? Math.ceil((now.minutes + lead) / 15) * 15 : 0); m = Math.ceil(m / 15) * 15;
    for (let n = 0; m < end && n < 48; m += 15, n++) out.push({ value: londonToDate(t.date, m).toISOString(), day: off === 0 ? 'Today' : 'Tomorrow', date: t.date, label: String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0') });
  }
  return out;
}
/* ---------- fees, statements and payments ---------- */
const SETTING_DEFAULTS = { commission_percent: '12', per_order_fee: '0', vat_percent: '0', payment_terms_days: '7', campaign_price_per_day: '2.5', bank_holder: '', bank_name: '', bank_sort_code: '', bank_account_number: '', bank_iban: '', payment_note: '' };
async function getSettings() {
  const out = { ...SETTING_DEFAULTS };
  for (const r of await q('SELECT key,value FROM platform_settings')) if (r.key in out) out[r.key] = r.value;
  return out;
}
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const mondayOf = ymd => { const d = new Date(ymd + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const validWeek = v => DATE_RE.test(String(v || '')) && !Number.isNaN(Date.parse(v + 'T12:00:00Z')) && mondayOf(v) === v;
const recentWeeks = (n = 12) => { const cur = mondayOf(londonParts().date); return Array.from({ length: n }, (_, i) => addDays(cur, -7 * i)); };
const effectiveRate = (r, st) => r.commission_percent != null ? Number(r.commission_percent) : Number(st.commission_percent) || 0;
async function statementFor(r, start, st) {
  const end = addDays(start, 6), range = "(created_at AT TIME ZONE 'Europe/London')::date BETWEEN ?::date AND ?::date";
  const a = await one(`SELECT COUNT(*) AS n, COALESCE(SUM(subtotal),0) AS subtotal, COALESCE(SUM(delivery_fee),0) AS delivery, COALESCE(SUM(bag_fee),0) AS bag, COALESCE(SUM(offer_discount),0) AS offers, COALESCE(SUM(discount),0) AS promos, COALESCE(SUM(total),0) AS total FROM orders WHERE restaurant_id=? AND status='Completed' AND ${range}`, [r.id, start, end]);
  const f = await one(`SELECT COALESCE(SUM(amount),0) AS amount FROM refunds WHERE restaurant_id=? AND ${range}`, [r.id, start, end]);
  const ch = (await q(`SELECT id,kind,description,amount,created_at FROM charges WHERE restaurant_id=? AND ${range} ORDER BY created_at, id`, [r.id, start, end])).map(c => ({ id: c.id, kind: c.kind, description: c.description, amount: money2(Number(c.amount)), createdAt: c.created_at }));
  const orders = Number(a.n), foodSales = money2(Number(a.subtotal)), offers = money2(Number(a.offers)), promos = money2(Number(a.promos)), refunds = money2(Number(f.amount));
  const base = Math.max(0, money2(foodSales - offers - promos - refunds)), rate = effectiveRate(r, st), commission = money2(base * rate / 100);
  const perOrderFee = Number(st.per_order_fee) || 0, perOrder = money2(orders * perOrderFee), vatPercent = Number(st.vat_percent) || 0;
  const chargesTotal = money2(ch.reduce((x, c) => x + c.amount, 0)), vatBase = commission + perOrder + ch.filter(c => c.amount > 0).reduce((x, c) => x + c.amount, 0), vat = money2(vatBase * vatPercent / 100);
  const due = money2(commission + perOrder + chargesTotal + vat), row = await one("SELECT *, to_char(paid_on,'YYYY-MM-DD') AS paid_on_txt FROM statement_status WHERE restaurant_id=? AND period_start=?", [r.id, start]);
  return { start, end, orders, foodSales, deliveryFees: money2(Number(a.delivery)), bagFees: money2(Number(a.bag)), offers, promos, refunds, customerPaid: money2(Number(a.total)), commissionBase: base, rate, commission, perOrderFee, perOrder, charges: ch, chargesTotal, vatPercent, vat, due,
    direction: due > 0 ? 'pay' : due < 0 ? 'receive' : 'none', dueDate: addDays(end, Number(st.payment_terms_days) || 0), reference: `FE-${r.id}-${start.replace(/-/g, '')}`, current: start === mondayOf(londonParts().date),
    status: row ? row.status : 'Unpaid', paidOn: row && row.paid_on_txt ? row.paid_on_txt : '', paymentReference: row ? row.reference : '', note: row ? row.note : '', recordedAmount: row && row.amount != null ? Number(row.amount) : null };
}
const publicBank = st => ({ holder: st.bank_holder, bank: st.bank_name, sortCode: st.bank_sort_code, accountNumber: st.bank_account_number, iban: st.bank_iban, note: st.payment_note });
const summaryOf = s => ({ start: s.start, end: s.end, orders: s.orders, customerPaid: s.customerPaid, due: s.due, direction: s.direction, status: s.status, dueDate: s.dueDate, current: s.current });
const bizOf = r => { try { return JSON.parse(r.business || '{}'); } catch { return {}; } };
function todayHoursText(r) { const d = readHours(r.opening_hours)[londonParts().day]; return d.closed ? 'Closed today' : `${d.open}–${d.close}`; }

/* postcodes (UK). Delivery areas are outward codes like "M1" or a whole area like "M" */
const normPostcode = v => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
function outward(v) {
  const n = normPostcode(v), full = /^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/.exec(n);
  if (full) return full[1];
  return /^[A-Z]{1,2}\d[A-Z\d]?$/.test(n) ? n : null;
}
function areaMatches(areasText, postcode) {
  const list = String(areasText || '').toUpperCase().split(/[,;\n]/).map(s => s.replace(/[^A-Z0-9]/g, '')).filter(Boolean);
  if (!list.length) return true;
  const o = outward(postcode); if (!o) return false;
  return list.includes(o) || list.includes(o.replace(/\d.*$/, ''));
}

/* ---------- data access ---------- */
async function getCategories(restaurantId) {
  let categories = await q('SELECT id,name,position FROM menu_categories WHERE restaurant_id=? ORDER BY position,name', [restaurantId]);
  if (!categories.length) {
    const existing = (await q('SELECT DISTINCT category FROM menu_items WHERE restaurant_id=? ORDER BY category', [restaurantId])).map(r => r.category).filter(Boolean);
    const names = existing.length ? existing : ['Main dishes'];
    for (let i = 0; i < names.length; i++) await run('INSERT INTO menu_categories(restaurant_id,name,position) VALUES(?,?,?) ON CONFLICT DO NOTHING', [restaurantId, names[i], i]);
    categories = await q('SELECT id,name,position FROM menu_categories WHERE restaurant_id=? ORDER BY position,name', [restaurantId]);
  }
  return categories;
}
async function getMenu(restaurantId, includeUnavailable = false) {
  const catOrder = new Map((await getCategories(restaurantId)).map(c => [c.name, c.position]));
  const rows = (await q(`SELECT id,name,description,price,collection_price AS "collectionPrice",available,category,photo,allergens,position,variations,option_groups AS "optionGroups" FROM menu_items WHERE restaurant_id=?${includeUnavailable ? '' : ' AND available=1'}`, [restaurantId]))
    .map(x => ({ ...x, price: Number(x.price), collectionPrice: x.collectionPrice == null ? null : Number(x.collectionPrice), available: !!x.available, photo: outPhoto(x.photo), variations: parseJsonList(x.variations), optionGroups: parseJsonList(x.optionGroups) }));
  return rows.sort((a, b) => (catOrder.get(a.category) ?? 999) - (catOrder.get(b.category) ?? 999) || a.position - b.position || a.id - b.id);
}
async function draftSnapshot(rid) {
  const categories = (await getCategories(rid)).map(c => ({ name: c.name, position: Number(c.position) }));
  const items = (await q('SELECT id,name,description,price,collection_price,category,photo,allergens,position,variations,option_groups,available FROM menu_items WHERE restaurant_id=? ORDER BY id', [rid]))
    .map(x => ({ available: !!x.available, id: x.id, name: x.name, description: x.description, price: Number(x.price), collectionPrice: x.collection_price == null ? null : Number(x.collection_price), category: x.category, photo: x.photo || '', allergens: x.allergens || '', position: Number(x.position), variations: parseJsonList(x.variations), optionGroups: parseJsonList(x.option_groups) }));
  return { categories, items };
}
const parseSnap = row => { try { const v = JSON.parse(row.snapshot); return { categories: Array.isArray(v.categories) ? v.categories : [], items: Array.isArray(v.items) ? v.items : [] }; } catch { return { categories: [], items: [] }; } };
async function getSnapshotRow(rid) {
  let row = await one('SELECT * FROM menu_published WHERE restaurant_id=?', [rid]);
  if (!row) {
    const snap = await draftSnapshot(rid);
    await run('INSERT INTO menu_published(restaurant_id,snapshot,published_at) VALUES(?,?,?) ON CONFLICT (restaurant_id) DO NOTHING', [rid, JSON.stringify(snap), snap.items.length ? now() : null]);
    row = await one('SELECT * FROM menu_published WHERE restaurant_id=?', [rid]);
  }
  return row;
}
async function getPublishedMenu(rid) {
  const snap = parseSnap(await getSnapshotRow(rid)), live = new Map((await q('SELECT id,available FROM menu_items WHERE restaurant_id=?', [rid])).map(x => [x.id, !!x.available]));
  const cats = [...snap.categories].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name)), order = new Map(cats.map(c => [c.name, c.position]));
  const menu = snap.items.filter(i => live.has(i.id) ? live.get(i.id) : i.available !== false).map(i => ({ id: i.id, name: i.name, description: i.description, price: i.price, collectionPrice: i.collectionPrice, available: true, category: i.category, photo: outPhoto(i.photo), allergens: i.allergens, position: i.position, variations: i.variations || [], optionGroups: i.optionGroups || [] }))
    .sort((a, b) => (order.get(a.category) ?? 999) - (order.get(b.category) ?? 999) || a.position - b.position || a.id - b.id);
  return { categories: cats.map((c, i) => ({ id: i, name: c.name, position: c.position })), menu };
}
async function publishedItem(rid, itemId) {
  const snap = parseSnap(await getSnapshotRow(rid)), i = snap.items.find(x => x.id === itemId); if (!i) return null;
  const live = await one('SELECT available FROM menu_items WHERE id=? AND restaurant_id=?', [itemId, rid]);
  return { id: i.id, name: i.name, price: i.price, collection_price: i.collectionPrice, available: live ? live.available : (i.available === false ? 0 : 1), variations: i.variations || [], option_groups: i.optionGroups || [] };
}
async function publishState(rid) {
  const row = await getSnapshotRow(rid), pub = parseSnap(row), draft = await draftSnapshot(rid);
  const pm = new Map(pub.items.map(i => [i.id, i])), dm = new Map(draft.items.map(i => [i.id, i])), strip = i => JSON.stringify({ ...i, position: 0, available: true });
  const added = draft.items.filter(i => !pm.has(i.id)).length, removed = pub.items.filter(i => !dm.has(i.id)).length, changed = draft.items.filter(i => pm.has(i.id) && strip(i) !== strip(pm.get(i.id))).length;
  const orderChanged = draft.items.some(i => pm.has(i.id) && pm.get(i.id).position !== i.position), key = c => JSON.stringify(c.map(x => [x.name, x.position]));
  const categoriesChanged = key([...draft.categories].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name))) !== key([...pub.categories].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name)));
  const live = new Map((await q('SELECT id,available FROM menu_items WHERE restaurant_id=?', [rid])).map(x => [x.id, !!x.available]));
  return { publishedAt: row.published_at || null, everPublished: !!row.published_at, dirty: !!(added || removed || changed || orderChanged || categoriesChanged), added, removed, changed, orderChanged, categoriesChanged, liveItems: pub.items.filter(i => live.has(i.id) ? live.get(i.id) : i.available !== false).length };
}
async function ratingStats(restaurantId) {
  const s = await one('SELECT AVG(rating) AS avg, COUNT(*) AS n FROM reviews WHERE restaurant_id=?', [restaurantId]);
  return { rating: s.n ? Math.round(Number(s.avg) * 10) / 10 : null, reviews: Number(s.n) };
}
const REVIEW_TAGS = { good: ['Tasty food', 'Great service', 'Fast delivery', 'Good value', 'Well packaged', 'Generous portions'], bad: ['Late delivery', 'Cold/Melted food', 'Bad service', 'Wrong or missing items', 'Poor quality', 'Not worth the price'] };
const reviewTags = v => { try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a.filter(t => REVIEW_TAGS.good.includes(t) || REVIEW_TAGS.bad.includes(t)) : []; } catch { return []; } };
const reviewOut = (r, withOrder = false) => ({ id: r.id, customerName: String(r.customer_name).split(' ')[0], rating: r.rating, comment: r.comment, reply: r.reply, createdAt: r.created_at, tags: reviewTags(r.tags), ...(withOrder ? { orderId: r.order_id } : {}) });
const getReviews = async (restaurantId, limit = 30, withOrder = false) => (await q('SELECT * FROM reviews WHERE restaurant_id=? ORDER BY created_at DESC LIMIT ?', [restaurantId, limit])).map(r => reviewOut(r, withOrder));
/* ---------- promo codes + table bookings ---------- */
const addDays = (dateStr, n) => { const d = new Date(dateStr + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
async function checkPromo(restaurantId, codeIn, subtotal) {
  const code = String(codeIn || '').trim().toUpperCase().slice(0, 30);
  if (!code) return { error: 'Enter a promo code.' };
  const p = await one('SELECT * FROM promo_codes WHERE restaurant_id=? AND code=?', [restaurantId, code]);
  if (!p || !p.active) return { error: 'That promo code is not valid for this restaurant.' };
  if (p.expires_on && londonParts().date > p.expires_on) return { error: 'That promo code has expired.' };
  if (p.max_uses != null && p.uses >= p.max_uses) return { error: 'That promo code has been fully used.' };
  const minOrder = Number(p.min_order);
  if (subtotal < minOrder) return { error: `This code needs an order of at least £${minOrder.toFixed(2)}.` };
  const value = Number(p.value), raw = p.kind === 'percent' ? subtotal * value / 100 : value;
  return { id: p.id, code, kind: p.kind, value, minOrder, discount: Math.round(Math.min(raw, subtotal) * 100) / 100 };
}
function checkBookingSlot(r, date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{1,2}:\d{2}$/.test(time)) return 'Choose a valid date and time.';
  const d = new Date(date + 'T12:00:00Z');
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== date) return 'Choose a valid date.';
  const mins = toMin(time); if (mins >= 24 * 60) return 'Choose a valid time.';
  const t = londonParts();
  if (date < t.date) return 'That date has already passed.';
  if (date > addDays(t.date, 60)) return 'Bookings can be made up to 60 days ahead.';
  if (date === t.date && mins < t.minutes + 30) return 'Choose a time at least 30 minutes from now.';
  const h = readHours(r.opening_hours)[(d.getUTCDay() + 6) % 7];
  if (h.closed) return `${r.name} is closed on that day.`;
  const o = toMin(h.open), c = toMin(h.close);
  if (!(o < c ? (mins >= o && mins <= c - 30) : mins >= o)) return `Choose a time within opening hours (${h.open}–${h.close}).`;
  return '';
}
/* ---------- offers ---------- */
const money2 = n => Math.round(n * 100) / 100;
const readAreaFees = text => { try { const v = JSON.parse(text); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } };
function areaFeeFor(r, postcode) {
  const fees = readAreaFees(r.area_fees), o = outward(postcode); if (!o) return null;
  const k = [o, o.replace(/\d.*$/, '')].find(x => fees[x] != null);
  return k ? Number(fees[k]) : null;
}
function offerLabel(o) {
  if (o.title) return o.title;
  const base = o.kind === 'percent' ? `${Number(o.value)}% off` : o.kind === 'amount' ? `£${Number(o.value).toFixed(2)} off` : 'Free delivery';
  return base + (Number(o.min_order) > 0 ? ` over £${Number(o.min_order).toFixed(2)}` : '') + (o.order_type === 'Collection' ? ' on collection' : (o.order_type === 'Delivery' && o.kind !== 'free_delivery') ? ' on delivery' : '');
}
async function activeOffers(restaurantId) {
  const today = londonParts().date;
  return q('SELECT * FROM offers WHERE restaurant_id=? AND active=1 AND (starts_on IS NULL OR starts_on <= ?) AND (ends_on IS NULL OR ends_on >= ?) ORDER BY id', [restaurantId, today, today]);
}
function bestOffer(offers, subtotal, orderType, fee) {
  let best = null;
  for (const o of offers) {
    if (o.order_type !== 'Any' && o.order_type !== orderType) continue;
    if (subtotal < Number(o.min_order)) continue;
    let discount = 0, freeDelivery = false, benefit = 0;
    if (o.kind === 'percent') benefit = discount = money2(Math.min(subtotal * Number(o.value) / 100, subtotal));
    else if (o.kind === 'amount') benefit = discount = money2(Math.min(Number(o.value), subtotal));
    else if (orderType === 'Delivery' && fee > 0) { freeDelivery = true; benefit = fee; } else continue;
    if (benefit > 0 && (!best || benefit > best.benefit)) best = { id: o.id, label: offerLabel(o), discount, freeDelivery, benefit };
  }
  return best;
}
const offerOut = o => ({ id: o.id, label: offerLabel(o), kind: o.kind, value: Number(o.value), minOrder: Number(o.min_order), orderType: o.order_type });
const resvOut = x => ({ id: x.id, customerName: x.customer_name, phone: x.phone, partySize: x.party_size, date: x.reserve_date, time: x.reserve_time, notes: x.notes || '', status: x.status, createdAt: x.created_at });
function orderOut(o) {
  return { id: o.id, restaurantId: o.restaurant_id, restaurantName: o.restaurant_name, customerName: o.customer_name, phone: o.phone, address: o.address, postcode: o.postcode || '', notes: o.notes || '', orderType: o.order_type, items: typeof o.items_json === 'string' ? JSON.parse(o.items_json) : o.items_json, subtotal: Number(o.subtotal), deliveryFee: Number(o.delivery_fee), total: Number(o.total), discount: Number(o.discount || 0), promoCode: o.promo_code || '', offerTitle: o.offer_title || '', offerDiscount: Number(o.offer_discount || 0), bagFee: Number(o.bag_fee || 0), courierId: o.courier_id || null, courierName: o.courier_name || '', status: o.status, createdAt: o.created_at, paymentMethod: o.payment_method || 'Cash', scheduledFor: o.scheduled_for || null };
}
const orderSelect = 'SELECT o.*, r.name AS restaurant_name, c.name AS courier_name FROM orders o JOIN restaurants r ON r.id=o.restaurant_id LEFT JOIN couriers c ON c.id=o.courier_id';
async function restaurantCard(r, postcode) {
  const stats = await ratingStats(r.id);
  return { sponsored: !!r.featured_until && new Date(r.featured_until).getTime() > Date.now(), id: r.id, name: r.name, cuisine: r.cuisine, category: r.category, description: r.description, service: r.service, deliveryFee: Number(r.delivery_fee), minimum: Number(r.minimum_order), time: r.preparation_time, online: !!r.is_online, paused: isPaused(r), openNow: isOpenNow(r), todayHours: todayHoursText(r), image: outPhoto(r.image), address: r.address, takesBookings: !!r.takes_bookings, offers: (await activeOffers(r.id)).map(offerOut), ...stats, deliversHere: postcode ? areaMatches(r.delivery_areas, postcode) : null };
}

/* ---------- API ---------- */
async function api(req, res, pathname, url) {
  const method = req.method;
  if (method !== 'GET' && method !== 'HEAD' && !/application\/json/i.test(req.headers['content-type'] || '')) return send(res, 415, { error: 'Send JSON.' });

  if (method === 'GET' && pathname === '/api/health') return send(res, 200, { ok: true });

  /* ----- public: browse ----- */
  if (method === 'GET' && pathname === '/api/restaurants') {
    const postcode = url.searchParams.get('postcode') || '';
    const all = await q('SELECT r.* FROM restaurants r ORDER BY r.id'), rows = [];
    for (const r of all) if ((await getPublishedMenu(r.id)).menu.length) rows.push(r);
    const cards = await Promise.all(rows.map(r => restaurantCard(r, postcode)));
    return send(res, 200, cards.filter(r => r.deliversHere !== false));
  }
  const rMatch = pathname.match(/^\/api\/restaurants\/(\d+)$/);
  if (method === 'GET' && rMatch) {
    const r = await one('SELECT * FROM restaurants WHERE id=?', [Number(rMatch[1])]);
    if (!r) return send(res, 404, { error: 'Restaurant not found.' });
    const [card, pubMenu, reviewList] = await Promise.all([restaurantCard(r, url.searchParams.get('postcode') || ''), getPublishedMenu(r.id), getReviews(r.id)]), categories = pubMenu.categories, menu = pubMenu.menu;
    return send(res, 200, { ...card, slots: orderSlots(r), openingHours: readHours(r.opening_hours), phone: r.phone, deliveryAreas: r.delivery_areas, areaFees: readAreaFees(r.area_fees), bagFee: Number(r.bag_fee) || 0, bagFeeFor: r.bag_fee_for || 'Any', categories: categories.map(c => c.name), menu, reviewList });
  }
  const imgMatch = pathname.match(/^\/uploads\/([a-f0-9]{32}\.(?:jpg|png|webp))$/);
  if (method === 'GET' && imgMatch) {
    const img = await one('SELECT content_type,data FROM images WHERE name=?', [imgMatch[1]]);
    if (!img) return send(res, 404, { error: 'Not found.' });
    res.writeHead(200, { 'Content-Type': img.content_type, 'Content-Length': img.data.length, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' }); return res.end(img.data);
  }

  /* ----- partner auth ----- */
  if (method === 'POST' && pathname === '/api/partner/register') {
    if (hit('reg:' + clientIp(req), 60 * 60 * 1000) > 10) return send(res, 429, { error: 'Too many sign-ups from this connection. Try again later.' });
    const b = await readBody(req);
    if (!validEmail(b.email) || typeof b.password !== 'string' || b.password.length < 10 || !validText(b.restaurantName, 100) || !validText(b.cuisine, 80)) return send(res, 400, { error: 'Enter a valid email, a password with at least 10 characters, a restaurant name and a cuisine.' });
    const salt = crypto.randomBytes(16).toString('hex'), email = b.email.trim().toLowerCase(), pwHash = await hashPassword(b.password, salt);
    let ownerId;
    try {
      ownerId = await tx(async c => {
        const o = await one('INSERT INTO owners(email,salt,password_hash,created_at) VALUES(?,?,?,?) RETURNING id', [email, salt, pwHash, now()], c);
        await run('INSERT INTO restaurants(owner_id,name,cuisine,category,phone,address,opening_hours,created_at) VALUES(?,?,?,?,?,?,?,?)', [o.id, b.restaurantName.trim(), b.cuisine.trim(), String(b.category || 'Other').trim().slice(0, 60), String(b.phone || '').slice(0, 40), String(b.address || '').slice(0, 240), parseHours(null), now()], c);
        await run("INSERT INTO menu_published(restaurant_id,snapshot,published_at) SELECT id,'{\"categories\":[],\"items\":[]}',NULL FROM restaurants WHERE owner_id=?", [o.id], c);
        return o.id;
      });
    } catch (e) { return isUnique(e) ? send(res, 409, { error: 'This email already has a partner account. Please sign in.' }) : send(res, 400, { error: 'Could not create the account. Check your details and try again.' }); }
    return send(res, 201, { ok: true, token: await createSession('owner', ownerId) });
  }
  if (method === 'POST' && pathname === '/api/partner/login') {
    const b = await readBody(req), email = String(b.email || '').trim().toLowerCase(), key = 'plogin:' + email;
    if (peek(key, 15 * 60 * 1000) >= 10) return send(res, 429, { error: 'Too many attempts. Wait 15 minutes and try again.' });
    const owner = await one('SELECT * FROM owners WHERE email=?', [email]);
    const ok = owner && typeof b.password === 'string' && safeEqual(await hashPassword(b.password, owner.salt), owner.password_hash);
    if (!ok) { hit(key, 15 * 60 * 1000); return send(res, 401, { error: 'Email or password does not match.' }); }
    buckets.delete(key);
    /* the in-restaurant order tablet stays signed in for 30 days, so it is never logged out in the middle of service */
    return send(res, 200, { ok: true, token: await createSession('owner', owner.id, b.tablet === true ? 30 * 24 * 60 * 60 * 1000 : undefined) });
  }
  if (method === 'POST' && pathname === '/api/partner/logout') { await endSession(req); return send(res, 200, { ok: true }); }

  /* ----- customer auth ----- */
  if (method === 'POST' && pathname === '/api/customer/register') {
    if (hit('creg:' + clientIp(req), 60 * 60 * 1000) > 20) return send(res, 429, { error: 'Too many sign-ups. Try again later.' });
    const b = await readBody(req);
    if (!validText(b.name, 100) || !validEmail(b.email) || typeof b.password !== 'string' || b.password.length < 8) return send(res, 400, { error: 'Enter your name, a valid email and a password with at least 8 characters.' });
    const email = b.email.trim().toLowerCase(), salt = crypto.randomBytes(16).toString('hex');
    try {
      const c = await one('INSERT INTO customers(email,name,phone,salt,password_hash,created_at) VALUES(?,?,?,?,?,?) RETURNING id', [email, b.name.trim(), String(b.phone || '').slice(0, 40), salt, await hashPassword(b.password, salt), now()]);
      return send(res, 201, { ok: true, token: await createSession('customer', c.id) });
    } catch (e) { if (isUnique(e)) return send(res, 409, { error: 'This email already has an account. Please sign in.' }); throw e; }
  }
  if (method === 'POST' && pathname === '/api/customer/login') {
    const b = await readBody(req), email = String(b.email || '').trim().toLowerCase(), key = 'clogin:' + email;
    if (peek(key, 15 * 60 * 1000) >= 10) return send(res, 429, { error: 'Too many attempts. Wait 15 minutes and try again.' });
    const c = await one('SELECT * FROM customers WHERE email=?', [email]);
    if (!c || typeof b.password !== 'string' || !safeEqual(await hashPassword(b.password, c.salt), c.password_hash)) { hit(key, 15 * 60 * 1000); return send(res, 401, { error: 'Email or password does not match.' }); }
    buckets.delete(key);
    return send(res, 200, { ok: true, token: await createSession('customer', c.id) });
  }
  if (method === 'POST' && pathname === '/api/customer/logout') { await endSession(req); return send(res, 200, { ok: true }); }
  if (pathname === '/api/customer/me') {
    const s = await getSession(req, 'customer');
    if (!s) return send(res, 401, { error: 'Please sign in.' });
    const c = await one('SELECT * FROM customers WHERE id=?', [s.user_id]);
    if (!c) return send(res, 401, { error: 'Please sign in.' });
    if (method === 'PUT') {
      const b = await readBody(req);
      if (!validText(b.name, 100)) return send(res, 400, { error: 'Enter your name.' });
      await run('UPDATE customers SET name=?,phone=?,address=?,postcode=? WHERE id=?', [b.name.trim(), String(b.phone || '').slice(0, 40), String(b.address || '').slice(0, 240), String(b.postcode || '').slice(0, 12), c.id]);
      return send(res, 200, { ok: true });
    }
    if (method === 'GET') {
      const orders = (await q(`${orderSelect} WHERE o.customer_id=? ORDER BY o.created_at DESC LIMIT 50`, [c.id])).map(orderOut);
      return send(res, 200, { profile: { name: c.name, email: c.email, phone: c.phone, address: c.address, postcode: c.postcode }, orders });
    }
  }

  /* ----- customer: promo preview + table bookings ----- */
  if (method === 'POST' && pathname === '/api/promo/check') {
    if (hit('promo:' + clientIp(req), 15 * 60 * 1000) > 60) return send(res, 429, { error: 'Too many attempts. Please wait a moment.' });
    const b = await readBody(req), pc = await checkPromo(Number(b.restaurantId) || 0, b.code, Math.max(0, Number(b.subtotal) || 0));
    if (pc.error) return send(res, 400, { error: pc.error });
    return send(res, 200, { ok: true, code: pc.code, kind: pc.kind, value: pc.value, minOrder: pc.minOrder, discount: pc.discount, label: pc.kind === 'percent' ? `${pc.value}% off` : `£${pc.value.toFixed(2)} off` });
  }
  if (method === 'POST' && pathname === '/api/reservations') {
    if (hit('resv:' + clientIp(req), 60 * 60 * 1000) > 10) return send(res, 429, { error: 'Too many booking requests from this connection. Try again later.' });
    const b = await readBody(req), r = await one('SELECT * FROM restaurants WHERE id=?', [Number(b.restaurantId) || 0]);
    if (!r || !r.takes_bookings) return send(res, 404, { error: 'This restaurant is not taking table bookings.' });
    const size = Number(b.partySize);
    if (!validText(b.customerName, 100) || digits(b.phone).length < 7 || digits(b.phone).length > 15 || !Number.isInteger(size) || size < 1 || size > 20) return send(res, 400, { error: 'Add your name, a valid phone number and a party size from 1 to 20.' });
    const date = String(b.date || ''), time = String(b.time || ''), bad = checkBookingSlot(r, date, time);
    if (bad) return send(res, 400, { error: bad });
    const id = 'TB-' + crypto.randomBytes(4).toString('hex').toUpperCase(), cs = await getSession(req, 'customer');
    await run('INSERT INTO reservations(id,restaurant_id,customer_id,customer_name,phone,party_size,reserve_date,reserve_time,notes,status,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)',
      [id, r.id, cs ? cs.user_id : null, b.customerName.trim(), String(b.phone).trim(), size, date, time.padStart(5, '0'), String(b.notes || '').trim().slice(0, 300), 'Pending', now()]);
    return send(res, 201, { ok: true, reservationId: id });
  }
  const bkMatch = pathname.match(/^\/api\/reservations\/(TB-[A-F0-9]{8})(\/cancel)?$/);
  if (bkMatch && ((method === 'GET' && !bkMatch[2]) || (method === 'POST' && bkMatch[2]))) {
    if (hit('btrack:' + clientIp(req), 15 * 60 * 1000) > 120) return send(res, 429, { error: 'Too many requests. Please wait a moment.' });
    const body = method === 'POST' ? await readBody(req) : {};
    const x = await one('SELECT v.*, r.name AS restaurant_name, r.phone AS restaurant_phone FROM reservations v JOIN restaurants r ON r.id=v.restaurant_id WHERE v.id=?', [bkMatch[1]]);
    const cs = await getSession(req, 'customer'), phone = digits(method === 'GET' ? url.searchParams.get('phone') : body.phone);
    if (!x || !((cs && x.customer_id === cs.user_id) || (phone.length >= 7 && phone === digits(x.phone)))) return send(res, 404, { error: 'We could not find that booking. Check the reference and phone number.' });
    if (method === 'GET') return send(res, 200, { ...resvOut(x), restaurantName: x.restaurant_name, restaurantPhone: x.restaurant_phone });
    if (!['Pending', 'Confirmed'].includes(x.status)) return send(res, 409, { error: 'This booking can no longer be cancelled.' });
    await run("UPDATE reservations SET status='Cancelled' WHERE id=?", [x.id]);
    return send(res, 200, { ok: true });
  }

  /* ----- customer: place + track orders, review ----- */
  if (method === 'POST' && pathname === '/api/orders') {
    if (hit('order:' + clientIp(req), 60 * 60 * 1000) > 40) return send(res, 429, { error: 'Too many orders from this connection. Try again later.' });
    const b = await readBody(req), r = await one('SELECT * FROM restaurants WHERE id=?', [Number(b.restaurantId) || 0]);
    if (!r) return send(res, 404, { error: 'Restaurant not found.' });
    if (!r.is_online) return send(res, 409, { error: 'This restaurant is not taking orders at the moment.' });
    if (isPaused(r)) return send(res, 409, { error: `${r.name} is not taking orders for a short while. Please try again soon.` });
    let scheduledFor = null;
    if (b.scheduledFor) {
      const want = new Date(b.scheduledFor).getTime(), slot = Number.isFinite(want) && orderSlots(r).find(x => new Date(x.value).getTime() === want);
      if (!slot) return send(res, 409, { error: 'That time is no longer available. Please choose another time.' });
      scheduledFor = slot.value;
    } else if (!isOpenNow(r)) return send(res, 409, { error: `${r.name} is closed right now or no longer taking last orders. Today's hours: ${todayHoursText(r)}.` });
    const paymentMethod = b.paymentMethod === 'Card' ? 'Card' : 'Cash';
    const orderType = b.orderType === 'Collection' ? 'Collection' : 'Delivery';
    if ((orderType === 'Delivery' && r.service === 'Collection') || (orderType === 'Collection' && r.service === 'Delivery')) return send(res, 400, { error: 'This restaurant does not offer that order type.' });
    if (!validText(b.customerName, 100) || digits(b.phone).length < 7 || digits(b.phone).length > 15 || !Array.isArray(b.items) || !b.items.length || b.items.length > 50) return send(res, 400, { error: 'Add your name, a valid phone number and at least one menu item.' });
    let address = '', postcode = '';
    if (orderType === 'Delivery') {
      address = String(b.address || '').trim(); postcode = normPostcode(b.postcode);
      if (!validText(address, 240) || !outward(postcode)) return send(res, 400, { error: 'Enter your delivery address and a valid UK postcode.' });
      if (!areaMatches(r.delivery_areas, postcode)) return send(res, 400, { error: `${r.name} does not deliver to ${postcode}. Try collection or another restaurant.` });
    }
    const items = []; let subtotal = 0;
    for (const entry of b.items) {
      const quantity = Number(entry.quantity), item = await publishedItem(r.id, Number(entry.menuItemId) || 0);
      if (!item || !item.available || !Number.isInteger(quantity) || quantity < 1 || quantity > 30) return send(res, 400, { error: 'One of the selected items is no longer available. Refresh the menu and try again.' });
      const pl = priceLine(item, orderType, entry); if (pl.error) return send(res, 400, { error: pl.error });
      const line = { menuItemId: item.id, name: item.name, price: pl.unit, quantity }; if (pl.variation) line.variation = pl.variation; if (pl.options.length) line.options = pl.options;
      items.push(line); subtotal += pl.unit * quantity;
    }
    subtotal = Math.round(subtotal * 100) / 100;
    if (subtotal < Number(r.minimum_order)) return send(res, 400, { error: `The minimum order for this restaurant is £${Number(r.minimum_order).toFixed(2)}.` });
    const feeFull = orderType === 'Delivery' ? (areaFeeFor(r, postcode) ?? Number(r.delivery_fee)) : 0, ob = bestOffer(await activeOffers(r.id), subtotal, orderType, feeFull);
    const offerDiscount = ob ? ob.discount : 0, offerTitle = ob ? ob.label : '', deliveryFee = ob && ob.freeDelivery ? 0 : feeFull;
    let discount = 0, promoId = null, promoCode = '';
    if (String(b.promoCode || '').trim()) {
      const pc = await checkPromo(r.id, b.promoCode, money2(subtotal - offerDiscount));
      if (pc.error) return send(res, 400, { error: pc.error });
      discount = pc.discount; promoId = pc.id; promoCode = pc.code;
    }
    const bagFee = Number(r.bag_fee) > 0 && (r.bag_fee_for === 'Any' || r.bag_fee_for === orderType) ? Number(r.bag_fee) : 0;
    const total = money2(subtotal - offerDiscount - discount + deliveryFee + bagFee);
    const id = 'FE-' + crypto.randomBytes(4).toString('hex').toUpperCase(), cs = await getSession(req, 'customer');
    const placed = await tx(async c => {
      if (promoId && !(await run('UPDATE promo_codes SET uses=uses+1 WHERE id=? AND active=1 AND (max_uses IS NULL OR uses < max_uses)', [promoId], c))) return false;
      await run('INSERT INTO orders(id,restaurant_id,customer_name,phone,address,postcode,notes,items_json,subtotal,delivery_fee,total,order_type,status,created_at,customer_id,discount,promo_code,offer_title,offer_discount,bag_fee,payment_method,scheduled_for) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
        [id, r.id, b.customerName.trim(), String(b.phone).trim(), address, postcode, String(b.notes || '').trim().slice(0, 300), JSON.stringify(items), subtotal, deliveryFee, total, orderType, 'New', now(), cs ? cs.user_id : null, discount, promoCode, offerTitle, offerDiscount, bagFee, paymentMethod, scheduledFor], c);
      return true;
    });
    if (!placed) return send(res, 400, { error: 'That promo code has just run out. Remove it and place the order again.' });
    return send(res, 201, { ok: true, orderId: id, total, discount, offerDiscount, offerTitle, scheduledFor });
  }
  const oMatch = pathname.match(/^\/api\/orders\/(FE-[A-F0-9]{8})(\/review)?$/);
  if (oMatch && (method === 'GET' ? !oMatch[2] : method === 'POST' && oMatch[2])) {
    if (hit('track:' + clientIp(req), 15 * 60 * 1000) > 300) return send(res, 429, { error: 'Too many requests. Please wait a moment.' });
    const body = method === 'POST' ? await readBody(req) : {};
    const o = await one(`${orderSelect} WHERE o.id=?`, [oMatch[1]]);
    const cs = await getSession(req, 'customer');
    const phone = digits(method === 'GET' ? url.searchParams.get('phone') : body.phone);
    const allowed = o && ((cs && o.customer_id === cs.user_id) || (phone.length >= 7 && phone === digits(o.phone)));
    if (!allowed) return send(res, 404, { error: 'We could not find that order. Check the order number and phone number.' });
    const existing = await one('SELECT * FROM reviews WHERE order_id=?', [o.id]);
    if (method === 'GET') {
      const r = await one('SELECT phone,preparation_time FROM restaurants WHERE id=?', [o.restaurant_id]);
      return send(res, 200, { ...orderOut(o), restaurantPhone: r.phone, estimate: r.preparation_time, review: existing ? reviewOut(existing) : null });
    }
    const rating = Number(body.rating);
    if (o.status !== 'Completed') return send(res, 409, { error: 'You can review an order once it is completed.' });
    if (existing) return send(res, 409, { error: 'You have already reviewed this order.' });
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return send(res, 400, { error: 'Choose a rating from 1 to 5 stars.' });
    try { await run('INSERT INTO reviews(order_id,restaurant_id,customer_name,rating,comment,created_at,tags) VALUES(?,?,?,?,?,?,?)', [o.id, o.restaurant_id, o.customer_name, rating, String(body.comment || '').trim().slice(0, 500), now(), JSON.stringify([...new Set(Array.isArray(body.tags) ? body.tags : [])].filter(t => REVIEW_TAGS.good.includes(t) || REVIEW_TAGS.bad.includes(t)).slice(0, 8))]); }
    catch (e) { if (isUnique(e)) return send(res, 409, { error: 'You have already reviewed this order.' }); throw e; }
    return send(res, 201, { ok: true });
  }

  /* ----- platform admin ----- */
  if (pathname.startsWith('/api/admin/')) {
    const adminCount = async () => (await one('SELECT COUNT(*) AS n FROM admins')).n;
    if (method === 'GET' && pathname === '/api/admin/state') return send(res, 200, { hasAdmin: Number(await adminCount()) > 0, setupAvailable: !!process.env.ADMIN_SETUP_CODE && Number(await adminCount()) === 0 });
    if (method === 'POST' && pathname === '/api/admin/setup') {
      if (hit('asetup:' + clientIp(req), 60 * 60 * 1000) > 10) return send(res, 429, { error: 'Too many attempts. Try again later.' });
      const b = await readBody(req);
      if (!process.env.ADMIN_SETUP_CODE || Number(await adminCount()) > 0) return send(res, 403, { error: 'Admin set-up is not available.' });
      if (typeof b.code !== 'string' || !safeEqual(sha(b.code), sha(process.env.ADMIN_SETUP_CODE))) return send(res, 403, { error: 'The set-up code is not correct.' });
      if (!validEmail(b.email) || typeof b.password !== 'string' || b.password.length < 10) return send(res, 400, { error: 'Enter a valid email and a password with at least 10 characters.' });
      const salt = crypto.randomBytes(16).toString('hex'), row = await one('INSERT INTO admins(email,salt,password_hash) VALUES(?,?,?) RETURNING id', [b.email.trim().toLowerCase(), salt, await hashPassword(b.password, salt)]);
      return send(res, 201, { ok: true, token: await createSession('admin', row.id) });
    }
    if (method === 'POST' && pathname === '/api/admin/login') {
      const b = await readBody(req), email = String(b.email || '').trim().toLowerCase(), key = 'alogin:' + email;
      if (peek(key, 15 * 60 * 1000) >= 10) return send(res, 429, { error: 'Too many attempts. Wait 15 minutes and try again.' });
      const a = await one('SELECT * FROM admins WHERE email=?', [email]);
      if (!(a && typeof b.password === 'string' && safeEqual(await hashPassword(b.password, a.salt), a.password_hash))) { hit(key, 15 * 60 * 1000); return send(res, 401, { error: 'Email or password does not match.' }); }
      buckets.delete(key); return send(res, 200, { ok: true, token: await createSession('admin', a.id) });
    }
    const asession = await getSession(req, 'admin');
    if (!asession) return send(res, 401, { error: 'Please sign in to the First Eat admin.', seen: seenAuth(req) });
    if (method === 'POST' && pathname === '/api/admin/logout') { await endSession(req); return send(res, 200, { ok: true }); }
    const st = await getSettings();
    if (method === 'GET' && pathname === '/api/admin/settings') return send(res, 200, { settings: st });
    if (method === 'PUT' && pathname === '/api/admin/settings') {
      const b = await readBody(req), num = (k, lo, hi) => { const v = Number(b[k]); return Number.isFinite(v) && v >= lo && v <= hi ? String(v) : null; };
      const next = { commission_percent: num('commission_percent', 0, 100), per_order_fee: num('per_order_fee', 0, 50), vat_percent: num('vat_percent', 0, 100), payment_terms_days: num('payment_terms_days', 0, 90), campaign_price_per_day: num('campaign_price_per_day', 0, 1000) };
      if (Object.values(next).some(v => v === null)) return send(res, 400, { error: 'Check the numbers: commission and VAT are 0 to 100, per-order fee 0 to 50, terms 0 to 90 days.' });
      for (const k of ['bank_holder', 'bank_name', 'bank_sort_code', 'bank_account_number', 'bank_iban', 'payment_note']) next[k] = String(b[k] || '').trim().slice(0, k === 'payment_note' ? 300 : 80);
      await tx(async c => { for (const [k, v] of Object.entries(next)) await run('INSERT INTO platform_settings(key,value) VALUES(?,?) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value', [k, v], c); });
      return send(res, 200, { ok: true });
    }
    if (method === 'GET' && pathname === '/api/admin/overview') {
      const wk = url.searchParams.get('week') || recentWeeks(1)[0]; if (!validWeek(wk)) return send(res, 400, { error: 'Choose a week that starts on a Monday.' });
      const rs = await q('SELECT r.*, o.email AS owner_email FROM restaurants r JOIN owners o ON o.id=r.owner_id ORDER BY r.id');
      const rows = await Promise.all(rs.map(async r => { const s = await statementFor(r, wk, st); return { id: r.id, name: r.name, email: r.owner_email, rate: s.rate, customRate: r.commission_percent != null, orders: s.orders, customerPaid: s.customerPaid, due: s.due, direction: s.direction, status: s.status, reference: s.reference }; }));
      return send(res, 200, { week: wk, weeks: recentWeeks(12), rows, totals: { orders: rows.reduce((x, r) => x + r.orders, 0), sales: money2(rows.reduce((x, r) => x + r.customerPaid, 0)), toCollect: money2(rows.filter(r => r.due > 0 && r.status !== 'Paid').reduce((x, r) => x + r.due, 0)), toPay: money2(rows.filter(r => r.due < 0 && r.status !== 'Paid').reduce((x, r) => x - r.due, 0)) } });
    }
    if (method === 'POST' && pathname === '/api/admin/accounts') {
      const b = await readBody(req), email = String(b.email || '').trim().toLowerCase();
      const names = (Array.isArray(b.restaurants) ? b.restaurants : []).map(x => ({ name: String(x && x.name || '').trim().slice(0, 100), cuisine: String(x && x.cuisine || '').trim().slice(0, 80) || 'Other' })).filter(x => x.name);
      if (!validEmail(email)) return send(res, 400, { error: 'Enter a valid email for the account.' });
      if (!names.length) return send(res, 400, { error: 'Add at least one restaurant name (one per line).' });
      if (names.length > 500) return send(res, 400, { error: 'Add up to 500 restaurants at a time.' });
      const exists = await one('SELECT id FROM owners WHERE email=?', [email]);
      if (!exists && (typeof b.password !== 'string' || b.password.length < 10)) return send(res, 400, { error: 'This email has no account yet. Choose a password with at least 10 characters.' });
      const salt = crypto.randomBytes(16).toString('hex'), pwHash = exists ? '' : await hashPassword(b.password, salt);
      const made = await tx(async c => {
        const ow = exists || await one('INSERT INTO owners(email,salt,password_hash,created_at) VALUES(?,?,?,?) RETURNING id', [email, salt, pwHash, now()], c);
        for (const x of names) {
          const r = await one('INSERT INTO restaurants(owner_id,name,cuisine,category,opening_hours,created_at) VALUES(?,?,?,?,?,?) RETURNING id', [ow.id, x.name, x.cuisine, 'Other', parseHours(null), now()], c);
          await run("INSERT INTO menu_published(restaurant_id,snapshot,published_at) VALUES(?,'{\"categories\":[],\"items\":[]}',NULL)", [r.id], c);
        }
        return { created: !exists, added: names.length };
      });
      return send(res, 201, { ok: true, ...made, email });
    }
    const arMatch = pathname.match(/^\/api\/admin\/restaurants\/(\d+)(?:\/(charges|statement\/(\d{4}-\d{2}-\d{2})\/status|statement\/(\d{4}-\d{2}-\d{2})))?$/);
    if (arMatch) {
      const r = await one('SELECT r.*, o.email AS owner_email FROM restaurants r JOIN owners o ON o.id=r.owner_id WHERE r.id=?', [Number(arMatch[1])]);
      if (!r) return send(res, 404, { error: 'Restaurant not found.' });
      if (method === 'GET' && !arMatch[2]) {
        const biz = bizOf(r), weeks = await Promise.all(recentWeeks(12).map(async w => summaryOf(await statementFor(r, w, st))));
        return send(res, 200, { restaurant: { id: r.id, name: r.name, email: r.owner_email, phone: r.phone, address: r.address, commissionPercent: r.commission_percent != null ? Number(r.commission_percent) : null, defaultRate: Number(st.commission_percent), featuredUntil: r.featured_until || null },
          bank: { holder: biz.bankHolder || '', bank: biz.bankName || '', sortCode: biz.sortCode || '', accountLast4: biz.accountLast4 || '' }, weeks, charges: (await q('SELECT id,kind,description,amount,created_by,created_at FROM charges WHERE restaurant_id=? ORDER BY created_at DESC, id DESC LIMIT 30', [r.id])).map(c => ({ ...c, amount: Number(c.amount) })) });
      }
      if (method === 'PUT' && !arMatch[2]) {
        const b = await readBody(req);
        if (b.ownerEmail !== undefined) {
          const em = String(b.ownerEmail || '').trim().toLowerCase(), ow = validEmail(em) ? await one('SELECT id FROM owners WHERE email=?', [em]) : null;
          if (!ow) return send(res, 404, { error: 'No partner account has this email. Create it first (Add restaurants to an account).' });
          await run('UPDATE restaurants SET owner_id=? WHERE id=?', [ow.id, r.id]); return send(res, 200, { ok: true });
        }
        const v = b.commissionPercent === '' || b.commissionPercent == null ? null : Number(b.commissionPercent);
        if (v != null && (!Number.isFinite(v) || v < 0 || v > 100)) return send(res, 400, { error: 'Commission must be between 0 and 100.' });
        await run('UPDATE restaurants SET commission_percent=? WHERE id=?', [v, r.id]); return send(res, 200, { ok: true });
      }
      if (method === 'POST' && arMatch[2] === 'charges') {
        const b = await readBody(req), kind = b.kind === 'credit' ? 'credit' : b.kind === 'campaign' ? 'campaign' : 'adjustment', amt = Number(b.amount), desc = String(b.description || '').trim().slice(0, 160);
        if (!desc || !Number.isFinite(amt) || amt <= 0 || amt > 100000) return send(res, 400, { error: 'Enter a description and an amount above 0.' });
        await run('INSERT INTO charges(restaurant_id,kind,description,amount,created_by,created_at) VALUES(?,?,?,?,?,?)', [r.id, kind, desc, kind === 'credit' ? -money2(amt) : money2(amt), 'admin', now()]);
        return send(res, 201, { ok: true });
      }
      if (method === 'GET' && arMatch[4]) { if (!validWeek(arMatch[4])) return send(res, 400, { error: 'Invalid week.' }); return send(res, 200, { statement: await statementFor(r, arMatch[4], st), bank: publicBank(st) }); }
      if (method === 'POST' && arMatch[3]) {
        if (!validWeek(arMatch[3])) return send(res, 400, { error: 'Invalid week.' });
        const b = await readBody(req), status = ['Unpaid', 'Marked paid', 'Paid'].includes(b.status) ? b.status : null; if (!status) return send(res, 400, { error: 'Choose a status.' });
        const s2 = await statementFor(r, arMatch[3], st), paidOn = status === 'Paid' ? (DATE_RE.test(String(b.paidOn || '')) ? b.paidOn : londonParts().date) : null;
        await run('INSERT INTO statement_status(restaurant_id,period_start,status,amount,reference,note,paid_on,updated_at) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT (restaurant_id,period_start) DO UPDATE SET status=EXCLUDED.status, amount=EXCLUDED.amount, reference=EXCLUDED.reference, note=EXCLUDED.note, paid_on=EXCLUDED.paid_on, updated_at=EXCLUDED.updated_at',
          [r.id, arMatch[3], status, s2.due, String(b.reference || '').trim().slice(0, 80), String(b.note || '').trim().slice(0, 200), paidOn, now()]);
        return send(res, 200, { ok: true });
      }
    }
    return send(res, 404, { error: 'Not found.' });
  }

  /* ----- partner owner routes ----- */
  const session = await getSession(req, 'owner');
  if (!session) return send(res, 401, { error: 'Please sign in to the First Eat Partner Hub.', seen: seenAuth(req) });
  /* One login can own many restaurants. The session remembers which one is open (sessions.restaurant_id); the first one is the default. */
  let restaurant = session.restaurant_id ? await one('SELECT * FROM restaurants WHERE id=? AND owner_id=?', [Number(session.restaurant_id), session.user_id]) : null;
  if (!restaurant) restaurant = await one('SELECT * FROM restaurants WHERE owner_id=? ORDER BY id LIMIT 1', [session.user_id]);
  if (!restaurant) return send(res, 404, { error: 'Restaurant profile not found.' });

  /* ----- my restaurants (group accounts) ----- */
  if (method === 'GET' && pathname === '/api/partner/restaurants') {
    const rows = await q(`SELECT r.id, r.name, r.cuisine, r.address, r.is_online,
      (SELECT COUNT(*) FROM orders o WHERE o.restaurant_id=r.id AND o.status<>'Rejected' AND (o.created_at AT TIME ZONE 'Europe/London')::date = (now() AT TIME ZONE 'Europe/London')::date) AS orders_today,
      (SELECT COALESCE(SUM(o.total),0) FROM orders o WHERE o.restaurant_id=r.id AND o.status<>'Rejected' AND (o.created_at AT TIME ZONE 'Europe/London')::date = (now() AT TIME ZONE 'Europe/London')::date) AS sales_today,
      (SELECT COUNT(*) FROM orders o WHERE o.restaurant_id=r.id AND o.status='New') AS new_orders,
      (SELECT ROUND(AVG(v.rating)::numeric,1) FROM reviews v WHERE v.restaurant_id=r.id) AS rating,
      (SELECT COUNT(*) FROM reviews v WHERE v.restaurant_id=r.id) AS reviews
      FROM restaurants r WHERE r.owner_id=? ORDER BY lower(r.name), r.id`, [session.user_id]);
    return send(res, 200, { current: restaurant.id, restaurants: rows.map(r => ({ id: r.id, name: r.name, cuisine: r.cuisine, address: r.address, online: !!r.is_online, ordersToday: Number(r.orders_today), salesToday: Number(r.sales_today), newOrders: Number(r.new_orders), rating: r.rating == null ? null : Number(r.rating), reviews: Number(r.reviews) })) });
  }
  if (method === 'GET' && pathname === '/api/partner/alerts') {
    const rows = await q("SELECT r.id, r.name, COUNT(o.id) AS n FROM restaurants r JOIN orders o ON o.restaurant_id=r.id AND o.status='New' WHERE r.owner_id=? GROUP BY r.id, r.name ORDER BY r.name", [session.user_id]);
    const count = Number((await one('SELECT COUNT(*) AS n FROM restaurants WHERE owner_id=?', [session.user_id])).n);
    return send(res, 200, { current: restaurant.id, restaurants: count, newOrders: rows.map(r => ({ id: r.id, name: r.name, count: Number(r.n) })) });
  }
  /* ----- the order tablet inside the restaurant ----- */
  if (method === 'GET' && pathname === '/api/tablet/orders') {
    const rows = await q(`${orderSelect} WHERE o.restaurant_id=? AND (o.status IN ('New','Accepted','Preparing','Ready') OR o.created_at > now() - interval '12 hours') ORDER BY o.created_at DESC LIMIT 150`, [restaurant.id]);
    const day = await one(`SELECT COUNT(*) AS n, COALESCE(SUM(total),0) AS s FROM orders WHERE restaurant_id=? AND status<>'Rejected' AND (created_at AT TIME ZONE 'Europe/London')::date = (now() AT TIME ZONE 'Europe/London')::date`, [restaurant.id]);
    const count = Number((await one('SELECT COUNT(*) AS n FROM restaurants WHERE owner_id=?', [session.user_id])).n);
    return send(res, 200, { now: now(), restaurants: count, restaurant: { id: restaurant.id, name: restaurant.name, online: !!restaurant.is_online, paused: isPaused(restaurant), pausedUntil: restaurant.paused_until || null, openNow: isOpenNow(restaurant) }, today: { orders: Number(day.n), sales: Number(day.s) }, orders: rows.map(orderOut) });
  }
  if (method === 'POST' && pathname === '/api/tablet/status') {
    const b = await readBody(req);
    if (b.online !== undefined) await run('UPDATE restaurants SET is_online=? WHERE id=?', [b.online ? 1 : 0, restaurant.id]);
    if (b.pauseMinutes !== undefined) {
      const m = Number(b.pauseMinutes); if (!Number.isFinite(m) || m < 0 || m > 480) return send(res, 400, { error: 'Choose a pause from 0 to 480 minutes.' });
      await run('UPDATE restaurants SET paused_until=? WHERE id=?', [m ? new Date(Date.now() + m * 60000).toISOString() : null, restaurant.id]);
    }
    return send(res, 200, { ok: true });
  }
  if (method === 'GET' && pathname === '/api/tablet/menu') {
    const items = await q('SELECT id, name, category, available FROM menu_items WHERE restaurant_id=? ORDER BY category, name', [restaurant.id]);
    return send(res, 200, { items: items.map(i => ({ id: i.id, name: i.name, category: i.category, available: !!i.available })) });
  }
  if (method === 'POST' && pathname === '/api/tablet/availability') {
    const b = await readBody(req), n = await run('UPDATE menu_items SET available=? WHERE id=? AND restaurant_id=?', [b.available ? 1 : 0, Number(b.id) || 0, restaurant.id]);
    return n ? send(res, 200, { ok: true }) : send(res, 404, { error: 'Dish not found.' });
  }
  if (method === 'POST' && pathname === '/api/partner/restaurants/switch') {
    const b = await readBody(req), r = await one('SELECT id FROM restaurants WHERE id=? AND owner_id=?', [Number(b.id) || 0, session.user_id]);
    if (!r) return send(res, 404, { error: 'That restaurant is not on your account.' });
    await run('UPDATE sessions SET restaurant_id=? WHERE token_hash=?', [r.id, session.token_hash]);
    return send(res, 200, { ok: true, current: r.id });
  }
  if (method === 'POST' && pathname === '/api/partner/restaurants') {
    const b = await readBody(req);
    if (!validText(b.restaurantName, 100)) return send(res, 400, { error: 'Enter the restaurant name.' });
    const created = await tx(async c => {
      const r = await one('INSERT INTO restaurants(owner_id,name,cuisine,category,phone,address,opening_hours,created_at) VALUES(?,?,?,?,?,?,?,?) RETURNING id', [session.user_id, b.restaurantName.trim(), validText(b.cuisine, 80) ? b.cuisine.trim() : 'Other', String(b.category || 'Other').trim().slice(0, 60), String(b.phone || '').trim().slice(0, 40), String(b.address || '').trim().slice(0, 240), parseHours(null), now()], c);
      await run("INSERT INTO menu_published(restaurant_id,snapshot,published_at) VALUES(?,'{\"categories\":[],\"items\":[]}',NULL)", [r.id], c);
      return r.id;
    });
    await run('UPDATE sessions SET restaurant_id=? WHERE token_hash=?', [created, session.token_hash]);
    return send(res, 201, { ok: true, id: created });
  }

  if (pathname === '/api/payments' && method === 'GET') {
    const st = await getSettings(), weeks = await Promise.all(recentWeeks(12).map(async w => summaryOf(await statementFor(restaurant, w, st))));
    return send(res, 200, { weeks, rates: { commission: effectiveRate(restaurant, st), perOrderFee: Number(st.per_order_fee) || 0, vat: Number(st.vat_percent) || 0, termsDays: Number(st.payment_terms_days) || 0, campaignPerDay: Number(st.campaign_price_per_day) || 0 }, bank: publicBank(st) });
  }
  const pMatch = pathname.match(/^\/api\/payments\/(\d{4}-\d{2}-\d{2})(\/paid)?$/);
  if (pMatch) {
    if (!validWeek(pMatch[1])) return send(res, 400, { error: 'Invalid week.' });
    const st = await getSettings();
    if (method === 'GET' && !pMatch[2]) return send(res, 200, { statement: await statementFor(restaurant, pMatch[1], st), bank: publicBank(st), payoutBank: (b => ({ holder: b.bankHolder || '', bank: b.bankName || '', sortCode: b.sortCode || '', accountLast4: b.accountLast4 || '' }))(bizOf(restaurant)) });
    if (method === 'POST' && pMatch[2]) {
      const s2 = await statementFor(restaurant, pMatch[1], st), b = await readBody(req);
      if (s2.due <= 0) return send(res, 400, { error: 'There is nothing to pay for this week.' });
      if (s2.status === 'Paid') return send(res, 409, { error: 'This statement is already marked as paid.' });
      await run('INSERT INTO statement_status(restaurant_id,period_start,status,amount,reference,note,paid_on,updated_at) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT (restaurant_id,period_start) DO UPDATE SET status=EXCLUDED.status, amount=EXCLUDED.amount, reference=EXCLUDED.reference, updated_at=EXCLUDED.updated_at',
        [restaurant.id, pMatch[1], 'Marked paid', s2.due, String(b.reference || '').trim().slice(0, 80), '', null, now()]);
      return send(res, 200, { ok: true });
    }
  }
  if (pathname === '/api/campaigns' && method === 'GET') {
    const st = await getSettings();
    return send(res, 200, { pricePerDay: Number(st.campaign_price_per_day) || 0, featuredUntil: restaurant.featured_until || null, active: !!restaurant.featured_until && new Date(restaurant.featured_until).getTime() > Date.now(), campaigns: (await q('SELECT id,kind,days,price,starts_at,ends_at,status,created_at FROM campaigns WHERE restaurant_id=? ORDER BY created_at DESC LIMIT 30', [restaurant.id])).map(c => ({ ...c, price: Number(c.price) })) });
  }
  if (pathname === '/api/campaigns' && method === 'POST') {
    const b = await readBody(req), days = Number(b.days), st = await getSettings();
    if (![3, 7, 14, 30].includes(days)) return send(res, 400, { error: 'Choose 3, 7, 14 or 30 days.' });
    if (restaurant.featured_until && new Date(restaurant.featured_until).getTime() > Date.now()) return send(res, 409, { error: 'You already have a campaign running. Wait until it ends or cancel it first.' });
    const price = money2(days * (Number(st.campaign_price_per_day) || 0)), ends = new Date(Date.now() + days * 864e5).toISOString();
    await tx(async c => {
      await run('INSERT INTO campaigns(restaurant_id,kind,days,price,starts_at,ends_at,status,created_at) VALUES(?,?,?,?,?,?,?,?)', [restaurant.id, 'featured', days, price, now(), ends, 'Active', now()], c);
      await run('UPDATE restaurants SET featured_until=? WHERE id=?', [ends, restaurant.id], c);
      if (price > 0) await run('INSERT INTO charges(restaurant_id,kind,description,amount,created_by,created_at) VALUES(?,?,?,?,?,?)', [restaurant.id, 'campaign', `Featured listing campaign, ${days} days`, price, 'system', now()], c);
    });
    return send(res, 201, { ok: true, price, endsAt: ends });
  }
  const cMatch2 = pathname.match(/^\/api\/campaigns\/(\d+)\/cancel$/);
  if (cMatch2 && method === 'POST') {
    const c = await one('SELECT * FROM campaigns WHERE id=? AND restaurant_id=?', [Number(cMatch2[1]), restaurant.id]);
    if (!c) return send(res, 404, { error: 'Campaign not found.' });
    await tx(async cn => { await run("UPDATE campaigns SET status='Cancelled' WHERE id=? AND status='Active'", [c.id], cn); await run('UPDATE restaurants SET featured_until=NULL WHERE id=?', [restaurant.id], cn); });
    return send(res, 200, { ok: true });
  }

  if (method === 'GET' && pathname === '/api/partner') {
    const orders = (await q(`${orderSelect} WHERE o.restaurant_id=? ORDER BY o.created_at DESC LIMIT 200`, [restaurant.id])).map(orderOut);
    const today = londonParts().date;
    const todays = orders.filter(o => londonParts(new Date(o.createdAt)).date === today && o.status !== 'Rejected');
    const sales = todays.reduce((s, o) => s + o.total, 0);
    const [categories, menu, reviews, ratings] = await Promise.all([getCategories(restaurant.id), getMenu(restaurant.id, true), getReviews(restaurant.id, 100, true), ratingStats(restaurant.id)]);
    const promos = (await q('SELECT id,code,kind,value,min_order AS "minOrder",max_uses AS "maxUses",uses,expires_on AS "expiresOn",active FROM promo_codes WHERE restaurant_id=? ORDER BY id DESC', [restaurant.id])).map(p => ({ ...p, value: Number(p.value), minOrder: Number(p.minOrder), active: !!p.active }));
    const offers = (await q('SELECT * FROM offers WHERE restaurant_id=? ORDER BY id DESC', [restaurant.id])).map(o => ({ ...offerOut(o), title: o.title, startsOn: o.starts_on, endsOn: o.ends_on, active: !!o.active }));
    const customers = (await q(`SELECT MAX(phone) AS phone, MAX(customer_name) AS name, COUNT(*) AS orders, SUM(total) AS spent, MAX(created_at) AS last FROM orders WHERE restaurant_id=? AND status <> 'Rejected' GROUP BY regexp_replace(phone, '[^0-9]', '', 'g') ORDER BY MAX(created_at) DESC LIMIT 200`, [restaurant.id])).map(c => ({ name: c.name, phone: c.phone, orders: Number(c.orders), spent: Number(c.spent), last: c.last }));
    const perfDaily = (await q(`SELECT to_char(created_at AT TIME ZONE 'Europe/London', 'YYYY-MM-DD') AS d, COUNT(*) AS n, SUM(total) AS s FROM orders WHERE restaurant_id=? AND status <> 'Rejected' AND created_at > now() - interval '30 days' GROUP BY 1 ORDER BY 1`, [restaurant.id])).map(x => ({ date: x.d, orders: Number(x.n), sales: Number(x.s) }));
    const perfTop = (await q(`SELECT i->>'name' AS name, SUM((i->>'quantity')::int) AS qty FROM orders o, jsonb_array_elements(o.items_json) i WHERE o.restaurant_id=? AND o.status <> 'Rejected' AND o.created_at > now() - interval '30 days' GROUP BY 1 ORDER BY 2 DESC LIMIT 5`, [restaurant.id])).map(x => ({ name: x.name, qty: Number(x.qty) }));
    const perfRej = Number((await one(`SELECT COUNT(*) AS n FROM orders WHERE restaurant_id=? AND status='Rejected' AND created_at > now() - interval '30 days'`, [restaurant.id])).n);
    const perfHours = Array(24).fill(0);
    for (const x of await q(`SELECT EXTRACT(HOUR FROM created_at AT TIME ZONE 'Europe/London')::int AS hr, COUNT(*) AS n FROM orders WHERE restaurant_id=? AND status <> 'Rejected' AND created_at > now() - interval '30 days' GROUP BY 1`, [restaurant.id])) perfHours[x.hr] = Number(x.n);
    const perfTypes = Object.fromEntries((await q(`SELECT order_type, COUNT(*) AS n, COALESCE(SUM(total),0) AS s, COALESCE(SUM(delivery_fee),0) AS f FROM orders WHERE restaurant_id=? AND status <> 'Rejected' AND created_at > now() - interval '30 days' GROUP BY 1`, [restaurant.id])).map(x => [x.order_type, { orders: Number(x.n), sales: Number(x.s), fees: Number(x.f) }]));
    const perfStatus = Object.fromEntries((await q(`SELECT status, COUNT(*) AS n FROM orders WHERE restaurant_id=? AND created_at > now() - interval '30 days' GROUP BY 1`, [restaurant.id])).map(x => [x.status, Number(x.n)]));
    const perfItems = (await q(`SELECT i->>'name' AS name, SUM((i->>'quantity')::int) AS qty FROM orders o, jsonb_array_elements(o.items_json) i WHERE o.restaurant_id=? AND o.status <> 'Rejected' AND o.created_at > now() - interval '30 days' GROUP BY 1 ORDER BY 2 DESC LIMIT 200`, [restaurant.id])).map(x => ({ name: x.name, qty: Number(x.qty) }));
    const performance = { daily: perfDaily, topItems: perfTop, rejected: perfRej, today, byHour: perfHours, byType: perfTypes, statusCounts: perfStatus, itemSales: perfItems };
    const couriers = (await q('SELECT id,name,phone,active FROM couriers WHERE restaurant_id=? ORDER BY active DESC, name', [restaurant.id])).map(c => ({ id: c.id, name: c.name, phone: c.phone, active: !!c.active }));
    const support = (await q('SELECT id,subject,message,status,reply,created_at FROM support_requests WHERE restaurant_id=? ORDER BY created_at DESC LIMIT 50', [restaurant.id])).map(x => ({ id: x.id, subject: x.subject, message: x.message, status: x.status, reply: x.reply, createdAt: x.created_at }));
    const owner = await one('SELECT email FROM owners WHERE id=?', [session.user_id]), bizRaw = (() => { try { return JSON.parse(restaurant.business || '{}'); } catch { return {}; } })();
    const business = { legalName: bizRaw.legalName || '', companyNumber: bizRaw.companyNumber || '', businessAddress: bizRaw.businessAddress || '', contactName: bizRaw.contactName || '', contactPhone: bizRaw.contactPhone || '', contactEmail: bizRaw.contactEmail || '', vatRegistered: !!bizRaw.vatRegistered, vatNumber: bizRaw.vatNumber || '', taxReference: bizRaw.taxReference || '', bankHolder: bizRaw.bankHolder || '', bankName: bizRaw.bankName || '', sortCode: bizRaw.sortCode || '', accountLast4: bizRaw.accountLast4 || '' };
    const reservations = (await q('SELECT * FROM reservations WHERE restaurant_id=? AND reserve_date >= ? ORDER BY reserve_date, reserve_time LIMIT 300', [restaurant.id, addDays(today, -7)])).map(resvOut);
    return send(res, 200, {
      restaurant: { id: restaurant.id, name: restaurant.name, cuisine: restaurant.cuisine, category: restaurant.category, description: restaurant.description, service: restaurant.service, deliveryFee: Number(restaurant.delivery_fee), minimum: Number(restaurant.minimum_order), preparationTime: restaurant.preparation_time, online: !!restaurant.is_online, openingHours: readHours(restaurant.opening_hours), image: outPhoto(restaurant.image), address: restaurant.address, phone: restaurant.phone, deliveryAreas: restaurant.delivery_areas, openNow: isOpenNow(restaurant), takesBookings: !!restaurant.takes_bookings, paused: isPaused(restaurant), pausedUntil: restaurant.paused_until || null, lastOrderMins: Number(restaurant.last_order_mins) || 0, areaFees: readAreaFees(restaurant.area_fees), bagFee: Number(restaurant.bag_fee) || 0, bagFeeFor: restaurant.bag_fee_for || 'Any' },
      menuPublish: await publishState(restaurant.id), categories, menu, orders, reviews, ratings, promos, offers, reservations, customers, performance, couriers, support, business, account: { email: owner.email },
      stats: { ordersToday: todays.length, salesToday: sales, averageOrder: todays.length ? sales / todays.length : 0, newOrders: orders.filter(o => o.status === 'New').length }
    });
  }
  if (method === 'POST' && pathname === '/api/upload') {
    const b = await readBody(req, 4_500_000), match = String(b.data || '').match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return send(res, 400, { error: 'Choose a JPG, PNG or WebP photo.' });
    const bytes = Buffer.from(match[2], 'base64');
    if (!bytes.length || bytes.length > 3_200_000) return send(res, 413, { error: 'Photo is too large. Please use an image under 3 MB.' });
    const sig = { 'image/jpeg': bytes[0] === 0xff && bytes[1] === 0xd8, 'image/png': bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), 'image/webp': bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP' };
    if (!sig[match[1]]) return send(res, 400, { error: 'The selected file is not a valid image.' });
    if ((await one('SELECT COUNT(*) AS n FROM images WHERE created_at > now() - interval \'1 hour\'')).n > 500) return send(res, 429, { error: 'Too many uploads. Try again later.' });
    const name = crypto.randomBytes(16).toString('hex') + { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[match[1]];
    await run('INSERT INTO images(name,content_type,data) VALUES(?,?,?)', [name, match[1], bytes]);
    return send(res, 201, { url: 'uploads/' + name });
  }
  if (method === 'PUT' && pathname === '/api/restaurant') {
    const b = await readBody(req);
    if (!validText(b.name, 100) || !validText(b.cuisine, 80)) return send(res, 400, { error: 'Enter a restaurant name and cuisine.' });
    const fee = Number(b.deliveryFee), minimum = Number(b.minimum);
    if (!Number.isFinite(fee) || fee < 0 || fee > 100 || !Number.isFinite(minimum) || minimum < 0 || minimum > 1000) return send(res, 400, { error: 'Enter valid delivery and minimum order amounts.' });
    const image = b.image ? cleanPhoto(b.image) : '';
    if (b.image && !image) return send(res, 400, { error: 'Upload the restaurant photo again.' });
    let pauseMinutes, lastOrderMins, areaFees, bagFee, bagFeeFor;
    if (b.bagFee !== undefined) { bagFee = Number(b.bagFee); if (!Number.isFinite(bagFee) || bagFee < 0 || bagFee > 5) return send(res, 400, { error: 'The bag fee must be between £0 and £5.' }); bagFee = money2(bagFee); }
    if (b.bagFeeFor !== undefined) { bagFeeFor = ['Any', 'Delivery', 'Collection'].includes(b.bagFeeFor) ? b.bagFeeFor : ''; if (!bagFeeFor) return send(res, 400, { error: 'Choose where the bag fee applies.' }); }
    if (b.pauseMinutes !== undefined) { pauseMinutes = Number(b.pauseMinutes); if (!Number.isFinite(pauseMinutes) || pauseMinutes < 0 || pauseMinutes > 1440) return send(res, 400, { error: 'Choose a valid pause time.' }); }
    if (b.lastOrderMins !== undefined) { lastOrderMins = Number(b.lastOrderMins); if (!Number.isInteger(lastOrderMins) || lastOrderMins < 0 || lastOrderMins > 180) return send(res, 400, { error: 'Last order time must be between 0 and 180 minutes before closing.' }); }
    if (b.areaFees !== undefined) {
      if (!b.areaFees || typeof b.areaFees !== 'object' || Array.isArray(b.areaFees)) return send(res, 400, { error: 'Area charges are not valid.' });
      areaFees = {};
      for (const [k, v] of Object.entries(b.areaFees)) {
        if (v === '' || v == null) continue;
        const key = String(k).toUpperCase().replace(/[^A-Z0-9]/g, ''), fee = Number(v);
        if (!/^[A-Z]{1,2}(\d[A-Z\d]?)?$/.test(key) || !Number.isFinite(fee) || fee < 0 || fee > 100) return send(res, 400, { error: `Check the charge for area "${k}": use an amount from £0 to £100.` });
        areaFees[key] = money2(fee);
      }
      if (Object.keys(areaFees).length > 80) return send(res, 400, { error: 'You can set charges for up to 80 areas.' });
    }
    await run('UPDATE restaurants SET name=?,cuisine=?,category=?,description=?,service=?,delivery_fee=?,minimum_order=?,preparation_time=?,is_online=?,opening_hours=?,image=?,address=?,phone=?,delivery_areas=?,takes_bookings=? WHERE id=?',
      [b.name.trim(), b.cuisine.trim(), String(b.category || 'Other').slice(0, 60), String(b.description || '').slice(0, 400), ['Delivery', 'Collection', 'Delivery & collection'].includes(b.service) ? b.service : 'Delivery & collection', fee, minimum, String(b.preparationTime || '30–45 min').slice(0, 30), b.online ? 1 : 0, parseHours(b.openingHours), image, String(b.address || '').slice(0, 240), String(b.phone || '').slice(0, 40), String(b.deliveryAreas || '').slice(0, 400), b.takesBookings === undefined ? restaurant.takes_bookings : (b.takesBookings ? 1 : 0), restaurant.id]);
    if (pauseMinutes !== undefined) await run('UPDATE restaurants SET paused_until=? WHERE id=?', [pauseMinutes ? new Date(Date.now() + pauseMinutes * 60000).toISOString() : null, restaurant.id]);
    if (lastOrderMins !== undefined) await run('UPDATE restaurants SET last_order_mins=? WHERE id=?', [lastOrderMins, restaurant.id]);
    if (bagFee !== undefined) await run('UPDATE restaurants SET bag_fee=? WHERE id=?', [bagFee, restaurant.id]);
    if (bagFeeFor !== undefined) await run('UPDATE restaurants SET bag_fee_for=? WHERE id=?', [bagFeeFor, restaurant.id]);
    if (areaFees !== undefined) await run('UPDATE restaurants SET area_fees=? WHERE id=?', [JSON.stringify(areaFees), restaurant.id]);
    return send(res, 200, { ok: true });
  }
  if (method === 'POST' && pathname === '/api/menu/categories') {
    const b = await readBody(req); if (!validText(b.name, 60)) return send(res, 400, { error: 'Enter a category name up to 60 characters.' });
    try { const count = (await one('SELECT COUNT(*) AS c FROM menu_categories WHERE restaurant_id=?', [restaurant.id])).c; const row = await one('INSERT INTO menu_categories(restaurant_id,name,position) VALUES(?,?,?) RETURNING id', [restaurant.id, b.name.trim(), count]); return send(res, 201, { id: row.id }); }
    catch (e) { if (isUnique(e)) return send(res, 409, { error: 'That category already exists.' }); throw e; }
  }
  const cMatch = pathname.match(/^\/api\/menu\/categories\/(\d+)$/);
  if (cMatch && method === 'PUT') {
    const b = await readBody(req); if (!validText(b.name, 60)) return send(res, 400, { error: 'Enter a category name up to 60 characters.' });
    const old = await one('SELECT name FROM menu_categories WHERE id=? AND restaurant_id=?', [Number(cMatch[1]), restaurant.id]); if (!old) return send(res, 404, { error: 'Category not found.' });
    try { await tx(async c => { await run('UPDATE menu_categories SET name=? WHERE id=? AND restaurant_id=?', [b.name.trim(), Number(cMatch[1]), restaurant.id], c); await run('UPDATE menu_items SET category=? WHERE restaurant_id=? AND category=?', [b.name.trim(), restaurant.id, old.name], c); }); return send(res, 200, { ok: true }); }
    catch (e) { if (isUnique(e)) return send(res, 409, { error: 'That category already exists.' }); throw e; }
  }
  if (cMatch && method === 'DELETE') {
    const cat = await one('SELECT name FROM menu_categories WHERE id=? AND restaurant_id=?', [Number(cMatch[1]), restaurant.id]); if (!cat) return send(res, 404, { error: 'Category not found.' });
    if (await one('SELECT 1 AS x FROM menu_items WHERE restaurant_id=? AND category=? LIMIT 1', [restaurant.id, cat.name])) return send(res, 409, { error: 'Move or delete this category’s menu items first.' });
    await run('DELETE FROM menu_categories WHERE id=? AND restaurant_id=?', [Number(cMatch[1]), restaurant.id]); return send(res, 200, { ok: true });
  }
  if (method === 'PUT' && pathname === '/api/menu/reorder') {
    const b = await readBody(req); if (!Array.isArray(b.ids) || b.ids.length > 500) return send(res, 400, { error: 'Invalid menu order.' });
    await tx(async c => { for (let i = 0; i < b.ids.length; i++) await run('UPDATE menu_items SET position=? WHERE id=? AND restaurant_id=?', [i, Number(b.ids[i]) || 0, restaurant.id], c); });
    return send(res, 200, { ok: true });
  }
  async function readItem(b) {
    const hasVars = Array.isArray(b.variations) && b.variations.length > 0, price = hasVars && (b.price === '' || b.price == null) ? 0 : Number(b.price), collectionPrice = b.collectionPrice === '' || b.collectionPrice == null ? null : Number(b.collectionPrice), category = String(b.category || '').trim().slice(0, 60);
    if (!validText(b.name, 100) || !Number.isFinite(price) || price < 0 || price > 10000 || (collectionPrice != null && (!Number.isFinite(collectionPrice) || collectionPrice < 0 || collectionPrice > 10000))) return { error: 'Enter an item name and valid delivery and collection prices.' };
    if (!(await one('SELECT 1 AS x FROM menu_categories WHERE restaurant_id=? AND name=?', [restaurant.id, category]))) return { error: 'Choose a menu category first.' };
    const photo = b.photo ? cleanPhoto(b.photo) : ''; if (b.photo && !photo) return { error: 'Upload the dish photo again.' };
    let variations, optionGroups;
    if (b.variations !== undefined) { const r1 = cleanVariations(b.variations); if (r1.error) return { error: r1.error }; variations = r1.list; }
    if (b.optionGroups !== undefined) { const r2 = cleanGroups(b.optionGroups); if (r2.error) return { error: r2.error }; optionGroups = r2.list; }
    let finalPrice = price, finalCollection = collectionPrice;
    if (variations && variations.length) { finalPrice = Math.min(...variations.map(x => x.price)); finalCollection = null; }
    return { price: finalPrice, collectionPrice: finalCollection, category, photo, variations: variations ? JSON.stringify(variations) : null, optionGroups: optionGroups ? JSON.stringify(optionGroups) : null };
  }
  if (method === 'POST' && pathname === '/api/menu/publish') {
    if (!(await one('SELECT 1 AS x FROM menu_items WHERE restaurant_id=? AND available=1 LIMIT 1', [restaurant.id]))) return send(res, 409, { error: 'Add at least one available dish before you publish your menu.' });
    const snap = await draftSnapshot(restaurant.id);
    await run('INSERT INTO menu_published(restaurant_id,snapshot,published_at) VALUES(?,?,?) ON CONFLICT (restaurant_id) DO UPDATE SET snapshot=EXCLUDED.snapshot, published_at=EXCLUDED.published_at', [restaurant.id, JSON.stringify(snap), now()]);
    return send(res, 200, { ok: true, state: await publishState(restaurant.id) });
  }
  if (method === 'POST' && pathname === '/api/menu/discard') {
    const row = await getSnapshotRow(restaurant.id);
    if (!row.published_at) return send(res, 409, { error: 'Your menu has not been published yet, so there is nothing to go back to.' });
    const pub = parseSnap(row);
    await tx(async c => {
      const have = new Set((await q('SELECT id FROM menu_items WHERE restaurant_id=?', [restaurant.id], c)).map(x => x.id)), keep = new Set(pub.items.map(i => i.id));
      for (const id of have) if (!keep.has(id)) await run('DELETE FROM menu_items WHERE id=? AND restaurant_id=?', [id, restaurant.id], c);
      for (const i of pub.items) {
        const vals = [i.name, i.description || '', i.price, i.category, i.photo || '', i.allergens || '', i.collectionPrice, i.position || 0, JSON.stringify(i.variations || []), JSON.stringify(i.optionGroups || [])];
        if (have.has(i.id)) await run('UPDATE menu_items SET name=?,description=?,price=?,category=?,photo=?,allergens=?,collection_price=?,position=?,variations=?,option_groups=? WHERE id=? AND restaurant_id=?', [...vals, i.id, restaurant.id], c);
        else await run('INSERT INTO menu_items(id,restaurant_id,name,description,price,category,photo,allergens,collection_price,position,variations,option_groups,available,created_at) OVERRIDING SYSTEM VALUE VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)', [i.id, restaurant.id, ...vals, i.available === false ? 0 : 1, now()], c);
      }
      await run('DELETE FROM menu_categories WHERE restaurant_id=?', [restaurant.id], c);
      for (const cat of pub.categories) await run('INSERT INTO menu_categories(restaurant_id,name,position) VALUES(?,?,?)', [restaurant.id, cat.name, cat.position], c);
    });
    return send(res, 200, { ok: true, state: await publishState(restaurant.id) });
  }
  if (method === 'POST' && pathname === '/api/menu') {
    const b = await readBody(req), v = await readItem(b); if (v.error) return send(res, 400, { error: v.error });
    const pos = (await one('SELECT COUNT(*) AS c FROM menu_items WHERE restaurant_id=? AND category=?', [restaurant.id, v.category])).c;
    const row = await one('INSERT INTO menu_items(restaurant_id,name,description,price,available,created_at,category,photo,allergens,collection_price,position,variations,option_groups) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id', [restaurant.id, b.name.trim(), String(b.description || '').slice(0, 300), v.price, b.available === false ? 0 : 1, now(), v.category, v.photo, String(b.allergens || '').slice(0, 240), v.collectionPrice, pos, v.variations || '[]', v.optionGroups || '[]']);
    return send(res, 201, { id: row.id });
  }
  const iMatch = pathname.match(/^\/api\/menu\/(\d+)$/);
  if (iMatch && method === 'PUT') {
    const b = await readBody(req), v = await readItem(b); if (v.error) return send(res, 400, { error: v.error });
    const n = await run('UPDATE menu_items SET name=?,description=?,price=?,available=?,category=?,photo=?,allergens=?,collection_price=?,variations=COALESCE(?,variations),option_groups=COALESCE(?,option_groups) WHERE id=? AND restaurant_id=?', [b.name.trim(), String(b.description || '').slice(0, 300), v.price, b.available ? 1 : 0, v.category, v.photo, String(b.allergens || '').slice(0, 240), v.collectionPrice, v.variations, v.optionGroups, Number(iMatch[1]), restaurant.id]);
    return n ? send(res, 200, { ok: true }) : send(res, 404, { error: 'Menu item not found.' });
  }
  if (iMatch && method === 'DELETE') {
    const n = await run('DELETE FROM menu_items WHERE id=? AND restaurant_id=?', [Number(iMatch[1]), restaurant.id]);
    return n ? send(res, 200, { ok: true }) : send(res, 404, { error: 'Menu item not found.' });
  }
  const sMatch = pathname.match(/^\/api\/orders\/(FE-[A-F0-9]{8})$/);
  if (sMatch && method === 'PATCH') {
    const b = await readBody(req);
    if (b.courierId !== undefined) {
      const ord = await one('SELECT status, order_type FROM orders WHERE id=? AND restaurant_id=?', [sMatch[1], restaurant.id]); if (!ord) return send(res, 404, { error: 'Order not found.' });
      if (ord.order_type !== 'Delivery') return send(res, 400, { error: 'Couriers can only be assigned to delivery orders.' });
      let cid = null;
      if (b.courierId !== null && b.courierId !== '') { const c = await one('SELECT id FROM couriers WHERE id=? AND restaurant_id=? AND active=1', [Number(b.courierId) || 0, restaurant.id]); if (!c) return send(res, 400, { error: 'Choose one of your active couriers.' }); cid = c.id; }
      await run('UPDATE orders SET courier_id=? WHERE id=? AND restaurant_id=?', [cid, sMatch[1], restaurant.id]);
      if (b.status === undefined) return send(res, 200, { ok: true });
    }
    if (!['Accepted', 'Preparing', 'Ready', 'Completed', 'Rejected'].includes(b.status)) return send(res, 400, { error: 'Unknown order status.' });
    const o = await one('SELECT status FROM orders WHERE id=? AND restaurant_id=?', [sMatch[1], restaurant.id]); if (!o) return send(res, 404, { error: 'Order not found.' });
    if (['Completed', 'Rejected'].includes(o.status)) return send(res, 409, { error: `This order is already ${o.status.toLowerCase()}.` });
    await run('UPDATE orders SET status=? WHERE id=? AND restaurant_id=?', [b.status, sMatch[1], restaurant.id]); return send(res, 200, { ok: true });
  }
  const replyMatch = pathname.match(/^\/api\/reviews\/(\d+)\/reply$/);
  if (replyMatch && method === 'POST') {
    const b = await readBody(req); if (typeof b.reply !== 'string' || b.reply.length > 400) return send(res, 400, { error: 'Reply must be up to 400 characters.' });
    const n = await run('UPDATE reviews SET reply=? WHERE id=? AND restaurant_id=?', [b.reply.trim(), Number(replyMatch[1]), restaurant.id]);
    return n ? send(res, 200, { ok: true }) : send(res, 404, { error: 'Review not found.' });
  }
  if (method === 'POST' && pathname === '/api/promos') {
    const b = await readBody(req), code = String(b.code || '').trim().toUpperCase(), kind = b.kind === 'amount' ? 'amount' : 'percent', value = Number(b.value);
    if (!/^[A-Z0-9]{3,20}$/.test(code)) return send(res, 400, { error: 'The code must be 3–20 letters or numbers, with no spaces.' });
    if (!Number.isFinite(value) || value <= 0 || value > (kind === 'percent' ? 100 : 500)) return send(res, 400, { error: kind === 'percent' ? 'Enter a discount between 1 and 100 percent.' : 'Enter a discount amount up to £500.' });
    const minOrder = Number(b.minOrder || 0);
    if (!Number.isFinite(minOrder) || minOrder < 0 || minOrder > 1000) return send(res, 400, { error: 'Enter a valid minimum order amount.' });
    let maxUses = null;
    if (b.maxUses !== '' && b.maxUses != null) { maxUses = Number(b.maxUses); if (!Number.isInteger(maxUses) || maxUses < 1 || maxUses > 100000) return send(res, 400, { error: 'Max uses must be a whole number from 1 up.' }); }
    let expiresOn = null;
    if (b.expiresOn) { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.expiresOn))) return send(res, 400, { error: 'Enter a valid expiry date.' }); expiresOn = String(b.expiresOn); }
    if ((await one('SELECT COUNT(*) AS c FROM promo_codes WHERE restaurant_id=?', [restaurant.id])).c >= 50) return send(res, 400, { error: 'You can have up to 50 promo codes. Delete old ones first.' });
    try { const row = await one('INSERT INTO promo_codes(restaurant_id,code,kind,value,min_order,max_uses,expires_on,active,created_at) VALUES(?,?,?,?,?,?,?,1,?) RETURNING id', [restaurant.id, code, kind, value, minOrder, maxUses, expiresOn, now()]); return send(res, 201, { id: row.id }); }
    catch (e) { if (isUnique(e)) return send(res, 409, { error: 'You already have a promo code with that name.' }); throw e; }
  }
  if (method === 'POST' && pathname === '/api/offers') {
    const b = await readBody(req), kind = ['percent', 'amount', 'free_delivery'].includes(b.kind) ? b.kind : '';
    if (!kind) return send(res, 400, { error: 'Choose the type of offer.' });
    const value = kind === 'free_delivery' ? 0 : Number(b.value);
    if (kind !== 'free_delivery' && (!Number.isFinite(value) || value <= 0 || value > (kind === 'percent' ? 100 : 500))) return send(res, 400, { error: kind === 'percent' ? 'Enter a discount between 1 and 100 percent.' : 'Enter a discount amount up to £500.' });
    const minOrder = Number(b.minOrder || 0);
    if (!Number.isFinite(minOrder) || minOrder < 0 || minOrder > 1000) return send(res, 400, { error: 'Enter a valid minimum order amount.' });
    const orderType = kind === 'free_delivery' ? 'Delivery' : (['Any', 'Delivery', 'Collection'].includes(b.orderType) ? b.orderType : 'Any');
    const okDate = v => !v || /^\d{4}-\d{2}-\d{2}$/.test(String(v)), startsOn = b.startsOn ? String(b.startsOn) : null, endsOn = b.endsOn ? String(b.endsOn) : null;
    if (!okDate(startsOn) || !okDate(endsOn)) return send(res, 400, { error: 'Enter valid start and end dates.' });
    if (startsOn && endsOn && endsOn < startsOn) return send(res, 400, { error: 'The end date must be after the start date.' });
    const title = String(b.title || '').trim().slice(0, 60);
    if ((await one('SELECT COUNT(*) AS c FROM offers WHERE restaurant_id=?', [restaurant.id])).c >= 20) return send(res, 400, { error: 'You can have up to 20 offers. Delete old ones first.' });
    const row = await one('INSERT INTO offers(restaurant_id,title,kind,value,min_order,order_type,starts_on,ends_on,active,created_at) VALUES(?,?,?,?,?,?,?,?,1,?) RETURNING id', [restaurant.id, title, kind, value, minOrder, orderType, startsOn, endsOn, now()]);
    return send(res, 201, { id: row.id });
  }
  const ofMatch = pathname.match(/^\/api\/offers\/(\d+)$/);
  if (ofMatch && method === 'PATCH') {
    const b = await readBody(req), n = await run('UPDATE offers SET active=? WHERE id=? AND restaurant_id=?', [b.active ? 1 : 0, Number(ofMatch[1]), restaurant.id]);
    return n ? send(res, 200, { ok: true }) : send(res, 404, { error: 'Offer not found.' });
  }
  if (ofMatch && method === 'DELETE') {
    const n = await run('DELETE FROM offers WHERE id=? AND restaurant_id=?', [Number(ofMatch[1]), restaurant.id]);
    return n ? send(res, 200, { ok: true }) : send(res, 404, { error: 'Offer not found.' });
  }
  const pcMatch = pathname.match(/^\/api\/promos\/(\d+)$/);
  if (pcMatch && method === 'PATCH') {
    const b = await readBody(req), n = await run('UPDATE promo_codes SET active=? WHERE id=? AND restaurant_id=?', [b.active ? 1 : 0, Number(pcMatch[1]), restaurant.id]);
    return n ? send(res, 200, { ok: true }) : send(res, 404, { error: 'Promo code not found.' });
  }
  if (pcMatch && method === 'DELETE') {
    const n = await run('DELETE FROM promo_codes WHERE id=? AND restaurant_id=?', [Number(pcMatch[1]), restaurant.id]);
    return n ? send(res, 200, { ok: true }) : send(res, 404, { error: 'Promo code not found.' });
  }
  const rvMatch = pathname.match(/^\/api\/reservations\/(TB-[A-F0-9]{8})$/);
  if (rvMatch && method === 'PATCH') {
    const b = await readBody(req); if (!['Confirmed', 'Declined', 'Completed', 'No-show'].includes(b.status)) return send(res, 400, { error: 'Unknown booking status.' });
    const x = await one('SELECT status FROM reservations WHERE id=? AND restaurant_id=?', [rvMatch[1], restaurant.id]); if (!x) return send(res, 404, { error: 'Booking not found.' });
    if (['Declined', 'Cancelled', 'Completed', 'No-show'].includes(x.status)) return send(res, 409, { error: `This booking is already ${x.status.toLowerCase()}.` });
    await run('UPDATE reservations SET status=? WHERE id=? AND restaurant_id=?', [b.status, rvMatch[1], restaurant.id]); return send(res, 200, { ok: true });
  }
  if (method === 'GET' && pathname === '/api/history') {
    const sp = url.searchParams, where = ['o.restaurant_id=?'], params = [restaurant.id];
    const ok = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '');
    if (ok(sp.get('from'))) { where.push("(o.created_at AT TIME ZONE 'Europe/London')::date >= ?::date"); params.push(sp.get('from')); }
    if (ok(sp.get('to'))) { where.push("(o.created_at AT TIME ZONE 'Europe/London')::date <= ?::date"); params.push(sp.get('to')); }
    if (['New', 'Accepted', 'Preparing', 'Ready', 'Completed', 'Rejected'].includes(sp.get('status'))) { where.push('o.status=?'); params.push(sp.get('status')); }
    const term = String(sp.get('q') || '').trim().slice(0, 60);
    if (term) { where.push('(o.id ILIKE ? OR o.customer_name ILIKE ? OR o.phone ILIKE ?)'); const like = '%' + term.replace(/[%_]/g, '') + '%'; params.push(like, like, like); }
    const rows = await q(`SELECT o.*, COALESCE((SELECT SUM(f.amount) FROM refunds f WHERE f.order_id=o.id), 0) AS refunded FROM orders o WHERE ${where.join(' AND ')} ORDER BY o.created_at DESC LIMIT 300`, params);
    return send(res, 200, { orders: rows.map(o => ({ ...orderOut({ ...o, restaurant_name: restaurant.name }), refunded: Number(o.refunded) })) });
  }
  if (method === 'GET' && pathname === '/api/refunds') {
    const rows = await q('SELECT f.*, o.customer_name, o.total AS order_total FROM refunds f JOIN orders o ON o.id=f.order_id WHERE f.restaurant_id=? ORDER BY f.created_at DESC LIMIT 200', [restaurant.id]);
    return send(res, 200, { refunds: rows.map(f => ({ id: f.id, orderId: f.order_id, customerName: f.customer_name, amount: Number(f.amount), reason: f.reason, orderTotal: Number(f.order_total), createdAt: f.created_at })) });
  }
  if (method === 'POST' && pathname === '/api/refunds') {
    const b = await readBody(req), amount = money2(Number(b.amount)), reason = String(b.reason || '').trim().slice(0, 200);
    const o = await one('SELECT id,total,status FROM orders WHERE id=? AND restaurant_id=?', [String(b.orderId || '').toUpperCase(), restaurant.id]);
    if (!o) return send(res, 404, { error: 'Order not found.' });
    if (o.status === 'Rejected') return send(res, 409, { error: 'Rejected orders cannot be refunded.' });
    if (!Number.isFinite(amount) || amount <= 0) return send(res, 400, { error: 'Enter a refund amount greater than zero.' });
    const done = Number((await one('SELECT COALESCE(SUM(amount),0) AS s FROM refunds WHERE order_id=?', [o.id])).s), left = money2(Number(o.total) - done);
    if (amount > left) return send(res, 400, { error: left > 0 ? `You can refund up to £${left.toFixed(2)} on this order.` : 'This order has already been fully refunded.' });
    await run('INSERT INTO refunds(order_id,restaurant_id,amount,reason,created_at) VALUES(?,?,?,?,?)', [o.id, restaurant.id, amount, reason, now()]);
    return send(res, 201, { ok: true, remaining: money2(left - amount) });
  }
  if (method === 'GET' && pathname === '/api/invoice') {
    const month = /^\d{4}-\d{2}$/.test(url.searchParams.get('month') || '') ? url.searchParams.get('month') : londonParts().date.slice(0, 7);
    const sum = await one(`SELECT COUNT(*) AS n, COALESCE(SUM(subtotal),0) AS subtotal, COALESCE(SUM(delivery_fee),0) AS fees, COALESCE(SUM(offer_discount),0) AS offers, COALESCE(SUM(discount),0) AS promos, COALESCE(SUM(total),0) AS total FROM orders WHERE restaurant_id=? AND status='Completed' AND to_char(created_at AT TIME ZONE 'Europe/London','YYYY-MM')=?`, [restaurant.id, month]);
    const ref = await one(`SELECT COUNT(*) AS n, COALESCE(SUM(amount),0) AS amount FROM refunds WHERE restaurant_id=? AND to_char(created_at AT TIME ZONE 'Europe/London','YYYY-MM')=?`, [restaurant.id, month]);
    const rows = await q(`SELECT id, to_char(created_at AT TIME ZONE 'Europe/London','YYYY-MM-DD HH24:MI') AS at, customer_name, order_type, subtotal, delivery_fee, offer_discount, discount, total FROM orders WHERE restaurant_id=? AND status='Completed' AND to_char(created_at AT TIME ZONE 'Europe/London','YYYY-MM')=? ORDER BY created_at LIMIT 2000`, [restaurant.id, month]);
    const gross = Number(sum.total), refunded = Number(ref.amount);
    return send(res, 200, { month, restaurant: { name: restaurant.name, address: restaurant.address, phone: restaurant.phone }, summary: { orders: Number(sum.n), foodSales: Number(sum.subtotal), deliveryFees: Number(sum.fees), offerDiscounts: Number(sum.offers), promoDiscounts: Number(sum.promos), gross: money2(gross), refunds: money2(refunded), refundCount: Number(ref.n), net: money2(gross - refunded) },
      orders: rows.map(r => ({ id: r.id, at: r.at, customerName: r.customer_name, orderType: r.order_type, subtotal: Number(r.subtotal), deliveryFee: Number(r.delivery_fee), offerDiscount: Number(r.offer_discount), promoDiscount: Number(r.discount), total: Number(r.total) })) });
  }
  if (method === 'POST' && pathname === '/api/couriers') {
    const b = await readBody(req); if (!validText(b.name, 80)) return send(res, 400, { error: 'Enter the courier name.' });
    const phone = String(b.phone || '').trim().slice(0, 40); if (phone && (digits(phone).length < 7 || digits(phone).length > 15)) return send(res, 400, { error: 'Enter a valid phone number or leave it empty.' });
    if ((await one('SELECT COUNT(*) AS c FROM couriers WHERE restaurant_id=?', [restaurant.id])).c >= 50) return send(res, 400, { error: 'You can have up to 50 couriers.' });
    const row = await one('INSERT INTO couriers(restaurant_id,name,phone,active,created_at) VALUES(?,?,?,1,?) RETURNING id', [restaurant.id, b.name.trim(), phone, now()]); return send(res, 201, { id: row.id });
  }
  const cuMatch = pathname.match(/^\/api\/couriers\/(\d+)$/);
  if (cuMatch && method === 'PATCH') {
    const b = await readBody(req), c = await one('SELECT * FROM couriers WHERE id=? AND restaurant_id=?', [Number(cuMatch[1]), restaurant.id]); if (!c) return send(res, 404, { error: 'Courier not found.' });
    const name = b.name === undefined ? c.name : String(b.name).trim(), phone = b.phone === undefined ? c.phone : String(b.phone).trim().slice(0, 40);
    if (!validText(name, 80)) return send(res, 400, { error: 'Enter the courier name.' }); if (phone && (digits(phone).length < 7 || digits(phone).length > 15)) return send(res, 400, { error: 'Enter a valid phone number or leave it empty.' });
    await run('UPDATE couriers SET name=?,phone=?,active=? WHERE id=?', [name, phone, b.active === undefined ? c.active : (b.active ? 1 : 0), c.id]); return send(res, 200, { ok: true });
  }
  if (cuMatch && method === 'DELETE') { const n = await run('DELETE FROM couriers WHERE id=? AND restaurant_id=?', [Number(cuMatch[1]), restaurant.id]); return n ? send(res, 200, { ok: true }) : send(res, 404, { error: 'Courier not found.' }); }
  if (method === 'GET' && pathname === '/api/courier-stats') {
    const rows = await q(`SELECT c.id, c.name, COUNT(o.id) AS n, COALESCE(SUM(o.total),0) AS s, MAX(o.created_at) AS last FROM couriers c LEFT JOIN orders o ON o.courier_id=c.id AND o.status='Completed' AND o.created_at > now() - interval '30 days' WHERE c.restaurant_id=? GROUP BY c.id, c.name ORDER BY n DESC, c.name`, [restaurant.id]);
    const un = await one(`SELECT COUNT(*) AS n FROM orders WHERE restaurant_id=? AND order_type='Delivery' AND status='Completed' AND courier_id IS NULL AND created_at > now() - interval '30 days'`, [restaurant.id]);
    return send(res, 200, { couriers: rows.map(x => ({ id: x.id, name: x.name, deliveries: Number(x.n), value: Number(x.s), last: x.last })), unassigned: Number(un.n) });
  }
  if (method === 'PUT' && pathname === '/api/business') {
    const b = await readBody(req), cur = (() => { try { return JSON.parse(restaurant.business || '{}'); } catch { return {}; } })(), next = { ...cur };
    const txt = (k, max) => { if (b[k] !== undefined) next[k] = String(b[k] || '').trim().slice(0, max); };
    if (b.section === 'business') { txt('legalName', 120); txt('companyNumber', 20); txt('businessAddress', 240); txt('contactName', 100); txt('contactPhone', 40); txt('contactEmail', 180); if (next.contactEmail && !validEmail(next.contactEmail)) return send(res, 400, { error: 'Enter a valid contact email.' }); }
    else if (b.section === 'tax') { next.vatRegistered = !!b.vatRegistered; txt('vatNumber', 20); txt('taxReference', 30); if (next.vatRegistered && !/^(GB)?\s?[0-9 ]{9,12}$/i.test(next.vatNumber || '')) return send(res, 400, { error: 'Enter your VAT number (for example GB123456789).' }); }
    else if (b.section === 'bank') {
      txt('bankHolder', 100); txt('bankName', 80);
      if (b.sortCode !== undefined) { const sc = digits(b.sortCode); if (sc && sc.length !== 6) return send(res, 400, { error: 'A sort code has 6 digits, for example 12-34-56.' }); next.sortCode = sc ? sc.replace(/(\d\d)(\d\d)(\d\d)/, '$1-$2-$3') : ''; }
      if (b.accountLast4 !== undefined) { const a4 = digits(b.accountLast4); if (a4 && a4.length !== 4) return send(res, 400, { error: 'Enter only the last 4 digits of the account number.' }); next.accountLast4 = a4; }
    } else return send(res, 400, { error: 'Unknown section.' });
    await run('UPDATE restaurants SET business=? WHERE id=?', [JSON.stringify(next), restaurant.id]); return send(res, 200, { ok: true });
  }
  if (method === 'POST' && pathname === '/api/support') {
    const b = await readBody(req); if (!validText(b.subject, 120) || !validText(b.message, 2000)) return send(res, 400, { error: 'Add a subject and describe your problem.' });
    if (hit('support:' + restaurant.id, 60 * 60 * 1000) > 10) return send(res, 429, { error: 'Too many requests. Please try again later.' });
    const row = await one('INSERT INTO support_requests(restaurant_id,subject,message,status,reply,created_at) VALUES(?,?,?,?,?,?) RETURNING id', [restaurant.id, b.subject.trim(), b.message.trim(), 'Open', '', now()]); return send(res, 201, { id: row.id });
  }
  if (method === 'POST' && pathname === '/api/partner/password') {
    if (hit('pw:' + session.user_id, 15 * 60 * 1000) > 8) return send(res, 429, { error: 'Too many attempts. Wait 15 minutes and try again.' });
    const b = await readBody(req), owner = await one('SELECT * FROM owners WHERE id=?', [session.user_id]);
    if (typeof b.current !== 'string' || !safeEqual(await hashPassword(b.current, owner.salt), owner.password_hash)) return send(res, 400, { error: 'Your current password is not correct.' });
    if (typeof b.password !== 'string' || b.password.length < 10) return send(res, 400, { error: 'The new password must have at least 10 characters.' });
    const salt = crypto.randomBytes(16).toString('hex'); await run('UPDATE owners SET salt=?, password_hash=? WHERE id=?', [salt, await hashPassword(b.password, salt), owner.id]);
    if (b.signOutOthers) for (const t of tokensOf(req)) await run("DELETE FROM sessions WHERE kind='owner' AND user_id=? AND token_hash <> ?", [owner.id, sha(t)]);
    return send(res, 200, { ok: true });
  }
  if (method === 'POST' && pathname === '/api/partner/logout-all') { await run("DELETE FROM sessions WHERE kind='owner' AND user_id=?", [session.user_id]); return send(res, 200, { ok: true }); }
  if (method === 'GET' && pathname === '/api/shop/products') {
    const rows = await q('SELECT * FROM shop_products WHERE active=1 ORDER BY position, id');
    return send(res, 200, { products: rows.map(p => ({ id: p.id, name: p.name, description: p.description, category: p.category, unit: p.unit, price: Number(p.price), minQty: p.min_qty, sample: !!p.is_sample })) });
  }
  if (method === 'GET' && pathname === '/api/shop/orders') {
    const rows = await q('SELECT * FROM shop_orders WHERE restaurant_id=? ORDER BY created_at DESC LIMIT 50', [restaurant.id]);
    return send(res, 200, { orders: rows.map(o => ({ id: o.id, items: typeof o.items_json === 'string' ? JSON.parse(o.items_json) : o.items_json, subtotal: Number(o.subtotal), notes: o.notes, status: o.status, createdAt: o.created_at })) });
  }
  if (method === 'POST' && pathname === '/api/shop/orders') {
    if (hit('shop:' + restaurant.id, 60 * 60 * 1000) > 20) return send(res, 429, { error: 'Too many shop orders. Please try again later.' });
    const b = await readBody(req); if (!Array.isArray(b.items) || !b.items.length || b.items.length > 30) return send(res, 400, { error: 'Add at least one product to your basket.' });
    const items = []; let subtotal = 0; const seen = new Set();
    for (const e of b.items) {
      const qty = Number(e.quantity), pid = Number(e.productId) || 0, p = await one('SELECT * FROM shop_products WHERE id=? AND active=1', [pid]);
      if (!p || seen.has(pid) || !Number.isInteger(qty) || qty < 1 || qty > 100) return send(res, 400, { error: 'One of the products is no longer available. Refresh the shop and try again.' });
      if (qty < p.min_qty) return send(res, 400, { error: `The minimum for "${p.name}" is ${p.min_qty}.` });
      seen.add(pid); items.push({ productId: p.id, name: p.name, unit: p.unit, price: Number(p.price), quantity: qty }); subtotal += Number(p.price) * qty;
    }
    const id = 'SO-' + crypto.randomBytes(4).toString('hex').toUpperCase(); subtotal = money2(subtotal);
    await run('INSERT INTO shop_orders(id,restaurant_id,items_json,subtotal,notes,status,created_at) VALUES(?,?,?,?,?,?,?)', [id, restaurant.id, JSON.stringify(items), subtotal, String(b.notes || '').trim().slice(0, 300), 'Requested', now()]);
    return send(res, 201, { ok: true, id, total: subtotal });
  }
  const soMatch = pathname.match(/^\/api\/shop\/orders\/(SO-[A-F0-9]{8})\/cancel$/);
  if (soMatch && method === 'POST') {
    const o = await one('SELECT status FROM shop_orders WHERE id=? AND restaurant_id=?', [soMatch[1], restaurant.id]); if (!o) return send(res, 404, { error: 'Order not found.' });
    if (o.status !== 'Requested') return send(res, 409, { error: 'This order can no longer be cancelled here. Please contact us.' });
    await run("UPDATE shop_orders SET status='Cancelled' WHERE id=?", [soMatch[1]]); return send(res, 200, { ok: true });
  }
  if (method === 'GET' && pathname === '/api/year-review') {
    const thisYear = londonParts().date.slice(0, 4), asked = String(url.searchParams.get('year') || thisYear);
    const year = /^\d{4}$/.test(asked) && Number(asked) >= 2000 && Number(asked) <= Number(thisYear) ? asked : thisYear;
    const YO = "to_char(o.created_at AT TIME ZONE 'Europe/London','YYYY')", YC = "to_char(created_at AT TIME ZONE 'Europe/London','YYYY')", rid = restaurant.id;
    const sm = await one(`SELECT COUNT(*) FILTER (WHERE o.status='Completed') AS done, COALESCE(SUM(o.total) FILTER (WHERE o.status='Completed'),0) AS revenue, COALESCE(MAX(o.total) FILTER (WHERE o.status='Completed'),0) AS biggest,
      COUNT(*) FILTER (WHERE o.status='Completed' AND o.order_type='Delivery') AS delivered, COUNT(*) FILTER (WHERE o.status='Completed' AND o.order_type='Collection') AS collected,
      COUNT(DISTINCT regexp_replace(o.phone,'[^0-9]','','g')) FILTER (WHERE o.status='Completed') AS customers, COUNT(DISTINCT (o.created_at AT TIME ZONE 'Europe/London')::date) FILTER (WHERE o.status <> 'Rejected') AS days,
      COUNT(*) FILTER (WHERE o.status='Rejected') AS rejected, COUNT(*) FILTER (WHERE o.status='Completed' AND (o.offer_title <> '' OR o.promo_code <> '')) AS deals FROM orders o WHERE o.restaurant_id=? AND ${YO}=?`, [rid, year]);
    const returning = Number((await one(`SELECT COUNT(*) AS n FROM (SELECT regexp_replace(o.phone,'[^0-9]','','g') AS p FROM orders o WHERE o.restaurant_id=? AND o.status='Completed' AND ${YO}=? GROUP BY 1 HAVING COUNT(*) > 1) x`, [rid, year])).n);
    const refunded = Number((await one(`SELECT COALESCE(SUM(amount),0) AS s FROM refunds WHERE restaurant_id=? AND ${YC}=?`, [rid, year])).s);
    const day = await one(`SELECT to_char(o.created_at AT TIME ZONE 'Europe/London','YYYY-MM-DD') AS d, COUNT(*) AS n FROM orders o WHERE o.restaurant_id=? AND o.status <> 'Rejected' AND ${YO}=? GROUP BY 1 ORDER BY n DESC, d LIMIT 1`, [rid, year]);
    const hr = await one(`SELECT EXTRACT(HOUR FROM o.created_at AT TIME ZONE 'Europe/London')::int AS h, COUNT(*) AS n FROM orders o WHERE o.restaurant_id=? AND o.status <> 'Rejected' AND ${YO}=? GROUP BY 1 ORDER BY n DESC, h LIMIT 1`, [rid, year]);
    const top = await q(`SELECT i->>'name' AS name, SUM((i->>'quantity')::int) AS qty FROM orders o, jsonb_array_elements(o.items_json) i WHERE o.restaurant_id=? AND o.status='Completed' AND ${YO}=? GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 5`, [rid, year]);
    const rv = await one(`SELECT COUNT(*) AS n, COALESCE(AVG(rating),0) AS avg, COUNT(*) FILTER (WHERE rating=5) AS five FROM reviews WHERE restaurant_id=? AND ${YC}=?`, [rid, year]);
    const offersMade = Number((await one(`SELECT COUNT(*) AS n FROM offers WHERE restaurant_id=? AND ${YC}=?`, [rid, year])).n), promosMade = Number((await one(`SELECT COUNT(*) AS n FROM promo_codes WHERE restaurant_id=? AND ${YC}=?`, [rid, year])).n);
    const booked = Number((await one(`SELECT COUNT(*) AS n FROM reservations WHERE restaurant_id=? AND status='Completed' AND reserve_date LIKE ?`, [rid, year + '-%'])).n);
    const yrs = new Set((await q(`SELECT DISTINCT ${YC} AS y FROM orders WHERE restaurant_id=?`, [rid])).map(x => x.y)); yrs.add(thisYear);
    const done = Number(sm.done), gross = money2(Number(sm.revenue));
    return send(res, 200, { year, years: [...yrs].sort().reverse(), restaurant: { name: restaurant.name, image: outPhoto(restaurant.image) },
      orders: { completed: done, delivered: Number(sm.delivered), collected: Number(sm.collected), rejected: Number(sm.rejected), gross, refunds: money2(refunded), revenue: money2(gross - refunded), average: done ? money2(gross / done) : 0, biggest: money2(Number(sm.biggest)), customers: Number(sm.customers), returning, daysWithOrders: Number(sm.days), withDeals: Number(sm.deals) },
      busiest: day ? { date: day.d, orders: Number(day.n) } : null, busiestHour: hr ? { hour: hr.h, orders: Number(hr.n) } : null, topItems: top.map(x => ({ name: x.name, qty: Number(x.qty) })),
      reviews: { count: Number(rv.n), average: Number(rv.n) ? Math.round(Number(rv.avg) * 10) / 10 : null, fiveStar: Number(rv.five) }, marketing: { offersCreated: offersMade, promosCreated: promosMade }, bookings: { completed: booked } });
  }
  return send(res, 404, { error: 'API endpoint not found.' });
}

/* ---------- static files ---------- */
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
const inlineHashes = [];
for (const f of ['index.html', 'partner.html', 'admin.html']) {
  try {
    const html = fs.readFileSync(path.join(PUBLIC_DIR, f), 'utf8');
    for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) inlineHashes.push("'sha256-" + crypto.createHash('sha256').update(m[1]).digest('base64') + "'");
  } catch {}
}
const CSP = `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' ${inlineHashes.join(' ')}; connect-src 'self'; frame-ancestors *; base-uri 'self'; form-action 'self'`;
function serveFile(req, res, target, cache) {
  let file; try { file = fs.readFileSync(target); } catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Page not found'); }
  res.writeHead(200, { 'Content-Type': mime[path.extname(target).toLowerCase()] || 'application/octet-stream', 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff' });
  if (req.method === 'HEAD') return res.end(); res.end(file);
}
let schemaReady = null;
function ensureSchema() {
  if (!schemaReady) {
    const schemaPath = path.join(__dirname, 'schema.sql');
    if (!fs.existsSync(schemaPath)) return Promise.resolve();
    schemaReady = pool.query(fs.readFileSync(schemaPath, 'utf8'))
      .catch(e => { console.error('Schema setup failed:', e.message); schemaReady = null; throw e; });
  }
  return schemaReady;
}
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost'); let pathname;
    try { pathname = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end('Bad request'); }
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin'); res.setHeader('Content-Security-Policy', CSP);
    if (pathname.startsWith('/api/') && process.env.DATABASE_URL) await ensureSchema();
    if (pathname.startsWith('/api/') || /^\/uploads\/[a-f0-9]{32}\.(?:jpg|png|webp)$/.test(pathname)) return await api(req, res, pathname, url);
    if (pathname.startsWith('/uploads/')) { res.writeHead(404); return res.end('Not found'); }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end('Method not allowed'); }
    if (pathname === '/partner') pathname = '/partner.html';
    if (pathname === '/tablet') pathname = '/tablet.html';
    if (pathname === '/admin') pathname = '/admin.html';
    const target = path.resolve(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, ''));
    if (!target.startsWith(PUBLIC_DIR + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
    return serveFile(req, res, target, target.endsWith('.html') ? 'no-cache' : 'public, max-age=300');
  } catch (error) { console.error(error); if (!res.headersSent) send(res, error.status || 500, { error: error.status ? error.message : 'Server error. Please try again.' }); else res.destroy(); }
});
if (require.main === module) {
  server.listen(PORT, HOST, () => console.log(`First Eat is running at http://${HOST}:${PORT}`));
  const stop = () => { server.close(() => { pool.end().finally(() => process.exit(0)); }); setTimeout(() => process.exit(0), 5000).unref(); };
  process.on('SIGINT', stop); process.on('SIGTERM', stop);
}
module.exports = async (req, res) => {
  try {
    if (process.env.DATABASE_URL) await ensureSchema();
    const url = new URL(req.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    return await api(req, res, pathname, url);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) send(res, error.status || 500, { error: error.status ? error.message : 'Server error. Please try again.' });
  }
};
   
