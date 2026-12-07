---
id: 8
title: 'Form catat panen yang langsung memperbarui chart'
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
1. [x] `/panen` merender form dengan field berlabel `Petak`, `Tanaman`, `Berat (kg)`, `Tanggal panen`; select petak berisi 24 kode, select tanaman berisi enam nama.
2. [x] Menekan kirim dengan kg kosong, `0`, `-1`, `abc`, atau tanggal besok tidak menyimpan baris dan menampilkan pesan error pada field yang salah (contoh `Berat harus lebih dari 0`).
3. [x] Menekan kirim dengan isian valid menyimpan satu baris `harvests`, menampilkan `Panen tercatat`.
4. [x] Setelah simpan, `/` menampilkan KPI `Panen bulan ini` dan total chart naik sebesar kg yang dicatat (bila tanggal di bulan berjalan).
5. [x] `/musim` (plan 09) menerima perubahan yang sama karena revalidasi menyertakan jalur itu.
6. [x] Tabel `Panen terakhir` menampilkan 15 baris terbaru `petak · tanaman · kg · tanggal`, terbaru di atas.
7. [x] Form tetap bisa dipakai dengan keyboard dan error ditautkan ke field lewat `aria-describedby`.
8. [x] Setelah simpan form dikosongkan kecuali tanggal (tetap hari ini).
9. [x] Form berfungsi di mode gelap dan pada 375 px (field satu kolom).

## Log
- base: c653d46dc5942cc4230e7280fa039f56406bf7e1
- build: cancelled -> 
- build: done -> LE-PLAN/08-catat-panen/reports/02-builder-r0.md
- review 1: PASS, 0 blocking -> LE-PLAN/08-catat-panen/reports/04-reviewer-r1.md
- verify r1: ok -> reports/04-verify-r1.md
- done
