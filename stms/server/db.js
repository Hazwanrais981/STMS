// =============================================================
// STMS - Modul pangkalan data JSON (fail tunggal) dengan cache
// ingatan. Ditulis secara atomik (tulis ke fail .tmp kemudian
// dinamakan semula) untuk mengelakkan fail rosak.
// =============================================================
const fs = require("fs");
const path = require("path");
const { buildSeed } = require("./seed");

// Di awan (ZCode Sites), $DATA_DIR satu-satunya lokasi boleh tulis.
const DATA_DIR = process.env.DATA_DIR
  ? path.join(process.env.DATA_DIR, "stms-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

let cache = null;

function save(data) {
  cache = data;
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_PATH + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, DB_PATH);
}

function load() {
  if (cache) return cache;
  if (fs.existsSync(DB_PATH)) {
    try {
      cache = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
      return cache;
    } catch (e) {
      // fail rosak -> jana semula benih
    }
  }
  const seed = buildSeed();
  save(seed);
  return seed;
}

function getDb() {
  return load();
}

// Mutasi selamat (demo: tanpa kunci, cukup baik)
function writeDb(mutator) {
  const db = load();
  mutator(db);
  save(db);
}

function resetDb() {
  const seed = buildSeed();
  save(seed);
  return seed;
}

// Penjana ID ringkas, cth: genId(db,'courses','c') -> 'c9'
function genId(db, collection, prefix) {
  let max = 0;
  for (const item of db[collection] || []) {
    const n = parseInt(String(item.id).replace(/^\D+/, ""), 10);
    if (!isNaN(n) && n > max) max = n;
  }
  return `${prefix}${max + 1}`;
}

module.exports = { getDb, writeDb, resetDb, genId, DB_PATH };
