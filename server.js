// Dhafra Share v2: one small server, no framework.
// A marketplace for Al Dhafra makers: a catalog that stays open all year, one-off orders
// (ready now, made to order, or in season), standing orders for the occasions families buy for,
// messages between buyer and maker, follows, reviews, and insights for each maker.
// The app never takes or holds money: buyers pay each maker through the maker’s own link or in cash.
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

const PAGES = {
  '/': 'index.html', '/bag': 'bag.html', '/o': 'order.html', '/q': 'thread.html', '/me': 'me.html',
  '/reserve': 'reserve.html', '/join': 'join.html', '/studio': 'studio.html', '/card': 'card.html',
  '/ops': 'ops.html', '/count': 'count.html', '/about': 'about.html',
  '/policies': 'policies.html', '/terms': 'terms.html', '/privacy': 'privacy.html', '/rules': 'rules.html', '/refunds': 'refunds.html', '/report': 'report.html',
};
const TYPES = { '.txt': 'text/plain; charset=utf-8', '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.ico': 'image/x-icon' };

// ---------- small helpers ----------
// Arabic-Indic (٠-٩) and Persian (۰-۹) digits become 0-9, so a number or price typed on an Arabic keyboard works
const asciiDigits = (v) => String(v == null ? '' : v).replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[\u06f0-\u06f9]/g, (c) => String(c.charCodeAt(0) - 0x6f0));
const token = (n) => crypto.randomBytes(n).toString('base64url');
const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f<>]/g, ' ').trim().slice(0, max);
const int = (v, lo, hi) => { const n = parseInt(asciiDigits(v), 10); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
const uaeNow = () => new Date(Date.now() + 4 * 3600e3);
const today = () => uaeNow().toISOString().slice(0, 10);
const thisMonth = () => uaeNow().getUTCMonth() + 1;
const isOpen = (occ) => today() <= occ.closes;
const occById = (id) => config.occasions.find((o) => o.id === id);
const ok = (body, code = 200) => ({ code, body });
const fail = (error, code = 400) => ({ noSave: true, value: { code, body: { error } } });
const nextId = (db, key, prefix, width = 3) => { db.seq[key] = (db.seq[key] || 0) + 1; return prefix + String(db.seq[key]).padStart(width, '0'); };
// Arabic letters are spelled in Latin letters so an Arabic shop name still gets a readable link (تمور الظفرة -> tmwr-alzfra)
const AR_LATIN = { 'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'a', 'ٱ': 'a', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'ة': 'a', 'و': 'w', 'ي': 'y', 'ى': 'a', 'ئ': 'y', 'ؤ': 'w', 'ء': '', 'پ': 'p', 'چ': 'ch', 'گ': 'g', 'ڤ': 'v', 'ی': 'y', 'ک': 'k' };
const latin = (s) => asciiDigits(s).replace(/[\u064b-\u065f\u0670\u0640]/g, '').replace(/[\u0600-\u06ff]/g, (c) => (c in AR_LATIN ? AR_LATIN[c] : ' '));
const slugify = (s) => latin(String(s || '')).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').replace(/^-|-$/g, '').slice(0, 28).replace(/-$/, '');

// A WhatsApp number as digits with the country code (971501234567), or '' if it cannot be one.
// Without + or 00 it must be a UAE mobile (05x, 5x, 9715x). "+971 0 5x" drops the extra 0.
// Another country needs + or 00 and its code. Mirrored in public/ui.js (DS.phone).
function normaliseNumber(raw) {
  const s = asciiDigits(raw).trim();
  const intl = /^(\+|00)/.test(s);
  let d = s.replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('9710')) d = '971' + d.slice(4);
  if (d.startsWith('05') && d.length === 10 && !intl) d = '971' + d.slice(1);
  else if (d.startsWith('5') && d.length === 9 && !intl) d = '971' + d;
  if (d.startsWith('971') || !intl) return /^9715\d{8}$/.test(d) ? d : '';
  return d.length >= 10 && d.length <= 15 ? d : '';
}
function cleanLink(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  try { const u = new URL(s); return u.protocol === 'https:' ? u.href.slice(0, 300) : null; } catch { return null; }
}

function send(res, code, body, type, extra) {
  const isJson = typeof body !== 'string' && !Buffer.isBuffer(body);
  const headers = {
    'Content-Type': type || (isJson ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8'),
    'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer',
    ...(extra || {}),
  };
  // extra may switch a header off with null (public pages drop noindex)
  Object.keys(headers).forEach((k) => { if (headers[k] == null) delete headers[k]; });
  res.writeHead(code, headers);
  res.end(isJson ? JSON.stringify(body) : body);
}
function readBody(req, limit = 40000) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > limit) { data = ''; req.destroy(); } });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { resolve({}); } });
    req.on('error', () => resolve({}));
  });
}

// ---------- products and availability ----------
// a shop the operator hid after a report is not public anywhere until the operator shows it again
const live = (m) => m && m.claimed && !m.deleted && !m.hidden;
const makerOf = (db, id) => db.makers.find((m) => m.id === id);
const productsOf = (db, m) => db.products.filter((p) => p.maker === m.id && !p.deleted);
const inSeason = (p) => p.mode !== 'season' || (p.months || []).includes(thisMonth());

// Can this product be bought today as a one-off, and how many?
function availability(p, m) {
  if (!p.active || !m || m.off) return { buy: false, reason: 'paused' };
  if (p.mode === 'ready') return p.stock > 0 ? { buy: true, max: Math.min(p.stock, 50), left: p.stock } : { buy: false, reason: 'soldout' };
  if (p.mode === 'made') return { buy: true, max: 20, lead: p.lead || 7 };
  if (p.mode === 'season') return inSeason(p) ? { buy: true, max: p.stock > 0 ? Math.min(p.stock, 50) : 20, left: p.stock > 0 ? p.stock : null } : { buy: false, reason: 'season', months: p.months };
  return { buy: false, reason: 'paused' };
}

// ---------- standing orders (per occasion) ----------
const cycleOf = (o, occId) => (o.cycles && o.cycles[occId]) || {};
const linesFor = (o, occId) => cycleOf(o, occId).lines || o.lines;
const statusFor = (o, occId) => cycleOf(o, occId).status || 'pending';
const goodsOf = (lines) => lines.reduce((s, l) => s + l.price * l.qty, 0);
const feesOf = (mode) => { const d = config.delivery[mode] || config.delivery.pickup; return { delivery: d.fee, handling: d.handling }; };
const totalOf = (lines, mode) => { const f = feesOf(mode); return goodsOf(lines) + f.delivery + f.handling; };

// ---------- payment (the app records it; money goes from buyer to maker directly) ----------
// A once-order carries pay: { method: 'link'|'cash'|'arrange', state: 'due'|'claimed'|'confirmed', ref, claimedAt, confirmedAt }.
// Orders made before this field existed read as 'arrange', confirmed only if the maker had marked them paid.
const PAY_METHODS = ['link', 'cash', 'arrange'];
const payOptions = (m) => [m && m.payLink ? 'link' : null, m && m.cash ? 'cash' : null].filter(Boolean);
function payOf(o) {
  if (o.pay) return o.pay;
  const at = (o.history || []).find((h) => h.s === 'paid');
  return { method: 'arrange', state: at || o.status === 'paid' ? 'confirmed' : 'due', ref: '', claimedAt: null, confirmedAt: at ? at.at : null };
}
const payDone = (o) => payOf(o).state === 'confirmed';
// The maker confirms the money arrived. An accepted order also moves to 'paid' so the status line stays whole.
function confirmPay(db, o) {
  o.pay = { ...payOf(o), state: 'confirmed', confirmedAt: Date.now() };
  if (o.status === 'accepted') setStatus(db, o, 'paid');
}

function reservedFor(db, productId, occId, exceptOrderId) {
  let n = 0;
  for (const o of db.orders) {
    if (o.type !== 'standing' || o.cancelled || o.id === exceptOrderId) continue;
    if (!o.occasions.includes(occId) || statusFor(o, occId) === 'skipped') continue;
    for (const l of linesFor(o, occId)) if (l.product === productId) n += l.qty;
  }
  return n;
}
// a seasonal product can be reserved only for occasions that ship in one of its months
const shipMonth = (occ) => Number(String(occ.ships).slice(5, 7));
const fitsSeason = (p, occ) => p.mode !== 'season' || (p.months || []).includes(shipMonth(occ));
const offSeason = (p) => config.occasions.filter((o) => !fitsSeason(p, o)).map((o) => o.id);
const leftFor = (db, p, occId, except) => { const occ = occById(occId); return occ && !fitsSeason(p, occ) ? 0 : Math.max(0, (p.cap || 0) - reservedFor(db, p.id, occId, except)); };

