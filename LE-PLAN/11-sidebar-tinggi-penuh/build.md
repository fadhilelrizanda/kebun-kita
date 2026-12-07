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

## Context
- `src/components/shell.module.css:1-8` — `.shell` grid `var(--sidebar-width) minmax(0,1fr)`, `min-height: 100dvh`, `background: var(--bg)`; inilah yang membuat kolom kiri menjadi `--bg` di bawah `100dvh`.
- `src/components/shell.module.css:11-26` — `.sidebar`: `position: sticky; top: 0; align-self: start; width: var(--sidebar-width); height: 100dvh; background: var(--surface); border-right: 1px solid var(--border); overflow-y: auto; z-index: 20`. Sidebar tidak pernah lebih tinggi dari viewport, jadi latar & border-nya berhenti di `100dvh`.
- `src/components/shell.module.css:250-263` — media `max-width: 767px` mengubah `.shell` menjadi `display: block` dan `.sidebar` menjadi `position: fixed` bar bawah; aturan latar penuh tidak boleh ikut di sini.
- `src/components/shell.module.css:330-360` — blok `@media print` menyembunyikan sidebar dan membuat `.shell` `display: block`.
- `src/app/(dashboard)/layout.tsx:27-37` — `.shell` membungkus `<SidebarNav />` dan `.workspace`; `.shell` sudah bisa menjadi konteks posisi untuk lapisan latar.
- `src/components/shell.test.ts:1-20` — tes membaca berkas sumber (`.tsx`/`.css`) dan merender markup; pola tes CSS berbasis regex juga dipakai `src/styles/tokens.test.ts`.
- `src/styles/tokens.css:7-16,66` — `--surface`, `--bg`, `--border`, `--sidebar-width: 240px`. Tidak ada token baru.
- `LE-PLAN/04-rangka-ui-token/DESIGN.md` bagian Layout: shell `240px 1fr`, sidebar bar bawah 64 px di bawah 768 px.
- Brief bagian 4 (wireframe): kolom sidebar menjulang setinggi halaman di samping konten.

## Design
- Tetap tanpa markup baru: `.shell` diberi `position: relative`, lalu satu pseudo-element `.shell::before` menggambar lajur sidebar penuh:
  - `content: ""`; `position: absolute`; `top: 0`; `bottom: 0`; `left: 0`; `width: var(--sidebar-width)`;
  - `background: var(--surface)`; `border-right: 1px solid var(--border)`;
  - `pointer-events: none`; `z-index: 0`.
- `.shell` memiliki tinggi konten nyata (grid satu baris yang tumbuh bersama `.workspace`), jadi `top: 0`/`bottom: 0` menutup dari awal sampai dasar dokumen, bukan hanya `100dvh`.
- `.sidebar` tidak diubah: tetap `position: sticky; top: 0; height: 100dvh; z-index: 20`, sehingga tetap menempel dan `::before` tidak menghalangi klik maupun scrollbar.
- Batas tes: `shell.test.ts` memeriksa aturan CSS hasil (bukan piksel): ada selektor `.shell::before` dengan `position: absolute`, `bottom: 0`, `width: var(--sidebar-width)`, `background: var(--surface)`, `border-right: 1px solid var(--border)`, `pointer-events: none`; `.shell` memuat `position: relative`; blok media 767 px mematikan pseudo itu.
- Di ponsel dan cetak, pseudo disembunyikan (`display: none`) agar bar bawah dan cetak tidak berubah.

