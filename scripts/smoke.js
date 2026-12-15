// End-to-end check of the whole API against throwaway data. Run: npm test
const os = require('os');
const path = require('path');
const fs = require('fs');
const assert = require('assert');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'ds2-'));
process.env.ADMIN_KEY = 'smoke';
const { server, normaliseNumber } = require('../server');

server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const get = (p) => fetch(base + p).then(async (r) => ({ status: r.status, body: await r.json().catch(() => null) }));
  const post = (p, b) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(async (r) => ({ status: r.status, body: r.status === 204 ? null : await r.json().catch(() => null) }));
  const ops = (b) => post('/api/ops?key=smoke', b);
  const profile = { name: 'Umm Saeed', town: 'Mezairaa', story: 'Khalas dates from our farm.', wa: '050 123 4567', payLink: 'https://pay.example/abc', cash: true, consent: true };
  const step = (s) => process.stdout.write('· ' + s + '\n');
  try {
    assert.strictEqual(normaliseNumber('050 123 4567'), '971501234567');

    step('operator mints a printed card; maker claims it');
    assert.strictEqual((await get('/api/ops?key=wrong')).status, 403);
    const { made } = (await ops({ action: 'mint', n: 2 })).body;
    assert.deepStrictEqual(made, ['S01', 'S02']);
    assert.strictEqual((await get('/api/claim?code=S01')).body.claimed, false);
    const qrRedirect = await fetch(base + '/c/S01', { redirect: 'manual' });
    assert.strictEqual(qrRedirect.headers.get('location'), '/join?claim=S01', 'a new card leads to setup');
    assert.strictEqual((await post('/api/join', { ...profile, claim: 'S01', consent: false })).body.error, 'consent');
    assert.strictEqual((await post('/api/join', { ...profile, claim: 'S01', payLink: 'http://x' })).body.error, 'link');
    const me = (await post('/api/join', { ...profile, claim: 'S01' })).body;
    assert.strictEqual(me.slug, 'umm-saeed');
    assert.strictEqual((await post('/api/join', { ...profile, claim: 'S01' })).status, 409, 'a card is claimed once');
    assert.strictEqual((await fetch(base + '/c/S01', { redirect: 'manual' })).headers.get('location'), '/m/umm-saeed?src=qr');
    await ops({ action: 'verify', code: 'S01', value: true });
    const E = '/api/studio?e=' + me.edit;
    assert.strictEqual((await get('/api/studio?e=nope')).status, 403);

    step('maker uploads a photo and adds three kinds of product');
    const jpeg = 'data:image/jpeg;base64,' + Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 0xff, 0xd9]).toString('base64');
    const photo = (await post('/api/upload?e=' + me.edit, { data: jpeg })).body.id;
    assert.ok(photo);
    assert.strictEqual((await post('/api/upload?e=nope', { data: jpeg })).status, 403);
    assert.strictEqual((await fetch(base + '/img/' + photo)).headers.get('content-type'), 'image/jpeg');
    let st = (await post(E, { action: 'product', name: 'Khalas dates', kind: 'dates', mode: 'ready', price: 60, unit: '1 kg box', stock: 5, photos: [photo], standing: true, cap: 4, desc: 'Picked this season.' })).body;
    st = (await post(E, { action: 'product', name: 'Bukhoor', kind: 'bukhoor', mode: 'made', price: 45, unit: 'jar', lead: 5 })).body;
    st = (await post(E, { action: 'product', name: 'Fresh rutab', kind: 'dates', mode: 'season', price: 40, unit: '1 kg', months: [((new Date().getMonth() + 6) % 12) + 1] })).body;
    assert.strictEqual((await post(E, { action: 'product', name: 'Bad', mode: 'season', price: 5 })).body.error, 'months');
    const [dates, bukhoor, rutab] = st.products;
    assert.strictEqual(dates.avail.left, 5);
    assert.strictEqual(bukhoor.avail.lead, 5);
    assert.strictEqual(rutab.avail.reason, 'season', 'out of season cannot be bought');

    step('catalog, shop and product pages');
    const mk = (await get('/api/market')).body;
    assert.strictEqual(mk.products.length, 3);
    assert.strictEqual(mk.makers[0].verified, true);
    assert.ok(!JSON.stringify(mk).includes('971501234567'), 'the catalog never shows a maker number');
    const shop = (await get('/api/maker?slug=umm-saeed')).body;
    assert.strictEqual(shop.products.length, 3);
    const prod = (await get('/api/product?id=' + dates.id)).body;
    assert.strictEqual(prod.photos[0], photo);
    assert.strictEqual(prod.left['ramadan-2027'], 4);

    step('views are counted without personal data');
    for (const vid of ['a', 'b', 'a']) await post('/api/track', { type: 'shop', maker: 'umm-saeed', vid, src: vid === 'b' ? 'qr' : 'market' });
    await post('/api/track', { type: 'product', maker: 'umm-saeed', product: dates.id, vid: 'a' });
    await post('/api/track', { type: 'add', maker: 'umm-saeed', vid: 'a' });

    step('buyer asks a question; maker replies');
    const ask = (await post('/api/ask', { maker: 'umm-saeed', product: bukhoor.id, name: 'Mariam', wa: '0509998888', text: 'Is it oud or sandal?', consent: true })).body;
    st = (await get(E)).body;
    assert.strictEqual(st.threads[0].unread, 1);
    await post(E, { action: 'reply', thread: st.threads[0].id, text: 'Oud, from Cambodia.' });
    const thr = (await get('/api/thread?t=' + ask.t)).body;
    assert.strictEqual(thr.msgs.length, 2);
    assert.strictEqual(thr.unread, 1);

    step('checkout: ready stock, made to order, and limits');
    const buyer = { name: 'Ahmed Ali', wa: '0551112222', consent: true, delivery: 'pickup', city: 'dubai', note: 'Gift wrap please' };
    assert.strictEqual((await post('/api/checkout', { ...buyer, items: [{ product: rutab.id, qty: 1 }] })).body.error, 'unavailable');
    assert.strictEqual((await post('/api/checkout', { ...buyer, items: [{ product: dates.id, qty: 6 }] })).body.error, 'stock');
    assert.strictEqual((await post('/api/checkout', { ...buyer, city: null, items: [{ product: dates.id, qty: 1 }] })).body.error, 'city');
    const co = (await post('/api/checkout', { ...buyer, items: [{ product: dates.id, qty: 2 }, { product: bukhoor.id, qty: 1 }] })).body;
    assert.strictEqual(co.orders.length, 1);
    assert.strictEqual(co.orders[0].total, 120 + 45 + 12 + 8);
    assert.strictEqual((await get('/api/product?id=' + dates.id)).body.avail.left, 3, 'stock goes down');
    let ord = (await get('/api/order?t=' + co.orders[0].t)).body;
    assert.strictEqual(ord.status, 'new');
    assert.strictEqual(ord.thread.msgs[0].text, 'Gift wrap please');
    assert.ok(!('t' in ord) && !('wa' in ord), 'the order page does not echo the buyer token or number');

    step('maker accepts, is paid, sends; buyer receives and reviews');
    st = (await get(E)).body;
    const oid = st.orders[0].id;
    assert.strictEqual(st.orders[0].wa, '971551112222', 'the maker sees the number the buyer agreed to share');
    assert.strictEqual((await post(E, { action: 'order', id: oid, status: 'sent' })).body.error, 'state');
    await post(E, { action: 'order', id: oid, status: 'accepted', ready: '2027-01-05' });
    await post(E, { action: 'order', id: oid, status: 'paid' });
    await post(E, { action: 'order', id: oid, status: 'sent', note: 'Shipped with the Wednesday run' });
    assert.strictEqual((await post('/api/order?t=' + co.orders[0].t, { action: 'review', stars: 5 })).body.error, 'state', 'no review before it arrives');
    ord = (await post('/api/order?t=' + co.orders[0].t, { action: 'received' })).body;
    assert.strictEqual(ord.status, 'received');
    await post('/api/order?t=' + co.orders[0].t, { action: 'message', text: 'Thank you!' });
    ord = (await post('/api/order?t=' + co.orders[0].t, { action: 'review', stars: 5, text: 'Best dates I have had.' })).body;
    assert.strictEqual(ord.reviewed, true);
    assert.strictEqual((await get('/api/maker?slug=umm-saeed')).body.rating.avg, 5);

    step('a cancelled order gives its stock back');
    const co2 = (await post('/api/checkout', { ...buyer, delivery: 'collect', items: [{ product: dates.id, qty: 1 }] })).body;
    assert.strictEqual(co2.orders[0].total, 60, 'collecting in Al Dhafra costs nothing extra');
    await post('/api/order?t=' + co2.orders[0].t, { action: 'cancel' });
    assert.strictEqual((await get('/api/product?id=' + dates.id)).body.avail.left, 3);

    step('standing order: reserve, change, skip, confirm, paid');
    const occ = 'ramadan-2027';
    const resv = { maker: 'umm-saeed', lines: [{ product: dates.id, qty: 3 }], occasions: [occ, 'eid-fitr-2027'], delivery: 'door', city: 'abu-dhabi', name: 'Fatima', wa: '0507776666', consent: true };
    assert.strictEqual((await post('/api/reserve', { ...resv, lines: [{ product: bukhoor.id, qty: 1 }] })).body.error, 'item', 'only standing products');
    const so = (await post('/api/reserve', resv)).body;
    assert.strictEqual((await post('/api/reserve', { ...resv, lines: [{ product: dates.id, qty: 2 }] })).body.error, 'full', 'never over-promised');
    let sv = (await post('/api/order?t=' + so.t, { action: 'change', occasion: occ, lines: [{ product: dates.id, qty: 4 }] })).body;
    assert.strictEqual(sv.occasions[0].goods, 240, 'a change counts against its own share');
    sv = (await post('/api/order?t=' + so.t, { action: 'skip', occasion: 'eid-fitr-2027' })).body;
    assert.strictEqual(sv.occasions[1].status, 'skipped');
    st = (await get(E)).body;
    const so2 = st.orders.find((o) => o.type === 'standing');
    st = (await post(E, { action: 'cycle', id: so2.id, occasion: occ, field: 'paid', value: true })).body;
    assert.strictEqual(st.make.find((x) => x.id === occ).products[0].confirmed, 4);

    step('follow and insights');
    await post('/api/follow', { maker: 'umm-saeed', name: 'Noura', wa: '0503334444', consent: true });
    await post('/api/follow', { maker: 'umm-saeed', product: rutab.id, name: 'Noura', wa: '0503334444', consent: true });
    st = (await get(E)).body;
    const ins = st.insights;
    assert.strictEqual(ins.views, 4);
    assert.strictEqual(ins.visitors, 2);
    assert.strictEqual(ins.qr, 1);
    assert.strictEqual(ins.adds, 1);
    assert.strictEqual(ins.followers, 2);
    assert.strictEqual(ins.top[0].id, dates.id);
    assert.strictEqual(ins.paid, 165 + 240, 'paid = the paid one-off goods + the paid occasion');
    assert.strictEqual(st.followers.length, 2);

    step('public count and operator lists');
    const c = (await get('/api/count')).body;
    assert.strictEqual(c.verified.makers, 1);
    assert.strictEqual(c.verified.paid, 405);
    assert.ok(!JSON.stringify(c).includes('Ahmed'), 'the count shows no names');
    const self = (await post('/api/join', { ...profile, name: 'Self Maker' })).body;
    assert.strictEqual(self.code, 'W01');
    assert.strictEqual((await get('/api/count')).body.other.makers, 1);
    const op = (await get('/api/ops?key=smoke&occasion=' + occ)).body;
    assert.strictEqual(op.boxes.length, 1);

    step('maker closes the shop; buyer deletes their details');
    await post(E, { action: 'close' });
    assert.strictEqual((await get('/api/market')).body.products.length, 0);
    assert.strictEqual((await post('/api/checkout', { ...buyer, items: [{ product: bukhoor.id, qty: 1 }] })).body.error, 'unavailable');
    await post(E, { action: 'reopen' });
    const f = (await post('/api/order?t=' + so.t, { action: 'forget' })).body;
    assert.strictEqual(f.name, '');

    step('pages and safety');
    for (const p of ['/', '/m/umm-saeed', '/p/' + dates.id, '/bag', '/o', '/q', '/me', '/reserve', '/join', '/studio', '/card', '/ops', '/count', '/about', '/style.css', '/ui.js', '/motion.js']) {
      assert.strictEqual((await fetch(base + p)).status, 200, p);
    }
    assert.strictEqual((await fetch(base + '/..%2fserver.js')).status, 404, 'no path traversal');
    assert.ok((await (await fetch(base + '/api/qr?code=S01')).text()).startsWith('<svg'));
    console.log('All checks passed.');
  } catch (e) {
    console.error('FAILED:', e.stack);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});
