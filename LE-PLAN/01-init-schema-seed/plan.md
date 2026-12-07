---
id: 1
title: 'Inisialisasi Next.js, skema SQLite, dan seed data'
kind: infra
status: done
depends: []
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
1. [x] `npm install` lalu `npm run db:reset` selesai dan menghasilkan `data/kebun.db`.
2. [x] `npm run db:reset` dua kali berturut-turut memberi hitungan identik: 24 plots, 15 members, 6 crops, 20 plantings, 120–180 harvests, 12 rainfall.
3. [x] `plots.code` berisi tepat 24 nilai unik A1 sampai F4 dengan `row` A–F dan `col` 1–4 yang konsisten.
4. [x] `crops` berisi Kangkung #7FB069 30, Bayam #4E8B57 35, Cabai rawit #C8553D 90, Tomat #E07A5F 75, Terong #6D4C7D 80, Serai #B5C99A 120.
5. [x] `rainfall` berisi 12 baris dengan mm persis 384,346,247,163,128,85,68,58,88,135,219,297 untuk Jan–Des.
6. [x] `harvests` hanya berisi `plot_id` dan `crop_id` yang ada, tanggalnya 12 bulan berurutan yang berakhir di bulan berjalan, dan totalnya 120–180 baris.
7. [x] `users` berisi satu baris `admin` dengan hash bcrypt yang lolos `bcrypt.compare('admin12345', hash)`.
8. [x] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` exit 0 tanpa file database.

## Log
- base: c78fe4c59127c2bf8a72d374a7a901d194ee7edb
- build: done -> LE-PLAN/01-init-schema-seed/reports/01-builder-r0.md
- review 1: PASS, 0 blocking -> LE-PLAN/01-init-schema-seed/reports/02-reviewer-r1.md
- verify r1: ok -> reports/02-verify-r1.md
- done
