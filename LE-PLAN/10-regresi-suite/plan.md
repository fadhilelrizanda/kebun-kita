---
id: 10
title: 'Regresi: seluruh suite, build, dan pemeriksaan seed'
kind: regression
status: done
depends: [1,2,3,4,5,6,7,8,9]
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
1. [x] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` exit 0 pada satu pohon kerja bersih.
2. [x] `npm run db:reset` lalu `npm run build` exit 0 dan setiap halaman `/`, `/peta`, `/kalender`, `/panen`, `/musim` merespons 200 dengan sesi admin, serta 307 ke `/login` tanpa sesi.
3. [x] `npm run db:reset` dua kali tetap memberi hitungan seed yang sama seperti kriteria plan 01.
4. [x] Tidak ada perubahan pada `LE-PLAN/*/plan.md` selain status, centang, dan Log.
5. [x] Tidak ada `console.error` atau stack trace di log server saat memuat kelima halaman dengan data seed.
6. [x] Semua tes plan 01–09 tetap ada dan lulus; tidak ada tes yang dihapus atau di-skip.

## Log
- base: 3f9a01f5c5fd4315b83d67a9d7432f7b8f5d38d0
- build: done -> LE-PLAN/10-regresi-suite/reports/01-builder-r0.md
- review 1: PASS, 0 blocking -> LE-PLAN/10-regresi-suite/reports/02-reviewer-r1.md
- verify r1: ok -> reports/02-verify-r1.md
- done
