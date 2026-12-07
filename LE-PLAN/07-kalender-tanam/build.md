---
id: 7
title: 'Halaman Kalender tanam: Gantt per petak'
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
1. [ ] `/kalender` merender `<svg>` dengan satu baris berlabel kode petak untuk setiap petak yang punya penanaman aktif (20 baris dari seed), diurutkan kode A1..F4.
2. [ ] Setiap batang memiliki `data-crop` berisi nama tanaman dan warna isi sama dengan `crops.color` dari `getCalendarRows()`.
3. [ ] Ada sumbu waktu minimal 12 label minggu beserta tanggal awal minggu, dan satu garis vertikal `Hari ini` berwarna terakota.
4. [ ] Tooltip setiap batang memuat `<nama tanaman> · <tanggal tanam>–<tanggal panen> · <n> hari lagi` (atau `siap panen` bila ≤ 0 hari).
5. [ ] Legenda menampilkan enam tanaman dengan warna dan jumlah penanaman aktifnya.
6. [ ] Ringkasan di atas kalender menyebut jumlah penanaman aktif dan jumlah yang panen dalam 14 hari, cocok dengan `getCalendarRows()`.
7. [ ] Batang yang seluruhnya di masa lalu tetap tampil di tepi kiri dengan ujung terpotong, tidak hilang.
8. [ ] Pada 375 px kalender menggulir horizontal hanya di dalam kontainernya, halaman tidak melebar; baris kode tetap menempel di kiri.
9. [ ] Warna batang tetap terbaca di mode gelap (opasitas isi dinaikkan).

## Context
- `getCalendarRows()` dan `formatDate`/`formatKg` (plan 03); token plan 04.
- `GLOSSARY.md`: Penanaman aktif = `expected_harvest_at >= hari ini`; Kalender tanam = Gantt per petak.
- Brief bagian 2 fitur 4 dan bagian 4 (kalender di sidebar).

## Design
- `src/app/(dashboard)/kalender/page.tsx` Server Component, `force-dynamic`.
- `src/components/calendar/PlantingCalendar.tsx`: SVG `viewBox 0 0 1000 <48 + rows*44>`. Kolom kiri 120 px untuk kode petak; area waktu 880 px untuk 84 hari (12 minggu). `x(date) = left + (date - start) / 84 * width`. Baris tinggi 32, jarak 12.
- `src/components/calendar/timeline.ts` murni: `weekTicks(startIso, weeks=12): {iso:string; x:number; label:string}[]`, `barRect(plantedAt, harvestAt, startIso, size): {x:number; width:number; clippedLeft:boolean; clippedRight:boolean}`. Diuji unit: batang penuh, batang mulai sebelum jendela, batang berakhir sesudah jendela, batang nol-lebar minimum 4 px.
- Rentang: mulai Senin minggu berjalan −4 minggu, 12 minggu total, sehingga penanaman 110 hari lalu sebagian besar terlihat di tepi kiri.
- Warna batang: `crop.color` dengan opasitas 0,7 terang / 0,55 gelap + border 1 px warna penuh.
- Legenda dan ringkasan komponen terpisah.
- Batas tes: `timeline.ts` diuji unit; markup diperiksa lewat DOM.

## Steps
1. **Timeline** — Files: `src/components/calendar/timeline.ts`, tes. Test first: empat kasus `barRect` + 12 `weekTicks` berjarak tetap. Done when: tes lulus.
2. **SVG kalender** — Files: `PlantingCalendar.tsx`, CSS module. Change: sumbu, garis hari ini, batang, label, tooltip. Done when: `/kalender` punya 20 baris.
3. **Legenda dan ringkasan** — Files: `CalendarLegend.tsx`, `CalendarSummary.tsx`. Change: enam tanaman + hitungan, ringkasan 14 hari. Done when: angka cocok dengan data.
4. **Responsif dan tema** — Files: CSS module. Change: kontainer `overflow-x:auto`, kolom kode `position: sticky; left:0`, warna gelap. Done when: probe 375 px halaman tidak melebar.

## Files
**May touch:** `src/app/(dashboard)/kalender/**`, `src/components/calendar/**`

**Must not touch:** `src/lib/queries.ts`, `src/lib/harvest.ts`, `src/db/**`, `src/styles/tokens.css`, `src/components/plotmap/**`, `LE-PLAN/**`, `GLOSSARY.md`, `docs/adr/**`

## Edge cases
- Tidak ada penanaman aktif: `EmptyState` `Belum ada penanaman aktif` dan kalender tidak dirender.
- Dua penanaman di petak yang sama: dua batang pada baris yang sama, ditumpuk setengah tinggi agar tidak saling menimpa.
- Penanaman dimulai dan berakhir di luar jendela 12 minggu: satu batang penuh selebar jendela.
- Tanggal panen sebelum tanggal tanam (data rusak): batang lebar minimum 4 px dan `title` tetap menunjukkan kedua tanggal.
- Minggu yang melintasi pergantian tahun: label minggu tetap urut, bukan 52 → 1.
- Cetak atau tema gelap: garis hari ini tetap kontras.

## Decisions
- Jendela tetap 12 minggu (tidak ada zoom) supaya satu layar cukup dan tidak perlu kontrol tambahan.
- 12 label minggu, bukan 84 label hari, agar terbaca di 375 px.
- Penanaman aktif saja; penanaman lampau yang sudah panen tidak masuk kalender (sesuai Glossary).
- Kalender digulir di dalam kontainernya, bukan diskalakan, agar label tetap terbaca di ponsel.

## Risks
- Lebar jendela dan jumlah baris membuat SVG tinggi > 1000 px → kontainer `max-height` dengan scroll vertikal di desktop.
- Sticky kolom kode di dalam tabel SVG tidak didukung → implementasi sebagai `<g>` yang ditranslasikan dengan posisi scroll, atau alternatif tabel HTML+SVG per baris. Putuskan saat build; kriteria hanya menuntut label kode terlihat di 375 px.
- Zona waktu menggeser garis hari ini → `todayIso()` dari plan 03.

## Verify
Keempat perintah exit 0. Reviewer mencocokkan 20 baris, warna, dan label minggu dengan data.
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Done
Semua kriteria terpenuhi, verify exit 0, kalender terbaca di kedua tema dan 375 px.

## Design contract
**Mode impeccable: Operate.** Token plan 04 (`LE-PLAN/04-rangka-ui-token/DESIGN.md`); baca `vendor/impeccable/reference/craft-floor.md` sebelum menyentuh UI.

Kalender: latar `--surface` radius 18; grid mingguan garis 1 px `--border` opasitas 0,5; label minggu 11 px `--muted` `tabular-nums`; kode petak 13 px 700 `--ink`; batang radius 8, isi warna tanaman 0,7, border 1 px warna penuh, label tanaman 11 px `--ink` dengan latar `--surface` 0,75; garis hari ini 2 px `--terracotta` dengan label `Hari ini` 11 px.

Bar: kontras label batang ≥ 4,5:1 di kedua tema, fokus terlihat, tanpa overflow halaman di 375 px, legenda tidak hanya warna. Karena verify repo tanpa techgate, reviewer memeriksa DOM dan lebar langsung.
