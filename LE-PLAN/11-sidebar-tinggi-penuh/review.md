---
id: 11
title: 'Latar sidebar kiri mengisi seluruh tinggi halaman yang panjang'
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
1. [ ] Di viewport 1440 px pada `/musim` dengan dokumen lebih tinggi dari viewport, seluruh tepi kiri 240 px berwarna `--surface` dari atas sampai dasar dokumen, dengan border kanan 1 px `--border` yang juga memanjang penuh; tidak ada piksel `--bg` di kolom itu.
2. [ ] Sidebar tetap menempel saat scroll: pada scrollY 800 dan 1600, brand "Kebun Kita" dan lima tautan navigasi masih terlihat di viewport (posisi kiri-atas tidak bergeser).
3. [ ] Latar baru tidak menimpa header atau konten: header tetap sticky di atas dengan latar `--surface` dan border bawah; area konten tidak bergeser satu piksel pun dibanding sebelum perubahan.

## How to check
1. Muat `/musim` pada 1440×900 (dokumen > viewport), scroll ke bawah; screenshot atau pembacaan `getComputedStyle` kolom 0–240 px di bawah 900 px menunjukkan `--surface` (light `#FBF8F1`, dark `#241D16`) dan border `--border`, bukan `--bg`. Ulangi di mode gelap.
2. Scroll ke scrollY 800 dan 1600: `getBoundingClientRect().top` sidebar tetap 0, dan brand serta lima tautan ada di viewport. Cek juga di 768 px (di atas ambang 767 px) sidebar tetap lajur kiri.
3. Bandingkan posisi/ukuran area `<main>` dan header sebelum dan sesudah diff pada 1440, 768, 375: tidak ada pergeseran; header tetap sticky (`top: 0`, `z-index` lebih tinggi dari sidebar) dengan border bawah.
4. Baca `src/components/shell.module.css`: aturan latar penuh tidak muncul di media 767 px atau `@media print`; di sana ia `display: none`.

## Standards
GLOSSARY dan `DESIGN.md` plan 04: token Kebun Pagi, shell `240px 1fr`, sidebar bar bawah 64 px di bawah 768 px. Aturan repo: tidak ada hex baru di komponen; angka tabular; kontras kedua tema dipertahankan. Tidak ada input, secret, SQL, atau otorisasi yang disentuh.

## Spec
**What must exist:**
- Lajur sidebar `--surface` + border `--border` setinggi dokumen pada desktop.
- Sidebar tetap `sticky` dengan scrollbar internal sendiri.

**What must not:**
- Perubahan pada `Sidebar.tsx`, `SidebarNav.tsx`, `navigation.ts`, `layout.tsx`.
- Perubahan tampilan ponsel atau cetak.
- Token, hex, atau palet baru.
- Perubahan header dan area konten.

**Regression surface:** `src/components/shell.test.ts` tes navigasi dan Header tetap lulus; `tokens.test.ts` tidak berubah; lima halaman dashboard tetap dirender sama; pada 375 px tidak ada lajur kiri dan bar bawah tetap.

## Probes
- Buka `/` dan `/musim` di 1440×900 dan 1440×700; scroll sampai dasar. Harapan: kolom kiri tidak pernah memperlihatkan `--bg`.
- Aktifkan mode gelap (`data-theme="dark"`): lajur tetap `#241D16` dengan border `#3A3025`.
- 375 px: tidak ada pseudo-lajur; bar bawah `fixed` 64 px berfungsi dan tautan bisa diklik.
- `@media print` (emulasi): sidebar dan latar kiri hilang, konten selebar halaman.
- Dokumen pendek (mis. halaman yang muat satu layar): lajur tetap setinggi viewport, tidak ada ruang kosong aneh di bawah.
- Klik/klik-kanan pada tepi kiri di bawah area tautan: tidak ada elemen yang menangkap (pseudo `pointer-events: none`).

## Read first
- `src/components/shell.module.css` baris 1–26 — grid `.shell`, `.sidebar` sticky, dan tempat aturan latar baru.
- `src/components/shell.module.css` media 767 px dan `@media print` — guard yang harus mematikan latar.
- `src/app/(dashboard)/layout.tsx` — memastikan tidak ada markup baru yang menyimpang.
- `src/components/shell.test.ts` — tes CSS baru harus mengikuti pola baca-berkas yang ada.

## Severity
P0: kolom kiri masih `--bg` di bawah viewport, sidebar berhenti menempel (sticky mati), atau konten/header bergeser. P1: latar muncul di ponsel/cetak, border hilang, scrollbar sidebar rusak. P2: komentar, nama tes, atau penulisan selektor.

## Verify
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0, termasuk tes CSS baru.
- `npm run build` — exit 0.

## Design check
- `/musim` dan `/` pada 1440×900, terang dan gelap, di scroll atas dan bawah: lajur sidebar utuh.
- 768 px dan 375 px: tidak ada regresi layout; 375 px tetap bar bawah.
- `craft-floor.md`: tidak ada hex baru, kontras tidak berubah, tanpa overflow horizontal.
- Reviewer boleh mengambil screenshot ke `mktemp -d`. `techgate.mjs`/`impeccable detect` tidak ada di repo-profile, jadi tidak dijalankan; periksa DOM dan lebar langsung.
