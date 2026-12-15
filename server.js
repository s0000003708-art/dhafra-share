// Dhafra Share: one small server, no framework.
// Static pages in /public, one JSON file as the store, a handful of API routes.
// The app never takes or holds money: customers pay each maker through her own payment link.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const QRCode = require('qrcode');
const store = require('./store');
const config = require('./config');

const PORT = Number(process.env.PORT || 8972);
const ADMIN_KEY = process.env.ADMIN_KEY || '';
const PUBLIC = path.join(__dirname, 'public');

const PAGES = { '/': 'index.html', '/s': 'store.html', '/o': 'order.html', '/join': 'join.html', '/maker': 'maker.html', '/card': 'card.html', '/pack': 'pack.html', '/count': 'count.html' };
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };

const token = (n) => crypto.randomBytes(n).toString('base64url');
const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, max);
const int = (v, lo, hi) => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
const today = () => new Date(Date.now() + 4 * 3600e3).toISOString().slice(0, 10); // UAE date
const isOpen = (occ) => today() <= occ.closes;
const occById = (id) => config.occasions.find((o) => o.id === id);

function normaliseNumber(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('05') && d.length === 10) d = '971' + d.slice(1);
  if (d.startsWith('5') && d.length === 9) d = '971' + d;
  return d.length >= 10 && d.length <= 15 ? d : '';
}

function cleanLink(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  try { const u = new URL(s); return u.protocol === 'https:' ? u.href.slice(0, 300) : null; } catch { return null; }
}

function send(res, code, body, type) {
  const isJson = typeof body !== 'string' && !Buffer.isBuffer(body);
  res.writeHead(code, { 'Content-Type': type || (isJson ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8'), 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' });
  res.end(isJson ? JSON.stringify(body) : body);
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 30000) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { resolve({}); } });
    req.on('error', () => resolve({}));
  });
}

// ---------- money and capacity ----------

const linesOf = (order, occId) => (order.cycles[occId] && order.cycles[occId].lines) || order.lines;
const goods = (lines) => lines.reduce((s, l) => s + l.price * l.qty, 0);
const deliveryFee = (mode) => (mode === 'door' ? config.fees.door : config.fees.pickup);
const boxTotal = (lines, mode) => goods(lines) + deliveryFee(mode) + config.fees.handling;
const statusOf = (order, occId) => (order.cycles[occId] && order.cycles[occId].status) || 'pending';
const live = (order) => !order.cancelled;

// Units of one item already reserved for one occasion (skipped and cancelled orders free their space).
function committed(db, maker, occId, itemId, exceptOrderId) {
  let n = 0;
  for (const o of db.orders) {
    if (o.maker !== maker.code || !live(o) || o.id === exceptOrderId) continue;
    if (!o.occasions.includes(occId) || statusOf(o, occId) === 'skipped') continue;
    for (const l of linesOf(o, occId)) if (l.item === itemId) n += l.qty;
  }
  return n;
}

function remaining(db, maker, occId, item, exceptOrderId) {
  return Math.max(0, item.cap - committed(db, maker, occId, item.id, exceptOrderId));
}

// Turn [{item, qty}] from a browser into priced line snapshots. Returns null if anything is off.
function buildLines(maker, raw) {
  if (!Array.isArray(raw)) return null;
  const lines = [];
  for (const r of raw.slice(0, config.maxItems)) {
    const item = maker.items.find((i) => i.id === r.item && !i.removed);
    const qty = int(r.qty, 0, 99);
    if (!item || qty === null) return null;
    if (qty > 0) lines.push({ item: item.id, name: item.name, unit: item.unit, kind: item.kind, price: item.price, qty });
  }
  return lines.length ? lines : null;
}

function fits(db, maker, occIds, lines, exceptOrderId) {
  const full = [];
  for (const occId of occIds) {
    for (const l of lines) {
      const item = maker.items.find((i) => i.id === l.item);
      if (!item || l.qty > remaining(db, maker, occId, item, exceptOrderId)) full.push({ occasion: occId, item: l.item });
    }
  }
  return full;
}

// ---------- what each person may see ----------

const occasionView = (o) => ({ id: o.id, en: o.en, ar: o.ar, closes: o.closes, ships: o.ships, note: o.note, open: isOpen(o) });

function storeView(db, m) {
  return {
    code: m.code, name: m.name, town: m.town, story: m.story, test: !!m.test, open: !m.off,
    items: m.items.filter((i) => !i.removed).map((i) => ({
      id: i.id, kind: i.kind, name: i.name, unit: i.unit, price: i.price,
      left: Object.fromEntries(config.occasions.map((o) => [o.id, remaining(db, m, o.id, i)])),
    })),
    occasions: config.occasions.map(occasionView),
    fees: config.fees, cities: config.cities,
  };
}

