---
id: 5
title: 'Halaman Ringkasan: KPI, chart panen 12 bulan, mini peta'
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
Halaman `/` menampilkan empat kartu KPI dari database, chart SVG panen 12 bulan dengan garis curah hujan, mini peta petak 6×4 yang bisa diklik, dan daftar panen terdekat — sehingga pengurus melihat keadaan kebun dalam satu layar.

## Scope
- In: Empat `StatTile`: petak aktif, tanaman tumbuh, panen bulan ini (kg), anggota.
- In: `HarvestChart` SVG area 12 bulan + garis hujan bersumbu kanan.
- In: `MiniPlotMap` 6×4 dari `getPlotMap()` dengan tautan ke `/peta?plot=<code>`.
- In: `NextHarvestList` dari `getNextHarvests(5)`.
- In: Empty state bila belum ada panen.
- Out: Peta penuh dengan panel detail dan filter (plan 06).
- Out: Halaman Kalender, Panen, Musim.
- Out: Chart musiman per tanaman (plan 09).

## Acceptance criteria
1. [ ] `/` merender empat kartu dengan label `Petak aktif`, `Tanaman tumbuh`, `Panen bulan ini`, `Anggota` dan nilai numerik yang sama dengan `getKpi()`.
2. [ ] Chart panen merender `<svg>` dengan tepat 12 titik data bulanan dan label bulan Jan–Des yang sesuai rentang data.
3. [ ] Garis curah hujan berada di chart yang sama dengan sumbu kanan berlabel `mm`.
4. [ ] Setiap batang/area punya `<title>` berisi bulan dan kg, dan chart punya `role="img"` dengan `aria-label` yang menyebut rentang bulan dan total kg.
5. [ ] Mini peta merender 24 sel berlabel kode petak; klik sel menavigasi ke `/peta?plot=A1` (kode sesuai sel).
6. [ ] Daftar panen terdekat memuat maksimal 5 baris `petak · tanaman · tanggal`; bila kosong menampilkan teks `Belum ada penanaman aktif`.
7. [ ] Semua angka memakai format `formatKg`/`formatDate` dari plan 03 (contoh `1.234,5 kg`).
8. [ ] Pada 375 px keempat kartu tersusun satu kolom dan chart tidak meluber keluar kontainer.
9. [ ] Menambah satu baris panen lewat SQL membuat KPI `Panen bulan ini` dan total chart naik setelah halaman dimuat ulang.

## Log
- base: a4b337314c33dae1c612c2e15c8361476932722a
- build: done -> LE-PLAN/05-ringkasan-kpi/reports/01-builder-r0.md
- review 1: PASS, 0 blocking -> LE-PLAN/05-ringkasan-kpi/reports/02-reviewer-r1.md
- verify r1: ok -> reports/02-verify-r1.md
- done
