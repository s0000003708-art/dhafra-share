// End-to-end check of the whole API against throwaway data. Run: npm test
const os = require('os');
const path = require('path');
const fs = require('fs');
const assert = require('assert');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'ds2-'));
process.env.ADMIN_KEY = 'smoke';
const { server, normaliseNumber, slugify } = require('../server');

server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const get = (p) => fetch(base + p).then(async (r) => ({ status: r.status, body: await r.json().catch(() => null) }));
  const post = (p, b) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(async (r) => ({ status: r.status, body: r.status === 204 ? null : await r.json().catch(() => null) }));
  const ops = (b) => post('/api/ops?key=smoke', b);
  const profile = { name: 'Umm Saeed', town: 'Mezairaa', story: 'Khalas dates from our farm.', wa: '050 123 4567', payLink: 'https://pay.example/abc', cash: true, consent: true, terms: true };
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
    assert.strictEqual((await post('/api/join', { ...profile, claim: 'S01', terms: false })).body.error, 'terms', 'a maker must accept terms, age and licence');
    assert.strictEqual((await post('/api/join', { ...profile, claim: 'S01', terms: undefined })).body.error, 'terms');
    assert.strictEqual((await post('/api/join', { ...profile, claim: 'S01', payLink: 'http://x' })).body.error, 'link');
    const me = (await post('/api/join', { ...profile, claim: 'S01' })).body;
    assert.strictEqual(me.slug, 'umm-saeed');
    assert.ok(JSON.parse(fs.readFileSync(path.join(process.env.DATA_DIR, 'db.json'), 'utf8')).makers.find((m) => m.slug === 'umm-saeed').termsAt > 0, 'the time of agreement is stored');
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
    const buyer = { name: 'Ahmed Ali', wa: '0551112222', consent: true, terms: true, delivery: 'pickup', city: 'dubai', note: 'Gift wrap please' };
    assert.strictEqual((await post('/api/checkout', { ...buyer, terms: false, items: [{ product: dates.id, qty: 1 }] })).body.error, 'terms', 'checkout needs the terms box');
    assert.strictEqual((await post('/api/checkout', { ...buyer, items: [{ product: rutab.id, qty: 1 }] })).body.error, 'unavailable');
    assert.strictEqual((await post('/api/checkout', { ...buyer, items: [{ product: dates.id, qty: 6 }] })).body.error, 'stock');
    assert.strictEqual((await post('/api/checkout', { ...buyer, city: null, items: [{ product: dates.id, qty: 1 }] })).body.error, 'city');
    const pay = (method) => ({ pay: { 'umm-saeed': method } });
    assert.strictEqual((await post('/api/checkout', { ...buyer, items: [{ product: dates.id, qty: 1 }] })).body.error, 'pay', 'a maker with a link and cash needs a choice');
    assert.strictEqual((await post('/api/checkout', { ...buyer, ...pay('bank'), items: [{ product: dates.id, qty: 1 }] })).body.error, 'pay', 'only methods the maker accepts');
    assert.deepStrictEqual((await post('/api/bag', { items: [{ product: dates.id, qty: 1 }] })).body.pay, { 'umm-saeed': ['link', 'cash'] });
    const co = (await post('/api/checkout', { ...buyer, ...pay('link'), items: [{ product: dates.id, qty: 2 }, { product: bukhoor.id, qty: 1 }] })).body;
    assert.strictEqual(co.orders.length, 1);
    assert.strictEqual(co.orders[0].total, 120 + 45 + 12 + 8);
    assert.strictEqual((await get('/api/product?id=' + dates.id)).body.avail.left, 3, 'stock goes down');
    let ord = (await get('/api/order?t=' + co.orders[0].t)).body;
    assert.strictEqual(ord.status, 'new');
    assert.deepStrictEqual([ord.pay.method, ord.pay.state], ['link', 'due']);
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
    const co2 = (await post('/api/checkout', { ...buyer, ...pay('cash'), delivery: 'collect', items: [{ product: dates.id, qty: 1 }] })).body;
    assert.strictEqual(co2.orders[0].total, 60, 'collecting in Al Dhafra costs nothing extra');
    await post('/api/order?t=' + co2.orders[0].t, { action: 'cancel' });
    assert.strictEqual((await get('/api/product?id=' + dates.id)).body.avail.left, 3);

    step('payment by link: claim with a reference, maker confirms, receipt');
    const paidNow = async () => (await get(E)).body.insights.paid;
    assert.strictEqual(await paidNow(), 165);
    const coL = (await post('/api/checkout', { ...buyer, ...pay('link'), items: [{ product: bukhoor.id, qty: 1 }] })).body;
    assert.strictEqual(coL.orders[0].pay, 'link');
    const OL = '/api/order?t=' + coL.orders[0].t;
    assert.strictEqual((await post(OL, { action: 'paid', ref: 'X' })).body.error, 'state', 'no claim before the maker accepts');
    await post(E, { action: 'order', id: coL.orders[0].id, status: 'accepted' });
    ord = (await post(OL, { action: 'paid', ref: 'TRX-2026-0042 ' + 'z'.repeat(60) })).body;
    assert.strictEqual(ord.pay.state, 'claimed');
    assert.strictEqual(ord.pay.ref.length, 40, 'the reference is cut to 40 characters');
    ord = (await post(OL, { action: 'paid', ref: 'TRX-2026-0042' })).body;
    assert.strictEqual(ord.pay.ref, 'TRX-2026-0042', 'the buyer can correct the reference');
    assert.strictEqual(ord.status, 'accepted', 'a claim does not change the status');
    st = (await get(E)).body;
    assert.strictEqual(st.orders.find((o) => o.id === coL.orders[0].id).pay.state, 'claimed', 'the maker sees the claim');
    assert.strictEqual(st.insights.paid, 165, 'a claim is not counted as paid');
    await post(E, { action: 'payment', id: coL.orders[0].id });
    assert.strictEqual((await post(E, { action: 'payment', id: coL.orders[0].id })).body.error, 'state', 'confirmed once');
    ord = (await get(OL)).body;
    assert.strictEqual(ord.status, 'paid');
    assert.strictEqual(ord.pay.state, 'confirmed');
    assert.ok(ord.pay.confirmedAt && ord.id && ord.maker.name && ord.lines.length && ord.total === 45 + 12 + 8, 'receipt data is complete');
    assert.strictEqual(ord.pay.ref, 'TRX-2026-0042');
    assert.strictEqual(await paidNow(), 165 + 45, 'a confirmed payment counts');

    step('cash: no claim; maker confirms on handover');
    const coC = (await post('/api/checkout', { ...buyer, ...pay('cash'), delivery: 'collect', items: [{ product: bukhoor.id, qty: 1 }] })).body;
    const OC = '/api/order?t=' + coC.orders[0].t;
    await post(E, { action: 'order', id: coC.orders[0].id, status: 'accepted' });
    assert.strictEqual((await post(OC, { action: 'paid' })).body.error, 'state', 'cash is confirmed by the maker only');
    await post(E, { action: 'order', id: coC.orders[0].id, status: 'sent', paid: true, note: 'Handed over at the farm' });
    ord = (await get(OC)).body;
    assert.deepStrictEqual([ord.status, ord.pay.method, ord.pay.state], ['sent', 'cash', 'confirmed']);
    assert.deepStrictEqual(ord.history.map((h) => h.s), ['new', 'accepted', 'paid', 'sent'], 'the status line stays whole');
    assert.strictEqual(await paidNow(), 165 + 45 + 45);

    step('standing order: reserve, change, skip, confirm, paid');
    const occ = 'ramadan-2027';
    const resv = { maker: 'umm-saeed', lines: [{ product: dates.id, qty: 3 }], occasions: [occ, 'eid-fitr-2027'], delivery: 'door', city: 'abu-dhabi', name: 'Fatima', wa: '0507776666', consent: true, terms: true };
    assert.strictEqual((await post('/api/reserve', { ...resv, terms: false })).body.error, 'terms', 'a standing order needs the terms box');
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
    assert.strictEqual((await post('/api/order?t=' + so.t, { action: 'paid', occasion: occ })).body.error, 'state', 'already confirmed by the maker');

    step('standing order: buyer says an occasion is paid, maker confirms');
    const so3 = (await post('/api/reserve', { ...resv, name: 'Hessa', wa: '0504445555', occasions: ['eid-fitr-2027'], lines: [{ product: dates.id, qty: 1 }] })).body;
    const S3 = '/api/order?t=' + so3.t;
    assert.strictEqual((await post(S3, { action: 'paid', occasion: 'eid-fitr-2027' })).body.error, 'state', 'confirm the occasion first');
    await post(S3, { action: 'confirm', occasion: 'eid-fitr-2027' });
    sv = (await post(S3, { action: 'paid', occasion: 'eid-fitr-2027', ref: 'EID-7' })).body;
    assert.deepStrictEqual([sv.occasions[0].claimed, sv.occasions[0].ref, sv.occasions[0].paid], [true, 'EID-7', false]);
    st = (await get(E)).body;
    assert.strictEqual(st.orders.find((o) => o.id === so3.id).occasions[0].claimed, true, 'the maker sees the claim');
    const beforeCycle = st.insights.paid;
    await post(E, { action: 'cycle', id: so3.id, occasion: 'eid-fitr-2027', field: 'paid', value: true });
    sv = (await get(S3)).body;
    assert.deepStrictEqual([sv.occasions[0].paid, sv.occasions[0].claimed], [true, false]);
    assert.ok(sv.occasions[0].paidAt);
    assert.strictEqual(await paidNow(), beforeCycle + 60);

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
    assert.strictEqual(ins.paid, 165 + 45 + 45 + 240 + 60, 'paid = confirmed one-off goods + confirmed occasions');
    assert.strictEqual(st.followers.length, 2);

    step('public count and operator lists');
    const c = (await get('/api/count')).body;
    assert.strictEqual(c.verified.makers, 1);
    assert.strictEqual(c.verified.paid, 555);
    assert.ok(!JSON.stringify(c).includes('Ahmed'), 'the count shows no names');
    const self = (await post('/api/join', { ...profile, name: 'Self Maker' })).body;
    assert.strictEqual(self.code, 'W01');
    assert.strictEqual((await get('/api/count')).body.other.makers, 1);
    const op = (await get('/api/ops?key=smoke&occasion=' + occ)).body;
    assert.strictEqual(op.boxes.length, 1);

    step('a maker with no pay link and no cash: payment is arranged by message');
    const E2 = '/api/studio?e=' + self.edit;
    await post(E2, { action: 'profile', ...profile, name: 'Self Maker', payLink: '', cash: false });
    const tea = (await post(E2, { action: 'product', name: 'Karak mix', kind: 'spices', mode: 'made', price: 20, unit: 'jar', lead: 2 })).body.products[0];
    assert.deepStrictEqual((await post('/api/bag', { items: [{ product: tea.id, qty: 1 }] })).body.pay, { 'self-maker': [] });
    const coA = (await post('/api/checkout', { ...buyer, pay: { 'umm-saeed': 'cash' }, items: [{ product: tea.id, qty: 1 }, { product: bukhoor.id, qty: 1 }] })).body;
    assert.strictEqual(coA.orders.length, 2, 'one order per maker');
    assert.deepStrictEqual(coA.orders.map((o) => o.pay).sort(), ['arrange', 'cash'], 'each maker gets its own method');
    const oA = coA.orders.find((o) => o.pay === 'arrange');
    assert.strictEqual((await post('/api/order?t=' + oA.t, { action: 'paid' })).body.error, 'state');
    assert.strictEqual((await post(E2, { action: 'payment', id: oA.id })).body.error, 'state', 'not before accepting');
    await post(E2, { action: 'order', id: oA.id, status: 'accepted' });
    await post(E2, { action: 'payment', id: oA.id });
    assert.deepStrictEqual([(await get('/api/order?t=' + oA.t)).body.pay.state, (await get('/api/order?t=' + oA.t)).body.status], ['confirmed', 'paid']);
    assert.strictEqual((await get(E2)).body.insights.paid, 20);

    step('orders saved before payment tracking still render');
    const dbFile = path.join(process.env.DATA_DIR, 'db.json');
    const raw = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    const mid = raw.makers.find((m) => m.slug === 'self-maker').id;
    const lines = [{ product: tea.id, name: 'Karak mix', unit: 'jar', kind: 'spices', price: 20, photo: null, qty: 2 }];
    const old = (t, status, hist) => ({ id: 'R9' + t.slice(-3), t, maker: mid, type: 'once', lines, delivery: 'collect', city: 'al-dhafra', name: 'Old', wa: '971500000001', created: Date.now(), status, history: hist.map((s2) => ({ s: s2, at: Date.now() })) });
    raw.orders.push(old('oldpaid001', 'sent', ['new', 'accepted', 'paid', 'sent']), old('olddue0002', 'accepted', ['new', 'accepted']));
    fs.writeFileSync(dbFile, JSON.stringify(raw));
    const oldPaid = (await get('/api/order?t=oldpaid001')).body;
    assert.deepStrictEqual([oldPaid.pay.method, oldPaid.pay.state], ['arrange', 'confirmed'], 'marked paid before: confirmed');
    const oldDue = (await get('/api/order?t=olddue0002')).body;
    assert.deepStrictEqual([oldDue.pay.method, oldDue.pay.state], ['arrange', 'due']);
    st = (await get(E2)).body;
    assert.strictEqual(st.insights.paid, 20 + 40, 'an old paid order still counts');
    await post(E2, { action: 'payment', id: 'R9002' });
    assert.strictEqual((await get('/api/order?t=olddue0002')).body.pay.state, 'confirmed', 'an old order can be confirmed');

    step('maker closes the shop; buyer deletes their details');
    await post(E, { action: 'close' });
    assert.strictEqual((await get('/api/market')).body.products.filter((x) => x.maker.slug === 'umm-saeed').length, 0);
    assert.strictEqual((await post('/api/checkout', { ...buyer, items: [{ product: bukhoor.id, qty: 1 }] })).body.error, 'unavailable');
    await post(E, { action: 'reopen' });
    const f = (await post('/api/order?t=' + so.t, { action: 'forget' })).body;
    assert.strictEqual(f.name, '');

    step('food products carry ingredients and allergens; other kinds do not');
    st = (await post(E, { action: 'product', id: dates.id, name: 'Khalas dates', kind: 'dates', mode: 'ready', price: 60, unit: '1 kg box', stock: 5, photos: [photo], standing: true, cap: 4, desc: 'Picked this season.', allergens: 'Khalas dates. May contain traces of sesame.' })).body;
    assert.strictEqual((await get('/api/product?id=' + dates.id)).body.allergens, 'Khalas dates. May contain traces of sesame.');
    await post(E, { action: 'product', id: dates.id, name: 'Khalas dates', kind: 'dates', mode: 'ready', price: 60, unit: '1 kg box', stock: 5, photos: [photo], standing: true, cap: 4, allergens: 'x'.repeat(400) });
    assert.strictEqual((await get('/api/product?id=' + dates.id)).body.allergens.length, 300, 'capped at 300 characters');
    await post(E, { action: 'product', id: bukhoor.id, name: 'Bukhoor', kind: 'bukhoor', mode: 'made', price: 45, unit: 'jar', lead: 5, allergens: 'should not stick' });
    assert.strictEqual((await get('/api/product?id=' + bukhoor.id)).body.allergens, '', 'not food, no allergens line');

    step('report a shop or product; operator sees it and hides the listing');
    assert.strictEqual((await post('/api/report', { maker: 'umm-saeed', reason: 'nonsense' })).body.error, 'reason');
    assert.strictEqual((await post('/api/report', { maker: 'nobody', reason: 'other' })).status, 404);
    assert.strictEqual((await post('/api/report', { reason: 'privacy' })).body.error, 'note', 'a general report needs a note');
    assert.strictEqual((await post('/api/report', { maker: 'umm-saeed', product: bukhoor.id, reason: 'unsafe', note: 'n'.repeat(400), contact: 'reporter@example.com' })).status, 200);
    assert.strictEqual((await post('/api/report', { reason: 'privacy', note: 'Please delete my number.' })).status, 200);
    assert.strictEqual((await get('/api/ops?key=wrong')).status, 403, 'reports are private');
    assert.ok(!JSON.stringify((await get('/api/maker?slug=umm-saeed')).body).includes('reporter@'), 'reports never reach public pages');
    let rep = (await get('/api/ops?key=smoke')).body.reports;
    assert.strictEqual(rep.length, 2);
    const pr = rep.find((x) => x.product);
    assert.deepStrictEqual([pr.reason, pr.maker.slug, pr.product.id, pr.note.length, pr.contact], ['unsafe', 'umm-saeed', bukhoor.id, 300, 'reporter@example.com']);
    assert.strictEqual(rep.find((x) => !x.maker).reason, 'privacy');
    await ops({ action: 'hide.product', id: bukhoor.id, value: true });
    assert.strictEqual((await get('/api/product?id=' + bukhoor.id)).status, 404, 'a hidden product leaves the site');
    assert.strictEqual((await post(E, { action: 'product.toggle', id: bukhoor.id })).body.error, 'hidden', 'the maker cannot switch it back on');
    await post(E, { action: 'product', id: bukhoor.id, name: 'Bukhoor', kind: 'bukhoor', mode: 'made', price: 45, unit: 'jar', lead: 5, active: true });
    assert.strictEqual((await get('/api/product?id=' + bukhoor.id)).status, 404, 'saving the product does not unhide it');
    await ops({ action: 'hide.product', id: bukhoor.id, value: false });
    assert.strictEqual((await get('/api/product?id=' + bukhoor.id)).status, 200, 'shown again');
    await ops({ action: 'hide', code: 'S01', value: true });
    assert.strictEqual((await get('/api/maker?slug=umm-saeed')).status, 404, 'a hidden shop leaves the site');
    assert.strictEqual((await get('/api/market')).body.makers.filter((x) => x.slug === 'umm-saeed').length, 0);
    assert.strictEqual((await post(E, { action: 'reopen' })).body.error, 'hidden');
    assert.strictEqual((await get(E)).body.maker.hidden, true, 'the studio still opens and says so');
    assert.strictEqual((await get('/api/order?t=' + co.orders[0].t)).status, 200, 'existing orders keep working');
    await ops({ action: 'hide', code: 'S01', value: false });
    assert.strictEqual((await get('/api/maker?slug=umm-saeed')).status, 200);
    await ops({ action: 'report.done', id: pr.id, value: true });
    assert.strictEqual((await get('/api/ops?key=smoke')).body.reports.find((x) => x.id === pr.id).done, true);

    step('B2: a cut-off studio link is refused and never replaces a saved key');
    assert.strictEqual((await get('/api/studio?e=' + me.edit.slice(0, -3))).status, 403, 'a cut-off key is refused');
    assert.strictEqual((await get(E)).status, 200, 'the full key still works');
    const studioSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'studio.html'), 'utf8');
    const sets = studioSrc.split('\n').filter((l) => l.includes("setItem('ds-studio'"));
    assert.ok(sets.length === 1 && /r\.ok/.test(sets[0]), 'the studio saves a key only after the server accepted it');
    const badFn = studioSrc.slice(studioSrc.indexOf('function bad()'), studioSrc.indexOf('async function load('));
    assert.ok(!badFn.includes('removeItem') && badFn.includes('savedKey()'), 'a bad link falls back to the saved key and deletes nothing');

    step('B3: the same product on two lines cannot oversell; a cancel gives back only what was taken');
    const left = async (id) => (await get('/api/product?id=' + id)).body.avail.left;
    assert.strictEqual(await left(dates.id), 5);
    assert.strictEqual((await post('/api/checkout', { ...buyer, ...pay('cash'), items: [{ product: dates.id, qty: 3 }, { product: dates.id, qty: 3 }] })).body.error, 'stock', 'quantities are added up per product');
    const coDup = (await post('/api/checkout', { ...buyer, ...pay('cash'), items: [{ product: dates.id, qty: 2 }, { product: dates.id, qty: 2 }] })).body;
    assert.strictEqual(await left(dates.id), 1);
    const dupOrder = (await get('/api/order?t=' + coDup.orders[0].t)).body;
    assert.deepStrictEqual(dupOrder.lines.map((l) => l.qty), [4], 'two lines of one product become one line');
    assert.ok(!('taken' in dupOrder), 'stock bookkeeping stays private');
    await post('/api/order?t=' + coDup.orders[0].t, { action: 'cancel' });
    assert.strictEqual(await left(dates.id), 5, 'stock is back to exactly what it was');

    step('B4: cancelling a seasonal order with no stock count does not invent stock');
    const nowM = new Date(Date.now() + 4 * 3600e3).getUTCMonth() + 1;
    const ships = { 'ramadan-2027': 2, 'eid-fitr-2027': 3, 'eid-adha-2027': 5, 'national-day-2027': 11 };
    const seasonMonths = [...new Set([nowM, 2])];
    const offOcc = Object.keys(ships).find((k) => !seasonMonths.includes(ships[k]));
    st = (await post(E, { action: 'product', name: 'Rutab now', kind: 'dates', mode: 'season', price: 30, unit: 'box', months: seasonMonths, stock: 0, standing: true, cap: 6 })).body;
    const rnow = st.products.find((x) => x.name === 'Rutab now');
    assert.strictEqual(rnow.avail.left, null, 'open amount, no stock count');
    const coS = (await post('/api/checkout', { ...buyer, ...pay('cash'), items: [{ product: rnow.id, qty: 5 }] })).body;
    await post('/api/order?t=' + coS.orders[0].t, { action: 'cancel' });
    let rp = (await get('/api/product?id=' + rnow.id)).body;
    assert.deepStrictEqual([rp.avail.left, rp.avail.max], [null, 20], 'still open after the cancel');
    const coS2 = (await post('/api/checkout', { ...buyer, ...pay('cash'), items: [{ product: rnow.id, qty: 2 }] })).body;
    st = (await get(E)).body;
    await post(E, { action: 'order', id: coS2.orders[0].id, status: 'declined', reason: 'test' });
    assert.strictEqual((await get('/api/product?id=' + rnow.id)).body.avail.left, null, 'a decline does not invent stock either');

    step('B5: a seasonal product is reserved only for occasions in its season');
    rp = (await get('/api/product?id=' + rnow.id)).body;
    assert.ok(rp.offSeason.includes(offOcc) && !rp.offSeason.includes('ramadan-2027'), 'the product page says which occasions are out of season');
    assert.strictEqual(rp.left[offOcc], 0, 'nothing left to reserve outside the season');
    const rs = { maker: 'umm-saeed', lines: [{ product: rnow.id, qty: 1 }], delivery: 'collect', name: 'Shamma', wa: '0501230000', consent: true, terms: true };
    assert.strictEqual((await post('/api/reserve', { ...rs, occasions: ['ramadan-2027', offOcc] })).body.error, 'season', 'the server refuses an occasion outside the season');
    const rsOk = (await post('/api/reserve', { ...rs, occasions: ['ramadan-2027'] })).body;
    assert.ok(rsOk.t, 'an occasion inside the season is fine');
    await post('/api/order?t=' + rsOk.t, { action: 'cancel' });

    step('S1: one plural helper, with Arabic one, two, 3-10 and 11+ forms');
    {
      const vm = require('vm');
      const doc = { documentElement: { lang: 'en' } };
      const ctx = { window: {}, document: doc, localStorage: {}, navigator: {}, location: { search: '' }, Intl };
      vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'ui.js'), 'utf8'), ctx);
      const D = ctx.window.DS;
      assert.deepStrictEqual([1, 2].map((n) => D.tn('readyIn', n)), ['Ready in 1 day', 'Ready in 2 days']);
      doc.documentElement.lang = 'ar';
      assert.deepStrictEqual([1, 2, 3, 11].map((n) => D.tn('readyIn', n)), ['جاهز خلال يوم', 'جاهز خلال يومين', 'جاهز خلال 3 أيام', 'جاهز خلال 11 يوماً']);
      assert.strictEqual(typeof D.t('readyIn', { n: 5 }), 'string', 't() on a plural string still returns text (the "other" form)');
      const pub = fs.readdirSync(path.join(__dirname, '..', 'public')).filter((f) => f.endsWith('.html')).map((f) => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8')).join('\n');
      for (const k of ['followers', 'products', 'hMadeP', 'fMade', 'itemsN', 'prodsN', 'nPkg', 'starN', 's_tOcc', 's_weekViews', 's_nViews', 's_nOrders', 's_avg']) assert.ok(new RegExp(k + ": \\{ en: \\{ one: ").test(pub), k + ' has plural forms');
      assert.ok(!/DS\.t\('(readyIn|hMadeP|fMade|nItems|nPkg|starN)'/.test(pub), 'counted strings go through DS.tn');
    }

    step('S2/S3: Arabic digits are accepted; "+971 0 5x" is fixed; numbers that cannot be a UAE mobile are refused');
    const nn = (x) => normaliseNumber(x);
    assert.deepStrictEqual(['٠٥٠١٢٣٤٥٦٧', '۰۵۰۱۲۳۴۵۶۷', '+971 0 50 123 4567', '00971501234567', '501234567', '971501234567'].map(nn), Array(6).fill('971501234567'));
    assert.deepStrictEqual(['1234567890', '04 123 4567', '447700900123', '+971 4 123 4567'].map(nn), ['', '', '', ''], 'not a UAE mobile and no other country code');
    assert.strictEqual(nn('+44 7700 900123'), '447700900123', 'another country with + and its code');
    assert.strictEqual((await post('/api/follow', { maker: 'umm-saeed', name: 'Alia', wa: '٠٥٠٢٢٢٣٣٣٣', consent: true })).status, 200, 'Arabic digits in a buyer form');
    st = (await post(E, { action: 'product', name: 'Arabic price', kind: 'other', mode: 'made', price: '٤٥', lead: '٣' })).body;
    const arp = st.products.find((x) => x.name === 'Arabic price');
    assert.deepStrictEqual([arp.price, arp.lead], [45, 3], 'Arabic digits in price and lead time');
    assert.strictEqual((await post(E, { action: 'profile', ...profile, wa: '+971 0 50 123 4567' })).body.maker.wa, '971501234567');
    assert.strictEqual((await post(E, { action: 'profile', ...profile, wa: '1234567890' })).body.error, 'number');

    step('S13: a price with fils is refused with a clear reason, never cut');
    assert.strictEqual((await post(E, { action: 'product', id: arp.id, name: 'Arabic price', kind: 'other', mode: 'made', price: '12.5' })).body.error, 'priceWhole');
    assert.strictEqual((await post(E, { action: 'product', id: arp.id, name: 'Arabic price', kind: 'other', mode: 'made', price: '1,200' })).body.products.find((x) => x.id === arp.id).price, 1200);
    assert.strictEqual((await post(E, { action: 'product', id: arp.id, name: 'Arabic price', kind: 'other', mode: 'made', price: '12.00' })).body.products.find((x) => x.id === arp.id).price, 12);
    await post(E, { action: 'product.delete', id: arp.id });

    step('S4: Arabic shop names get a readable, unique link');
    assert.strictEqual(slugify('تمور الفيض'), 'tmwr-alfyd');
    const ar1 = (await post('/api/join', { ...profile, name: 'تمور الفيض' })).body;
    const ar2 = (await post('/api/join', { ...profile, name: 'تمور الفيض' })).body;
    const ar3 = (await post('/api/join', { ...profile, name: 'تمور الفيض' })).body;
    assert.strictEqual(ar1.slug, 'tmwr-alfyd');
    assert.ok(ar2.slug.startsWith('tmwr-alfyd-') && new Set([ar1.slug, ar2.slug, ar3.slug]).size === 3, 'every clash gets its own link');
    const emo = (await post('/api/join', { ...profile, name: '🌴🌴' })).body;
    assert.strictEqual(emo.slug, emo.code.toLowerCase(), 'a name with no letters uses the shop code');
    assert.strictEqual((await get('/api/maker?slug=umm-saeed')).body.slug, 'umm-saeed', 'existing links stay the same');

    step('S10: WhatsApp from shop and product pages; share previews; favicon; indexing');
    const shopApi = (await get('/api/maker?slug=umm-saeed')).body;
    assert.strictEqual(shopApi.hasWa, true);
    assert.ok(!JSON.stringify(shopApi).includes('971501234567'), 'the shop reply still has no number');
    let wr = await fetch(base + '/wa/m/umm-saeed?lang=ar', { redirect: 'manual' });
    let loc = wr.headers.get('location');
    assert.ok(loc.startsWith('https://wa.me/971501234567?text='), 'opens WhatsApp with the maker');
    assert.ok(decodeURIComponent(loc).includes('مرحباً Umm Saeed') && decodeURIComponent(loc).includes(base + '/m/umm-saeed?lang=ar'), 'prewritten in the buyer language, with the page link');
    loc = (await fetch(base + '/wa/p/' + dates.id, { redirect: 'manual' })).headers.get('location');
    assert.ok(decodeURIComponent(loc).includes('Khalas dates') && decodeURIComponent(loc).includes(base + '/p/' + dates.id), 'a product message names the product');
    assert.strictEqual((await fetch(base + '/wa/m/nobody', { redirect: 'manual' })).headers.get('location'), '/');
    st = (await post(E, { action: 'profile', ...profile, name: 'Umm "Saeed" & Daughters', story: 'Dates & "rutab" from our farm' })).body;
    let res = await fetch(base + '/m/umm-saeed');
    let html = await res.text();
    assert.strictEqual(res.headers.get('x-robots-tag'), null, 'a shop page can be indexed');
    assert.ok(!html.includes('noindex'));
    assert.ok(html.includes('<title>Umm &quot;Saeed&quot; &amp; Daughters · Dhafra Share</title>'), 'title is escaped');
    assert.ok(html.includes('<meta property="og:description" content="Dates &amp; &quot;rutab&quot; from our farm">'));
    assert.ok(html.includes(`<meta property="og:image" content="${base}/img/${photo}">`), 'absolute photo url');
    assert.ok(html.includes(`<meta property="og:url" content="${base}/m/umm-saeed">`) && html.includes('<meta name="twitter:card" content="summary_large_image">'));
    assert.ok(html.includes('<meta name="description"'));
    await post(E, { action: 'profile', ...profile });
    html = await (await fetch(base + '/p/' + dates.id + '?lang=ar')).text();
    assert.ok(html.includes('<title>Khalas dates · Umm Saeed · حصة الظفرة</title>') && html.includes('60 درهم') && html.includes('og:locale" content="ar_AE"'));
    html = await (await fetch(base + '/p/' + bukhoor.id)).text();
    assert.ok(html.includes(`<meta property="og:image" content="${base}/og.png">`), 'no photo: the default card');
    html = await (await fetch(base + '/m/nobody')).text();
    assert.ok(html.includes('noindex') && !html.includes('og:title'), 'an unknown shop has no preview and is not indexed');
    for (const p of ['/', '/about', '/policies', '/terms', '/privacy', '/rules', '/refunds']) {
      const r2 = await fetch(base + p); const h2 = await r2.text();
      assert.ok(r2.headers.get('x-robots-tag') === null && !h2.includes('noindex'), p + ' can be indexed');
    }
    for (const p of ['/studio', '/ops', '/o', '/bag', '/join', '/report', '/me', '/q', '/reserve', '/card']) {
      const r2 = await fetch(base + p); const h2 = await r2.text();
      assert.ok(r2.headers.get('x-robots-tag') === 'noindex' && h2.includes('noindex'), p + ' stays out of search');
    }
    res = await fetch(base + '/favicon.ico');
    assert.ok(res.status === 200 && res.headers.get('content-type').startsWith('image/svg+xml'));
    assert.ok((await (await fetch(base + '/robots.txt')).text()).includes('Disallow: /studio'));
    assert.strictEqual((await fetch(base + '/og.png')).headers.get('content-type'), 'image/png');
    const orderSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'order.html'), 'utf8');
    assert.ok(orderSrc.includes('DS.waLink(m.wa, waSummary())') && orderSrc.includes("'/studio?tab=orders'") && !/waSummary[\s\S]*location\.href[\s\S]*function makerCard/.test(orderSrc), 'the order message carries the summary and never the private page link');

    step('S5 and S11: the toast lets taps through; Arabic page titles');
    assert.ok(/\.toast \{[^}]*pointer-events: none/.test(fs.readFileSync(path.join(__dirname, '..', 'public', 'style.css'), 'utf8')));
    for (const f of ['index', 'about', 'bag', 'count', 'me', 'order', 'reserve', 'thread', 'card', 'ops', '404']) assert.ok(/<title data-t="ti_\w+">/.test(fs.readFileSync(path.join(__dirname, '..', 'public', f + '.html'), 'utf8')), f + ' title is translated');

    step('S15: a skipped occasion cannot be marked sent');
    const rs2 = (await post('/api/reserve', { ...rs, occasions: ['ramadan-2027'] })).body;
    await post('/api/order?t=' + rs2.t, { action: 'skip', occasion: 'ramadan-2027' });
    assert.strictEqual((await post(E, { action: 'cycle', id: rs2.id, occasion: 'ramadan-2027', field: 'sent', value: true })).body.error, 'state');
    await post('/api/order?t=' + rs2.t, { action: 'undo', occasion: 'ramadan-2027' });
    await post('/api/order?t=' + rs2.t, { action: 'confirm', occasion: 'ramadan-2027' });
    assert.strictEqual((await post(E, { action: 'cycle', id: rs2.id, occasion: 'ramadan-2027', field: 'sent', value: true })).status, 200, 'a confirmed one can (cash maker)');

    step('pages and safety');
    for (const p of ['/', '/m/umm-saeed', '/p/' + dates.id, '/bag', '/o', '/q', '/me', '/reserve', '/join', '/studio', '/card', '/ops', '/count', '/about', '/policies', '/terms', '/privacy', '/rules', '/refunds', '/report', '/policy.js', '/policy.css', '/style.css', '/ui.js', '/motion.js']) {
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
