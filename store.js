// Storage. Two JSON documents ("db" for records, "stats" for anonymous view counts) and product photos.
// Locally: files under data/. Hosted: private Vercel Blob objects, written only if nobody changed
// them since they were read (ETag check). tx() retries a change a few times on a clash, so two
// people saving at the same moment never overwrite each other.
const fs = require('fs');
const path = require('path');

const DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const HOSTED = !!process.env.BLOB_READ_WRITE_TOKEN && !process.env.DATA_DIR;
const SHAPES = {
  db: () => ({ makers: [], products: [], orders: [], threads: [], follows: [], reviews: [], reports: [], seq: {} }),
  stats: () => ({ days: {} }),
};
const blob = () => require('@vercel/blob');

async function load(doc) {
  const base = SHAPES[doc]();
  if (HOSTED) {
    const r = await blob().get(doc + '.json', { access: 'private', useCache: false });
    if (!r) return Object.defineProperty(base, '_etag', { value: null });
    const data = JSON.parse(await new Response(r.stream).text());
    // a compressed read reports a weak ETag (W/"..."); the write check needs the strong form
    return Object.defineProperty(Object.assign(base, data), '_etag', { value: String(r.blob.etag || '').replace(/^W\//, '') || null });
  }
  try { return Object.assign(base, JSON.parse(fs.readFileSync(path.join(DIR, doc + '.json'), 'utf8'))); } catch { return base; }
}

async function save(doc, data) {
  if (HOSTED) {
    try {
      await blob().put(doc + '.json', JSON.stringify(data), {
        access: 'private', addRandomSuffix: false, contentType: 'application/json',
        ...(data._etag ? { ifMatch: data._etag } : { allowOverwrite: false }),
      });
    } catch (e) { const err = new Error('conflict'); err.code = 'conflict'; err.cause = e; throw err; }
    return;
  }
  fs.mkdirSync(DIR, { recursive: true });
  const file = path.join(DIR, doc + '.json');
  fs.writeFileSync(file + '.tmp', JSON.stringify(data, null, 1));
  fs.renameSync(file + '.tmp', file);
}

// Load, change, save; on a clash, start again from fresh data. fn returns the reply value.
async function tx(doc, fn, tries = 4) {
  for (let i = 0; ; i++) {
    const data = await load(doc);
    const out = await fn(data);
    if (out && out.noSave) return out.value;
    try { await save(doc, data); return out; } catch (e) {
      if (e.code !== 'conflict' || i >= tries - 1) throw e;
      await new Promise((r) => setTimeout(r, 60 + Math.random() * 140));
    }
  }
}

async function putImage(id, buf) {
  if (HOSTED) { await blob().put('img/' + id + '.jpg', buf, { access: 'private', addRandomSuffix: false, contentType: 'image/jpeg' }); return; }
  fs.mkdirSync(path.join(DIR, 'img'), { recursive: true });
  fs.writeFileSync(path.join(DIR, 'img', id + '.jpg'), buf);
}

async function getImage(id) {
  if (HOSTED) {
    const r = await blob().get('img/' + id + '.jpg', { access: 'private' });
    return r ? Buffer.from(await new Response(r.stream).arrayBuffer()) : null;
  }
  try { return fs.readFileSync(path.join(DIR, 'img', id + '.jpg')); } catch { return null; }
}

module.exports = { load, save, tx, putImage, getImage, HOSTED, DIR };
