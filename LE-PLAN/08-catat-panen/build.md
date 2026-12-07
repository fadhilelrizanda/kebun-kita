---
id: 8
title: 'Form catat panen yang langsung memperbarui chart'
verify:
  - 'npm run lint'
  - 'npm run typecheck'
  - 'npm run test'
  - 'npm run build'
---

## Goal
Halaman `/panen` punya form untuk mencatat panen (petak, tanaman, kg, tanggal) yang divalidasi di server, menyimpan ke database, dan membuat KPI serta chart panen bulan ini naik seketika; di bawahnya ada daftar panen terakhir.

## Scope
- In: Form dengan select petak, select tanaman, input kg, input tanggal.
- In: Server Action `recordHarvest` yang memanggil `createHarvest` dari plan 03 dan `revalidatePath('/')`, `/panen`, `/musim`.
- In: Pesan error per field dalam bahasa Indonesia dan pesan sukses.
- In: Tabel 15 panen terakhir.
- In: `getRecentHarvests(15)` di lapisan kueri.
- Out: Mengedit atau menghapus panen.
- Out: Unggah foto atau catatan bebas.
- Out: Impor CSV.

## Acceptance criteria
1. [ ] `/panen` merender form dengan field berlabel `Petak`, `Tanaman`, `Berat (kg)`, `Tanggal panen`; select petak berisi 24 kode, select tanaman berisi enam nama.
2. [ ] Menekan kirim dengan kg kosong, `0`, `-1`, `abc`, atau tanggal besok tidak menyimpan baris dan menampilkan pesan error pada field yang salah (contoh `Berat harus lebih dari 0`).
3. [ ] Menekan kirim dengan isian valid menyimpan satu baris `harvests`, menampilkan `Panen tercatat`.
4. [ ] Setelah simpan, `/` menampilkan KPI `Panen bulan ini` dan total chart naik sebesar kg yang dicatat (bila tanggal di bulan berjalan).
5. [ ] `/musim` (plan 09) menerima perubahan yang sama karena revalidasi menyertakan jalur itu.
6. [ ] Tabel `Panen terakhir` menampilkan 15 baris terbaru `petak · tanaman · kg · tanggal`, terbaru di atas.
7. [ ] Form tetap bisa dipakai dengan keyboard dan error ditautkan ke field lewat `aria-describedby`.
8. [ ] Setelah simpan form dikosongkan kecuali tanggal (tetap hari ini).
9. [ ] Form berfungsi di mode gelap dan pada 375 px (field satu kolom).

## Context
- `createHarvest` dan `validateHarvest` (plan 03) mengembalikan `{ok:false, errors:{plotId?|cropId?|kg?|harvestedAt?}}`.
- `getPlotMap()` dan daftar tanaman; token plan 04.
- Brief bagian 2 fitur 5: form (petak, tanaman, kg, tanggal) dan data langsung muncul di chart.
- `revalidatePath` dari `next/cache`.

## Design
- `src/app/(dashboard)/panen/page.tsx` Server Component: memuat daftar petak, tanaman, dan `getRecentHarvests(15)`; merender `<HarvestForm plots crops today>` (client) + tabel server.
- `src/app/(dashboard)/panen/actions.ts`: `'use server'`; `export async function recordHarvest(_prev: FormState, formData: FormData): Promise<FormState>`; `FormState = {ok:boolean; message?:string; errors?:Record<string,string>}`. Memanggil `createHarvest`, `revalidatePath('/', 'layout')` (cakupan semua), `redirect('/panen?status=ok')` atau kembalikan state.
- `HarvestForm` memakai `useActionState(recordHarvest, initial)`; field `name="plotId"`, `"cropId"`, `"kg"`, `"harvestedAt"` dengan `defaultValue` tanggal hari ini.
- `getRecentHarvests(limit)` ditambahkan di `src/lib/queries.ts` dengan tipe `RecentHarvest = {id, plotCode, cropName, cropColor, kg, harvestedAt}` — tes di `queries.test.ts`: urut terbaru, panjang ≤ limit.
- Batas tes: aturan validasi dan insert diuji di plan 03; plan ini menambah tes `getRecentHarvests` dan tidak menguji markup.