## Steps
1. **Backdrop** — Files: `src/components/shell.module.css`. Change: tambah `position: relative` pada `.shell`; tambah aturan `.shell::before` seperti di Design tepat setelah blok `.shell`, dengan komentar singkat alasannya. Test first: tes "paints the sidebar column full document height" di `shell.test.ts` membaca `shell.module.css` dan memastikan `.shell` punya `position: relative` serta `.shell::before` punya properti di Design. Done when: `npm run test` lulus.
2. **Phone and print guards** — Files: `src/components/shell.module.css`. Change: di media `max-width: 767px` dan `@media print`, tambah `.shell::before { display: none; }`. Test first: tes "hides the backdrop on phone and print" memastikan kedua blok media memuat aturan itu. Done when: `npm run test` lulus.
3. **Full verify** — Files: tidak ada. Done when: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` exit 0.

## Files
**May touch:** `src/components/shell.module.css`, `src/components/shell.test.ts`

**Must not touch:** `src/components/Sidebar.tsx`, `src/components/SidebarNav.tsx`, `src/components/navigation.ts`, `src/app/(dashboard)/layout.tsx`, `src/styles/tokens.css`, `src/styles/globals.css`, `src/components/shell.module.css` aturan `.sidebar`/`.header`/`.content`, `src/components/charts/**`, `LE-PLAN/**`, `GLOSSARY.md`, `docs/adr/**`

## Edge cases
- Dokumen lebih pendek dari viewport: `.shell` tetap `min-height: 100dvh`; pseudo mengisi satu layar penuh, tampilan sama seperti sekarang.
- Ponsel ≤ 767 px: pseudo `display: none`; sidebar tetap bar bawah `fixed` 64 px; tidak ada lajur kiri.
- Cetak: pseudo `display: none`; sidebar memang disembunyikan.
- Mode gelap: pseudo memakai `--surface`/`--border` yang sudah dioverride `[data-theme='dark']`; tidak ada hex baru.
- Konten sangat panjang: pseudo mengikuti tinggi `.shell` (grid memuat `.workspace`), bukan `100dvh`.
- Sidebar sendiri bisa digulir (`overflow-y: auto`) jika isinya melebihi layar: tetap karena `height: 100dvh` tidak diubah.
- Klik pada tautan sidebar: `z-index: 20` di atas pseudo dan `pointer-events: none` mencegah pseudo menangkap klik.

## Decisions
- Memakai pseudo-element pada `.shell`, bukan `background` gradien di `.shell`: tidak ada hex baru, tidak menyentuh `.workspace`, dan border 1 px `--border` ikut tergambar penuh.
- Tidak memberi `.sidebar` `height: 100%` atau `align-self: stretch`: itu mematikan `sticky` (elemen setinggi dokumen tidak punya ruang menempel) dan mengubah scrollbar internal.
- Tidak mengubah `layout.tsx`: latar cukup dari CSS, jadi markup yang diuji `shell.test.ts` tetap.
- Tes CSS berbasis sumber diterima karena repo sudah memakai pola ini (`tokens.test.ts`); tes tidak mencoba mengukur piksel.

## Risks
- Pseudo berlapis di atas konten bila `.workspace` diberi latar dan berada di kolom pertama → tidak terjadi: lebarnya hanya `--sidebar-width`, konten mulai di 240 px.
- `bottom: 0` salah konteks bila `.shell` bukan `positioned` → `position: relative` wajib ada; tes memeriksanya.
- Aturan latar bocor ke ponsel → pseudo `display: none` di media 767 px, diuji.
- Border ganda di 0–100dvh (sidebar + pseudo) → tidak terlihat karena berada di kolom piksel yang sama; biarkan agar aturan `.sidebar` tidak berubah.

## Verify
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0, termasuk tes baru di `shell.test.ts`.
- `npm run build` — exit 0.

## Done
Ketiga kriteria terpenuhi, keempat perintah verify exit 0, hanya `shell.module.css` dan `shell.test.ts` yang berubah, dan `.sidebar`, header, konten, ponsel, serta cetak tampil seperti sebelumnya.

## Design contract
**Mode impeccable: Operate.** Token dan visual world dari `LE-PLAN/04-rangka-ui-token/DESIGN.md` (Kebun Pagi): kanvas `--bg`, permukaan `--surface`, border 1 px `--border`, lebar sidebar 240 px, mode gelap berbasis `#1C1712`. Baca `vendor/impeccable/reference/craft-floor.md` sebelum menyentuh UI.

Bar: latar dan border memakai token, bukan hex baru; tidak ada pergeseran layout (sidebar tetap 240 px, konten dan header tidak bergerak); sidebar tetap menempel saat scroll; tanpa overflow horizontal baru di 375/768/1440; kontras tidak berubah karena tidak ada warna teks yang disentuh. Verifikasi repo-profile tidak memuat `techgate.mjs` maupun `impeccable detect`, jadi bentuk targeted gate itu tidak tersedia; reviewer memeriksa DOM dan lebar langsung seperti plan 04 dan 09.
