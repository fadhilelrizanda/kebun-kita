---
id: 4
title: 'Token visual Kebun Pagi dan rangka dashboard'
verify:
  - 'npm run lint'
  - 'npm run typecheck'
  - 'npm run test'
  - 'npm run build'
---

## Goal
Dashboard punya satu bahasa visual 'Kebun Pagi' yang tertulis sebagai token dan dipakai oleh shell: sidebar lima tujuan, header dengan ilustrasi daun SVG, tombol keluar, dan toggle mode terang/gelap yang tersimpan. Semua halaman berikutnya membangun di atas shell dan token ini tanpa menentukan warna sendiri.

## Scope
- In: `src/styles/tokens.css` (light + dark, `[data-theme='dark']`), `globals.css`.
- In: `src/app/(dashboard)/layout.tsx`: sidebar, header, area konten; responsif sampai 375 px.
- In: `src/components/Sidebar.tsx`, `Header.tsx`, `LeafMark.tsx` (SVG), `ThemeToggle.tsx` (client).
- In: Nama rute: `/`, `/peta`, `/kalender`, `/panen`, `/musim` dengan halaman placeholder.
- In: `@fontsource/plus-jakarta-sans` sebagai dependensi.
- Out: Isi nyata tiap halaman (plan 05–09 menggantikan placeholder).
- Out: Grafik, peta petak, dan kalender.
- Out: Menu pengguna selain tombol keluar.

## Acceptance criteria
1. [ ] `src/styles/tokens.css` memuat semua warna brief sebagai custom property: `--leaf:#2F5D3A`, `--shoot:#7FB069`, `--cream:#F4EFE3`, `--terracotta:#C8553D`, `--earth:#6B4F3A`, `--sky:#5B8DB8`, plus token dark di blok `[data-theme='dark']`.
2. [ ] `@fontsource/plus-jakarta-sans` terpasang dan dipakai `font-family` body; tidak ada permintaan font ke domain luar saat runtime.
3. [ ] Shell dashboard merender `<nav>` dengan lima tautan berlabel Ringkasan, Peta petak, Kalender, Panen, Musim, dan tautan aktif memakai `aria-current="page"`.
4. [ ] Header memuat ilustrasi daun sebagai SVG inline (`<svg>` di DOM, bukan `<img>` ke URL).
5. [ ] Tombol keluar memanggil aksi logout plan 02 dan kembali ke `/login`.
6. [ ] Toggle tema menulis `data-theme` di `<html>` dan menyimpan pilihan di `localStorage` kunci `kk-theme`; tanpa pilihan tersimpan, mengikuti `prefers-color-scheme`.
7. [ ] Pada lebar 375 px tidak ada scroll horizontal pada kelima halaman placeholder; sidebar berubah menjadi bar bawah atau laci.
8. [ ] Nilai KPI dan angka lain memakai `font-variant-numeric: tabular-nums`.
9. [ ] Tidak ada gambar atau font yang diambil dari internet saat runtime.

## Context
- Plan 02 menyediakan `src/middleware.ts`, `src/app/login/actions.ts` (`logout`) dan layout dashboard minimal.
- Arah visual dipilih User: **Kebun Pagi** — palet brief, Plus Jakarta Sans, radius 16–20 px, bayangan lembut, mode gelap berbasis tanah.
- Token lengkap: `LE-PLAN/04-rangka-ui-token/DESIGN.md` (sumber kebenaran visual; dibaca sebelum mengubah UI).
- Brief bagian 3–4: nuansa daun dan tanah, sudut membulat, ilustrasi daun SVG, angka tabular.

## Design
- DESIGN.md: kanvas krem, permukaan `#FBF8F1`, tinta `#2A2218`, muted `#6B5A47`, border `#DED4C0`; dark `#1C1712` / `#241D16` / `#F2EAD9` / `#B8A98F` / `#3A3025`. Aksen: daun untuk navigasi dan judul, pucuk untuk status tumbuh, terakota untuk aksi utama dan siap panen, langit untuk curah hujan, tanah untuk garis dan teks sekunder.
- Skala tipe 12/13/15/17/22/30/44, berat 400/500/600/700/800, line-height 1.25 judul dan 1.55 teks. Spasi 4/8/12/16/24/32/48/64. Radius 8/12/18/999. Gerak 160 ms dan 240 ms, `cubic-bezier(.2,.8,.2,1)`. Lebar konten maksimum 1280 px, padding 32 px desktop / 16 px ponsel.
- Shell: grid `240px 1fr` di ≥ 1024 px, sidebar jadi bar bawah 64 px di < 768 px dengan lima ikon+label; header tinggi 72 px dengan daun SVG 40 px, judul halaman, tanggal hari ini, toggle tema, tombol keluar.
- `ThemeToggle` client: skrip inline kecil di `<head>` memasang `data-theme` sebelum paint (hindari kilas); tombol menukar dan menyimpan.
- Komponen kunci yang ditetapkan di sini untuk dipakai ulang: `Card` (permukaan, radius 18, border 1 px, tanpa bayangan berat), `PageHeader`, `StatTile`, `EmptyState`. Diletakkan di `src/components/ui.tsx` dengan CSS Module `ui.module.css`.
- Batas tes: tidak ada tes unit untuk presentasi; verifikasi lewat kriteria yang bisa dibaca di DOM dan probe lebar 375/1440.