## Steps
1. **Kueri terbaru** — Files: `src/lib/queries.ts` (+tipe), `src/lib/queries.test.ts`. Test first: 15 terbaru terurut, limit dihormati. Done when: tes lulus.
2. **Aksi** — Files: `src/app/(dashboard)/panen/actions.ts`. Change: seperti Design. Done when: `npm run typecheck` lulus.
3. **Form** — Files: `HarvestForm.tsx`, CSS module, `panen/page.tsx`. Change: field, error, sukses, reset. Done when: probe POST menyimpan baris.
4. **Tabel** — Files: `RecentHarvestTable.tsx`. Change: 15 baris, titik warna tanaman. Done when: baris baru muncul paling atas.
5. **Responsif dan tema** — Files: CSS module. Change: 2 kolom → 1 kolom, warna dark. Done when: probe 375 px.

## Files
**May touch:** `src/app/(dashboard)/panen/**`, `src/components/harvest/**`, `src/lib/queries.ts` (hanya `getRecentHarvests` dan tipenya), `src/lib/queries.test.ts`

**Must not touch:** `src/lib/harvest.ts`, `src/db/**`, `src/styles/tokens.css`, `src/app/(dashboard)/page.tsx`, `LE-PLAN/**`, `GLOSSARY.md`, `docs/adr/**`

## Edge cases
- Dua pengiriman cepat (klik ganda): tombol `disabled` selama pending dan insert tetap dua baris terpisah — jumlah panen naik dua, tidak crash.
- Tanggal di masa lalu 12 bulan lebih: diterima selama bukan masa depan (plan 03 tidak membatasi bawah).
- Petak dan tanaman yang tidak cocok secara historis: diterima; kebun mencatat apa adanya.
- Sesi kedaluwarsa saat submit: middleware mengarahkan ke login, isian hilang — pesan menyebut untuk masuk lagi.
- Database terkunci: error ditangkap dan ditampilkan sebagai `Gagal menyimpan, coba lagi`.
- kg dengan koma `2,5`: pesan format; kg `2.5` diterima.

## Decisions
- Server Action dengan `useActionState`, bukan API route, agar tidak ada fetch klien dan validasi server tunggal.
- `redirect` ke `/panen?status=ok` supaya pesan sukses bertahan setelah muat ulang (pola PRG).
- Revalidasi seluruh layout karena Ringkasan, Musim, dan Kalender semuanya membaca data yang sama.
- Form tidak memilih tanaman menurut petak; data seed tidak menjamin riwayat tanaman per petak.

## Risks
- `useActionState` di React 19 + Next 15 → pastikan versi React 19.
- `redirect` di dalam try/catch menelan error → panggil di luar blok catch.
- Chart tidak berubah karena halaman di-cache → `force-dynamic` dan `revalidatePath`.

## Verify
Keempat perintah exit 0; `npm run test` mencakup tes `getRecentHarvests`.
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Done
Semua kriteria terpenuhi, verify exit 0, panen baru terlihat di Ringkasan, Kalender, dan Musim.

## Design contract
**Mode impeccable: Operate.** Token plan 04 (`LE-PLAN/04-rangka-ui-token/DESIGN.md`); baca `vendor/impeccable/reference/craft-floor.md` sebelum menyentuh UI.

Form: kartu `--surface` radius 18 padding 24; label 13 px 600 `--ink`; input tinggi 44 px radius 12 border 1 px `--border`, latar `--bg`, fokus ring 2 px `--sky`; error 13 px `--terracotta` dengan ikon; tombol utama `--leaf` teks `--cream` radius 12 tinggi 44 px, hover `#264B2F`; sukses banner latar `--shoot` 0,18 border `--shoot` teks `--leaf`.

Bar: kontras ≥ 4,5:1, fokus terlihat, target ≥ 44 px, error ditautkan ke field, tanpa overflow 375/768/1440. Karena verify repo tanpa techgate, reviewer memeriksa DOM dan lebar langsung.