function snapshot(p, qty) {
  return { product: p.id, name: p.name, unit: p.unit, kind: p.kind, price: p.price, photo: (p.photos || [])[0] || null, qty };
}

// ---------- what each person may see ----------
const occasionView = (o) => ({ id: o.id, en: o.en, ar: o.ar, closes: o.closes, ships: o.ships, note: o.note, open: isOpen(o) });

function ratingOf(db, filter) {
  const list = db.reviews.filter(filter);
  return { count: list.length, avg: list.length ? Math.round((list.reduce((s, r) => s + r.stars, 0) / list.length) * 10) / 10 : null };
}

function makerCard(db, m) {
  const ps = productsOf(db, m).filter((p) => p.active);
  return {
    slug: m.slug, name: m.name, town: m.town, story: m.story, photo: m.photo || null, cover: m.cover || null, accent: m.accent || null, verified: !!m.verified, test: !!m.test, open: !m.off,
    since: m.created, hasWa: !!m.wa, products: ps.length, followers: db.follows.filter((f) => f.maker === m.id && f.active).length,
    rating: ratingOf(db, (r) => r.maker === m.id), kinds: [...new Set(ps.map((p) => p.kind))],
  };
}

function productCard(db, p, m) {
  const a = availability(p, m);
  return {
    id: p.id, name: p.name, kind: p.kind, unit: p.unit, price: p.price, photo: (p.photos || [])[0] || null,
    mode: p.mode, lead: p.lead || null, months: p.months || [], standing: !!p.standing, avail: a,
    maker: { slug: m.slug, name: m.name, town: m.town, verified: !!m.verified, test: !!m.test },
    rating: ratingOf(db, (r) => (r.products || []).includes(p.id)), created: p.created,
  };
}

function productFull(db, p, m) {
  return {
    ...productCard(db, p, m), desc: p.desc || '', allergens: p.allergens || '', photos: p.photos || [],
    left: p.standing ? Object.fromEntries(config.occasions.map((o) => [o.id, leftFor(db, p, o.id)])) : null,
    offSeason: p.standing ? offSeason(p) : [],
    reviews: db.reviews.filter((r) => (r.products || []).includes(p.id)).slice(-12).reverse().map(reviewView),
    more: productsOf(db, m).filter((x) => x.active && x.id !== p.id).slice(0, 4).map((x) => productCard(db, x, m)),
    makerFull: makerCard(db, m),
  };
}
const reviewView = (r) => ({ stars: r.stars, text: r.text, name: r.name, at: r.at, product: r.productName || null });

function threadView(t, who) {
  return { id: t.id, product: t.productName || null, order: t.order || null, name: t.name, created: t.created, msgs: t.msgs, unread: who === 'm' ? t.mUnread : t.cUnread };
}

function orderView(db, o) {
  const m = makerOf(db, o.maker) || {};
  const th = db.threads.find((t) => t.id === o.thread);
  const base = {
    id: o.id, type: o.type, created: o.created, delivery: o.delivery, city: o.city, name: o.name, note: o.note || '',
    deliveryInfo: config.delivery[o.delivery], cities: config.cities,
    maker: { slug: m.slug, name: m.name, town: m.town, wa: m.wa, photo: m.photo || null, payLink: m.payLink || '', cash: !!m.cash, test: !!m.test, verified: !!m.verified },
    thread: th ? threadView(th, 'c') : null, reviewed: !!o.reviewed, cancelled: !!o.cancelled,
  };
  if (o.type === 'once') {
    const f = feesOf(o.delivery);
    const p = payOf(o);
    return { ...base, lines: o.lines, goods: goodsOf(o.lines), fees: f, total: totalOf(o.lines, o.delivery), status: o.status, history: o.history, ready: o.ready || null, declineReason: o.declineReason || '', sentNote: o.sentNote || '',
      pay: { method: p.method, state: p.state, ref: p.ref || '', claimedAt: p.claimedAt || null, confirmedAt: p.confirmedAt || null } };
  }
  return {
    ...base, lines: o.lines,
    products: o.lines.map((l) => { const p = db.products.find((x) => x.id === l.product); return p ? { id: p.id, name: p.name, unit: p.unit, price: l.price, kind: p.kind, photo: (p.photos || [])[0] || null } : null; }).filter(Boolean),
    occasions: config.occasions.filter((x) => o.occasions.includes(x.id)).map((x) => {
      const lines = linesFor(o, x.id);
      const c = cycleOf(o, x.id);
      return { ...occasionView(x), status: statusFor(o, x.id), paid: !!c.paid, paidAt: c.paidAt || null, claimed: !!c.claimed && !c.paid, ref: c.ref || '', claimedAt: c.claimedAt || null, sent: !!c.sent, lines, goods: goodsOf(lines), total: totalOf(lines, o.delivery) };
    }),
  };
}

// ---------- insights for one maker (last 30 days) ----------
function insights(db, stats, m) {
  const days = [];
  for (let i = 29; i >= 0; i--) days.push(new Date(uaeNow().getTime() - i * 864e5).toISOString().slice(0, 10));
  const series = [];
  const uniq = new Set();
  const productViews = {};
  let qr = 0, adds = 0, views = 0, asks = 0;
  const src = { qr: 0, link: 0, market: 0 };
  for (const d of days) {
    const s = (stats.days[d] || {})[m.id] || {};
    series.push({ day: d, views: s.v || 0, visitors: (s.u || []).length });
    views += s.v || 0; qr += s.qr || 0; adds += s.add || 0; asks += s.ask || 0;
    src.qr += s.qr || 0; src.market += s.mk || 0; src.link += Math.max(0, (s.v || 0) - (s.qr || 0) - (s.mk || 0));
    (s.u || []).forEach((u) => uniq.add(u));
    Object.entries(s.p || {}).forEach(([pid, n]) => { productViews[pid] = (productViews[pid] || 0) + n; });
  }
  const since = new Date(days[0] + 'T00:00:00+04:00').getTime();
  const mine = db.orders.filter((o) => o.maker === m.id);
  const recent = mine.filter((o) => o.created >= since);
  const counted = (o) => o.type === 'once' ? ['accepted', 'paid', 'sent', 'received'].includes(o.status) : !o.cancelled;
  // "Paid to you" counts only payments the maker confirmed, never a buyer's claim
  const paidVal = (o) => o.type === 'once' ? (payDone(o) && !['declined', 'cancelled'].includes(o.status) ? goodsOf(o.lines) : 0)
    : o.occasions.reduce((s, id) => s + (cycleOf(o, id).paid ? goodsOf(linesFor(o, id)) : 0), 0);
  const committedVal = (o) => o.type === 'once' ? (counted(o) ? goodsOf(o.lines) : 0)
    : o.cancelled ? 0 : o.occasions.reduce((s, id) => s + (statusFor(o, id) === 'confirmed' ? goodsOf(linesFor(o, id)) : 0), 0);
  const byWa = {};
  mine.forEach((o) => { if (o.wa) byWa[o.wa] = (byWa[o.wa] || 0) + 1; });
  const months = [];
  for (let i = 5; i >= 0; i--) { const d = uaeNow(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - i); months.push(d.toISOString().slice(0, 7)); }
  const byMonth = months.map((mo) => ({ month: mo, paid: mine.filter((o) => new Date(o.created + 4 * 3600e3).toISOString().slice(0, 7) === mo).reduce((s, o) => s + paidVal(o), 0) }));
  const cities = {};
  mine.forEach((o) => { cities[o.city || 'none'] = (cities[o.city || 'none'] || 0) + 1; });
  const top = productsOf(db, m).map((p) => ({
    id: p.id, name: p.name, kind: p.kind, photo: (p.photos || [])[0] || null, views: productViews[p.id] || 0,
    orders: mine.filter((o) => o.lines.some((l) => l.product === p.id)).length,
  })).sort((a, b) => b.views - a.views || b.orders - a.orders).slice(0, 6);
  return {
    series, views, visitors: uniq.size, qr, adds, asks, src,
    orders: recent.length, conversion: uniq.size ? Math.round((recent.length / uniq.size) * 1000) / 10 : 0,
    followers: db.follows.filter((f) => f.maker === m.id && f.active).length,
    customers: Object.keys(byWa).length, repeat: Object.values(byWa).filter((n) => n > 1).length,
    committed: mine.reduce((s, o) => s + committedVal(o), 0), paid: mine.reduce((s, o) => s + paidVal(o), 0),
    byMonth, cities, top, rating: ratingOf(db, (r) => r.maker === m.id),
  };
}

