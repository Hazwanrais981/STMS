# STMS — Sistem Pengurusan Jurulatih Ringkas (Al Amin, Malaysia)

Aplikasi web penuh (frontend + backend REST API + pangkalan data JSON fail) untuk pengurusan kursus latihan AI, jurulatih, bahan bantu mengajar, jadual sesi, kuiz, kehadiran dan peserta.

UI ialah 100% Bahasa Malaysia dengan reka bentuk **glassmorphism** (kad kaca kabur atas latar bergradiyen biru gelap beranimasi), mod gelap/cerah, togol bahasa BM/EN, responsif 360px–1920px.

## Stack

- Next.js 15 (App Router) — React 19, JavaScript
- Tailwind CSS 3 + lucide-react (ikon) + Recharts (carta)
- Backend: Route Handlers di `app/api/*` + modul DB JSON fail `server/db.js` (cache ingatan + tulis atomik) dengan data benih deterministik `server/seed.js`
- Setiap endpoint API mengandungi kelewatan tiruan 300–600ms (simulasi rangkaian, mengikut PRD)
- Tiada pangkalan data luar — semuanya dalam `data/db.json` (dijana semasa akses pertama)

## Cara Menjalankan

```bash
cd /home/z/my-project/stms
npm install        # atau: bun install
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
- "Set Semula Data Demo" (halaman Tetapan) memanggil `POST /api/reset` dan menjana semula `data/db.json` daripada benih asal.
- Sijil dicetak melalui `window.print()` (pilih "Simpan sebagai PDF").
- Semua tarikh dipaparkan dalam format DD/MM/YYYY (zon masa Asia/Kuala_Lumpur).
