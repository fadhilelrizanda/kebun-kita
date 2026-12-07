---
id: 1
title: 'Inisialisasi Next.js, skema SQLite, dan seed data'
verify:
  - 'npm run lint'
  - 'npm run typecheck'
  - 'npm run test'
  - 'npm run build'
---

## Goal
Repository berjalan sebagai aplikasi Next.js TypeScript dengan satu perintah dev, menyimpan tujuh tabel model data brief di SQLite yang dibuat oleh migrasi yang bisa diulang, dan seed deterministik mengisi 24 petak A1..F4, 15 anggota, 6 tanaman, 20 penanaman aktif, panen 12 bulan terakhir, dan 12 bulan curah hujan. Setelah plan ini setiap plan lain membaca data nyata dari satu database lokal.

## Scope
- In: Scaffold Next.js App Router + TypeScript strict, ESLint, Vitest, better-sqlite3, tsx.
- In: Runner migrasi SQL di `src/db/migrations/` dengan tabel `_migrations`.
- In: Seed deterministik (PRNG mulberry32) di `scripts/seed.ts`, idempoten lewat `db:reset`.
- In: Skrip npm: `dev`, `build`, `lint`, `typecheck`, `test`, `db:reset`.
- In: README dengan akun demo dan `.env.example` berisi `AUTH_SECRET=` kosong.
- In: .gitignore untuk `data/*.db`, `node_modules`, `.next`, `LE-PLAN/*/reports/`.
- Out: Halaman UI apa pun, autentikasi, dan fungsi kueri domain.
- Out: Data panen yang tanggalnya di masa depan atau acak non-deterministik.
- Out: Postgres atau layanan database eksternal.

