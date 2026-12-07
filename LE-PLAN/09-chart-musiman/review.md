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

## How to check
1. Hitung path area = 6 dan titik per lapisan 12; urutan sama dengan legenda.
2. Bandingkan `fill` lapisan dengan `crops.color` dan cek border atas 1,5 px.
3. Cari garis `--sky`, label `Curah hujan (mm)` di kanan, maksimum 400, dan 12 `<title>` `mm`.
4. Cari label `Panen (kg)` di kiri dan maksimum ≥ nilai terbesar.
5. Klik satu tanaman; lapisan hilang dan tombol `aria-pressed="false"`.
6. Hitung tabel 12 baris dan bandingkan total kg/mm dengan `getSeasonData`.
7. Jumlahkan `series[].values` = ringkasan total; jumlah `rainfall` = ringkasan mm.
8. Cari teks `Bulan terbasah` pada Desember.
9. 375 px tanpa scroll horizontal; label bulan tiap dua. Tema gelap: lapisan kontras.
10. Kosongkan `harvests`; chart datar, pesan kosong, tabel tetap.

## Standards
GLOSSARY: Musim, Panen, Curah hujan. Kualitas: `stack.ts` murni dan teruji. Aksesibilitas: legenda `aria-pressed`, `<title>` per titik.

## Spec
**What must exist:**
- Enam area bertumpuk, garis hujan sumbu kanan, legenda interaktif, tabel 12 baris, ringkasan.

**What must not:**
- Chart Ringkasan (`HarvestChart`) diubah.
- Ekspor gambar/CSV.
- Palet tanaman baru.

**Regression surface:** `HarvestChart` plan 05 dan `getSeasonData` tidak berubah.

## Probes
- Matikan semua tanaman → pesan `Semua tanaman disembunyikan`, sumbu tetap.
- Satu tanaman nol → legenda tetap ada, area tidak menggambar.
- Sisipkan panen besar → `niceMax` membulatkan ke kelipatan 50.
- Keyboard Space pada legenda menukar state.

## Read first
- `src/components/charts/stack.ts` — kumulatif dan path
- `src/components/charts/SeasonChart.tsx` — sumbu ganda dan urutan lapisan
- `src/app/(dashboard)/musim/page.tsx` — sumber data dan tabel

## Severity
P0: total tidak cocok, kurang dari enam lapisan, halaman error. P1: legenda tidak menyembunyikan, overflow 375 px. P2: label, tooltip.

## Verify
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Design check
- Halaman `/musim` 1440 dan 375, terang dan gelap, dengan legenda penuh dan sebagian dimatikan.
- `craft-floor.md`: kontras label sumbu, fokus legenda, tanpa overflow.
- `critique.md`: keterbacaan area bertumpuk, garis hujan tidak menenggelamkan area.
- Reviewer boleh mengambil screenshot ke `mktemp -d`.
