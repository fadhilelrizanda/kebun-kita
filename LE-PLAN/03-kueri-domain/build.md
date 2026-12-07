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

## Context
- Skema dan seed plan 01; status petak sudah diturunkan saat seed.
- `GLOSSARY.md`: Panen = satu baris kg; Penanaman aktif = `expected_harvest_at >= hari ini`; Musim = panen per tanaman per bulan + hujan.
- Format tanggal ISO `YYYY-MM-DD`; bulan `YYYY-MM`.
- `format.ts` dipakai juga oleh chart dan KPI di plan 05–09, jadi bentuknya ditetapkan di sini: `formatKg(n): string` (satu desimal, pemisah koma, akhiran ` kg`), `formatDate(iso): string` (`7 Des 2026`), `formatMonth('2026-12'): string` (`Des`), `formatMonthLong('2026-12')` (`Desember 2026`).

## Design
- Tipe (semua `readonly` di permukaan):
  `Kpi = { activePlots:number; growingCrops:number; monthKg:number; members:number }`;
  `PlotOnMap = { id:number; code:string; row:string; col:number; sizeM2:number; status:'growing'|'ready'|'empty'; memberName:string|null; cropNames:string[]; expectedHarvestAt:string|null }`;
  `CalendarRow = { plantingId:number; plotCode:string; cropName:string; cropColor:string; plantedAt:string; expectedHarvestAt:string }`;
  `MonthlyHarvest = { month:string; kg:number }`;
  `SeasonData = { crops:{id:number;name:string;color:string}[]; months:string[]; series:{cropId:number; values:number[]}[]; rainfall:number[] }`;
  `NextHarvest = { plotCode:string; cropName:string; cropColor:string; expectedHarvestAt:string }`.
- `validateHarvest(input: unknown): {ok:true; value:{plotId:number;cropId:number;kg:number;harvestedAt:string}} | {ok:false; errors:Record<string,string>}` — kunci error `plotId|cropId|kg|harvestedAt`.
- `createHarvest(input: unknown): {ok:true; id:number} | {ok:false; errors:Record<string,string>}` memakai `validateHarvest` lalu `INSERT`.
- Tes memakai `better-sqlite3(':memory:')` + `migrate` + `seed` lewat helper `src/lib/test-db.ts` (`export function testDb(): Database`). Batas tes: fungsi publik saja, tidak memeriksa SQL string.
- "Hari ini" dihitung dari satu helper `todayIso()` di `src/lib/today.ts` supaya tes bisa memakai `vi.setSystemTime`.

## Steps
1. **Format** — Files: `src/lib/format.ts`, `src/lib/format.test.ts`. Test first: `1234.5 -> '1.234,5 kg'` (pemisah ribuan titik, desimal koma), `'2026-12-07' -> '7 Des 2026'`, `'2026-01' -> 'Jan'`. Done when: tes lulus.
2. **Helper tes dan KPI** — Files: `src/lib/test-db.ts`, `src/lib/today.ts`, `src/lib/queries.ts` (`getKpi`), `src/lib/queries.test.ts`. Test first: bandingkan `getKpi` dengan SQL agregat langsung. Done when: tes lulus.
3. **Peta dan kalender** — Files: `src/lib/queries.ts`, tes. Test first: 24 petak, status cocok dengan penanaman, 20 baris kalender terurut. Done when: tes lulus.
4. **Seri bulanan dan musim** — Files: `src/lib/queries.ts`, tes. Test first: 12 bulan, total cocok, panjang setiap `values` 12, `rainfall` sama dengan tabel. Done when: tes lulus.
5. **Validasi dan insert panen** — Files: `src/lib/harvest.ts`, `src/lib/harvest.test.ts`. Test first: satu tes per aturan tolak dan satu jalur sukses yang menaikkan total bulan. Done when: tes lulus.

## Files
**May touch:** `src/lib/format.ts`, `src/lib/queries.ts`, `src/lib/harvest.ts`, `src/lib/today.ts`, `src/lib/test-db.ts`, `src/lib/*.test.ts`

**Must not touch:** `src/db/migrations/**`, `scripts/seed.ts`, `src/app/**`, `LE-PLAN/**`, `GLOSSARY.md`, `docs/adr/**`

## Edge cases
- Bulan tanpa panen: `getMonthlyHarvests` tetap mengembalikan 12 titik dengan kg 0 (bukan bulan yang hilang).
- Tanaman yang tidak punya panen di 12 bulan: tetap muncul di `crops` dengan deret nol, agar legenda stabil.
- Petak kosong: `memberName` dan `expectedHarvestAt` `null`, `cropNames` array kosong.
- Dua panen di hari yang sama: keduanya dijumlahkan, bukan saling menimpa.
- kg `'2,5'` (koma): ditolak dengan pesan format, bukan ditebak.
- Tanggal `2026-02-30`: ditolak sebagai tanggal tidak valid.
- Database kosong (seed belum jalan): semua fungsi mengembalikan bentuk kosong yang valid, tidak melempar.

## Decisions
- Agregasi di SQL, bukan di JavaScript, supaya tetap benar saat data bertambah.
- Satu `SeasonData` melayani chart Ringkasan mini maupun halaman Musim, agar angka tidak bercabang dua.
- Validasi di lapisan domain (bukan hanya atribut HTML) sehingga tes dan Server Action memakai aturan yang sama.
- Format angka Indonesia (koma desimal, titik ribuan) karena bahasa UI Indonesia.

## Risks
- Perbedaan zona waktu antara server dan `todayIso()` → semua tanggal dibuat dari komponen UTC pada satu helper.
- `getKpi().monthKg` dihitung dari tanggal lokal bisa meleset di pergantian bulan → tes memakai `vi.setSystemTime`.
- Deret tanaman dan bulan salah urut → diurutkan eksplisit di SQL, bukan mengandalkan urutan sisip.

## Verify
Keempat perintah exit 0; tes baru harus menambah cakupan agregasi dan validasi.
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Done
Semua kriteria terpenuhi, verify exit 0, tidak ada halaman UI yang berubah.
