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

## How to check
1. `grep -E '2F5D3A|7FB069|F4EFE3|C8553D|6B4F3A|5B8DB8' src/styles/tokens.css` → enam hasil; cek blok `[data-theme='dark']` ada.
2. `grep -rn 'fonts.googleapis\|fonts.gstatic\|https://' src/` kosong; `grep -n fontsource package.json` ada; DevTools Network tidak meminta font luar (cek di DOM: `font-family` body).
3. Buka `/` dan `/peta`; DOM `<nav>` berisi lima tautan berlabel; halaman aktif punya `aria-current="page"`.
4. Cari `<svg` di header; pastikan bukan `<img src=...>`.
5. Klik tombol keluar → kembali ke `/login`; `curl` sesudahnya ke `/` → 307.
6. Klik toggle tema dua kali; `<html data-theme>` berubah dan bertahan setelah reload; hapus `localStorage.kk-theme` → mengikuti `prefers-color-scheme`.
7. Set lebar 375 px di DevTools; `document.documentElement.scrollWidth === 375` di kelima halaman.
8. Cari `tabular-nums` di CSS komponen angka.
9. `grep -rn 'http' src/` hanya izin/localhost, tidak ada URL gambar.

## Standards
DESIGN.md plan 04 adalah sumber token. Keamanan: tidak ada font/gambar pihak ketiga saat runtime. Aksesibilitas: `aria-current`, target 44 px, kontras 4,5:1. Kualitas: CSS Module, tanpa Tailwind.

## Spec
**What must exist:**
- Token light+dark persis nilai brief.
- Shell dengan lima tautan dan header daun SVG.
- Toggle tema persisten tanpa kilas.

**What must not:**
- Isi nyata halaman (placeholder saja).
- Grafik, peta, kalender.
- Token baru yang tidak ada di DESIGN.md.

**Regression surface:** Login plan 02 tetap berfungsi di dalam shell baru; middleware tidak berubah.

## Probes
- Matikan JS di DevTools; navigasi dan tema (media query) masih bekerja.
- Blokir `localStorage` lewat konsol; toggle tidak melempar error.
- Zoom 200% 375 px; label bar bawah membungkus tanpa terpotong.

## Read first
- `src/styles/tokens.css` — sumber semua warna
- `src/app/(dashboard)/layout.tsx` — grid shell dan breakpoint
- `src/components/ThemeToggle.tsx` — kilas tema dan localStorage

## Severity
P0: warna tidak sesuai brief, halaman terbuka tanpa shell, atau ada aset eksternal. P1: overflow 375 px, toggle tidak persisten. P2: jarak, label.

## Verify
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Design check
- Halaman: `/`, `/peta`, `/kalender`, `/panen`, `/musim`, `/login`, terang dan gelap, 1440 dan 375.
- Bandingkan DOM dengan `LE-PLAN/04-rangka-ui-token/DESIGN.md`: palet, radius, skala tipe, spasi, lebar 1280.
- Checklist `vendor/impeccable/reference/critique.md`: hierarki, kontras, konsistensi, kepadatan, afordans.
- `vendor/impeccable/reference/craft-floor.md`: kontras ≥ 4,5:1, fokus terlihat, target 44 px, tanpa overflow.
- Tidak ada screenshot otomatis di verify ini; reviewer mengambil sendiri ke `mktemp -d` bila perlu.
