---
id: 6
title: 'Halaman Peta petak: SVG 6×4 interaktif, panel detail, filter'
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
Halaman `/peta` menampilkan peta 6×4 petak sebagai SVG dengan jalan setapak di tengah, warna sesuai status, legenda, filter jenis tanaman, dan panel detail petak terpilih berisi penyewa, tanaman, tanggal tanam, dan perkiraan panen; petak bisa dipilih dengan hover, klik, dan keyboard.

## Scope
- In: `PlotMap` SVG 6×4: 24 petak, jalan setapak horizontal dan vertikal di tengah grid, label kode, ikon status.
- In: Warna: growing = pucuk, ready = terakota, empty = krem gelap bergaris putus.
- In: Panel detail `PlotDetailPanel` untuk petak terpilih (`?plot=A1`).
- In: Legenda status + filter jenis tanaman yang menyorot/memudarkan petak.
- In: Keadaan tanpa pilihan: peta penuh + panel pesan `Pilih petak untuk melihat detail`.
- Out: Mengubah data petak (read-only).
- Out: Peta pada halaman Ringkasan (plan 05 sudah punya versi mini).
- Out: Geolokasi atau gambar satelit.

## Acceptance criteria
1. [x] `/peta` merender `<svg>` dengan tepat 24 grup petak, masing-masing `data-code` A1..F4 unik dan `<title>` berisi `kode · status`.
2. [x] Warna isi petak cocok dengan status dari `getPlotMap()`: `growing` `#7FB069`, `ready` `#C8553D`, `empty` berlatar `--surface` dengan garis putus; setiap petak juga memuat teks/ikon status sehingga tidak hanya warna.
3. [x] Ada jalan setapak yang terlihat: dua pita `--earth` membentang di antara baris C/D dan kolom 2/3, dengan label `Jalan setapak`.
4. [x] Klik petak menavigasi ke `/peta?plot=<code>` tanpa reload penuh; petak terpilih bergaris tebal 3 px dan `aria-selected="true"`.
5. [x] `/peta?plot=A1` langsung menampilkan panel dengan nama penyewa, daftar tanaman, tanggal tanam, dan tanggal panen petak A1; petak kosong menampilkan `Petak kosong`.
6. [x] Hover pada petak memunculkan tooltip berisi penyewa, tanaman, dan tanggal panen (atau `Tidak ada penanaman aktif`).
7. [x] Petak bisa difokus dengan Tab dan dipilih dengan Enter atau Space.
8. [x] Legenda menampilkan tiga status dengan contoh warna dan teks, dan filter jenis tanaman menyediakan enam tanaman + `Semua`; memilih tanaman memudarkan petak yang tidak menanam tanaman itu dan menampilkan `n petak`.
9. [x] Petak terpilih di luar rentang `?plot` (mis. `?plot=Z9`) diabaikan dan halaman tetap menampilkan keadaan tanpa pilihan.
10. [x] Pada 375 px peta diskalakan utuh tanpa scroll horizontal, panel detail tampil di bawah peta.
11. [x] Peta dan panel memakai token terang dan gelap plan 04.

## Log
- base: 4485cef9caa21739cc79878c35af9769a0643978
- build: done -> LE-PLAN/06-peta-petak-svg/reports/01-builder-r0.md
- review 1: PASS, 0 blocking -> LE-PLAN/06-peta-petak-svg/reports/03-reviewer-r1.md
- verify r1: ok -> reports/03-verify-r1.md
- skills missing: [skills] impeccable: sebut nama berkas screenshot yang dibuka (mis. home-390-dark.png)
- done
