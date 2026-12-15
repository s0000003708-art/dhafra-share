// The whole store is one JSON document.
// Locally it is a file (data/db.json). When hosted, it is one private Vercel Blob,
// written only if nobody else changed it since it was read (ETag check), so two
// writers can never silently overwrite each other. Nothing else touches storage.
const fs = require('fs');
const path = require('path');

const FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'db.json');
const HOSTED = !!process.env.BLOB_READ_WRITE_TOKEN && !process.env.DATA_FILE;
const KEY = 'db.json';
const empty = () => ({ makers: [], orders: [] });
const shape = (db) => ({ makers: db.makers || [], orders: db.orders || [] });

async function load() {
  if (HOSTED) {
    const { get } = require('@vercel/blob');
    const r = await get(KEY, { access: 'private', useCache: false });
    if (!r) return Object.defineProperty(empty(), '_etag', { value: null });
    const text = await new Response(r.stream).text();
    return Object.defineProperty(shape(JSON.parse(text)), '_etag', { value: r.blob.etag });
  }
  try {
    return shape(JSON.parse(fs.readFileSync(FILE, 'utf8')));
  } catch {
    return empty();
  }
}

async function save(db) {
  if (HOSTED) {
    const { put } = require('@vercel/blob');
    try {
      await put(KEY, JSON.stringify(db), {
        access: 'private', addRandomSuffix: false, contentType: 'application/json',
        ...(db._etag ? { ifMatch: db._etag } : { allowOverwrite: false }),
      });
    } catch (e) {
      const err = new Error('conflict'); err.code = 'conflict'; err.cause = e; throw err;
    }
    return;
  }
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 1));
  fs.renameSync(tmp, FILE); // write then swap, so a crash never leaves half a file
}

module.exports = { load, save, FILE, HOSTED };
