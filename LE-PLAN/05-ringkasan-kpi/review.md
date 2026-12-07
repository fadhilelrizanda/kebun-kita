---
id: 5
title: 'Halaman Ringkasan: KPI, chart panen 12 bulan, mini peta'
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

## How to check
1. Buka `/`; baca empat label dan bandingkan nilainya dengan `sqlite3 data/kebun.db` query KPI.
2. Hitung `<title>` di dalam SVG chart (12) dan label bulan; bandingkan dengan `getMonthlyHarvests`.
3. Cari elemen garis hujan (`stroke` = `--sky`) dan label sumbu kanan `mm`.
4. Periksa `role="img"` dan `aria-label` chart menyebut rentang bulan dan total.
5. Cari 24 tautan mini peta; klik satu dan pastikan URL `/peta?plot=<kode sel>`.
6. Baca daftar panen terdekat: ≤ 5 baris, format `petak · tanaman · tanggal`; uji database tanpa penanaman aktif → teks kosong.
7. Cari `formatKg`/`formatDate` dipakai; nilai `1.234,5 kg` dan `7 Des 2026`.
8. Set 375 px; empat kartu satu kolom, `document.documentElement.scrollWidth === 375`.
9. Sisipkan panen 2 kg lewat `sqlite3`, reload `/`; KPI bulan dan total chart naik 2.

## Standards
DESIGN.md plan 04 (token, tabular nums). Aksesibilitas: `role=img`, `aria-label`, `<title>`. Kualitas: chart SVG sendiri, Server Component tanpa fetch klien.

## Spec
**What must exist:**
- Empat KPI nyata, chart 12 bulan + hujan, mini peta 24 tautan, daftar ≤ 5.

**What must not:**
- Panel detail peta atau filter tanaman (plan 06).
- Chart per tanaman (plan 09).
- Recharts atau library chart.

**Regression surface:** Shell plan 04 dan middleware plan 02 tidak berubah.

## Probes
- Database tanpa panen: chart datar + pesan kosong; KPI 0 kg.
- Nilai ekstrem: sisipkan 9999 kg; skala masih muat dan label tidak bertumpuk.
- Resize 375 px saat chart hover: tooltip tidak keluar kontainer.

## Read first
- `src/components/charts/HarvestChart.tsx` — skala ganda paling mudah salah
- `src/app/(dashboard)/page.tsx` — pemetaan data ke kartu
- `src/components/MiniPlotMap.tsx` — tautan 24 sel

## Severity
P0: angka tidak cocok dengan database, chart tanpa 12 titik, halaman error. P1: sumbu ganda tanpa label, overflow 375 px. P2: tipografi/tooltip.

## Verify
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Design check
- Halaman `/` pada 1440 dan 375, terang dan gelap.
- Checklist `vendor/impeccable/reference/craft-floor.md`: kontras, fokus, target sentuh, overflow.
- `vendor/impeccable/reference/critique.md`: hierarki KPI → chart → peta, kepadatan, konsistensi token dengan DESIGN.md plan 04.
- Tidak ada screenshot otomatis; reviewer mengambil ke `mktemp -d`.
