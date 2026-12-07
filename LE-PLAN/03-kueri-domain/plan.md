---
id: 3
title: 'Lapisan kueri domain dan validasi form panen'
kind: backend
status: todo
depends: [1]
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

## Log