function studioView(db, stats, m) {
  const ps = productsOf(db, m);
  const orders = db.orders.filter((o) => o.maker === m.id).sort((a, b) => b.created - a.created).map((o) => ({ ...orderView(db, o), wa: o.wa, t: undefined }));
  const make = config.occasions.map((x) => ({
    ...occasionView(x),
    products: ps.filter((p) => p.standing).map((p) => ({ id: p.id, name: p.name, unit: p.unit, cap: p.cap, reserved: reservedFor(db, p.id, x.id), confirmed: db.orders.filter((o) => o.type === 'standing' && !o.cancelled && o.occasions.includes(x.id) && statusFor(o, x.id) === 'confirmed').reduce((s, o) => s + linesFor(o, x.id).filter((l) => l.product === p.id).reduce((a, l) => a + l.qty, 0), 0) })),
  }));
  return {
    maker: { id: m.id, code: m.code, slug: m.slug, name: m.name, town: m.town, story: m.story, wa: m.wa, payLink: m.payLink, cash: !!m.cash, photo: m.photo || null, cover: m.cover || null, accent: m.accent || null, verified: !!m.verified, test: !!m.test, off: !!m.off, hidden: !!m.hidden, created: m.created },
    products: ps.map((p) => ({ ...p, avail: availability(p, m), left: p.standing ? Object.fromEntries(config.occasions.map((o) => [o.id, leftFor(db, p, o.id)])) : null, offSeason: p.standing ? offSeason(p) : [] })),
    orders, make,
    threads: db.threads.filter((t) => t.maker === m.id).sort((a, b) => (b.msgs.at(-1) || {}).at - (a.msgs.at(-1) || {}).at).map((t) => ({ ...threadView(t, 'm'), wa: t.wa })),
    followers: db.follows.filter((f) => f.maker === m.id && f.active).map((f) => ({ name: f.name, wa: f.wa, at: f.at, product: f.productName || null })),
    reviews: db.reviews.filter((r) => r.maker === m.id).slice().reverse().map(reviewView),
    insights: insights(db, stats, m),
    config: { occasions: config.occasions.map(occasionView), kinds: config.kinds, delivery: config.delivery, cities: config.cities, maxProducts: config.maxProducts, maxPhotos: config.maxPhotos },
  };
}

// ---------- validation for maker profile and products ----------
// kinds of goods that are food: these may carry an "Ingredients and allergens" line
const FOOD = ['dates', 'sweets', 'spices', 'honey'];
// reasons a visitor can give when reporting a shop or product (fixed list; see /rules)
const REPORT_REASONS = ['prohibited', 'unsafe', 'misleading', 'counterfeit', 'photo', 'order', 'scam', 'privacy', 'other'];
function profileFrom(b) {
  const name = clean(b.name, 60);
  const wa = normaliseNumber(b.wa);
  const payLink = cleanLink(b.payLink);
  if (!name) return { error: 'name' };
  if (!wa) return { error: 'number' };
  if (payLink === null) return { error: 'link' };
  return { name, town: clean(b.town, 40), story: clean(b.story, 400), wa, payLink, cash: b.cash !== false, photo: /^[\w-]{6,40}$/.test(b.photo || '') ? b.photo : null, cover: /^[\w-]{6,40}$/.test(b.cover || '') ? b.cover : null, accent: config.accents.includes(b.accent) ? b.accent : null };
}
function productFrom(b) {
  const name = clean(b.name, 60);
  // whole dirhams only: "12.5" is refused with a clear message, never cut silently
  const priceRaw = asciiDigits(b.price).replace(/[,\u066c\s]/g, '').replace(/\u066b/g, '.');
  if (/^\d+\.\d*[1-9]\d*$/.test(priceRaw)) return { error: 'priceWhole' };
  const price = int(priceRaw.replace(/\.0*$/, ''), 1, 20000);
  const kind = config.kinds.some((k) => k.id === b.kind) ? b.kind : 'other';
  const mode = ['ready', 'made', 'season'].includes(b.mode) ? b.mode : 'ready';
  if (!name) return { error: 'pname' };
  if (price === null) return { error: 'price' };
  const months = Array.isArray(b.months) ? [...new Set(b.months.map((x) => int(x, 1, 12)).filter(Boolean))].sort((a, c) => a - c) : [];
  if (mode === 'season' && !months.length) return { error: 'months' };
  const photos = Array.isArray(b.photos) ? b.photos.filter((x) => /^[\w-]{6,40}$/.test(x)).slice(0, config.maxPhotos) : [];
  return {
    name, kind, mode, price, photos, months, allergens: FOOD.includes(kind) ? clean(b.allergens, 300) : '',
    unit: clean(b.unit, 30), desc: clean(b.desc, 800),
    stock: int(b.stock, 0, 9999) ?? 0, lead: int(b.lead, 1, 60) ?? 7,
    standing: !!b.standing, cap: b.standing ? (int(b.cap, 1, 999) ?? 10) : 0, active: b.active !== false,
  };
}

// ---------- anonymous view counting ----------
async function track(b) {
  const type = ['shop', 'product', 'add', 'ask'].includes(b.type) ? b.type : null;
  if (!type) return;
  const vid = String(b.vid || '').slice(0, 40);
  const db = await store.load('db');
  const m = db.makers.find((x) => x.slug === b.maker && live(x));
  if (!m) return;
  const d = today();
  const hash = crypto.createHash('sha256').update(d + vid + m.id).digest('base64url').slice(0, 10);
  try {
    await store.tx('stats', (s) => {
      // keep 120 days
      const keys = Object.keys(s.days).sort();
      while (keys.length > 120) delete s.days[keys.shift()];
      const day = (s.days[d] = s.days[d] || {});
      const r = (day[m.id] = day[m.id] || { v: 0, u: [] });
      if (type === 'shop' || type === 'product') {
        r.v = (r.v || 0) + 1;
        if (vid && !r.u.includes(hash) && r.u.length < 5000) r.u.push(hash);
        if (b.src === 'qr') r.qr = (r.qr || 0) + 1;
        if (b.src === 'market') r.mk = (r.mk || 0) + 1;
      }
      if (type === 'product' && db.products.some((p) => p.id === b.product && p.maker === m.id)) { r.p = r.p || {}; r.p[b.product] = (r.p[b.product] || 0) + 1; }
      if (type === 'add') r.add = (r.add || 0) + 1;
      if (type === 'ask') r.ask = (r.ask || 0) + 1;
      return true;
    }, 3);
  } catch { /* counts are best effort */ }
}

