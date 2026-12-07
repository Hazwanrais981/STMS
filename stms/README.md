# STMS — Sistem Pengurusan Jurulatih Ringkas (Al Amin, Malaysia)

Aplikasi web penuh (frontend + backend REST API + pangkalan data) untuk pengurusan kursus latihan AI, jurulatih, bahan bantu mengajar, jadual sesi, kuiz, kehadiran dan peserta.

UI ialah 100% Bahasa Malaysia dengan reka bentuk **glassmorphism** (kad kaca kabur atas latar bergradiyen biru gelap beranimasi), mod gelap/cerah, togol bahasa BM/EN, responsif 360px–1920px.

## Stack

- Next.js 15 (App Router) — React 19, JavaScript
- Tailwind CSS 3 + lucide-react (ikon) + Recharts (carta)
- Backend: Route Handlers di `app/api/*` + modul DB `server/db.js` (cache ingatan) dengan data benih deterministik `server/seed.js`
- **Pangkalan data: Supabase Postgres** (projek `ubzbtithqzzahhlbjgyn`) — dicapai melalui REST (PostgREST) dengan kunci publishable; seluruh state disimpan dalam jadual `stms_state` (satu baris jsonb bagi setiap koleksi). Tanpa env Supabase, ia fallback ke fail `data/db.json` tempatan.
- Setiap endpoint API mengandungi kelewatan tiruan 300–600ms (simulasi rangkaian, mengikut PRD)
- Jika env `SUPABASE_URL`/`SUPABASE_ANON_KEY` tidak ditetapkan, sistem beroperasi sepenuhnya atas fail JSON tempatan (sesuai untuk dev luar talian)

## Cara Menjalankan

```bash
cd /home/z/my-project/stms
npm install        # atau: bun install
# (pilihan) tetapkan .env.local dengan SUPABASE_URL & SUPABASE_ANON_KEY
npm run dev -- --hostname 0.0.0.0 --port 3000
# buka http://localhost:3000
```

Log pelayan pembangunan: `dev.log` (dijana oleh arahan pelancaran).

## Akaun Demo (kata laluan semua: `Demo@1234`)

| Emel | Peranan |
|---|---|
| admin@alamin.my | Pentadbir |
| jurulatih@alamin.my | Jurulatih (Faizal Rahman) |
| peserta@alamin.my | Peserta (Siti Zahra) |

+ ~20 pengguna peserta lain (nurul@alamin.my, aiman@alamin.my, dst.).

## Struktur Projek

```
app/                 Halaman (App Router)
  log-masuk/          Log masuk (awam)
  page.js             Papan pemuka per-peranan
  kursus/             Katalog + butiran + sunting + bilik belajar
  kuiz/[id]/          Kuiz (peserta) + penyunting soalan (jurulatih/pentadbir)
  bahan/              Perpustakaan bahan bantu
  jurulatih/          Senarai + profil jurulatih
  jadual/             Jadual latihan (senarai + kalendar bulanan)
  kehadiran/[sessionId]/ Rekod kehadiran sesi
  laporan/            Laporan + eksport CSV
  tetapan/            Tetapan (termasuk Set Semula Data Demo)
  sijil/[enrollmentId]/ Sijil penyiapan (cetak/PDF)
  api/                Semua endpoint REST (lihat README ringkas dalam folder)
components/           Komponen UI (AppShell, kad kaca, carta, chatbot, dll.)
lib/                  Konteks aplikasi, i18n BM/EN, utiliti, lapisan perkhidmatan API
server/               db.js (DB JSON), seed.js (data benih), enrich.js, http.js
data/db.json          Fail pangkalan data (dijana/ditulis oleh pelayan)
```

## Nota

- Sesi demo disimpan dalam `localStorage` (`stms_sesi`); togol tema (`stms_tema`) dan bahasa (`stms_bahasa`).
- "Set Semula Data Demo" (halaman Tetapan) memanggil `POST /api/reset` dan menjana semula data benih (memadam & menyemai semula jadual `stms_state` di Supabase).
- Sijil dicetak melalui `window.print()` (pilih "Simpan sebagai PDF").
- Semua tarikh dipaparkan dalam format DD/MM/YYYY (zon masa Asia/Kuala_Lumpur).

## Deployment

| Platform | URL | Nota |
|---|---|---|
| Vercel | https://stms-alamin.vercel.app | Deploy produksi; env vars `SUPABASE_URL` & `SUPABASE_ANON_KEY` ditetapkan sebagai Secret |
| ZCode Sites | https://stms-alamin-jb4j.zai-ai.site | Build standalone (`BUILD_STANDALONE=1`) |

Kedua-dua deployment berkongsi satu pangkalan data Supabase yang sama; cache ingatan ber-TTL 30 saat supaya perubahan disegerakkan merentas instance.

## Integrasi Supabase

Projek Supabase: `https://ubzbtithqzzahhlbjgyn.supabase.co` (jadual `public.stms_state`, 15 koleksi: users, courses, trainers, dst. sebagai jsonb).

Konfigurasi melalui pembolehubah persekitaran (lihat `.env.local`):

```
SUPABASE_URL=https://ubzbtithqzzahhlbjgyn.supabase.co
SUPABASE_ANON_KEY=<kunci publishable>
```

- Capaian dilakukan melalui REST (PostgREST) — tiada pemacu DB diperlukan.
- RLS diaktifkan dengan dasar terbuka untuk peranan `anon` (sesuai demo; untuk produksi, ketatkan dasar dan gunakan auth).
- Sambungan terus Postgres (DDL/admin): `aws-0-ap-southeast-2.pooler.supabase.com:5432`, pengguna `postgres.ubzbtithqzzahhlbjgyn` (IPv6 sahaja untuk `db.*.supabase.co`; gunakan pooler untuk IPv4).
- Untuk memautkan CLI Supabase secara tempatan: `supabase login && supabase init && supabase link --project-ref ubzbtithqzzahhlbjgyn`.
