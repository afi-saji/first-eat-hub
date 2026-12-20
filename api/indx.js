'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { Pool, types } = require('pg');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const SESSION_TTL = 12 * 60 * 60 * 1000;

types.setTypeParser(20, v => Number(v));
types.setTypeParser(1700, v => Number(v));

const globalForPg = globalThis;
const pool = globalForPg.__firstEatPool || (globalForPg.__firstEatPool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 4
}));

const conv = sql => { let i = 0; return sql.replace(/\?/g, () => '$' + (++i)); };
const q = async (sql, params = [], c = pool) => (await c.query(conv(sql), params)).rows;
const one = async (sql, params, c) => (await q(sql, params, c))[0];
const run = async (sql, params = [], c = pool) => (await c.query(conv(sql), params)).rowCount;

function send(res, status, data, extra = {}) {
  const payload = Buffer.from(JSON.stringify(data));
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': payload.length,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extra
  });
  res.end(payload);
}

// نوٹ: سادہ حل کے لیے server.js کے api() کو ایکسپورٹ کرنا سب سے بہتر ہے۔
// اگر server.js میں تبدیلی نہ کرنی ہو تو نیچے والے کمنٹس کی جگہ اپنے روٹس رکھیں۔
module.exports = async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    if (req.method === 'GET' && pathname === '/api/health') {
      return send(res, 200, { ok: true });
    }
    if (!process.env.DATABASE_URL) {
      return send(res, 500, { error: 'DATABASE_URL is not set in Vercel.' });
    }
    // چیک کریں کہ DB کنکشن کام کر رہا ہے یا نہیں
    await one('SELECT 1 AS ok');
    return send(res, 501, {
      error: 'Connect server.js api handler here so all /api/* routes run on Vercel.'
    });
  } catch (err) {
    console.error(err);
    return send(res, 500, { error: 'Server error. Please try again.' });
  }
};
