// End-to-end check of the API against a throwaway data file. Run: npm test
const os = require('os');
const path = require('path');
const fs = require('fs');
const assert = require('assert');

process.env.DATA_FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ds-')), 'db.json');
process.env.ADMIN_KEY = 'smoke';
const store = require('../store');
const { server, normaliseNumber } = require('../server');

store.save({ makers: [{ code: 'S01', k: 'tokS01', printed: true, self: false, claimed: false, checked: true, test: false, items: [] }], orders: [] });

server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const get = (p) => fetch(base + p).then(async (r) => ({ status: r.status, body: await r.json().catch(() => null) }));
  const post = (p, b) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(async (r) => ({ status: r.status, body: await r.json() }));
  const maker = {
    name: 'Umm Test', town: 'Liwa', story: 'Dates', wa: '050 123 4567', payLink: 'https://pay.example/abc', consent: true,
    items: [{ kind: 'dates', name: 'Khalas', unit: '1 kg', price: 60, cap: 5 }, { kind: 'bukhoor', name: 'Bukhoor', unit: 'jar', price: 45, cap: 10 }],
  };
  try {
    assert.strictEqual(normaliseNumber('050 123 4567'), '971501234567');
    assert.strictEqual(normaliseNumber('123'), '');

    // maker setup
    assert.strictEqual((await get('/api/store?k=nope')).status, 404, 'a wrong token gives nothing');
    assert.strictEqual((await get('/api/store?k=tokS01')).body.unclaimed, true);
    assert.strictEqual((await post('/api/join', { ...maker, claim: 'tokS01', consent: false })).body.error, 'consent');
    assert.strictEqual((await post('/api/join', { ...maker, claim: 'tokS01', payLink: 'http://x' })).body.error, 'link', 'payment links must be https');
    assert.strictEqual((await post('/api/join', { ...maker, claim: 'tokS01', items: [{ name: 'x' }] })).body.error, 'item');
    const s01 = (await post('/api/join', { ...maker, claim: 'tokS01' })).body;
    assert.strictEqual(s01.code, 'S01');
    assert.strictEqual((await post('/api/join', { ...maker, claim: 'tokS01' })).status, 409, 'a card is claimed once');

    const st = (await get('/api/store?k=tokS01')).body;
    assert.strictEqual(st.items.length, 2);
    assert.ok(!('wa' in st) && !('payLink' in st), 'the public store hides her number and link');
    const [dates, bukhoor] = st.items;
    const occ = st.occasions.filter((o) => o.open).map((o) => o.id);
    assert.ok(occ.length >= 1, 'at least one occasion is open');
    const ram = occ[0];
    assert.strictEqual(dates.left[ram], 5);

    // customer order
    const order = { k: 'tokS01', lines: [{ item: dates.id, qty: 3 }, { item: bukhoor.id, qty: 1 }], occasions: [ram], mode: 'pickup', city: 'dubai', name: 'Visitor A', wa: '0501112222', consent: true, src: 'card' };
    assert.strictEqual((await post('/api/order', { ...order, consent: false })).body.error, 'consent');
    assert.strictEqual((await post('/api/order', { ...order, city: 'mars' })).body.error, 'city');
    assert.strictEqual((await post('/api/order', { ...order, occasions: ['nope'] })).body.error, 'occasions');
    const o1 = (await post('/api/order', order)).body;
    assert.ok(o1.t, 'order made');
    assert.strictEqual((await get('/api/store?k=tokS01')).body.items[0].left[ram], 2, 'space is reserved');
    const full = await post('/api/order', { ...order, lines: [{ item: dates.id, qty: 3 }] });
    assert.strictEqual(full.body.error, 'full', 'a maker is never over-promised');

    // customer page: confirm, change, skip, undo
    let mine = (await get('/api/order?t=' + o1.t)).body;
    assert.strictEqual(mine.occasions[0].status, 'pending');
    assert.strictEqual(mine.occasions[0].total, 3 * 60 + 45 + 12 + 8, 'box total = goods + pickup share + handling');
    assert.ok(!('wa' in mine) && !('t' in mine), 'the order page does not echo the customer number or token');
    mine = (await post('/api/order?t=' + o1.t, { action: 'change', occasion: ram, lines: [{ item: dates.id, qty: 5 }] })).body;
    assert.strictEqual(mine.occasions[0].status, 'confirmed');
    assert.strictEqual(mine.occasions[0].goods, 300, 'change counts against her own earlier share, not twice');
    const tooMany = await post('/api/order?t=' + o1.t, { action: 'change', occasion: ram, lines: [{ item: dates.id, qty: 6 }] });
    assert.strictEqual(tooMany.body.error, 'full');
    mine = (await post('/api/order?t=' + o1.t, { action: 'skip', occasion: ram })).body;
    assert.strictEqual(mine.occasions[0].status, 'skipped');
    assert.strictEqual((await get('/api/store?k=tokS01')).body.items[0].left[ram], 5, 'skipping frees the space');
    mine = (await post('/api/order?t=' + o1.t, { action: 'undo', occasion: ram })).body;
    mine = (await post('/api/order?t=' + o1.t, { action: 'confirm', occasion: ram })).body;
    assert.strictEqual(mine.occasions[0].status, 'confirmed');
    assert.strictEqual(mine.occasions[0].goods, 225, 'undo returns to the standing lines');

    // maker page: sees it, marks paid only when confirmed
    let mk = (await get('/api/maker?e=' + s01.edit)).body;
    const mo = mk.occasions.find((o) => o.id === ram);
    assert.strictEqual(mo.confirmed, 225);
    assert.strictEqual(mo.orders[0].name, 'Visitor A');
    mk = (await post('/api/maker?e=' + s01.edit, { action: 'paid', order: mo.orders[0].id, occasion: ram, paid: true })).body;
    assert.strictEqual(mk.occasions.find((o) => o.id === ram).paid, 225);
    assert.strictEqual((await post('/api/order?t=' + o1.t, { action: 'skip', occasion: ram })).body.error, 'paid', 'a paid box cannot be skipped by the customer');

    // count: checked maker counts in the headline; no names
    const c = (await get('/api/count')).body;
    assert.strictEqual(c.checked.makers, 1);
    assert.strictEqual(c.checked.confirmedAed, 225);
    assert.strictEqual(c.checked.paidAed, 225);
    assert.ok(!JSON.stringify(c).includes('Visitor A'), 'the count shows no customer names');

    // a self-registered maker is counted apart
    const w = (await post('/api/join', { ...maker, name: 'Self' })).body;
    assert.strictEqual(w.code, 'W01');
    assert.strictEqual((await get('/api/count')).body.notChecked.makers, 1);

    // packing list needs the key and shows only confirmed boxes
    assert.strictEqual((await get('/api/pack?key=wrong')).status, 403);
    const pk = (await get('/api/pack?key=smoke&occasion=' + ram)).body;
    assert.strictEqual(pk.boxes.length, 1);

    // closing the list stops new orders; edits keep item ids
    await post('/api/maker?e=' + s01.edit, { action: 'close' });
    assert.strictEqual((await post('/api/order', { ...order, lines: [{ item: bukhoor.id, qty: 1 }] })).body.error, 'closed');
    await post('/api/maker?e=' + s01.edit, { action: 'reopen' });
    mk = (await post('/api/maker?e=' + s01.edit, { action: 'update', ...maker, items: [{ id: dates.id, kind: 'dates', name: 'Khalas', unit: '1 kg', price: 65, cap: 8 }] })).body;
    assert.strictEqual(mk.items.length, 1);
    assert.strictEqual(mk.items[0].id, dates.id, 'editing keeps the item id');
    assert.strictEqual((await get('/api/order?t=' + o1.t)).body.occasions[0].goods, 225, 'an order keeps the price it was made at');

    // customer can stop and delete
    mine = (await post('/api/order?t=' + o1.t, { action: 'forget' })).body;
    assert.strictEqual(mine.cancelled, true);
    assert.strictEqual(mine.name, '');

    // QR and pages
    const qr = await fetch(base + '/api/qr?k=tokS01');
    assert.ok((await qr.text()).startsWith('<svg'));
    for (const p of ['/', '/s', '/o', '/join', '/maker', '/card', '/pack', '/count', '/style.css', '/ui.js']) assert.strictEqual((await fetch(base + p)).status, 200, p);
    assert.strictEqual((await fetch(base + '/..%2fserver.js')).status, 404, 'no path traversal');
    console.log('All checks passed.');
  } catch (e) {
    console.error('FAILED:', e.stack);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});
