// =============================================================
// STMS - Lapisan pangkalan data.
// Awan: Supabase Postgres melalui REST (PostgREST) menggunakan
//       kunci publishable (anon). Data kekal dalam Supabase.
// Tanpa env SUPABASE_URL / SUPABASE_ANON_KEY: fallback ke fail
// JSON tempatan (data/db.json) seperti sebelum ini.
// Antara muka (getDb/writeDb/resetDb/genId) kekal sama, kini async.
// =============================================================
const fs = require("fs");
const path = require("path");
const { buildSeed } = require("./seed");

const SUPABASE_URL = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "";
const AWAN = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
const TABLE = "stms_state";

// Lokasi simpanan JSON tempatan (sandaran / mod tanpa awan).
// Di awan, $DATA_DIR satu-satunya lokasi boleh tulis.
const DATA_DIR = process.env.DATA_DIR
  ? path.join(process.env.DATA_DIR, "stms-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

let cache = null;
let cacheAt = 0;
// TTL cache: contoh berbilang (Vercel + ZCode) berkongsi satu Supabase,
// jadi cache ingatan mesti segar semula secara berkala.
const TTL_CACHE = 30_000; // 30 saat

function headers(extra = {}) {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

// Muat semua koleksi dari Supabase (satu permintaan GET).
async function loadFromSupabase() {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${TABLE}?select=collection,data`,
    { headers: headers() }
  );
  if (!res.ok) throw new Error(`Supabase REST GET gagal: ${res.status}`);
  const rows = await res.json();
  if (!Array.isArray(rows) || rows.length === 0) return null;
  const db = {};
  for (const r of rows) db[r.collection] = r.data;
  // Validasi minimal: mestilah mengandungi koleksi pengguna.
  // (Baris sisa/asing diabaikan dan tidak menghalang penyemaian.)
  if (!Array.isArray(db.users) || db.users.length === 0) return null;
  return db;
}

// Upsert semua koleksi ke Supabase (satu permintaan POST batch).
async function saveToSupabase(db) {
  const rows = Object.keys(db).map((collection) => ({
    collection,
    data: db[collection],
  }));
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}`, {
    method: "POST",
    headers: headers({ Prefer: "resolution=merge-duplicates" }),
    body: JSON.stringify(rows),
  });
  if (!res.ok) {
    throw new Error(`Supabase REST upsert gagal: ${res.status} ${await res.text()}`);
  }
}

// Padam semua baris di Supabase (untuk set semula data demo).
async function clearSupabase() {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}?collection=neq.__never__`, {
    method: "DELETE",
    headers: headers(),
  });
  if (!res.ok) throw new Error(`Supabase REST delete gagal: ${res.status}`);
}

// --- fail JSON tempatan (tulis atomik) ---
function saveLocal(data) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_PATH + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, DB_PATH);
}

function loadLocal() {
  if (fs.existsSync(DB_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
    } catch (e) {
      // fail rosak -> jana semula benih
    }
  }
  return null;
}

async function load(fresh = false) {
  const cacheSegar = cache && Date.now() - cacheAt < TTL_CACHE;
  if (cache && !fresh && cacheSegar) return cache;
  if (AWAN) {
    try {
      const remote = await loadFromSupabase();
      if (remote) {
        cache = remote;
        cacheAt = Date.now();
        return remote;
      }
      // Jadual kosong -> jana benih & muat naik ke Supabase.
      if (!cache) {
        const seed = buildSeed();
        await save(seed);
        return seed;
      }
      // Muat segar gagal tetapi ada cache basi (boleh jadi jadual baru
      // dikosongkan oleh instance lain) -> gunakan cache sebagai sandaran.
      return cache;
    } catch (e) {
      console.error("[STMS] Gagal muat dari Supabase, fallback tempatan:", e.message);
    }
  }
  const local = loadLocal();
  if (local) {
    cache = local;
    cacheAt = Date.now();
    return local;
  }
  const seed = buildSeed();
  await save(seed);
  return seed;
}

async function save(data) {
  cache = data;
  cacheAt = Date.now();
  // Sandaran tempatan sentiasa ditulis (untuk mod tanpa awan / debug).
  try {
    saveLocal(data);
  } catch (e) {
    /* direktori mungkin tidak boleh tulis; abaikan */
  }
  if (AWAN) {
    await saveToSupabase(data); // biarkan ralat dibuang ke pemanggil
  }
}

async function getDb() {
  return load();
}

// Mutasi selamat (demo: tanpa kunci, cukup baik)
async function writeDb(mutator) {
  // Muat segar dari Supabase dahulu supaya mutasi tidak menulis ganti
  // perubahan instance lain (read-modify-write).
  const db = await load(true);
  mutator(db);
  await save(db);
}

async function resetDb() {
  if (AWAN) {
    // Padam semua baris dahulu supaya koleksi basi juga terhapus.
    try {
      await clearSupabase();
    } catch (e) {
      console.error("[STMS] Gagal kosongkan Supabase:", e.message);
    }
  }
  const seed = buildSeed();
  await save(seed);
  return seed;
}

// Penjana ID ringkas, cth: genId(db,'courses','c') -> 'c9'
// (fungsi tulen ke atas objek db, kekal synchronous)
function genId(db, collection, prefix) {
  let max = 0;
  for (const item of db[collection] || []) {
    const n = parseInt(String(item.id).replace(/^\D+/, ""), 10);
    if (!isNaN(n) && n > max) max = n;
  }
  return `${prefix}${max + 1}`;
}

module.exports = { getDb, writeDb, resetDb, genId, DB_PATH };
