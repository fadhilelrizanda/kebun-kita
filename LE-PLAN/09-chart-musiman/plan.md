---
id: 9
title: 'Halaman Musim: area bertumpuk per tanaman + curah hujan'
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
Halaman `/musim` menampilkan chart musiman SVG area bertumpuk panen per jenis tanaman per bulan selama 12 bulan, dengan garis curah hujan di sumbu kanan, legenda yang bisa mematikan satu tanaman, dan tabel kecil di bawahnya — sehingga hubungan musim hujan dan hasil panen terlihat.

## Scope
- In: `SeasonChart` SVG area bertumpuk enam tanaman, sumbu kiri kg, sumbu kanan mm.
- In: Garis curah hujan langit, penanda bulan terbasah.
- In: Legenda interaktif: klik tanaman menyembunyikan/menampilkan lapisan.
- In: Tabel ringkas per bulan: total kg dan mm.
- In: Ringkasan `Total 12 bulan: X kg · curah hujan Y mm`.
- Out: Chart pada Ringkasan (plan 05 sudah punya versi sederhana).
- Out: Ubah atau hapus data panen.
- Out: Ekspor gambar atau CSV.

## Acceptance criteria
1. [x] `/musim` merender `<svg>` dengan enam lapisan area (satu per tanaman) dan 12 titik per lapisan, urutan tumpukan tetap sama dengan urutan legenda.
2. [x] Warna setiap lapisan sama dengan `crops.color`; area memakai opasitas 0,75 dan border atas 1,5 px warna penuh.
3. [x] Garis curah hujan memakai `--sky`, berada pada sumbu kanan berlabel `Curah hujan (mm)` dengan nilai maksimum 400, dan setiap titiknya punya `<title>` berisi `${bulan}: ${mm} mm`.
4. [x] Sumbu kiri berlabel `Panen (kg)` dan mencakup nilai bulan terbesar dibulatkan ke atas.
5. [x] Legenda menampilkan enam tanaman dengan nama dan titik warna; mengklik satu tanaman menyembunyikan lapisannya dari chart dan menandai legenda `aria-pressed="false"`.
6. [x] Tabel di bawah chart memuat 12 baris `${bulan} · ${total kg} · ${mm} mm`, angkanya sama dengan `getSeasonData()`.
7. [x] Ringkasan total kg sama dengan jumlah seluruh `series[].values` dan total mm sama dengan jumlah `rainfall`.
8. [ ] Bulan terbasah (Desember, 297 mm) diberi penanda teks `Bulan terbasah`.
9. [x] Chart terbaca di mode gelap dan pada 375 px tanpa scroll horizontal halaman (label bulan tiap dua).
10. [x] Tanpa panen sama sekali: chart menampilkan garis nol dan pesan `Belum ada panen tercatat`, tabel tetap dirender.

## Log
- base: 5afb564a1a9e23c55fde64fa8c47d8843550695f
- build: done -> LE-PLAN/09-chart-musiman/reports/01-builder-r0.md
- review 1: PASS, 0 blocking -> LE-PLAN/09-chart-musiman/reports/03-reviewer-r1.md
- verify r1: ok -> reports/03-verify-r1.md
- done
