---
id: 10
title: 'Regresi: seluruh suite, build, dan pemeriksaan seed'
verify:
  - 'npm run lint'
  - 'npm run typecheck'
  - 'npm run test'
  - 'npm run build'
---

## Goal
Seluruh aplikasi Kebun Kita hijau dari ujung ke ujung: lint, typecheck, semua tes unit, dan build produksi lulus, dan bukti bahwa data seed menghidupkan setiap halaman tanpa error. Regresi yang muncul diperbaiki tanpa mengubah perilaku yang sudah disepakati kriteria plan sebelumnya.

## Scope
- In: Menjalankan seluruh lint, typecheck, tes, dan build.
- In: Memperbaiki regresi di file mana pun.
- In: Menambah tes hanya bila regresi membuktikan celah yang belum tertutup.
- Out: Fitur baru atau perubahan tampilan.
- Out: Mengubah aturan validasi, angka seed, atau kontrak kueri yang sudah disepakati.
- Out: Mengganti pustaka atau arsitektur.

## Acceptance criteria
1. [ ] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` exit 0 pada satu pohon kerja bersih.
2. [ ] `npm run db:reset` lalu `npm run build` exit 0 dan setiap halaman `/`, `/peta`, `/kalender`, `/panen`, `/musim` merespons 200 dengan sesi admin, serta 307 ke `/login` tanpa sesi.
3. [ ] `npm run db:reset` dua kali tetap memberi hitungan seed yang sama seperti kriteria plan 01.
4. [ ] Tidak ada perubahan pada `LE-PLAN/*/plan.md` selain status, centang, dan Log.
5. [ ] Tidak ada `console.error` atau stack trace di log server saat memuat kelima halaman dengan data seed.
6. [ ] Semua tes plan 01–09 tetap ada dan lulus; tidak ada tes yang dihapus atau di-skip.

## Context
- Seluruh kode plan 01–09.
- Repo Profile: `npm install` lalu keempat perintah verify.
- Halaman dashboard memakai cookie sesi; reviewer/orchestrator menjalankan dengan `AUTH_SECRET` dev default.

## Design
- Tidak ada desain baru. Perbaikan mempertahankan kontrak: nama fungsi di `src/lib/queries.ts`, bentuk `PlantingCalendar`/`PlotMap` props, dan token di `src/styles/tokens.css`.
- Bila halaman gagal saat build karena database tidak ada, tambahkan `export const dynamic = 'force-dynamic'` pada halaman tersebut, bukan menambahkan mock.
- Batas tes: tes lama tidak diubah kecuali terbukti salah terhadap kriteria plan asal; perbaikan tes harus disertai catatan di `## Decisions` laporan build.

## Steps
1. **Jalankan seluruh gate** — Files: `LE-PLAN/10-regresi-suite/reports/` (laporan). Change: jalankan keempat perintah verify dan catat kegagalan. Test first: tidak ada tes baru; bukti adalah exit code keempat perintah. Done when: daftar kegagalan tertulis di `reports/`.
2. **Perbaiki per jenis** — Files: file sumber yang gagal (mis. `src/lib/queries.ts`, `src/app/(dashboard)/*/page.tsx`, `eslint.config.mjs`). Change: mulai dari typecheck, lalu tes, lalu lint, lalu build; tiap perbaikan terkecil yang membuat gate hijau. Test first: bila regresi membuktikan celah, tulis tes di `src/lib/*.test.ts` yang gagal lebih dulu. Done when: keempat perintah exit 0.
3. **Probe halaman** — Files: `data/kebun.db` (dibuang, gitignored), skrip probe di `mktemp -d`. Change: `npm run db:reset && npm run build && npm start`, login dengan cookie sesi, muat kelima halaman. Test first: tidak ada tes baru; bukti adalah status HTTP 200 dan log server bersih. Done when: semua 200 dan log bersih.
4. **Kunci** — Files: `package.json`, `src/**` hanya bila perlu. Change: pastikan tidak ada perubahan perilaku; jalankan ulang keempat perintah. Test first: jalankan seluruh suite yang ada; tidak boleh ada tes yang dihapus atau di-skip. Done when: semuanya exit 0 dua kali berturut-turut.

## Files
**May touch:** Semua file sumber aplikasi, tes, konfigurasi

**Must not touch:** `LE-PLAN/**` (kecuali status/centang/Log plan sendiri), `GLOSSARY.md`, `docs/adr/**`, `data/` (tidak di-commit)

## Edge cases
- Database tidak ada saat build: halaman memakai `force-dynamic` dan tidak menyentuh DB saat prerender.
- Port 3000 terpakai saat probe: pakai `PORT=3100 npm start`.
- Tes berjalan paralel dan berbagi file DB: setiap tes memakai `:memory:`.
- Seed berjalan tengah malam: rentang 12 bulan bergeser satu hari, bukan satu bulan; tes memeriksa jumlah bukan tanggal.
- Build gagal karena tipe `searchParams` Promise di Next 15: `await searchParams`.
- Lint memeriksa file tes dengan aturan berbeda dari src: gabungkan `eslint.config.mjs` tanpa disable menyeluruh.

## Decisions
- Regression plan ada karena verify plan lain hanya menjalankan tes yang relevan; plan ini menjalankan semuanya dan memeriksa lima halaman nyata.
- Tidak ada tes e2e browser (tidak tersedia di Sandbox); probe halaman memakai `curl` dengan cookie sesi yang ditandatangani lewat `jose` di skrip `mktemp -d`.
- Perbaikan tidak boleh mengubah angka seed atau kontrak kueri; bila konflik, kriteria plan asal menang.

## Risks
- Memperbaiki regresi dengan melonggarkan kriteria → baca plan asal sebelum mengubah tes.
- `npm start` butuh `npm run build` lebih dulu → urutan dijalankan sesuai langkah.
- Cookie sesi untuk probe dibuat dengan `AUTH_SECRET` berbeda dari server → pakai default dev yang sama.

## Verify
Keempat perintah exit 0; probe lima halaman adalah bukti tambahan, bukan pengganti verify.
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Done
Seluruh suite hijau, lima halaman memuat data seed tanpa error, tidak ada perilaku plan sebelumnya yang berubah.
