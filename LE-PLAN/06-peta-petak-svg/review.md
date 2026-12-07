---
id: 6
title: 'Halaman Peta petak: SVG 6×4 interaktif, panel detail, filter'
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
1. [ ] `/peta` merender `<svg>` dengan tepat 24 grup petak, masing-masing `data-code` A1..F4 unik dan `<title>` berisi `kode · status`.
2. [ ] Warna isi petak cocok dengan status dari `getPlotMap()`: `growing` `#7FB069`, `ready` `#C8553D`, `empty` berlatar `--surface` dengan garis putus; setiap petak juga memuat teks/ikon status sehingga tidak hanya warna.
3. [ ] Ada jalan setapak yang terlihat: dua pita `--earth` membentang di antara baris C/D dan kolom 2/3, dengan label `Jalan setapak`.
4. [ ] Klik petak menavigasi ke `/peta?plot=<code>` tanpa reload penuh; petak terpilih bergaris tebal 3 px dan `aria-selected="true"`.
5. [ ] `/peta?plot=A1` langsung menampilkan panel dengan nama penyewa, daftar tanaman, tanggal tanam, dan tanggal panen petak A1; petak kosong menampilkan `Petak kosong`.
6. [ ] Hover pada petak memunculkan tooltip berisi penyewa, tanaman, dan tanggal panen (atau `Tidak ada penanaman aktif`).
7. [ ] Petak bisa difokus dengan Tab dan dipilih dengan Enter atau Space.
8. [ ] Legenda menampilkan tiga status dengan contoh warna dan teks, dan filter jenis tanaman menyediakan enam tanaman + `Semua`; memilih tanaman memudarkan petak yang tidak menanam tanaman itu dan menampilkan `n petak`.
9. [ ] Petak terpilih di luar rentang `?plot` (mis. `?plot=Z9`) diabaikan dan halaman tetap menampilkan keadaan tanpa pilihan.
10. [ ] Pada 375 px peta diskalakan utuh tanpa scroll horizontal, panel detail tampil di bawah peta.
11. [ ] Peta dan panel memakai token terang dan gelap plan 04.

## How to check
1. Hitung `svg [data-code]` = 24 unik A1..F4; bandingkan dengan `getPlotMap`.
2. Ambil `fill`/`stroke` tiap petak; bandingkan status dan warna token; pastikan tiap sel memuat ikon atau teks status.
3. Cari dua pita jalan setapak `--earth` dan label `Jalan setapak`.
4. Klik petak; URL berubah ke `?plot=<code>` dan `aria-selected="true"` berpindah.
5. Buka `/peta?plot=A1`; bandingkan penyewa, tanaman, tanggal dengan SQL untuk A1.
6. Hover sel; tooltip memuat penyewa dan tanggal atau teks kosong.
7. Tab ke sel, Enter/Space memilih.
8. Hitung tombol legenda: enam tanaman + `Semua`; pilih `Cabai rawit`, cek petak tanpa cabai memudar dan hitungan `n petak`.
9. Buka `/peta?plot=Z9`; tidak ada panel terpilih, tidak error.
10. 375 px: `scrollWidth === 375`, panel di bawah peta.
11. Ulangi di tema gelap; warna tetap kontras.

## Standards
GLOSSARY: Petak, Status petak. Aksesibilitas: `aria-label` per sel, `aria-selected`, fokus keyboard. Kualitas: geometri murni di `geometry.ts`, tanpa `any`.

## Spec
**What must exist:**
- SVG 24 petak + jalan setapak + panel + legenda/filter.
- Pilihan lewat `?plot=`.

**What must not:**
- Edit data petak.
- Peta Ringkasan diubah.
- Pustaka peta.

**Regression surface:** `/` tetap memakai mini peta; `getPlotMap` tidak diubah.

## Probes
- `?plot=A1&plot=B2` (dua nilai) → ambil yang pertama, tidak crash.
- Petak kosong → `Petak kosong` dan `Tidak ada penyewa`.
- Escape melepas pilihan.
- Filter aktif lalu pilih petak yang tidak cocok → panel tetap tampil.

## Read first
- `src/components/plotmap/PlotMap.tsx` — state, aksesibilitas, SVG
- `src/components/plotmap/geometry.ts` — posisi 24 sel
- `src/app/(dashboard)/peta/page.tsx` — parsing `?plot=`

## Severity
P0: kurang/lebih dari 24 petak, warna salah status, halaman error. P1: pilihan tidak bisa keyboard, overflow 375 px. P2: tooltip, label.

## Verify
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Design check
- Halaman `/peta` 1440 dan 375, terang dan gelap, dengan dan tanpa `?plot`.
- Checklist `craft-floor.md`: kontras label di atas isi petak, fokus ring, target 44 px, overflow.
- `critique.md`: keterbacaan peta, jalan setapak jelas, panel detail hierarkis.
- Reviewer boleh mengambil screenshot ke `mktemp -d`.