// ---------- routes ----------
async function api(req, res, url) {
  const q = url.searchParams;
  const route = req.method + ' ' + url.pathname;
  const reply = (r) => send(res, r.code, r.body);

  // --- public catalog ---
  if (route === 'GET /api/market') {
    const db = await store.load('db');
    const makers = db.makers.filter((m) => live(m) && !m.off);
    const products = [];
    makers.forEach((m) => productsOf(db, m).filter((p) => p.active).forEach((p) => products.push(productCard(db, p, m))));
    return send(res, 200, {
      makers: makers.map((m) => makerCard(db, m)).sort((a, b) => b.verified - a.verified || a.test - b.test),
      products: products.sort((a, b) => a.maker.test - b.maker.test || b.created - a.created),
      kinds: config.kinds, occasions: config.occasions.map(occasionView), month: thisMonth(),
    });
  }
  if (route === 'GET /api/maker') {
    const db = await store.load('db');
    const m = db.makers.find((x) => x.slug === q.get('slug') && live(x));
    if (!m) return send(res, 404, { error: 'unknown' });
    return send(res, 200, {
      ...makerCard(db, m),
      products: productsOf(db, m).filter((p) => p.active).map((p) => productCard(db, p, m)),
      reviews: db.reviews.filter((r) => r.maker === m.id).slice(-20).reverse().map(reviewView),
      standing: productsOf(db, m).some((p) => p.active && p.standing),
    });
  }
  if (route === 'GET /api/product') {
    const db = await store.load('db');
    const p = db.products.find((x) => x.id === q.get('id') && !x.deleted);
    const m = p && makerOf(db, p.maker);
    if (!p || !live(m) || !p.active) return send(res, 404, { error: 'unknown' });
    return send(res, 200, { ...productFull(db, p, m), occasions: config.occasions.map(occasionView), delivery: config.delivery });
  }
  if (route === 'GET /api/config') {
    return send(res, 200, { occasions: config.occasions.map(occasionView), delivery: config.delivery, cities: config.cities, kinds: config.kinds, shipDay: config.shipDay, maxPhotos: config.maxPhotos });
  }
  // prices for the bag (the browser keeps the bag; the server is the source of truth for prices)
  if (route === 'POST /api/bag') {
    const b = await readBody(req);
    const db = await store.load('db');
    const lines = (Array.isArray(b.items) ? b.items : []).slice(0, 40).map((it) => {
      const p = db.products.find((x) => x.id === it.product && !x.deleted);
      const m = p && makerOf(db, p.maker);
      if (!p || !live(m)) return null;
      return { ...productCard(db, p, m), qty: int(it.qty, 1, 99) || 1 };
    }).filter(Boolean);
    // how each maker can be paid (yes/no only; the link itself is shown on the order page)
    const pay = {};
    lines.forEach((l) => { if (!pay[l.maker.slug]) { const m = db.makers.find((x) => x.slug === l.maker.slug); pay[l.maker.slug] = payOptions(m); } });
    return send(res, 200, { lines, pay, delivery: config.delivery, cities: config.cities, shipDay: config.shipDay });
  }
  if (route === 'POST /api/track') {
    const b = await readBody(req, 2000);
    await track(b);
    return send(res, 204, '');
  }

  // --- checkout: one order per maker ---
  if (route === 'POST /api/checkout') {
    const b = await readBody(req);
    const r = await store.tx('db', (db) => {
      const name = clean(b.name, 60); const wa = normaliseNumber(b.wa);
      const delivery = config.delivery[b.delivery] ? b.delivery : null;
      const city = config.cities.some((c) => c.id === b.city) ? b.city : null;
      if (!name) return fail('name');
      if (!wa) return fail('number');
      if (b.consent !== true) return fail('consent');
      if (b.terms !== true) return fail('terms');
      if (!delivery) return fail('delivery');
      if (delivery !== 'collect' && !city) return fail('city');
      // the same product on two lines counts as one line: stock is checked against the total
      const want = new Map();
      for (const it of (Array.isArray(b.items) ? b.items : []).slice(0, 40)) {
        const p = db.products.find((x) => x.id === it.product && !x.deleted);
        const m = p && makerOf(db, p.maker);
        const qty = int(it.qty, 1, 99);
        if (!p || !live(m) || !qty) return fail('item');
        want.set(p, (want.get(p) || 0) + qty);
      }
      const groups = {};
      for (const [p, qty] of want) {
        const m = makerOf(db, p.maker);
        const a = availability(p, m);
        if (!a.buy) return fail('unavailable');
        if (a.max && qty > a.max) return fail('stock');
        (groups[m.id] = groups[m.id] || []).push({ p, qty });
      }
      if (!Object.keys(groups).length) return fail('empty');
      // the buyer picks how to pay each maker, from what that maker accepts
      const picks = b.pay && typeof b.pay === 'object' ? b.pay : {};
      const methods = {};
      for (const mid of Object.keys(groups)) {
        const m = makerOf(db, mid); const opts = payOptions(m); const want = picks[m.slug];
        if (!opts.length) methods[mid] = 'arrange';
        else if (opts.includes(want)) methods[mid] = want;
        else if (opts.length === 1 && !want) methods[mid] = opts[0];
        else return fail('pay');
      }
      const made = [];
      for (const [mid, list] of Object.entries(groups)) {
        const m = makerOf(db, mid);
        // only products with a stock count lose stock; the order remembers what it took so a cancel gives back exactly that
        const taken = {};
        list.forEach(({ p, qty }) => { if (p.mode !== 'made' && p.stock > 0) { const n = Math.min(qty, p.stock); p.stock -= n; taken[p.id] = n; } });
        const lead = Math.max(0, ...list.map(({ p }) => (p.mode === 'made' ? p.lead || 7 : 1)));
        const o = {
          id: nextId(db, 'order', 'R', 4), t: token(12), maker: mid, type: 'once',
          lines: list.map(({ p, qty }) => snapshot(p, qty)), delivery, city: delivery === 'collect' ? 'al-dhafra' : city,
          name, wa, note: clean(b.note, 300), consentAt: Date.now(), termsAt: Date.now(), created: Date.now(), src: ['qr', 'link', 'market'].includes(b.src) ? b.src : 'market',
          status: 'new', history: [{ s: 'new', at: Date.now() }], ready: new Date(Date.now() + lead * 864e5).toISOString().slice(0, 10),
          pay: { method: methods[mid], state: 'due', ref: '', claimedAt: null, confirmedAt: null }, taken,
        };
        const th = { id: nextId(db, 'thread', 'H', 4), t: token(12), maker: mid, order: o.id, name, wa, created: Date.now(), msgs: [], mUnread: 0, cUnread: 0 };
        if (o.note) { th.msgs.push({ from: 'c', text: o.note, at: Date.now() }); th.mUnread = 1; }
        o.thread = th.id;
        db.orders.push(o); db.threads.push(th);
        made.push({ id: o.id, t: o.t, maker: m.name, total: totalOf(o.lines, delivery), pay: o.pay.method });
      }
      return ok({ orders: made });
    });
    return reply(r);
  }

  // --- standing order for occasions (one maker) ---
  if (route === 'POST /api/reserve') {
    const b = await readBody(req);
    const r = await store.tx('db', (db) => {
      const m = db.makers.find((x) => x.slug === b.maker && live(x));
      if (!m || m.off) return fail('closed');
      const name = clean(b.name, 60); const wa = normaliseNumber(b.wa);
      const delivery = config.delivery[b.delivery] ? b.delivery : null;
      const city = config.cities.some((c) => c.id === b.city) ? b.city : null;
      if (!name) return fail('name');
      if (!wa) return fail('number');
      if (b.consent !== true) return fail('consent');
      if (b.terms !== true) return fail('terms');
      if (!delivery || (delivery !== 'collect' && !city)) return fail('city');
      const lines = [];
      for (const l of (Array.isArray(b.lines) ? b.lines : []).slice(0, 10)) {
        const p = db.products.find((x) => x.id === l.product && x.maker === m.id && x.active && x.standing && !x.deleted);
        const qty = int(l.qty, 0, 99);
        if (!p || qty === null) return fail('item');
        if (qty) lines.push(snapshot(p, qty));
      }
      if (!lines.length) return fail('item');
      const occs = [...new Set(Array.isArray(b.occasions) ? b.occasions : [])].filter((id) => occById(id) && isOpen(occById(id)));
      if (!occs.length) return fail('occasions');
      for (const id of occs) for (const l of lines) {
        const p = db.products.find((x) => x.id === l.product);
        if (!fitsSeason(p, occById(id))) return fail('season');
        if (l.qty > leftFor(db, p, id)) return fail('full');
      }
      const o = {
        id: nextId(db, 'order', 'R', 4), t: token(12), maker: m.id, type: 'standing', lines, occasions: occs, cycles: {},
        delivery, city: delivery === 'collect' ? 'al-dhafra' : city, name, wa, consentAt: Date.now(), termsAt: Date.now(), created: Date.now(), src: ['qr', 'link', 'market'].includes(b.src) ? b.src : 'market',
      };
      const th = { id: nextId(db, 'thread', 'H', 4), t: token(12), maker: m.id, order: o.id, name, wa, created: Date.now(), msgs: [], mUnread: 0, cUnread: 0 };
      o.thread = th.id;
      db.orders.push(o); db.threads.push(th);
      return ok({ t: o.t, id: o.id });
    });
    return reply(r);
  }

  // --- the buyer's private order page ---
  if (url.pathname === '/api/order') {
    const t = q.get('t');
    if (req.method === 'GET') {
      const db = await store.load('db');
      const o = db.orders.find((x) => x.t === t);
      if (!o) return send(res, 404, { error: 'unknown' });
      return send(res, 200, orderView(db, o));
    }
    const b = await readBody(req);
    const r = await store.tx('db', (db) => {
      const o = db.orders.find((x) => x.t === t);
      if (!o) return fail('unknown', 404);
      const th = db.threads.find((x) => x.id === o.thread);
      const a = b.action;
      if (a === 'message') {
        const text = clean(b.text, 1000);
        if (!text || !th) return fail('text');
        th.msgs.push({ from: 'c', text, at: Date.now() }); th.mUnread = (th.mUnread || 0) + 1; th.cUnread = 0;
      } else if (a === 'read') {
        if (th) th.cUnread = 0;
      } else if (a === 'forget') {
        o.cancelled = true; if (o.type === 'once' && ['new', 'accepted'].includes(o.status)) { setStatus(db, o, 'cancelled'); }
        o.name = ''; o.wa = ''; o.note = ''; if (th) { th.name = ''; th.wa = ''; }
        if (o.pay) o.pay.ref = '';
        Object.values(o.cycles || {}).forEach((c) => { c.ref = ''; });
      } else if (o.type === 'once') {
        if (a === 'cancel') {
          if (o.status !== 'new') return fail('state');
          setStatus(db, o, 'cancelled');
        } else if (a === 'received') {
          if (o.status !== 'sent') return fail('state');
          setStatus(db, o, 'received');
        } else if (a === 'paid') {
          // "I've paid": a claim only. It never counts as paid until the maker confirms.
          const p = payOf(o);
          if (p.method !== 'link' || p.state === 'confirmed' || !['accepted', 'sent', 'received'].includes(o.status)) return fail('state');
          o.pay = { ...p, state: 'claimed', ref: clean(b.ref, 40), claimedAt: Date.now() };
        } else if (a === 'review') {
          if (o.status !== 'received' || o.reviewed) return fail('state');
          const stars = int(b.stars, 1, 5); if (!stars) return fail('stars');
          const first = o.name.split(' ')[0];
          db.reviews.push({ id: nextId(db, 'review', 'V', 4), maker: o.maker, products: o.lines.map((l) => l.product), productName: o.lines.map((l) => l.name).join(', '), order: o.id, stars, text: clean(b.text, 500), name: first, at: Date.now() });
          o.reviewed = true;
        } else return fail('action');
      } else {
        if (o.cancelled) return fail('cancelled');
        if (a === 'cancel') { o.cancelled = true; return ok(orderView(db, o)); }
        const occ = occById(b.occasion);
        if (!occ || !o.occasions.includes(occ.id)) return fail('occasion');
        if (a === 'paid') {
          // the buyer says this occasion is paid (allowed after it closes); the maker confirms
          const c = cycleOf(o, occ.id);
          if (statusFor(o, occ.id) !== 'confirmed' || c.paid) return fail('state');
          Object.assign(o.cycles[occ.id], { claimed: true, ref: clean(b.ref, 40), claimedAt: Date.now() });
          return ok(orderView(db, o));
        }
        if (!isOpen(occ)) return fail('closed');
        o.cycles[occ.id] = o.cycles[occ.id] || {};
        const c = o.cycles[occ.id];
        if (c.paid) return fail('paid');
        if (a === 'confirm') c.status = 'confirmed';
        else if (a === 'skip') c.status = 'skipped';
        else if (a === 'undo') { delete c.status; delete c.lines; }
        else if (a === 'change') {
          const m = makerOf(db, o.maker);
          const lines = [];
          for (const l of (Array.isArray(b.lines) ? b.lines : []).slice(0, 10)) {
            const p = db.products.find((x) => x.id === l.product && x.maker === m.id && x.standing && !x.deleted);
            const qty = int(l.qty, 0, 99);
            if (!p || qty === null) return fail('item');
            if (qty) { if (!fitsSeason(p, occ)) return fail('season'); if (qty > leftFor(db, p, occ.id, o.id)) return fail('full'); lines.push(snapshot(p, qty)); }
          }
          if (!lines.length) return fail('item');
          c.lines = lines; c.status = 'confirmed';
        } else return fail('action');
      }
      return ok(orderView(db, o));
    });
    return reply(r);
  }

  // --- questions to a maker before buying ---
  if (route === 'POST /api/ask') {
    const b = await readBody(req);
    const r = await store.tx('db', (db) => {
      const m = db.makers.find((x) => x.slug === b.maker && live(x));
      if (!m) return fail('unknown', 404);
      const p = b.product ? db.products.find((x) => x.id === b.product && x.maker === m.id) : null;
      const name = clean(b.name, 60); const wa = normaliseNumber(b.wa); const text = clean(b.text, 1000);
      if (!name) return fail('name');
      if (!wa) return fail('number');
      if (!text) return fail('text');
      if (b.consent !== true) return fail('consent');
      const th = { id: nextId(db, 'thread', 'H', 4), t: token(12), maker: m.id, product: p ? p.id : null, productName: p ? p.name : null, name, wa, created: Date.now(), msgs: [{ from: 'c', text, at: Date.now() }], mUnread: 1, cUnread: 0 };
      db.threads.push(th);
      return ok({ t: th.t });
    });
    return reply(r);
  }
  if (url.pathname === '/api/thread') {
    const t = q.get('t');
    if (req.method === 'GET') {
      const db = await store.load('db');
      const th = db.threads.find((x) => x.t === t && !x.order);
      const m = th && makerOf(db, th.maker);
      if (!th || !m) return send(res, 404, { error: 'unknown' });
      return send(res, 200, { ...threadView(th, 'c'), maker: { slug: m.slug, name: m.name, town: m.town, wa: m.wa, photo: m.photo || null, verified: !!m.verified, test: !!m.test }, productId: th.product });
    }
    const b = await readBody(req);
    const r = await store.tx('db', (db) => {
      const th = db.threads.find((x) => x.t === t && !x.order);
      if (!th) return fail('unknown', 404);
      if (b.action === 'read') th.cUnread = 0;
      else { const text = clean(b.text, 1000); if (!text) return fail('text'); th.msgs.push({ from: 'c', text, at: Date.now() }); th.mUnread = (th.mUnread || 0) + 1; th.cUnread = 0; }
      return ok(threadView(th, 'c'));
    });
    return reply(r);
  }

  // --- follow a maker (or wait for a product to be back) ---
  if (route === 'POST /api/follow') {
    const b = await readBody(req);
    const r = await store.tx('db', (db) => {
      const m = db.makers.find((x) => x.slug === b.maker && live(x));
      if (!m) return fail('unknown', 404);
      const p = b.product ? db.products.find((x) => x.id === b.product && x.maker === m.id) : null;
      const name = clean(b.name, 60); const wa = normaliseNumber(b.wa);
      if (!name) return fail('name');
      if (!wa) return fail('number');
      if (b.consent !== true) return fail('consent');
      let f = db.follows.find((x) => x.maker === m.id && x.wa === wa && (x.product || null) === (p ? p.id : null));
      if (!f) { f = { id: nextId(db, 'follow', 'F', 4), t: token(10), maker: m.id, product: p ? p.id : null, productName: p ? p.name : null, name, wa, at: Date.now(), active: true }; db.follows.push(f); }
      else { f.active = true; f.name = name; }
      return ok({ t: f.t });
    });
    return reply(r);
  }
  if (route === 'POST /api/unfollow') {
    const b = await readBody(req);
    const r = await store.tx('db', (db) => {
      const f = db.follows.find((x) => x.t === b.t);
      if (!f) return fail('unknown', 404);
      f.active = false; f.wa = ''; f.name = '';
      return ok({ done: true });
    });
    return reply(r);
  }

  // --- maker joins (claim a printed card or start fresh) ---
  if (route === 'POST /api/join') {
    const b = await readBody(req);
    const r = await store.tx('db', (db) => {
      const pf = profileFrom(b);
      if (pf.error) return fail(pf.error);
      if (b.consent !== true) return fail('consent');
      // terms, privacy and selling rules; 18 or over; holds any licence the law requires for the goods
      if (b.terms !== true) return fail('terms');
      let m;
      if (b.claim) {
        m = db.makers.find((x) => x.code === b.claim && x.printed && !x.deleted);
        if (!m) return fail('unknown', 404);
        if (m.claimed) return fail('taken', 409);
      } else {
        m = { id: nextId(db, 'maker', 'M', 3), code: nextId(db, 'self', 'W', 2), self: true, printed: false, verified: false, test: false };
        db.makers.push(m);
      }
      m.id = m.id || nextId(db, 'maker', 'M', 3);
      // a new link only: a shop that already has a slug keeps it. Names with no usable letters use the shop code.
      const base = slugify(pf.name) || String(m.code || 'shop').toLowerCase();
      let slug = base;
      for (let i = 0; db.makers.some((x) => x.slug === slug && x !== m); i++) slug = base + '-' + (i < 5 ? token(2) : token(4)).toLowerCase().replace(/[^a-z0-9]/g, 'x');
      Object.assign(m, pf, { slug, edit: token(14), claimed: true, off: false, created: Date.now(), consentAt: Date.now(), termsAt: Date.now() });
      return ok({ slug: m.slug, edit: m.edit, code: m.code });
    });
    return reply(r);
  }
  if (route === 'GET /api/claim') {
    const db = await store.load('db');
    const m = db.makers.find((x) => x.code === q.get('code') && x.printed && !x.deleted);
    if (!m) return send(res, 404, { error: 'unknown' });
    return send(res, 200, { code: m.code, claimed: !!m.claimed, slug: m.claimed ? m.slug : null });
  }

  // --- photo upload (maker only), served back through /img/<id> ---
  if (route === 'POST /api/upload') {
    const db = await store.load('db');
    const m = db.makers.find((x) => x.edit === q.get('e') && x.edit && !x.deleted);
    if (!m) return send(res, 403, { error: 'forbidden' });
    const b = await readBody(req, 3_000_000);
    const m64 = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(b.data || ''));
    if (!m64) return send(res, 400, { error: 'image' });
    const buf = Buffer.from(m64[1], 'base64');
    if (buf.length > 1_500_000 || buf[0] !== 0xff || buf[1] !== 0xd8) return send(res, 400, { error: 'image' });
    const id = m.id + '-' + token(9);
    await store.putImage(id, buf);
    return send(res, 200, { id });
  }

  // --- the maker's studio ---
  if (url.pathname === '/api/studio') {
    const e = q.get('e');
    if (req.method === 'GET') {
      const [db, stats] = await Promise.all([store.load('db'), store.load('stats')]);
      const m = db.makers.find((x) => x.edit && x.edit === e && !x.deleted);
      if (!m) return send(res, 403, { error: 'forbidden' });
      return send(res, 200, studioView(db, stats, m));
    }
    const b = await readBody(req, 60000);
    const r = await store.tx('db', (db) => {
      const m = db.makers.find((x) => x.edit && x.edit === e && !x.deleted);
      if (!m) return fail('forbidden', 403);
      const a = b.action;
      if (a === 'profile') {
        // the number already saved is kept as it is (a number saved under older rules stays valid)
        const pf = profileFrom(String(b.wa || '').replace(/\D/g, '') === m.wa ? { ...b, wa: '+' + m.wa } : b); if (pf.error) return fail(pf.error);
        Object.assign(m, pf);
      } else if (a === 'product') {
        const pf = productFrom(b); if (pf.error) return fail(pf.error);
        let p = b.id ? db.products.find((x) => x.id === b.id && x.maker === m.id && !x.deleted) : null;
        if (b.id && !p) return fail('unknown', 404);
        if (!p) {
          if (productsOf(db, m).length >= config.maxProducts) return fail('max');
          p = { id: token(6).replace(/[^A-Za-z0-9]/g, 'x'), maker: m.id, created: Date.now() };
          db.products.push(p);
        }
        Object.assign(p, pf, { updated: Date.now() });
        if (p.hidden) p.active = false; // hidden by the operator after a report
      } else if (a === 'product.delete') {
        const p = db.products.find((x) => x.id === b.id && x.maker === m.id); if (!p) return fail('unknown', 404);
        p.deleted = true; p.active = false;
      } else if (a === 'product.toggle') {
        const p = db.products.find((x) => x.id === b.id && x.maker === m.id && !x.deleted); if (!p) return fail('unknown', 404);
        if (p.hidden) return fail('hidden');
        p.active = !p.active;
      } else if (a === 'stock') {
        const p = db.products.find((x) => x.id === b.id && x.maker === m.id && !x.deleted); if (!p) return fail('unknown', 404);
        const n = int(b.stock, 0, 9999); if (n === null) return fail('stock');
        p.stock = n;
      } else if (a === 'order') {
        const o = db.orders.find((x) => x.id === b.id && x.maker === m.id); if (!o) return fail('unknown', 404);
        const to = b.status;
        const allowed = { new: ['accepted', 'declined'], accepted: ['paid', 'sent', 'declined'], paid: ['sent'], sent: ['received'] };
        if (o.type !== 'once' || !(allowed[o.status] || []).includes(to)) return fail('state');
        if (to === 'declined') o.declineReason = clean(b.reason, 200);
        if (to === 'sent') o.sentNote = clean(b.note, 200);
        if (to === 'accepted' && b.ready && /^\d{4}-\d{2}-\d{2}$/.test(b.ready)) o.ready = b.ready;
        // "paid" now means the maker confirms the money arrived
        if (to === 'paid') confirmPay(db, o);
        else {
          // handing over a cash order: payment can be confirmed in the same step
          if (to === 'sent' && b.paid === true && !payDone(o)) confirmPay(db, o);
          setStatus(db, o, to);
        }
      } else if (a === 'payment') {
        // confirm payment received at any point after accepting, also after it was sent or received
        const o = db.orders.find((x) => x.id === b.id && x.maker === m.id && x.type === 'once'); if (!o) return fail('unknown', 404);
        if (!['accepted', 'paid', 'sent', 'received'].includes(o.status) || payDone(o)) return fail('state');
        confirmPay(db, o);
      } else if (a === 'cycle') {
        const o = db.orders.find((x) => x.id === b.id && x.maker === m.id && x.type === 'standing'); if (!o) return fail('unknown', 404);
        const occ = occById(b.occasion); if (!occ || !o.occasions.includes(occ.id)) return fail('occasion');
        const c = (o.cycles[occ.id] = o.cycles[occ.id] || {});
        if (b.field === 'paid') { if (statusFor(o, occ.id) !== 'confirmed') return fail('state'); c.paid = !!b.value; c.paidAt = c.paid ? Date.now() : null; }
        else if (b.field === 'sent') { if (statusFor(o, occ.id) !== 'confirmed' || (!c.paid && !m.cash)) return fail('state'); c.sent = !!b.value; }
        else return fail('field');
      } else if (a === 'reply') {
        const th = db.threads.find((x) => x.id === b.thread && x.maker === m.id); if (!th) return fail('unknown', 404);
        const text = clean(b.text, 1000); if (!text) return fail('text');
        th.msgs.push({ from: 'm', text, at: Date.now() }); th.cUnread = (th.cUnread || 0) + 1; th.mUnread = 0;
      } else if (a === 'read') {
        const th = db.threads.find((x) => x.id === b.thread && x.maker === m.id); if (th) th.mUnread = 0;
      } else if (a === 'close') m.off = true;
      else if (a === 'reopen') { if (m.hidden) return fail('hidden'); m.off = false; }
      else return fail('action');
      return ok({ done: true });
    });
    if (r.code !== 200) return reply(r);
    const [db, stats] = await Promise.all([store.load('db'), store.load('stats')]);
    const m = db.makers.find((x) => x.edit === e);
    return send(res, 200, studioView(db, stats, m));
  }

  // --- report a shop or product (anyone; reviewed by the operator in /ops) ---
  if (route === 'POST /api/report') {
    const b = await readBody(req, 4000);
    const r = await store.tx('db', (db) => {
      db.reports = db.reports || [];
      // a report is about one shop (and maybe one of its products), or general (privacy requests, questions)
      const m = b.maker ? db.makers.find((x) => x.slug === b.maker && live(x)) : null;
      if (b.maker && !m) return fail('unknown', 404);
      const p = m && b.product ? db.products.find((x) => x.id === b.product && x.maker === m.id && !x.deleted) : null;
      if (b.product && !p) return fail('unknown', 404);
      if (!REPORT_REASONS.includes(b.reason)) return fail('reason');
      const note = clean(b.note, 300);
      if (!m && !note) return fail('note');
      // a light brake on floods: at most 20 open reports per shop, 50 general ones
      if (db.reports.filter((x) => x.maker === (m ? m.id : null) && !x.done).length >= (m ? 20 : 50)) return fail('full', 429);
      db.reports.push({ id: nextId(db, 'report', 'X', 4), maker: m ? m.id : null, product: p ? p.id : null, reason: b.reason, note, contact: clean(b.contact, 80), at: Date.now(), done: false });
      if (db.reports.length > 500) db.reports.splice(0, db.reports.length - 500);
      return ok({ done: true });
    });
    return reply(r);
  }

  // --- operator ---
  if (url.pathname === '/api/ops') {
    if (!ADMIN_KEY || q.get('key') !== ADMIN_KEY) return send(res, 403, { error: 'forbidden' });
    if (req.method === 'GET') {
      const db = await store.load('db');
      const occ = occById(q.get('occasion')) || config.occasions.find(isOpen) || config.occasions[0];
      const standing = db.orders.filter((o) => o.type === 'standing' && !o.cancelled && o.occasions.includes(occ.id) && statusFor(o, occ.id) === 'confirmed');
      const once = db.orders.filter((o) => o.type === 'once' && ['accepted', 'paid'].includes(o.status) && o.delivery !== 'collect');
      const box = (o, lines) => { const m = makerOf(db, o.maker) || {}; return { id: o.id, type: o.type, maker: m.name, town: m.town, test: !!m.test, name: o.name, wa: o.wa, city: o.city, delivery: o.delivery, lines, paid: o.type === 'once' ? payDone(o) : !!cycleOf(o, occ.id).paid }; };
      return send(res, 200, {
        occasion: occasionView(occ), occasions: config.occasions.map(occasionView), cities: config.cities, delivery: config.delivery,
        week: once.map((o) => box(o, o.lines)), boxes: standing.map((o) => box(o, linesFor(o, occ.id))),
        makers: db.makers.filter((m) => !m.deleted).map((m) => ({ code: m.code, slug: m.slug || null, name: m.name || '', town: m.town || '', claimed: !!m.claimed, verified: !!m.verified, test: !!m.test, self: !!m.self, off: !!m.off, hidden: !!m.hidden, products: m.claimed ? productsOf(db, m).length : 0, orders: db.orders.filter((o) => o.maker === m.id).length })),
        reports: (db.reports || []).slice().reverse().map((x) => {
          const m = x.maker ? makerOf(db, x.maker) : null; const p = x.product ? db.products.find((y) => y.id === x.product) : null;
          return { id: x.id, reason: x.reason, note: x.note, contact: x.contact, at: x.at, done: !!x.done,
            maker: m ? { code: m.code, slug: m.slug, name: m.name || '', hidden: !!m.hidden, off: !!m.off } : null,
            product: p ? { id: p.id, name: p.name, hidden: !!p.hidden } : null };
        }),
      });
    }
    const b = await readBody(req);
    const r = await store.tx('db', (db) => {
      if (b.action === 'mint') {
        const n = int(b.n, 1, 50) || 1; const made = [];
        for (let i = 0; i < n; i++) { const m = { id: nextId(db, 'maker', 'M', 3), code: nextId(db, 'card', 'S', 2), printed: true, claimed: false, verified: false, test: false }; db.makers.push(m); made.push(m.code); }
        return ok({ made });
      }
      // reports: mark handled, and hide or show the reported shop or product
      if (b.action === 'report.done') {
        const x = (db.reports || []).find((y) => y.id === b.id); if (!x) return fail('unknown', 404);
        x.done = !!b.value; x.doneAt = x.done ? Date.now() : null;
        return ok({ done: true });
      }
      if (b.action === 'hide.product') {
        const p = db.products.find((x) => x.id === b.id && !x.deleted); if (!p) return fail('unknown', 404);
        if (b.value) { if (!p.hidden) p.wasActive = !!p.active; p.hidden = true; p.active = false; }
        else if (p.hidden) { p.hidden = false; p.active = p.wasActive !== false; delete p.wasActive; }
        return ok({ done: true });
      }
      const m = db.makers.find((x) => x.code === b.code && !x.deleted);
      if (!m) return fail('unknown', 404);
      if (b.action === 'verify') m.verified = !!b.value;
      else if (b.action === 'hide') m.hidden = !!b.value;
      else if (b.action === 'test') m.test = !!b.value;
      else return fail('action');
      return ok({ done: true });
    });
    return reply(r);
  }

  // --- public impact count (no personal data) ---
  if (route === 'GET /api/count') {
    const db = await store.load('db');
    const group = (pred) => {
      const ms = db.makers.filter((m) => live(m) && pred(m));
      const ids = new Set(ms.map((m) => m.id));
      const os = db.orders.filter((o) => ids.has(o.maker));
      const once = os.filter((o) => o.type === 'once');
      const st = os.filter((o) => o.type === 'standing' && !o.cancelled);
      const paidOnce = once.filter((o) => payDone(o) && !['declined', 'cancelled'].includes(o.status)).reduce((s, o) => s + goodsOf(o.lines), 0);
      const confOnce = once.filter((o) => ['accepted', 'paid', 'sent', 'received'].includes(o.status)).reduce((s, o) => s + goodsOf(o.lines), 0);
      const confSt = st.reduce((s, o) => s + o.occasions.reduce((a, id) => a + (statusFor(o, id) === 'confirmed' ? goodsOf(linesFor(o, id)) : 0), 0), 0);
      const paidSt = st.reduce((s, o) => s + o.occasions.reduce((a, id) => a + (cycleOf(o, id).paid ? goodsOf(linesFor(o, id)) : 0), 0), 0);
      return {
        makers: ms.length, towns: [...new Set(ms.map((m) => m.town).filter(Boolean))].length,
        products: db.products.filter((p) => ids.has(p.maker) && p.active && !p.deleted).length,
        orders: once.filter((o) => o.status !== 'cancelled' && o.status !== 'declined').length, standing: st.length,
        committed: confOnce + confSt, paid: paidOnce + paidSt,
        byOccasion: Object.fromEntries(config.occasions.map((x) => [x.id, {
          reserved: st.filter((o) => o.occasions.includes(x.id) && statusFor(o, x.id) !== 'skipped').length,
          confirmed: st.filter((o) => o.occasions.includes(x.id) && statusFor(o, x.id) === 'confirmed').length,
        }])),
      };
    };
    return send(res, 200, { updated: Date.now(), occasions: config.occasions.map(occasionView), real: group((m) => !m.test), verified: group((m) => m.verified && !m.test), other: group((m) => !m.verified && !m.test), test: group((m) => m.test) });
  }

  // --- QR for a maker's stall card ---
  if (route === 'GET /api/qr') {
    const db = await store.load('db');
    const m = db.makers.find((x) => (q.get('code') && x.code === q.get('code')) || (q.get('slug') && x.slug === q.get('slug')));
    if (!m) return send(res, 404, { error: 'unknown' });
    const origin = process.env.PUBLIC_ORIGIN || `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers.host}`;
    const svg = await QRCode.toString(`${origin}/c/${encodeURIComponent(m.code)}`, { type: 'svg', margin: 0, color: { dark: '#1c1915', light: '#ffffff' } });
    return send(res, 200, svg, 'image/svg+xml');
  }

  return send(res, 404, { error: 'not found' });
}

