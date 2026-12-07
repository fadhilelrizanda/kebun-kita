---
id: 11
title: 'Latar sidebar kiri mengisi seluruh tinggi halaman yang panjang'
kind: ui
status: done
depends: [4]
verify:
  - 'npm run lint'
  - 'npm run typecheck'
  - 'npm run test'
  - 'npm run build'
---

## Goal
Pada halaman yang lebih tinggi dari layar (Musim, Ringkasan), lajur sidebar kiri sekarang berhenti di `100dvh` sehingga di bawahnya terlihat warna `--bg` halaman. Setelah plan ini, permukaan `--surface` sidebar mengisi seluruh tinggi dokumen, termasuk saat halaman digulir, tanpa mengubah tampilan lain: header tetap sticky, isi tetap, lebar sidebar tetap 240 px, dan bar bawah di ponsel tidak berubah.

## Scope
- In: `src/components/shell.module.css`, blok `.sidebar` desktop.
- In: Aturan pemindah latar: permukaan sidebar digambar oleh `.shell` (lajur grid pertama) atau elemen latar baru di bawah sidebar, sehingga menutupi tinggi dokumen, sementara `<nav>` tetap `sticky` dan bergulir sendiri.
- Out: Isi, urutan, ikon, label, dan tautan navigasi (`Sidebar.tsx`, `navigation.ts`).
- Out: Header sticky, konten, dan token warna; tidak ada hex baru.
- Out: Tampilan ponsel (`max-width: 767px`) dan aturan `@media print`.
- Out: Perubahan markup di `layout.tsx` selain yang mutlak diperlukan untuk latar.

## Acceptance criteria
1. [x] Di viewport 1440 px pada `/musim` dengan dokumen lebih tinggi dari viewport, seluruh tepi kiri 240 px berwarna `--surface` dari atas sampai dasar dokumen, dengan border kanan 1 px `--border` yang juga memanjang penuh; tidak ada piksel `--bg` di kolom itu.
2. [x] Sidebar tetap menempel saat scroll: pada scrollY 800 dan 1600, brand "Kebun Kita" dan lima tautan navigasi masih terlihat di viewport (posisi kiri-atas tidak bergeser).
3. [x] Latar baru tidak menimpa header atau konten: header tetap sticky di atas dengan latar `--surface` dan border bawah; area konten tidak bergeser satu piksel pun dibanding sebelum perubahan.

## Log
- base: 13a8d73feab66507335bfe50d1ae301dd3fceaff
- build: cancelled -> 
- build: done -> LE-PLAN/11-sidebar-tinggi-penuh/reports/02-builder-r0.md
- review 1: PASS, 0 blocking -> LE-PLAN/11-sidebar-tinggi-penuh/reports/03-reviewer-r1.md
- verify r1: ok -> reports/03-verify-r1.md
- done
