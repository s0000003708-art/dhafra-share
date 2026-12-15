// Operator commands. Works on local data, or on hosted data when BLOB_READ_WRITE_TOKEN is set.
//   node scripts/admin.js seed     add the sample makers (all marked Test, no photos)
//   node scripts/admin.js unseed   remove the sample makers and everything linked to them
//   node scripts/admin.js list     list makers with their studio links
const crypto = require('crypto');
const store = require('../store');

const tok = (n) => crypto.randomBytes(n).toString('base64url');
const pid = () => tok(6).replace(/[^A-Za-z0-9]/g, 'x');
const month = new Date(Date.now() + 4 * 3600e3).getUTCMonth() + 1;
const around = (k) => [0, 1, 2].map((i) => ((month - 1 + i + k + 12) % 12) + 1);

const SAMPLES = [
  {
    code: 'T01', slug: 'sample-liwa-dates', name: 'Sample: Liwa date farm', town: 'Liwa', story: 'A sample shop for testing. A family farm that packs its own dates and date paste.',
    products: [
      { name: 'Khalas dates', kind: 'dates', mode: 'ready', price: 60, unit: '1 kg box', stock: 40, standing: true, cap: 40, desc: 'Sample listing. Soft, caramel-sweet Khalas, packed by hand.' },
      { name: 'Date paste', kind: 'dates', mode: 'made', price: 35, unit: '500 g jar', lead: 4, desc: 'Sample listing. Made fresh after you order.' },
      { name: 'Fresh rutab', kind: 'dates', mode: 'season', price: 45, unit: '1 kg', months: around(0), desc: 'Sample listing. Only in the summer harvest.' },
    ],
  },
  {
    code: 'T02', slug: 'sample-mezairaa-bukhoor', name: 'Sample: Mezairaa bukhoor', town: 'Mezairaa', story: 'A sample shop for testing. Home-blended bukhoor and oud for guests and Eid.',
    products: [
      { name: 'Bukhoor blend', kind: 'bukhoor', mode: 'made', price: 45, unit: '100 g jar', lead: 6, standing: true, cap: 25, desc: 'Sample listing. Blended in small batches.' },
      { name: 'Oud chips', kind: 'bukhoor', mode: 'ready', price: 120, unit: '12 g', stock: 3, desc: 'Sample listing.' },
      { name: 'Mabkhara burner', kind: 'craft', mode: 'ready', price: 80, unit: 'each', stock: 8, desc: 'Sample listing. Painted clay burner.' },
    ],
  },
  {
    code: 'T03', slug: 'sample-ghayathi-kitchen', name: 'Sample: Ghayathi kitchen', town: 'Ghayathi', story: 'A sample shop for testing. Spice mixes and sweets made at home.',
    products: [
      { name: 'Bezar spice mix', kind: 'spices', mode: 'ready', price: 30, unit: '250 g', stock: 30, standing: true, cap: 30, desc: 'Sample listing.' },
      { name: 'Luqaimat kit', kind: 'sweets', mode: 'made', price: 40, unit: 'kit for 6', lead: 3, desc: 'Sample listing. Dough mix and date syrup.' },
      { name: 'Sidr honey', kind: 'honey', mode: 'season', price: 150, unit: '500 g', months: around(-5), desc: 'Sample listing. From the autumn flowering.' },
    ],
  },
];

async function main() {
  const cmd = process.argv[2];
  if (cmd === 'seed') {
    await store.tx('db', (db) => {
      for (const s of SAMPLES) {
        if (db.makers.some((m) => m.code === s.code)) continue;
        db.seq.maker = (db.seq.maker || 0) + 1;
        const id = 'M' + String(db.seq.maker).padStart(3, '0');
        db.makers.push({ id, code: s.code, slug: s.slug, name: s.name, town: s.town, story: s.story, wa: '971500000000', payLink: '', cash: true, photo: null, printed: true, claimed: true, verified: false, test: true, off: false, edit: tok(14), created: Date.now() });
        for (const p of s.products) db.products.push({ id: pid(), maker: id, created: Date.now(), active: true, photos: [], months: [], stock: 0, lead: 7, standing: false, cap: 0, ...p });
      }
      return true;
    });
    console.log('Seeded sample makers (Test).');
  } else if (cmd === 'unseed') {
    await store.tx('db', (db) => {
      const ids = new Set(db.makers.filter((m) => m.test && SAMPLES.some((s) => s.code === m.code)).map((m) => m.id));
      db.makers = db.makers.filter((m) => !ids.has(m.id));
      for (const k of ['products', 'orders', 'threads', 'follows', 'reviews']) db[k] = db[k].filter((x) => !ids.has(x.maker));
      return true;
    });
    console.log('Removed sample makers.');
  } else if (cmd === 'list') {
    const db = await store.load('db');
    for (const m of db.makers) console.log([m.code, m.claimed ? m.slug : '(unclaimed)', m.test ? 'test' : '', m.verified ? 'verified' : '', m.edit ? '/studio?e=' + m.edit : ''].join('\t'));
  } else {
    console.log('Usage: node scripts/admin.js seed | unseed | list');
  }
}
main().catch((e) => { console.error(e.message); process.exit(1); });