function setStatus(db, o, s) {
  // stock goes back when an order of ready goods is declined or cancelled
  // only what the order took: a seasonal or made-to-order product with no stock count stays open
  if ((s === 'declined' || s === 'cancelled') && !['declined', 'cancelled'].includes(o.status)) {
    // orders saved before "taken" existed: only ready goods had a stock count
    const back = o.taken || Object.fromEntries(o.lines.filter((l) => { const p = db.products.find((x) => x.id === l.product); return p && p.mode === 'ready'; }).map((l) => [l.product, l.qty]));
    Object.entries(back).forEach(([id, n]) => { const p = db.products.find((x) => x.id === id); if (p && n > 0) p.stock = (p.stock || 0) + n; });
  }
  o.status = s;
  o.history = o.history || [];
  o.history.push({ s, at: Date.now() });
}

// ---------- public pages: share previews, titles and indexing ----------
// Pages search engines may index. Private pages (studio, ops, orders, bag, join, report and the rest) keep noindex.
const INDEXABLE = new Set(['/', '/about', '/policies', '/terms', '/privacy', '/rules', '/refunds']);
const htmlEsc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const originOf = (req) => (process.env.PUBLIC_ORIGIN || `${String(req.headers['x-forwarded-proto'] || 'http').split(',')[0]}://${req.headers.host || 'localhost'}`).replace(/\/$/, '');
const cut = (s, n) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t; };
const PAGE_TXT = {
  brand: { en: 'Dhafra Share', ar: 'حصة الظفرة' },
  shopDesc: { en: 'Home-made goods from {town}. Order all year, or reserve your share for Ramadan, Eid and National Day.', ar: 'منتجات منزلية من {town}. اطلب طوال العام، أو احجز حصتك لرمضان والعيد واليوم الوطني.' },
  byFrom: { en: 'By {m}, {town}.', ar: 'من {m}، {town}.' },
  by: { en: 'By {m}.', ar: 'من {m}.' },
  aed: { en: 'AED {n}', ar: '{n} درهم' },
  ready: { en: 'Ready now', ar: 'جاهز الآن' },
  made: { en: 'Made to order', ar: 'يُصنع حسب الطلب' },
  season: { en: 'In its season', ar: 'في موسمه' },
  dhafra: { en: 'Al Dhafra', ar: 'الظفرة' },
};
const ptx = (k, l, v) => String(PAGE_TXT[k][l]).replace(/\{(\w+)\}/g, (_, x) => (v && v[x] != null ? v[x] : ''));
// what a shared /m/<slug> or /p/<id> link shows in WhatsApp and other apps (every maker-typed value is escaped)
async function pageMeta(req, url) {
  const l = url.searchParams.get('lang') === 'ar' ? 'ar' : 'en';
  const origin = originOf(req);
  const db = await store.load('db');
  let title, desc, image, robots = true;
  const shop = /^\/m\/([\w-]+)$/.exec(url.pathname);
  const prod = /^\/p\/([\w-]+)$/.exec(url.pathname);
  if (shop) {
    const m = db.makers.find((x) => x.slug === shop[1] && live(x));
    if (!m) return { robots: false };
    const first = productsOf(db, m).find((p) => p.active && (p.photos || []).length);
    title = `${m.name} · ${ptx('brand', l)}`;
    desc = cut(m.story, 200) || ptx('shopDesc', l, { town: m.town || ptx('dhafra', l) });
    image = m.cover || (first && first.photos[0]) || null;
  } else if (prod) {
    const p = db.products.find((x) => x.id === prod[1] && !x.deleted && x.active);
    const m = p && makerOf(db, p.maker);
    if (!p || !live(m)) return { robots: false };
    title = `${p.name} · ${m.name} · ${ptx('brand', l)}`;
    const mode = p.mode === 'made' ? ptx('made', l) : p.mode === 'season' ? ptx('season', l) : ptx('ready', l);
    desc = cut([ptx('aed', l, { n: p.price }) + (p.unit ? ' · ' + p.unit : '') + ' · ' + mode + '.', m.town ? ptx('byFrom', l, { m: m.name, town: m.town }) : ptx('by', l, { m: m.name }), p.desc || ''].join(' '), 220);
    image = (p.photos || [])[0] || m.cover || null;
  } else return null;
  return {
    robots, title, desc, url: origin + url.pathname, locale: l === 'ar' ? 'ar_AE' : 'en_AE', alt: l === 'ar' ? 'en_AE' : 'ar_AE',
    image: image ? `${origin}/img/${encodeURIComponent(image)}` : `${origin}/og.png`, big: true,
  };
}
function injectMeta(html, meta) {
  const tags = [
    `<title>${htmlEsc(meta.title)}</title>`,
    `<meta name="description" content="${htmlEsc(meta.desc)}">`,
    `<link rel="canonical" href="${htmlEsc(meta.url)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Dhafra Share">`,
    `<meta property="og:title" content="${htmlEsc(meta.title)}">`,
    `<meta property="og:description" content="${htmlEsc(meta.desc)}">`,
    `<meta property="og:image" content="${htmlEsc(meta.image)}">`,
    `<meta property="og:url" content="${htmlEsc(meta.url)}">`,
    `<meta property="og:locale" content="${meta.locale}">`,
    `<meta property="og:locale:alternate" content="${meta.alt}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${htmlEsc(meta.title)}">`,
    `<meta name="twitter:description" content="${htmlEsc(meta.desc)}">`,
    `<meta name="twitter:image" content="${htmlEsc(meta.image)}">`,
  ].join('\n');
  return html.replace(/<title>[^<]*<\/title>/, () => tags);
}
// "Message on WhatsApp" from a shop or product page: the server opens wa.me, so the maker's number
// never sits in a public page or API reply. The message is prewritten in the buyer's language.
const WA_TXT = {
  shop: { en: 'Hello {m}, I found your shop on Dhafra Share and have a question. {u}', ar: 'مرحباً {m}، وجدت متجرك في حصة الظفرة ولدي سؤال. {u}' },
  product: { en: 'Hello {m}, I have a question about {p} on Dhafra Share. {u}', ar: 'مرحباً {m}، لدي سؤال عن {p} في حصة الظفرة. {u}' },
};
async function waRedirect(req, res, url) {
  const w = /^\/wa\/(m|p)\/([\w-]+)$/.exec(url.pathname);
  const l = url.searchParams.get('lang') === 'ar' ? 'ar' : 'en';
  const db = await store.load('db');
  let m, p, page;
  if (w[1] === 'm') { m = db.makers.find((x) => x.slug === w[2] && live(x)); page = m && `/m/${m.slug}`; }
  else { p = db.products.find((x) => x.id === w[2] && !x.deleted && x.active); m = p && makerOf(db, p.maker); page = p && `/p/${p.id}`; }
  if (!m || !live(m) || !m.wa) { res.writeHead(302, { Location: page || '/', 'Cache-Control': 'no-store' }); return res.end(); }
  const text = (p ? WA_TXT.product : WA_TXT.shop)[l].replace('{m}', m.name).replace('{p}', p ? p.name : '').replace('{u}', originOf(req) + page + (l === 'ar' ? '?lang=ar' : ''));
  res.writeHead(302, { Location: `https://wa.me/${m.wa}?text=${encodeURIComponent(text)}`, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' });
  return res.end();
}

async function handler(req, res) {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    const img = /^\/img\/([\w-]{6,40})$/.exec(url.pathname);
    if (img) {
      const buf = await store.getImage(img[1]);
      return buf ? send(res, 200, buf, 'image/jpeg', { 'Cache-Control': 'public, max-age=31536000, immutable' }) : send(res, 404, 'Not found');
    }
    // stall card QR: /c/S01 -> shop (or setup, if the card is new)
    const card = /^\/c\/([\w-]{2,12})$/.exec(url.pathname);
    if (card) {
      const db = await store.load('db');
      const m = db.makers.find((x) => x.code === card[1] && !x.deleted);
      const to = !m ? '/' : m.claimed ? `/m/${m.slug}?src=qr` : `/join?claim=${encodeURIComponent(m.code)}`;
      res.writeHead(302, { Location: to, 'Cache-Control': 'no-store' }); return res.end();
    }
    if (/^\/wa\/(m|p)\/[\w-]+$/.test(url.pathname)) return await waRedirect(req, res, url);
    if (url.pathname === '/favicon.ico') return send(res, 200, fs.readFileSync(path.join(PUBLIC, 'favicon.svg')), TYPES['.svg'], { 'Cache-Control': 'public, max-age=86400', 'X-Robots-Tag': null });
    let name = PAGES[url.pathname];
    if (!name && /^\/m\/[\w-]+$/.test(url.pathname)) name = 'maker.html';
    if (!name && /^\/p\/[\w-]+$/.test(url.pathname)) name = 'product.html';
    if (!name) name = url.pathname.slice(1);
    const file = path.join(PUBLIC, path.normalize(name));
    if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return send(res, 404, fs.readFileSync(path.join(PUBLIC, '404.html')), TYPES['.html']);
    if (name === 'maker.html' || name === 'product.html') {
      const meta = await pageMeta(req, url);
      let html = fs.readFileSync(file, 'utf8');
      if (meta && meta.title) html = injectMeta(html, meta);
      else html = html.replace('</title>', '</title>\n<meta name="robots" content="noindex">');
      return send(res, 200, html, TYPES['.html'], meta && meta.robots ? { 'X-Robots-Tag': null } : null);
    }
    const open = INDEXABLE.has(url.pathname) || ['robots.txt', 'og.png', 'favicon.svg'].includes(name);
    send(res, 200, fs.readFileSync(file), TYPES[path.extname(file)] || 'application/octet-stream', open ? { 'X-Robots-Tag': null } : null);
  } catch (err) {
    if (err.code === 'conflict') return send(res, 409, { error: 'busy' });
    console.error(err);
    send(res, 500, { error: 'server' });
  }
}
const server = http.createServer(handler);

if (require.main === module) server.listen(PORT, () => console.log(`Dhafra Share on http://localhost:${PORT}`));
// The host expects the server as the default export; helpers ride along for tests and scripts.
module.exports = Object.assign(server, { handler, server, normaliseNumber, asciiDigits, slugify, availability, totalOf, goodsOf });
