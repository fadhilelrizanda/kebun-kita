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

## Context
- `getPlotMap()` di `src/lib/queries.ts` (plan 03) memberi 24 `PlotOnMap`.
- Token dan `Card` di plan 04; DESIGN.md `LE-PLAN/04-rangka-ui-token/DESIGN.md`.
- Brief bagian 4 wireframe Peta petak: peta kiri, panel detail kanan, legenda + filter.
- Brief bagian 3: jalan setapak di tengah; palet daun/pucuk/krem/terakota/tanah/langit.

## Design
- `src/app/(dashboard)/peta/page.tsx` Server Component: baca `searchParams.plot`, panggil `getPlotMap()` dan `getCalendarRows()` untuk detail, render `PlotMap` + `PlotDetailPanel` + `PlotLegend`.
- `src/components/plotmap/PlotMap.tsx` (client, karena hover dan filter): props `plots: PlotOnMap[]`, `selected: string|null`, `activeCropId: number|null`. Satu SVG `viewBox 0 0 900 600`, sel 120×120 jarak 12, total 6 kolom × 4 baris + pita jalan 20 px di tengah. `onClick` memakai `router.push('/peta?plot='+code, {scroll:false})`; `onMouseEnter/Focus` mengatur state tooltip; `onKeyDown` Enter/Space memilih.
- `PlotDetailPanel` Server Component: menerima `plot` dan baris kalender petak itu; menampilkan penyewa (atau `Tidak ada penyewa`), ukuran m², daftar tanaman dengan titik warna, tanggal tanam, tanggal panen, dan hari tersisa.
- `PlotLegend`: tiga contoh status + enam tombol filter tanaman (state di `PlotMap` induk klien).
- Ikon status: daun (growing), keranjang/tangan (ready), titik-titik (empty) sebagai path SVG inline di `src/components/plotmap/icons.tsx`.
- Batas tes: `src/components/plotmap/geometry.ts` murni — `cellRect(row, col, size, gap)` dan `plotCodeToIndex(code)` diuji unit; data dan perilaku diperiksa lewat DOM.

## Steps
1. **Geometri** — Files: `src/components/plotmap/geometry.ts`, tes. Test first: `plotCodeToIndex('A1')===0`, `'F4'===23`, `cellRect` menghasilkan 24 rect tanpa tumpang tindih. Done when: tes lulus.
2. **SVG peta** — Files: `PlotMap.tsx`, `icons.tsx`, CSS module. Change: 24 sel, jalan setapak, label, tooltip, fokus, pilih. Done when: `/peta` punya 24 `data-code`.
3. **Panel detail** — Files: `PlotDetailPanel.tsx`, `peta/page.tsx`. Change: panel dari `?plot=`. Done when: `/peta?plot=A1` menampilkan penyewa A1.
4. **Legenda dan filter** — Files: `PlotLegend.tsx`, state di `PlotMap.tsx`. Change: enam tanaman + Semua, hitungan petak, pemudaran. Done when: memilih `Cabai rawit` memudarkan seluruh petak tanpa cabai.
5. **Responsif dan tema** — Files: CSS module. Change: peta skala penuh (SVG responsif), panel turun di bawah < 900 px, warna dark. Done when: probe 375 px tanpa overflow.

## Files
**May touch:** `src/app/(dashboard)/peta/**`, `src/components/plotmap/**`

**Must not touch:** `src/lib/queries.ts`, `src/lib/harvest.ts`, `src/db/**`, `src/styles/tokens.css`, `src/components/charts/**`, `LE-PLAN/**`, `GLOSSARY.md`, `docs/adr/**`

## Edge cases
- `?plot` kosong atau salah: keadaan tanpa pilihan, tidak error.
- Petak tanpa penyewa: `Tidak ada penyewa` dan `Petak kosong`.
- Petak dengan dua penanaman aktif: panel menampilkan keduanya, masing-masing warna.
- Filter tanaman + petak terpilih yang tidak menanam tanaman itu: panel tetap menampilkan detail, peta memudarkannya — panel tidak dikosongkan.
- Keyboard pengguna menekan Escape: pilihan dilepas dan panel kembali ke pesan awal.
- Perbesaran teks 200% di 375 px: label kode tetap terbaca, tidak terpotong.

## Decisions
- SVG ditulis tangan, satu `viewBox` tetap, `preserveAspectRatio` default agar tetap proporsional di 375 px.
- Navigasi pilihan lewat query `?plot=` sehingga tautan petak bisa dibagikan dan tombol kembali browser bekerja.
- Status tidak hanya warna: tiap sel memuat ikon + `aria-label`, memenuhi aturan aksesibilitas brief visual.
- Filter berjalan di klien (data 24 petak sudah di server), tanpa permintaan tambahan.

## Risks
- Tooltip mutlak memotong di tepi SVG → posisikan relatif terhadap kontainer dengan batas.
- 24 handler di klien + null-safety → jenis props ketat.
- Warna hijau pucuk dan daun terlalu dekat → `ready` terakota dan `empty` bergaris membuat tiga status berbeda terang, bukan hanya rona.

## Verify
Keempat perintah exit 0. Reviewer membandingkan 24 `data-code` dan warna dengan `getPlotMap()` serta menyentuh keyboard.
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Done
Semua kriteria terpenuhi, verify exit 0, peta, panel, legenda, dan filter bekerja di kedua tema.

## Design contract
**Mode impeccable: Operate.** Token plan 04 (`LE-PLAN/04-rangka-ui-token/DESIGN.md`); baca `vendor/impeccable/reference/craft-floor.md` sebelum menyentuh UI.

Peta: latar peta `--surface` radius 18 dengan padding 24; jalan setapak `--earth` opasitas 0,25 pita 20 px; sel radius 12; growing isi `--shoot` 0,55 dengan tepi `--leaf` 2 px; ready isi `--terracotta` 0,2 dengan tepi `--terracotta` 2 px dan ikon terakota; empty isi transparan dengan garis putus `--border` 2 px; terpilih tepi 3 px `--leaf` + ring 3 px `--sky` 0,35. Label kode 13 px 700 `tabular-nums` `--ink`. Tooltip permukaan `--surface` radius 12 border `--border`.

Bar: kontras ≥ 4,5:1, fokus `:focus-visible` ring 2 px `--sky`, target sentuh ≥ 44 px, tiga status dibedakan bentuk+label, tanpa overflow 375/768/1440. Karena verify repo tanpa techgate, reviewer memeriksa DOM dan lebar langsung.
