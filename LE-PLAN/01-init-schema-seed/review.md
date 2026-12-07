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

## How to check
1. Jalankan `npm install && npm run db:reset` di salinan bersih (`mktemp -d` berisi repo tanpa `data/`); periksa `data/kebun.db` ada dan perintah exit 0.
2. Jalankan `npm run db:reset` dua kali, catat JSON yang dicetak; bandingkan angkanya dan hitung dengan `sqlite3 data/kebun.db 'select count(*) ...'`.
3. Query `select count(*), count(distinct code), min(code), max(code) from plots;` dan bandingkan `row||col` dengan `code` untuk semua baris.
4. Query `select name, color, days_to_harvest from crops order by name;` dan bandingkan dengan enam nilai brief.
5. Query `select month, mm from rainfall order by month;` dan bandingkan 12 nilai.
6. Query `select count(*) from harvests;` (120–180), `select min(harvested_at), max(harvested_at)` (12 bulan berurutan), dan cek foreign key dengan `select count(*) from harvests h left join plots p on p.id=h.plot_id where p.id is null` = 0.
7. Jalankan `node -e "const b=require('bcryptjs');const db=require('better-sqlite3')('data/kebun.db');const r=db.prepare('select password_hash from users where username=?').get('admin');console.log(b.compareSync('admin12345',r.password_hash))"` → `true`.
8. Jalankan `npm run lint && npm run typecheck && npm run test && npm run build` setelah menghapus `data/`; semua exit 0.

## Standards
`CLAUDE.md`/`AGENTS.md` tidak ada. Aturan: TypeScript `strict`, tanpa `any` di kueri. Cek keamanan: hash bcrypt bukan plaintext, tidak ada secret nyasar, seed tidak menghapus `_migrations`. Cek kualitas tes: tes memanggil fungsi publik dan SQL, tidak memeriksa string SQL internal.

## Spec
**What must exist:**
- Tujuh tabel dengan kolom persis seperti `## Context` build.md.
- Skrip `npm run dev`, `db:reset`, `lint`, `typecheck`, `test`, `build`.
- Seed 24/15/6/20/120–180/12.
- README memuat `admin12345` dan perintah dev.

**What must not:**
- Halaman dashboard atau autentikasi (plan 02).
- Data acak non-deterministik.
- Dependensi Postgres.

**Regression surface:** Tidak ada perilaku sebelumnya; yang dijaga adalah `npm run build` tetap lulus tanpa file database.

## Probes
- `DATABASE_PATH=:memory:` + seed + query hitungan → sama dengan file.
- Hapus `data/` lalu `npm run build` → exit 0.
- Jalankan seed dua kali paralel → tidak korup, satu gagal dengan busy timeout.

## Read first
- `scripts/seed.ts` — logika hitungan dan determinisme paling mudah salah di sini
- `src/db/migrations/0001_init.sql` — skema dibaca semua plan lain
- `src/db/index.ts` — jalur database dan PRAGMA

## Severity
P0: skema beda dari kontrak, seed non-deterministik, atau verify gagal. P1: hitungan seed di luar rentang atau status petak tidak konsisten. P2: nama file, format README.

## Verify
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.
