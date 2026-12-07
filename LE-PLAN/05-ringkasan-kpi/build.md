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

## Context
- `getKpi`, `getMonthlyHarvests`, `getPlotMap`, `getNextHarvests`, `formatKg`, `formatDate` di `src/lib/queries.ts`/`format.ts` (plan 03).
- Shell, token, `Card`, `StatTile`, `EmptyState` (plan 04).
- Brief bagian 4, wireframe Ringkasan: KPI satu baris, chart lebar + mini peta di kanan.
- DESIGN.md plan 04: warna peran; pucuk untuk area panen, langit untuk garis hujan, terakota untuk angka siap panen.

## Design
- `src/app/(dashboard)/page.tsx` Server Component, `export const dynamic = 'force-dynamic'`, memanggil kueri di server dan meneruskan data ke komponen presentasi murni. Tidak ada fetch di klien.
- `HarvestChart({ data, rainfall })` di `src/components/charts/HarvestChart.tsx`: SVG 100% lebar, `viewBox 0 0 720 280`, skala Y kiri kg (maks = max(data, 1) dibulatkan ke atas), sumbu kanan mm (maks 400), area dengan gradien pucuk→transparan, garis langit 2 px, grid horizontal 4 baris, label bulan di bawah, tooltip native `<title>`. Ditulis dengan fungsi pembantu `scaleX/scaleY` murni di `src/components/charts/scale.ts` dan diuji unit (12 titik masuk, 12 koordinat keluar, monoton).
- `MiniPlotMap({ plots })`: SVG 6×4, 24 `<a>` bersarang di dalam SVG (`<a href>` di SVG didukung) atau `<g role="link" tabindex>` dengan handler; pilih `<a>` agar bekerja tanpa JS.
- `NextHarvestList`: `<ul>` dengan warna tanaman sebagai titik 8 px dan tanggal.
- Batas tes: `scale.ts` diuji unit; data yang tampil diuji lewat `getKpi`/`getMonthlyHarvests` (plan 03) sehingga halaman hanya menyalin angka. Ditambah satu tes render string? Tidak — tanpa jsdom, cukup probe manual; jangan bikin tes rapuh yang mengunci markup.

## Steps
1. **Skala chart** — Files: `src/components/charts/scale.ts`, `scale.test.ts`. Test first: 12 nilai → 12 koordinat x berjarak sama, y maks di atas dan nol di bawah. Done when: tes lulus.
2. **Chart** — Files: `src/components/charts/HarvestChart.tsx`, `.module.css`. Change: seperti Design. Done when: `/` menampilkan chart dengan 12 titik.
3. **KPI dan daftar panen** — Files: `src/app/(dashboard)/page.tsx`, `src/components/StatTile.tsx`, `NextHarvestList.tsx`. Change: empat kartu dari `getKpi()`, daftar 5 terdekat, empty state. Done when: angka sama dengan SQL langsung.
4. **Mini peta** — Files: `src/components/MiniPlotMap.tsx`. Change: 6×4 sel, warna status, tautan ke `/peta?plot=`. Done when: 24 tautan ada di DOM dengan kode benar.
5. **Responsif dan tema** — Files: CSS module. Change: grid 4→2→1 kolom, chart turun ke bawah mini peta di < 1024. Done when: probe 375 px tanpa overflow.

## Files
**May touch:** `src/app/(dashboard)/page.tsx`, `src/components/StatTile.tsx`, `src/components/NextHarvestList.tsx`, `src/components/MiniPlotMap.tsx`, `src/components/charts/**`

**Must not touch:** `src/lib/queries.ts`, `src/lib/harvest.ts`, `src/db/**`, `src/styles/tokens.css`, `LE-PLAN/**`, `GLOSSARY.md`, `docs/adr/**`

## Edge cases
- Belum ada panen sama sekali: chart menampilkan garis datar nol dengan pesan `Belum ada panen tercatat` di bawah judul, KPI menampilkan `0 kg`.
- Semua nilai nol: skala Y memakai 1 sebagai maksimum agar tidak bagi nol.
- Nama tanaman/petak panjang: dipotong dengan elipsis dan `title` penuh.
- Angka besar (mis. 12.345,6 kg): muat di kartu 375 px karena tipe 22 px dan tabular.
- Bulan berjalan tanpa panen: titik nol tetap dirender, bukan celah.
- Curah hujan 0 untuk satu bulan: garis turun ke dasar, tidak menghilang.

## Decisions
- Chart ditulis tangan dengan SVG (bukan Recharts) karena brief mewajibkan SVG/kode sendiri dan agar bundle kecil.
- Tooltip memakai `<title>` native: dapat diakses keyboard dan tanpa JS.
- Mini peta memakai tautan `<a>` di dalam SVG sehingga klik bekerja tanpa JavaScript.

## Risks
- Sumbu ganda membingungkan → warna garis langit dan label `Curah hujan (mm)` eksplisit di legenda.
- Teks label bulan bertumpuk di 375 px → tampilkan setiap bulan kedua di bawah 520 px.
- Server Component mengimpor modul klien → chart harus tetap Server Component; jangan pakai `useState`.

## Verify
Keempat perintah exit 0. Angka diverifikasi reviewer dengan membandingkan DOM dan hasil SQL.
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Done
Semua kriteria terpenuhi, verify exit 0, Ringkasan menampilkan data nyata dari seed.

## Design contract
**Mode impeccable: Operate.** Token sama dengan plan 04 (`LE-PLAN/04-rangka-ui-token/DESIGN.md`); baca `vendor/impeccable/reference/craft-floor.md` sebelum menyentuh UI.

Aturan khusus halaman ini: area panen `--shoot` dengan opasitas gradien 0,35→0; garis hujan `--sky` 2 px putus-putus 4 3; angka KPI 30 px berat 800 `tabular-nums`; label kartu 12 px huruf besar 0,06em `--muted`; kartu radius 18, border 1 px `--border`, latar `--surface`, tanpa shadow di luar hover.

Bar: kontras ≥ 4,5:1, fokus terlihat, 12 titik chart, tanpa overflow di 375/768/1440, status tidak hanya warna. `verify` repo tidak memuat techgate; reviewer memeriksa langsung.
