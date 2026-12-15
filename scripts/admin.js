// Small admin tool, run on the machine that holds the data file.
//   node scripts/admin.js seed              add one clearly marked test maker for demos
//   node scripts/admin.js mint 10           make 10 unclaimed printed cards (S01..S10)
//   node scripts/admin.js list [origin]     show every maker with its links
//   node scripts/admin.js check S03         mark a maker as met at her stall (counts in the headline)
//   node scripts/admin.js uncheck S03 | off S03 | on S03
const crypto = require('crypto');
const store = require('../store');

const [cmd, a] = process.argv.slice(2);
(async () => {
const db = await store.load();
const token = (n) => crypto.randomBytes(n).toString('base64url');
const id = () => 'i' + token(3);

if (cmd === 'seed') {
  const n = db.makers.filter((m) => m.test).length + 1;
  const m = {
    code: 'T' + String(n).padStart(2, '0'), k: token(6), edit: token(12), claimed: true, self: false, checked: false, test: true, off: false,
    name: 'Demo maker', town: 'Liwa', story: 'A sample list for trying the app. Not a real maker; prices are illustrations.', wa: '', payLink: '',
    items: [
      { id: id(), kind: 'dates', name: 'Khalas dates', unit: '1 kg box', price: 60, cap: 40 },
      { id: id(), kind: 'bukhoor', name: 'Bukhoor', unit: 'jar', price: 45, cap: 25 },
      { id: id(), kind: 'spices', name: 'Spice mix', unit: '250 g', price: 30, cap: 30 },
    ],
    consentAt: Date.now(),
  };
  db.makers.push(m);
  await store.save(db);
  console.log(`made ${m.code}\n  store: /s?k=${m.k}&src=test\n  maker: /maker?e=${m.edit}\n  card:  /card?k=${m.k}`);
} else if (cmd === 'mint') {
  const have = db.makers.filter((m) => m.code.startsWith('S')).length;
  for (let i = 1; i <= (parseInt(a, 10) || 1); i++) {
    const code = 'S' + String(have + i).padStart(2, '0');
    db.makers.push({ code, k: token(6), printed: true, self: false, claimed: false, checked: false, test: false, items: [] });
    console.log('made', code);
  }
  await store.save(db);
} else if (cmd === 'list') {
  const origin = a || 'http://localhost:8972';
  for (const m of db.makers.filter((x) => !x.deleted)) {
    console.log(`${m.code} ${m.claimed ? (m.name || '') : 'unclaimed'} ${m.test ? '[test]' : ''}${m.checked ? '[checked]' : ''}${m.off ? '[closed]' : ''}\n  store: ${origin}/s?k=${m.k}  card: ${origin}/card?k=${m.k}` + (m.edit ? `  maker: ${origin}/maker?e=${m.edit}` : `  setup: ${origin}/join?claim=${m.k}`));
  }
} else if (['check', 'uncheck', 'off', 'on'].includes(cmd)) {
  const m = db.makers.find((x) => x.code === a);
  if (!m) { console.error('no such code'); process.exit(1); }
  if (cmd === 'check') m.checked = true;
  if (cmd === 'uncheck') m.checked = false;
  if (cmd === 'off') m.off = true;
  if (cmd === 'on') m.off = false;
  await store.save(db);
  console.log(m.code, 'checked:', !!m.checked, 'closed:', !!m.off);
} else {
  console.log('usage: seed | mint <n> | list [origin] | check|uncheck|off|on <code>');
}
})().catch((e) => { console.error(e.message); process.exit(1); });
