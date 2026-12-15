// The whole store is one JSON file. To move to a hosted database later,
// replace load() and save() here; nothing else in the app touches the file.
const fs = require('fs');
const path = require('path');

const FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'db.json');

function load() {
  try {
    const db = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    return { makers: db.makers || [], orders: db.orders || [] };
  } catch {
    return { makers: [], orders: [] };
  }
}

function save(db) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 1));
  fs.renameSync(tmp, FILE); // write then swap, so a crash never leaves half a file
}

module.exports = { load, save, FILE };