## Steps
1. **Token** — Files: `src/styles/tokens.css`, `src/styles/globals.css`, `src/app/layout.tsx`, `src/app/(dashboard)/layout.tsx`. Change: impor fontsource, pasang CSS variable light/dark, skrip anti-kilas, shell grid. Test first: tidak ada logika; bukti adalah `grep -c -- '--leaf' src/styles/tokens.css` ≥ 1 dan `npm run build` exit 0. Done when: `npm run build` lulus dan halaman placeholder memakai latar krem.
2. **Komponen shell** — Files: `src/components/Sidebar.tsx`, `src/components/Header.tsx`, `src/components/LeafMark.tsx`, `src/components/ThemeToggle.tsx`, `src/components/ui.tsx`, masing-masing `.module.css`. Change: sidewalk lima tautan, header, empat komponen dasar. Test first: `src/components/shell.test.ts` membaca `Sidebar.tsx` dan memastikan lima label serta `aria-current` ada. Done when: kelima halaman merender navigasi yang sama.
3. **Halaman placeholder dan login** — Files: `src/app/(dashboard)/peta/page.tsx`, `src/app/(dashboard)/kalender/page.tsx`, `src/app/(dashboard)/panen/page.tsx`, `src/app/(dashboard)/musim/page.tsx`, `src/app/login/page.tsx`. Change: judul + `EmptyState` "Segera hadir"; login memakai token dan komponen form yang sama. Test first: sebuah tes baca-teks di `src/components/shell.test.ts` memeriksa `src/components/Sidebar.tsx` memuat lima label `Ringkasan|Peta petak|Kalender|Panen|Musim`. Done when: `npm run build` lulus.
4. **Responsif** — Files: `src/components/shell.module.css`, `src/components/ui.module.css`. Change: breakpoint 768/1024, bar bawah di ponsel, target sentuh 44 px. Test first: tidak ada tes unit untuk breakpoint; bukti adalah probe `document.documentElement.scrollWidth === 375`. Done when: probe 375 px tanpa scroll horizontal.

## Files
**May touch:** `src/styles/**`, `src/app/layout.tsx`, `src/app/(dashboard)/**`, `src/app/login/page.tsx`, `src/components/**`, `package.json`

**Must not touch:** `src/db/**`, `src/lib/queries.ts`, `src/lib/harvest.ts`, `src/middleware.ts`, `LE-PLAN/**` (termasuk `LE-PLAN/04-rangka-ui-token/DESIGN.md`, hanya dibaca), `GLOSSARY.md`, `docs/adr/**`

## Edge cases
- JavaScript mati: tema mengikuti `prefers-color-scheme`; navigasi tetap berfungsi karena tautan biasa.
- `localStorage` diblokir: toggle tetap bekerja untuk sesi itu dan tidak melempar.
- Zoom 200% pada 375 px: sidebar bar bawah membungkus label, tidak memotong.
- Halaman panjang: sidebar menempel (`position: sticky`) tanpa menutupi konten.
- Cetak: sidebar dan toggle disembunyikan.

## Decisions
- Arah visual 'Kebun Pagi' dipilih User (opsi pertama) dari tiga arah yang ditawarkan; ia menang karena paling dekat dengan brief (krem kertas, daun, terakota) dan tetap ramah untuk dashboard padat data.
- Plus Jakarta Sans lewat `@fontsource` agar tidak ada permintaan font ke internet saat runtime dan build tetap deterministik.
- CSS Modules + custom property, tanpa Tailwind, supaya token DESIGN.md bisa disalin apa adanya.
- Ikon dan ilustrasi SVG inline di komponen, tanpa paket ikon dan tanpa gambar eksternal.

## Risks
- Kilas tema putih sebelum hidrasi → skrip inline di `<head>`.
- Fontsource menambah bundle → hanya weight 400/600/800 yang diimpor.
- Sidebar bar bawah menutupi konten di ponsel → padding bawah konten 80 px.

## Verify
Keempat perintah exit 0. Kriteria visual diperiksa reviewer lewat DOM dan probe lebar, bukan perintah tambahan.
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Done
Semua kriteria terpenuhi, verify exit 0, kelima halaman memakai shell dan token yang sama.

## Design contract
**Mode impeccable: Operate.** Permukaan ini dipakai pengurus berulang kali untuk membaca keadaan kebun dan mencatat panen; tujuannya cepat terbaca, bukan persuasi atau bacaan panjang.

Token yang wajib dipakai (salin dari `LE-PLAN/04-rangka-ui-token/DESIGN.md`, jangan mengarang nilai baru):

| Peran | Terang | Gelap |
|---|---|---|
| kanvas | `--bg:#F4EFE3` | `#1C1712` |
| permukaan | `--surface:#FBF8F1` | `#241D16` |
| tinta | `--ink:#2A2218` | `#F2EAD9` |
| muted | `--muted:#6B5A47` | `#B8A98F` |
| border | `--border:#DED4C0` | `#3A3025` |
| daun | `#2F5D3A` | `#8FBF7E` |
| pucuk | `#7FB069` | `#7FB069` |
| terakota | `#C8553D` | `#D9785F` |
| tanah | `#6B4F3A` | `#C8B49A` |
| langit | `#5B8DB8` | `#7FA8CC` |

Tipe Plus Jakarta Sans (400/600/800), skala 12/13/15/17/22/30/44, angka `tabular-nums`. Spasi 4/8/12/16/24/32/48/64. Radius 8/12/18/999. Gerak 160 ms/240 ms `cubic-bezier(.2,.8,.2,1)`. Konten 1280 px.

Baca `vendor/impeccable/reference/craft-floor.md` sebelum menyentuh UI. Bar: kontras teks ≥ 4,5:1 di kedua tema, fokus terlihat (`:focus-visible` ring 2 px langit), target sentuh ≥ 44 px, tidak ada scroll horizontal di 375/768/1440, status petak tidak dibedakan warna saja (selalu ada label/ikon). Karena verify repo-profile tidak memuat techgate, reviewer memeriksa ini langsung di DOM dan lebar 375/1440.
