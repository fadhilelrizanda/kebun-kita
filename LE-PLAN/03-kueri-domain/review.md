---
id: 3
title: 'Lapisan kueri domain dan validasi form panen'
verify:
  - 'npm run lint'
  - 'npm run typecheck'
  - 'npm run test'
  - 'npm run build'
---

## Goal
Ada satu lapisan fungsi TypeScript bertipe yang mengubah isi database menjadi semua angka yang dibutuhkan UI: KPI Ringkasan, data peta petak, baris kalender tanam, seri panen 12 bulan, matriks musiman tanaman × bulan beserta curah hujan, dan daftar panen terdekat. Validasi input panen juga hidup di sini sehingga form dan tes memakai aturan yang sama.

## Scope
- In: `src/lib/queries.ts` beserta tipe `Kpi`, `PlotOnMap`, `CalendarRow`, `MonthlyHarvest`, `SeasonRow`, `NextHarvest`.
- In: `src/lib/harvest.ts`: `validateHarvest(input)` dan `createHarvest(input)`.
- In: Tes unit untuk agregasi dan validasi memakai database `:memory:` yang di-seed.
- In: `src/lib/format.ts` untuk format angka kg, tanggal Indonesia, dan label bulan.
- Out: Komponen UI dan halaman.
- Out: Menulis panen lewat form (plan 08 hanya memanggil fungsi di sini).
- Out: Cache atau revalidasi Next.

## Acceptance criteria
1. [ ] `getKpi()` mengembalikan `{activePlots, growingCrops, monthKg, members}` yang cocok dengan hitungan SQL langsung pada database yang sama.
2. [ ] `activePlots` menghitung petak dengan `status != 'empty'`; `growingCrops` menghitung penanaman aktif; `monthKg` menjumlah `harvests.kg` bulan kalender berjalan; `members` menghitung baris `members`.
3. [ ] `getPlotMap()` mengembalikan tepat 24 `PlotOnMap` dengan `code`, `row`, `col`, `status`, `memberName|null`, `cropNames`, dan `expectedHarvestAt|null`.
4. [ ] `getCalendarRows()` mengembalikan 20 penanaman aktif dengan `plotCode`, `cropName`, `cropColor`, `plantedAt`, `expectedHarvestAt`, diurutkan tanggal tanam.
5. [ ] `getMonthlyHarvests()` mengembalikan 12 titik bulan berurutan berakhir bulan berjalan, masing-masing `{month:'YYYY-MM', kg}`; jumlah seluruh `kg` sama dengan `SELECT SUM(kg)`.
6. [ ] `getSeasonData()` mengembalikan `{crops:[{id,name,color}], months:[...12], series:[{cropId, values:number[12]}], rainfall:number[12]}`; jumlah semua `values` sama dengan `getMonthlyHarvests()` dan `rainfall` sama dengan tabel.
7. [ ] `getNextHarvests(5)` mengembalikan maksimal 5 penanaman aktif terdekat menurut `expected_harvest_at`.
8. [ ] `validateHarvest` menolak kg ≤ 0, kg > 100, tanggal masa depan, petak tak dikenal, tanaman tak dikenal, dan tanggal bukan `YYYY-MM-DD`, masing-masing dengan pesan Indonesia; menerima input valid.
9. [ ] `createHarvest` menyisipkan satu baris dan mengembalikan id; memanggil `getMonthlyHarvests` sesudahnya menaikkan kg bulan itu sebesar nilai yang disisipkan.
10. [ ] Semua fungsi di atas teruji di `src/lib/queries.test.ts` dan `src/lib/harvest.test.ts`.

## How to check
1. Baca `src/lib/queries.ts` `getKpi`; jalankan tes yang membandingkan dengan SQL agregat langsung di `:memory:` yang di-seed.
2. Baca definisi `activePlots`, `growingCrops`, `monthKg`, `members` di kode dan tes; bandingkan dengan SQL `select count(*) from plots where status!='empty'`, penanaman aktif, `sum(kg)` bulan berjalan, `count(*) from members`.
3. Tes `getPlotMap` memeriksa 24 elemen, kode unik, `memberName`/`expectedHarvestAt` null untuk petak kosong.
4. Tes `getCalendarRows` memeriksa 20 baris terurut `plantedAt`.
5. Tes `getMonthlyHarvests` memeriksa 12 titik, bulan berurutan, total = `SUM(kg)`, termasuk bulan nol.
6. Tes `getSeasonData` memeriksa panjang `values` 12, jumlah total = total bulanan, `rainfall` = tabel, enam tanaman termasuk yang nol.
7. Tes `getNextHarvests(5)` memeriksa ≤ 5 dan urutan tanggal.
8. Tes `validateHarvest` satu kasus per aturan tolak dan satu jalur sukses; pesan dalam bahasa Indonesia.
9. Tes `createHarvest` menyisipkan lalu `getMonthlyHarvests` naik sebesar kg (tanggal di bulan berjalan).
10. `npm run test` exit 0 dan file tes disebut di output (periksa `--reporter=verbose`).

## Standards
`GLOSSARY.md`: Panen, Penanaman aktif, Status petak, KPI. Kualitas: agregasi di SQL, tidak ada `any`, `formatKg` Indonesia. Keamanan: `createHarvest` memvalidasi petak/tanaman ada di DB, bukan hanya tipe.

## Spec
**What must exist:**
- Fungsi dan tipe persis di `## Design` build.md.
- `validateHarvest`/`createHarvest` simetris dengan form plan 08.
- Format Indonesia.

**What must not:**
- Komponen UI.
- Cache Next.
- Menulis SQL di luar `queries.ts`/`harvest.ts`.

**Regression surface:** `getPlotMap` dan `getCalendarRows` dipakai peta dan kalender; bentuknya dikunci di sini.

## Probes
- Seed database lalu sisipkan panen 1 kg hari ini secara manual; `getMonthlyHarvests` naik 1.
- Hapus semua `harvests`; `getSeasonData` tetap 6 seri × 12 nol, `rainfall` utuh.
- `validateHarvest({kg:'2,5'})` → error `kg`.
- `validateHarvest` dengan `harvestedAt` besok (`date +%F -d tomorrow`) → error.

## Read first
- `src/lib/queries.ts` — semua angka UI berasal di sini
- `src/lib/harvest.ts` — validasi menentukan perilaku form
- `src/lib/format.ts` — format dipakai semua chart

## Severity
P0: angka KPI/musim salah terhadap SQL, validasi menerima input tak valid. P1: bulan hilang dari deret, tanaman nol tidak muncul. P2: pesan error kurang jelas.

## Verify
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.