## Acceptance criteria
1. [ ] `npm install` lalu `npm run db:reset` selesai dan menghasilkan `data/kebun.db`.
2. [ ] `npm run db:reset` dua kali berturut-turut memberi hitungan identik: 24 plots, 15 members, 6 crops, 20 plantings, 120–180 harvests, 12 rainfall.
3. [ ] `plots.code` berisi tepat 24 nilai unik A1 sampai F4 dengan `row` A–F dan `col` 1–4 yang konsisten.
4. [ ] `crops` berisi Kangkung #7FB069 30, Bayam #4E8B57 35, Cabai rawit #C8553D 90, Tomat #E07A5F 75, Terong #6D4C7D 80, Serai #B5C99A 120.
5. [ ] `rainfall` berisi 12 baris dengan mm persis 384,346,247,163,128,85,68,58,88,135,219,297 untuk Jan–Des.
6. [ ] `harvests` hanya berisi `plot_id` dan `crop_id` yang ada, tanggalnya 12 bulan berurutan yang berakhir di bulan berjalan, dan totalnya 120–180 baris.
7. [ ] `users` berisi satu baris `admin` dengan hash bcrypt yang lolos `bcrypt.compare('admin12345', hash)`.
8. [ ] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` exit 0 tanpa file database.

## Context
- Brief: `/work/uploads/kebun-kita-brief.pdf` bagian 5 (model data) dan 6 (seed). Brief di luar repo dan tidak disalin.
- Tidak ada kode sebelumnya: repo hanya berisi `README.md` (satu baris) dan `.git`.
- Model data final (nama kolom dipakai apa adanya oleh semua plan lain):
  `plots(id INTEGER PK, code TEXT UNIQUE, row TEXT, col INTEGER, size_m2 INTEGER, status TEXT CHECK growing|ready|empty, member_id INTEGER NULL REFERENCES members)`;
  `members(id, name TEXT, phone TEXT, joined_at TEXT)`; `crops(id, name TEXT UNIQUE, color TEXT, days_to_harvest INTEGER)`;
  `plantings(id, plot_id, crop_id, planted_at TEXT, expected_harvest_at TEXT)`;
  `harvests(id, plot_id, crop_id, kg REAL, harvested_at TEXT)`; `rainfall(month TEXT PK 'YYYY-MM', mm INTEGER)`;
  `users(id, username TEXT UNIQUE, password_hash TEXT)`.
- Tanggal disimpan sebagai `TEXT` ISO `YYYY-MM-DD` supaya perbandingan string = perbandingan tanggal.
- Pilihan driver: `better-sqlite3` sinkron, satu koneksi per proses, `journal_mode = WAL`, `foreign_keys = ON`.

## Design
- `src/db/index.ts`: `export function getDb(): Database` — membuat koneksi singleton dari `process.env.DATABASE_PATH ?? 'data/kebun.db'`, memastikan folder `data` ada. Semua modul lain hanya memakai fungsi ini; tidak ada yang membuka koneksi sendiri.
- `src/db/migrate.ts`: `export function migrate(db: Database): string[]` membaca `src/db/migrations/*.sql` terurut nama, mencatat ke `_migrations(name, applied_at)`, dan melewati yang sudah ada. Dipakai `npm run db:reset` dan `scripts/seed.ts`.
- `scripts/seed.ts`: `export function seed(db: Database): SeedSummary` (dipanggil langsung saat file dijalankan). `SeedSummary` = `{plots:number; members:number; crops:number; plantings:number; harvests:number; rainfall:number}`. Seed menghapus isi tabel domain (bukan `_migrations`) lalu mengisi ulang.
- Batas tes: `scripts/seed.test.ts` memanggil `seed(inMemoryDb())` dua kali dan memeriksa `SeedSummary` serta isi tabel lewat SQL; tidak memeriksa implementasi PRNG. `src/lib/db.test.ts` memeriksa `migrate` idempoten pada database `:memory:`.
- Data seed: 15 anggota dengan nama Indonesia; 24 petak 6 baris × 4 kolom, `size_m2` 9–16; 20 penanaman aktif tersebar di 20 petak berbeda (4 petak kosong), tanggal tanam 5–110 hari lalu; status petak diturunkan dari penanaman (lihat GLOSSARY: growing/ready/empty), `ready` bila `expected_harvest_at` ≤ hari ini + 14.
- Panen: 12 bulan terakhir (termasuk bulan berjalan), pola musiman bobot per bulan `[1.15,1.0,0.85,0.7,0.55,0.4,0.32,0.3,0.5,0.75,0.95,1.1]` dikali bobot tanaman, dibulatkan 0,1 kg, disebar deterministik sampai 120–180 baris.
- `rainfall` memakai tahun berjalan untuk 12 bulan yang sama dengan panen.

## Steps
1. **Scaffold** — Files: `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx` (placeholder). Change: Next.js 15 App Router, TypeScript `strict`, alias `@/* -> src/*`, Vitest `environment: node` untuk `src`/`scripts` dan `environment: jsdom` nanti untuk komponen; `better-sqlite3`, `bcryptjs`, `jose`, `tsx` sebagai dependensi. Test first: `src/lib/smoke.test.ts` `expect(true).toBe(true)`. Done when: `npm run lint && npm run typecheck && npm run test` exit 0.
2. **Koneksi dan migrasi** — Files: `src/db/index.ts`, `src/db/migrate.ts`, `src/db/migrations/0001_init.sql`. Change: skema tujuh tabel + indeks `harvests(harvested_at)`, `plantings(plot_id)`; `PRAGMA foreign_keys=ON`. Test first: `src/lib/db.test.ts` — migrasi dua kali, `sqlite_master` tetap 8 tabel (7 + `_migrations`). Done when: `npm run test -- db` lulus.
3. **Seed** — Files: `scripts/seed.ts`, `scripts/seed.test.ts`, `package.json` skrip `db:reset`. Change: seed deterministik seperti `## Design`; `db:reset` menghapus `data/kebun.db`, migrasi, seed, lalu mencetak `SeedSummary` sebagai JSON. Test first: `scripts/seed.test.ts` — dua kali seed memberi summary identik dan `crops` persis enam baris. Done when: `npm run db:reset` mencetak hitungan sesuai kriteria.
4. **Dokumentasi** — Files: `README.md`, `.env.example`, `.gitignore`. Change: cara install, `npm run db:reset`, `npm run dev`, akun demo `admin` / `admin12345`, struktur folder, perintah tes. Done when: README memuat string `admin12345` dan perintah dev.

## Files
**May touch:** `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/db/**`, `scripts/**`, `README.md`, `.env.example`, `.gitignore`

**Must not touch:** `LE-PLAN/**`, `GLOSSARY.md`, `docs/adr/**`

## Edge cases
- Database file hilang di tengah jalan: `getDb` membuat ulang folder dan file kosong, lalu `migrate` mengisi skema; halaman yang membaca saat skema belum ada menampilkan error jelas, bukan crash putih.
- Seed dijalankan saat `data/kebun.db` masih terkunci proses lain: SQLite menunggu `busy_timeout = 5000`, lalu keluar dengan pesan.
- Bulan berjalan adalah Januari: 12 bulan panen melintasi tahun sebelumnya; `rainfall` tetap memakai bulan kalender yang sama.
- `DATABASE_PATH=:memory:` pada tes: migrasi dan seed berjalan tanpa menyentuh disk.

## Decisions
- Repo Profile menetapkan `npm run lint|typecheck|test|build`; keempatnya dipakai di semua plan.
- SQLite dipilih karena Sandbox tidak punya layanan database (ADR 0001).
- Seed deterministik dengan PRNG berbenih tetap, bukan `Math.random`, supaya hitungan dan tes stabil.
- Status petak diturunkan dari penanaman saat seed, bukan diketik manual, agar konsisten dengan peta dan KPI.

## Risks
- `better-sqlite3` gagal build native → jalankan `npm rebuild better-sqlite3`; periksa `node -v` ≥ 20.
- `next build` mencoba merender halaman yang membaca DB → semua halaman DB nanti memakai `export const dynamic = 'force-dynamic'`; plan ini belum punya halaman DB.
- Seed menulis 12 bulan relatif ke hari ini sehingga snapshot tes rapuh → tes memeriksa jumlah dan rentang, bukan tanggal persis.

## Verify
Keempat perintah harus exit 0. `npm run build` harus lulus walau `data/` tidak ada.
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Done
Semua kriteria terpenuhi, keempat perintah verify exit 0, tidak ada file di `Must not touch` yang berubah.
