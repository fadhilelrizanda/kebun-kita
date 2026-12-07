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

## How to check
1. Buka `/panen`; empat field berlabel dan select berisi 24 kode serta enam nama.
2. Kirim kg `0`, `-1`, `abc`, kosong, dan tanggal besok; tidak ada baris baru dan pesan error muncul pada field benar.
3. Kirim isian valid; satu baris `harvests` bertambah dan banner `Panen tercatat`.
4. Bandingkan KPI `/` dan total chart sebelum/sesudah untuk tanggal bulan berjalan.
5. Buka `/musim`; nilai bulan itu naik sebesar kg.
6. Hitung baris tabel ≤ 15, urut terbaru, format `petak · tanaman · kg · tanggal`.
7. Tab melalui form; error ditautkan lewat `aria-describedby`; Enter mengirim.
8. Setelah simpan, field kg kosong dan tanggal = hari ini.
9. 375 px satu kolom; tema gelap input terbaca.

## Standards
GLOSSARY: Panen. Keamanan: validasi di server (bukan hanya HTML), tidak ada SQL string interpolation, aksi dilindungi middleware. Kualitas: `useActionState`, redirect di luar try/catch.

## Spec
**What must exist:**
- Form empat field + aksi server + tabel 15 terbaru + `getRecentHarvests`.

**What must not:**
- Edit/hapus panen.
- Unggah berkas.
- Impor CSV.

**Regression surface:** `createHarvest`/`validateHarvest` plan 03 tidak diubah; halaman lain hanya menerima revalidasi.

## Probes
- Kirim dua kali cepat; dua baris, tanpa error.
- Tanggal tahun lalu; diterima.
- Sesi dihapus sebelum submit → redirect login, bukan 500.
- `kg=2,5` → error format; `kg=2.5` → tersimpan 2,5.

## Read first
- `src/app/(dashboard)/panen/actions.ts` — validasi/redirect
- `src/components/harvest/HarvestForm.tsx` — state error dan aksesibilitas
- `src/lib/harvest.ts` — aturan bisnis yang dipakai

## Severity
P0: menyimpan input tak valid, KPI tidak berubah, halaman error. P1: error tidak tertaut field, tabel > 15. P2: teks tombol.

## Verify
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Design check
- Halaman `/panen` 1440 dan 375, terang dan gelap, keadaan kosong dan error.
- `craft-floor.md`: kontras label/error, fokus ring, target 44 px.
- `critique.md`: alur form jelas, hierarki form vs tabel.
- Reviewer boleh mengambil screenshot ke `mktemp -d`.