function orderView(db, o) {
  const m = db.makers.find((x) => x.code === o.maker) || {};
  return {
    id: o.id, maker: { name: m.name, town: m.town, payLink: m.payLink || '', wa: m.wa || '', code: m.code },
    name: o.name, mode: o.mode, city: o.city, cancelled: !!o.cancelled, lines: o.lines,
    fees: config.fees, cities: config.cities,
    items: (m.items || []).filter((i) => !i.removed).map((i) => ({ id: i.id, kind: i.kind, name: i.name, unit: i.unit, price: i.price })),
    occasions: config.occasions.filter((oc) => o.occasions.includes(oc.id)).map((oc) => {
      const lines = linesOf(o, oc.id);
      const c = o.cycles[oc.id] || {};
      return { ...occasionView(oc), status: statusOf(o, oc.id), paid: !!c.paid, lines, goods: goods(lines), total: boxTotal(lines, o.mode) };
    }),
  };
}

function makerView(db, m) {
  const mine = db.orders.filter((o) => o.maker === m.code && live(o));
  return {
    code: m.code, k: m.k, name: m.name, town: m.town, story: m.story, wa: m.wa, payLink: m.payLink, test: !!m.test,
    checked: !!m.checked, open: !m.off,
    items: m.items.filter((i) => !i.removed),
    occasions: config.occasions.map((oc) => {
      const here = mine.filter((o) => o.occasions.includes(oc.id) && statusOf(o, oc.id) !== 'skipped');
      return {
        ...occasionView(oc),
        items: m.items.filter((i) => !i.removed).map((i) => ({ id: i.id, name: i.name, unit: i.unit, cap: i.cap, reserved: committed(db, m, oc.id, i.id) })),
        orders: here.map((o) => ({ id: o.id, name: o.name, city: o.city, mode: o.mode, status: statusOf(o, oc.id), paid: !!(o.cycles[oc.id] || {}).paid, lines: linesOf(o, oc.id), goods: goods(linesOf(o, oc.id)) })),
        confirmed: here.filter((o) => statusOf(o, oc.id) === 'confirmed').reduce((s, o) => s + goods(linesOf(o, oc.id)), 0),
        paid: here.filter((o) => (o.cycles[oc.id] || {}).paid).reduce((s, o) => s + goods(linesOf(o, oc.id)), 0),
      };
    }),
  };
}

function countView(db) {
  const groups = { checked: (m) => m.checked && !m.test, notChecked: (m) => !m.checked && !m.test, test: (m) => m.test };
  const out = { updated: Date.now(), occasions: config.occasions.map(occasionView) };
  for (const [key, fn] of Object.entries(groups)) {
    const makers = db.makers.filter((m) => m.claimed && !m.deleted && fn(m));
    const codes = new Set(makers.map((m) => m.code));
    const orders = db.orders.filter((o) => codes.has(o.maker) && live(o));
    const g = { makers: makers.length, towns: [...new Set(makers.map((m) => m.town).filter(Boolean))], standingOrders: orders.length, byOccasion: {} , confirmedAed: 0, paidAed: 0 };
    for (const oc of config.occasions) {
      const here = orders.filter((o) => o.occasions.includes(oc.id) && statusOf(o, oc.id) !== 'skipped');
      const conf = here.filter((o) => statusOf(o, oc.id) === 'confirmed');
      const paid = here.filter((o) => (o.cycles[oc.id] || {}).paid);
      const row = { reserved: here.length, confirmed: conf.length, paid: paid.length, confirmedAed: conf.reduce((s, o) => s + goods(linesOf(o, oc.id)), 0), paidAed: paid.reduce((s, o) => s + goods(linesOf(o, oc.id)), 0) };
      g.byOccasion[oc.id] = row;
      g.confirmedAed += row.confirmedAed;
      g.paidAed += row.paidAed;
    }
    out[key] = g;
  }
  return out;
}

// ---------- maker profile ----------

function profileFrom(b, existing) {
  const wa = normaliseNumber(b.wa);
  const payLink = cleanLink(b.payLink);
  const name = clean(b.name, 60);
  if (!name) return { error: 'name' };
  if (!wa) return { error: 'number' };
  if (payLink === null) return { error: 'link' };
  const old = existing ? existing.items : [];
  const items = [];
  for (const r of (Array.isArray(b.items) ? b.items : []).slice(0, config.maxItems)) {
    const itemName = clean(r.name, 50);
    const price = int(r.price, 1, 5000);
    const cap = int(r.cap, 1, 999);
    if (!itemName && !r.price && !r.cap) continue; // an empty row is ignored
    if (!itemName || price === null || cap === null) return { error: 'item' };
    const keep = old.find((i) => i.id === r.id && !i.removed);
    items.push({ id: keep ? keep.id : 'i' + token(3), kind: config.kinds.includes(r.kind) ? r.kind : 'other', name: itemName, unit: clean(r.unit, 24), price, cap });
  }
  if (!items.length) return { error: 'items' };
  // Items she removed stay on record (orders keep their own copy) but are hidden.
  const removed = old.filter((i) => !i.removed && !items.some((n) => n.id === i.id)).map((i) => ({ ...i, removed: true }));
  return { name, town: clean(b.town, 40), story: clean(b.story, 160), wa, payLink, items: [...items, ...removed, ...old.filter((i) => i.removed)] };
}

