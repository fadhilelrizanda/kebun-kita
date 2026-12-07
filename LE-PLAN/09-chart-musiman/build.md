---
id: 9
title: 'Halaman Musim: area bertumpuk per tanaman + curah hujan'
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
1. [ ] `/musim` merender `<svg>` dengan enam lapisan area (satu per tanaman) dan 12 titik per lapisan, urutan tumpukan tetap sama dengan urutan legenda.
2. [ ] Warna setiap lapisan sama dengan `crops.color`; area memakai opasitas 0,75 dan border atas 1,5 px warna penuh.
3. [ ] Garis curah hujan memakai `--sky`, berada pada sumbu kanan berlabel `Curah hujan (mm)` dengan nilai maksimum 400, dan setiap titiknya punya `<title>` berisi `${bulan}: ${mm} mm`.
4. [ ] Sumbu kiri berlabel `Panen (kg)` dan mencakup nilai bulan terbesar dibulatkan ke atas.
5. [ ] Legenda menampilkan enam tanaman dengan nama dan titik warna; mengklik satu tanaman menyembunyikan lapisannya dari chart dan menandai legenda `aria-pressed="false"`.
6. [ ] Tabel di bawah chart memuat 12 baris `${bulan} · ${total kg} · ${mm} mm`, angkanya sama dengan `getSeasonData()`.
7. [ ] Ringkasan total kg sama dengan jumlah seluruh `series[].values` dan total mm sama dengan jumlah `rainfall`.
8. [ ] Bulan terbasah (Desember, 297 mm) diberi penanda teks `Bulan terbasah`.
9. [ ] Chart terbaca di mode gelap dan pada 375 px tanpa scroll horizontal halaman (label bulan tiap dua).
10. [ ] Tanpa panen sama sekali: chart menampilkan garis nol dan pesan `Belum ada panen tercatat`, tabel tetap dirender.

## Context
- `getSeasonData()` (plan 03) memberi `crops`, `months`, `series`, `rainfall`.
- Token dan shell plan 04; DESIGN.md.
- Brief bagian 2 fitur 6 dan bagian 6 (curah hujan 384…297).
- Plan 05 `scale.ts` bisa dipakai ulang bila bentuknya cocok; jangan menyalin logika yang sama dua kali.

## Design
- `src/app/(dashboard)/musim/page.tsx` Server Component.
- `src/components/charts/SeasonChart.tsx` (client hanya karena legenda interaktif; data berasal dari server). `viewBox 0 0 960 420`; area: untuk setiap bulan hitung batas atas kumulatif, path `M x0 yTop0 L ... L xN yBottomN ... Z` per lapisan.
- `src/components/charts/stack.ts` murni: `stackSeries(series: {values:number[]}[]): number[][]` (nilai kumulatif per titik), `areaPath(upper:number[], lower:number[], x:(i:number)=>number, y:(v:number)=>number): string`, `niceMax(values:number[]): number`. Diuji unit: jumlah lapisan = jumlah seri, setiap titik kumulatif monoton, path diawali `M` dan diakhiri `Z`, `niceMax([0,0]) === 1`.
- `SeasonLegend` menyalakan/mematikan lapisan; `SeasonTable` server-rendered dari data yang sama.
- Batas tes: `stack.ts` diuji unit; angka tabel dan ringkasan memakai fungsi plan 03 sehingga tidak diuji ulang di UI.

## Steps
1. **Stack** — Files: `src/components/charts/stack.ts`, tes. Test first: kasus di atas. Done when: tes lulus.
2. **Chart** — Files: `SeasonChart.tsx`, CSS module. Change: enam area, garis hujan, sumbu, tooltip. Done when: `/musim` punya enam lapisan.
3. **Legenda interaktif** — Files: `SeasonLegend.tsx`. Change: toggle, `aria-pressed`. Done when: klik menyembunyikan lapisan.
4. **Tabel dan ringkasan** — Files: `SeasonTable.tsx`, `SeasonSummary.tsx`. Change: 12 baris, total. Done when: angka cocok.
5. **Responsif dan tema** — Files: CSS module. Change: label tiap dua bulan < 520 px, warna gelap. Done when: probe 375 px.

## Files
**May touch:** `src/app/(dashboard)/musim/**`, `src/components/charts/SeasonChart.tsx`, `SeasonLegend.tsx`, `SeasonTable.tsx`, `SeasonSummary.tsx`, `stack.ts`, `stack.test.ts`

**Must not touch:** `src/lib/queries.ts`, `src/lib/harvest.ts`, `src/db/**`, `src/styles/tokens.css`, `src/components/charts/HarvestChart.tsx`, `LE-PLAN/**`, `GLOSSARY.md`, `docs/adr/**`

## Edge cases
- Semua nol: `niceMax` mengembalikan 1, area datar, pesan kosong.
- Satu tanaman tanpa panen: lapisan nol tetap ada di legenda tetapi tidak menggambar area; legenda tetap bisa menyalakannya.
- Semua lapisan dimatikan: chart kosong dengan pesan `Semua tanaman disembunyikan` di tengah, sumbu tetap.
- Nilai sangat besar pada satu bulan: `niceMax` membulatkan ke kelipatan 50 berikutnya.
- Hujan 0 mm: garis menyentuh dasar, tidak menghilang.
- Legenda diklik saat keyboard fokus: Space menukar state juga, bukan hanya klik mouse.

## Decisions
- Area bertumpuk (pilihan User) karena paling menggambarkan musim; garis hujan di sumbu kanan dengan warna berbeda.
- Sanitasi visual: lapisan memakai warna tanaman dari database, bukan palet baru, agar konsisten dengan peta dan kalender.
- Legenda interaktif di klien, chart tetap di server untuk data; hanya opasitas lapisan yang diatur klien.
- Tabel pendamping wajib karena area bertumpuk sulit dibaca angkanya.

## Risks
- Area bertumpuk enam lapisan dengan warna hijau berdekatan → urutan tetap (Kangkung, Bayam, Cabai, Tomat, Terong, Serai) dan border atas 1,5 px.
- Legenda klien dan chart server tidak sinkron → satu komponen klien memegang state dan merender kedua bagian, atau `data-hidden` di SVG induk.
- Path `Z` salah arah → tes `stack.ts` memeriksa string path, bukan tampilan.

## Verify
Keempat perintah exit 0. Reviewer mencocokkan total, warna lapisan, dan perilaku legenda.
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Done
Semua kriteria terpenuhi, verify exit 0, chart musiman akurat, terbaca, dan interaktif di kedua tema.

## Design contract
**Mode impeccable: Operate.** Token plan 04 (`LE-PLAN/04-rangka-ui-token/DESIGN.md`); baca `vendor/impeccable/reference/craft-floor.md` sebelum menyentuh UI.

Chart: latar `--surface` radius 18 padding 24; grid 1 px `--border` 0,4; label sumbu 11 px `--muted` `tabular-nums`; judul sumbu 12 px 600; area opasitas 0,75 + border atas 1,5 px; garis hujan `--sky` 2 px dengan titik 2,5 px; label `Bulan terbasah` 11 px `--sky`; legenda tombol radius 999 tinggi 32 border `--border`, aktif `--leaf` teks `--cream`, nonaktif `--muted` garis putus.

Bar: kontras ≥ 4,5:1, fokus terlihat, legenda punya `aria-pressed`, tanpa overflow 375/768/1440, enam lapisan dibedakan warna DAN border, bukan warna saja. Karena verify repo tanpa techgate, reviewer memeriksa DOM dan lebar langsung.
