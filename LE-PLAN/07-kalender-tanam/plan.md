---
id: 7
title: 'Halaman Kalender tanam: Gantt per petak'
kind: ui
status: done
depends: [3,4]
verify:
  - 'npm run lint'
  - 'npm run typecheck'
  - 'npm run test'
  - 'npm run build'
---

## Goal
Halaman `/kalender` menampilkan Gantt SVG 12 minggu ke depan/belakang per petak: setiap penanaman aktif adalah batang dari tanggal tanam sampai perkiraan panen dengan warna tanaman, garis hari ini, dan label minggu — sehingga pengurus melihat apa yang sedang tumbuh dan kapan panennya.

## Scope
- In: `PlantingCalendar` SVG: sumbu waktu mingguan 12 minggu (minggu berjalan ±), baris per petak berpenanaman.
- In: Batang berwarna tanaman, penanda hari ini, label tanaman di batang.
- In: Legenda enam tanaman, tooltip berisi rentang tanggal dan sisa hari.
- In: Ringkasan `n penanaman aktif · m siap panen 14 hari`.
- Out: Menggeser rentang waktu atau zoom (rentang tetap 12 minggu).
- Out: Menambah atau mengubah penanaman.
- Out: Tampilan bulanan atau tahunan.

## Acceptance criteria
1. [x] `/kalender` merender `<svg>` dengan satu baris berlabel kode petak untuk setiap petak yang punya penanaman aktif (20 baris dari seed), diurutkan kode A1..F4.
2. [x] Setiap batang memiliki `data-crop` berisi nama tanaman dan warna isi sama dengan `crops.color` dari `getCalendarRows()`.
3. [x] Ada sumbu waktu minimal 12 label minggu beserta tanggal awal minggu, dan satu garis vertikal `Hari ini` berwarna terakota.
4. [x] Tooltip setiap batang memuat `<nama tanaman> · <tanggal tanam>–<tanggal panen> · <n> hari lagi` (atau `siap panen` bila ≤ 0 hari).
5. [x] Legenda menampilkan enam tanaman dengan warna dan jumlah penanaman aktifnya.
6. [x] Ringkasan di atas kalender menyebut jumlah penanaman aktif dan jumlah yang panen dalam 14 hari, cocok dengan `getCalendarRows()`.
7. [x] Batang yang seluruhnya di masa lalu tetap tampil di tepi kiri dengan ujung terpotong, tidak hilang.
8. [x] Pada 375 px kalender menggulir horizontal hanya di dalam kontainernya, halaman tidak melebar; baris kode tetap menempel di kiri.
9. [x] Warna batang tetap terbaca di mode gelap (opasitas isi dinaikkan).

## Log
- base: b2386419f1de53831e2b9f6009ddab2bbc3029cb
- build: done -> LE-PLAN/07-kalender-tanam/reports/01-builder-r0.md
- review 1: PASS, 0 blocking -> LE-PLAN/07-kalender-tanam/reports/03-reviewer-r1.md
- verify r1: ok -> reports/03-verify-r1.md
- done
