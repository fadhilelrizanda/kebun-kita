---
id: 4
title: 'Token visual Kebun Pagi dan rangka dashboard'
kind: ui
status: todo
depends: [2]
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

## Log
