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

## How to check
1. Jalankan keempat perintah verify pada pohon bersih; catat exit code.
2. `npm run db:reset && npm run build`; jalankan `npm start` di port bebas, login lewat `curl`, minta kelima halaman, catat status.
3. Jalankan `npm run db:reset` dua kali dan bandingkan hitungan dengan kriteria plan 01.
4. `git diff --stat LE-PLAN` hanya `plan.md` dengan perubahan status/centang/Log.
5. Periksa log server: tidak ada `console.error` atau stack trace saat memuat lima halaman.
6. `git grep -c 'test(' -- '*.test.ts*'` dan bandingkan jumlah tes dengan sebelum plan; `grep -rn '.skip'` kosong.

## Standards
Semua standar plan 01–09. Keamanan: tidak ada secret di repo, cookie tetap HttpOnly. Kualitas: perbaikan tidak melonggarkan tes.

## Spec
**What must exist:**
- Semua gate hijau, lima halaman 200 dengan sesi, 307 tanpa sesi.

**What must not:**
- Fitur baru.
- Perubahan angka seed/kontrak kueri.
- Tes dihapus atau di-skip.

**Regression surface:** Seluruh aplikasi; khususnya lima halaman dan login.

## Probes
- Hapus `data/` lalu `npm run build` → exit 0.
- `PORT=3100 npm start` dengan port 3000 terpakai → halaman 200.
- Seed dijalankan lewat tengah malam (`faketime` bila ada) → tetap 12 bulan.
- Cookie sesi dibuat dengan `AUTH_SECRET` default → diterima server.

## Read first
- `src/lib/queries.ts` — sumber semua angka
- `src/middleware.ts` — gerbang semua halaman
- `pages di src/app/(dashboard)` — titik gagal build/runtime

## Severity
P0: verify gagal, halaman error dengan data seed. P1: regresi tersembunyi yang lolos gate. P2: peringatan lint.

## Verify
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.