// ---------- routes ----------

async function api(req, res, url) {
  const q = url.searchParams;
  const route = req.method + ' ' + url.pathname;
  const db = await store.load();
  const makerByK = (k) => db.makers.find((x) => x.k === k && !x.deleted);

  if (route === 'GET /api/store') {
    const m = makerByK(q.get('k'));
    if (!m) return send(res, 404, { error: 'unknown' });
    if (!m.claimed) return send(res, 200, { unclaimed: true, code: m.code });
    return send(res, 200, storeView(db, m));
  }

  if (route === 'POST /api/order' && !q.get('t')) {
    const b = await readBody(req);
    const m = makerByK(b.k);
    if (!m || !m.claimed) return send(res, 404, { error: 'unknown' });
    if (m.off) return send(res, 409, { error: 'closed' });
    const lines = buildLines(m, b.lines);
    if (!lines) return send(res, 400, { error: 'items' });
    const occs = [...new Set(Array.isArray(b.occasions) ? b.occasions : [])].filter((id) => occById(id) && isOpen(occById(id)));
    if (!occs.length) return send(res, 400, { error: 'occasions' });
    const mode = b.mode === 'door' ? 'door' : 'pickup';
    const city = config.cities.some((c) => c.id === b.city) ? b.city : null;
    if (!city) return send(res, 400, { error: 'city' });
    const name = clean(b.name, 60);
    const wa = normaliseNumber(b.wa);
    if (!name) return send(res, 400, { error: 'name' });
    if (!wa) return send(res, 400, { error: 'number' });
    if (!b.consent) return send(res, 400, { error: 'consent' });
    const full = fits(db, m, occs, lines);
    if (full.length) return send(res, 409, { error: 'full', full });
    const o = {
      id: 'R' + String(db.orders.length + 1).padStart(3, '0'), t: token(12), maker: m.code, lines, occasions: occs,
      mode, city, name, wa, consentAt: Date.now(), created: Date.now(), src: ['card', 'own', 'test'].includes(b.src) ? b.src : 'card', cycles: {},
    };
    db.orders.push(o);
    await store.save(db);
    return send(res, 200, { t: o.t, id: o.id });
  }

  if (url.pathname === '/api/order') {
    const o = db.orders.find((x) => x.t && x.t === q.get('t'));
    if (!o) return send(res, 404, { error: 'unknown' });
    if (req.method === 'GET') return send(res, 200, orderView(db, o));
    if (req.method === 'POST') {
      const b = await readBody(req);
      const m = db.makers.find((x) => x.code === o.maker);
      if (b.action === 'cancel') o.cancelled = true;
      else if (b.action === 'forget') Object.assign(o, { cancelled: true, name: '', wa: '', forgotten: Date.now() });
      else {
        const occ = occById(b.occasion);
        if (!occ || !o.occasions.includes(occ.id) || o.cancelled) return send(res, 400, { error: 'occasion' });
        if (!isOpen(occ)) return send(res, 409, { error: 'closed' });
        const c = (o.cycles[occ.id] = o.cycles[occ.id] || {});
        if (c.paid) return send(res, 409, { error: 'paid' }); // once paid, changes go through the maker
        if (b.action === 'confirm') { Object.assign(c, { status: 'confirmed', at: Date.now() }); }
        else if (b.action === 'skip') { Object.assign(c, { status: 'skipped', at: Date.now() }); }
        else if (b.action === 'undo') { delete o.cycles[occ.id]; }
        else if (b.action === 'change') {
          const lines = buildLines(m, b.lines);
          if (!lines) return send(res, 400, { error: 'items' });
          const full = fits(db, m, [occ.id], lines, o.id);
          if (full.length) return send(res, 409, { error: 'full', full });
          Object.assign(c, { status: 'confirmed', lines, at: Date.now() });
        } else return send(res, 400, { error: 'action' });
      }
      await store.save(db);
      return send(res, 200, orderView(db, o));
    }
  }

  if (route === 'POST /api/join') {
    const b = await readBody(req);
    if (!b.consent) return send(res, 400, { error: 'consent' });
    let m;
    if (b.claim) {
      m = makerByK(b.claim);
      if (!m) return send(res, 404, { error: 'card' });
      if (m.claimed) return send(res, 409, { error: 'taken' });
    }
    const p = profileFrom(b, m);
    if (p.error) return send(res, 400, p);
    if (!m) {
      const n = db.makers.filter((x) => x.self).length + 1;
      m = { code: 'W' + String(n).padStart(2, '0'), k: token(6), self: true, checked: false, test: false };
      db.makers.push(m);
    }
    Object.assign(m, p, { claimed: true, off: false, edit: token(12), consentAt: Date.now() });
    await store.save(db);
    return send(res, 200, { code: m.code, k: m.k, edit: m.edit });
  }

  if (url.pathname === '/api/maker') {
    const m = db.makers.find((x) => x.edit && x.edit === q.get('e') && !x.deleted);
    if (!m) return send(res, 404, { error: 'unknown' });
    if (req.method === 'GET') return send(res, 200, makerView(db, m));
    if (req.method === 'POST') {
      const b = await readBody(req);
      if (b.action === 'paid') {
        const o = db.orders.find((x) => x.id === b.order && x.maker === m.code);
        const occ = occById(b.occasion);
        if (!o || !occ || !o.occasions.includes(occ.id)) return send(res, 404, { error: 'order' });
        const c = (o.cycles[occ.id] = o.cycles[occ.id] || {});
        if (c.status !== 'confirmed') return send(res, 409, { error: 'not-confirmed' });
        c.paid = !!b.paid;
      } else if (b.action === 'close') m.off = true;
      else if (b.action === 'reopen') m.off = false;
      else if (b.action === 'delete') Object.assign(m, { deleted: true, wa: '', payLink: '', story: '' });
      else if (b.action === 'update') {
        const p = profileFrom(b, m);
        if (p.error) return send(res, 400, p);
        Object.assign(m, p);
      } else return send(res, 400, { error: 'action' });
      await store.save(db);
      return send(res, 200, makerView(db, m));
    }
  }

  if (route === 'GET /api/count') return send(res, 200, countView(db));

  if (route === 'GET /api/pack') {
    if (!ADMIN_KEY || q.get('key') !== ADMIN_KEY) return send(res, 403, { error: 'forbidden' });
    const occ = occById(q.get('occasion')) || config.occasions.find(isOpen) || config.occasions[0];
    const boxes = db.orders.filter((o) => live(o) && o.occasions.includes(occ.id) && statusOf(o, occ.id) === 'confirmed').map((o) => {
      const m = db.makers.find((x) => x.code === o.maker) || {};
      return { id: o.id, name: o.name, wa: o.wa, city: o.city, mode: o.mode, maker: m.name, town: m.town, test: !!m.test, paid: !!(o.cycles[occ.id] || {}).paid, lines: linesOf(o, occ.id) };
    });
    return send(res, 200, { occasion: occasionView(occ), occasions: config.occasions.map(occasionView), cities: config.cities, boxes });
  }

  if (route === 'GET /api/qr') {
    const m = makerByK(q.get('k'));
    if (!m) return send(res, 404, 'unknown');
    const origin = process.env.PUBLIC_ORIGIN || `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers.host}`;
    const svg = await QRCode.toString(`${origin}/s?k=${m.k}&src=card`, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#1c1915', light: '#ffffff' } });
    return send(res, 200, svg, 'image/svg+xml');
  }

  if (route === 'GET /api/demo') {
    const m = db.makers.find((x) => x.test && x.claimed && !x.deleted && !x.off);
    return send(res, 200, { k: m ? m.k : null });
  }

  if (route === 'GET /api/config') return send(res, 200, { occasions: config.occasions.map(occasionView), fees: config.fees, cities: config.cities, kinds: config.kinds, maxItems: config.maxItems });

  return send(res, 404, { error: 'not found' });
}

async function handler(req, res) {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    const name = PAGES[url.pathname] || url.pathname.slice(1);
    const file = path.join(PUBLIC, path.normalize(name));
    if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return send(res, 404, 'Not found');
    send(res, 200, fs.readFileSync(file), TYPES[path.extname(file)] || 'application/octet-stream');
  } catch (err) {
    if (err.code === 'conflict') return send(res, 409, { error: 'busy' }); // someone saved at the same moment: try again
    console.error(err);
    send(res, 500, { error: 'server' });
  }
}
const server = http.createServer(handler);

if (require.main === module) server.listen(PORT, () => console.log(`Dhafra Share on http://localhost:${PORT}`));
// The host expects the server as the default export; helpers ride along for tests and scripts.
module.exports = Object.assign(server, { handler, server, normaliseNumber, countView, goods, boxTotal });
