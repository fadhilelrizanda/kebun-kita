---
id: 7
title: 'Halaman Kalender tanam: Gantt per petak'
verify:
  - 'npm run lint'
  - 'npm run typecheck'
  - 'npm run test'
  - 'npm run build'
---

## Goal
Halaman `/kalender` menampilkan Gantt SVG 12 minggu ke depan/belakang per petak: setiap penanaman aktif adalah batang dari tanggal tanam sampai perkiraan panen dengan warna tanaman, garis hari ini, dan label minggu — sehingga pengurus melihat apa yang sedang tumbuh dan kapan panennya.

## Scope
- In: `PlantingCalendar` SVG: sumbu waktu mingguan 12 minggu (minggu berjalan ±), baris per petak berpenanaman.
- In: Batang berwarna tanaman, penanda hari ini, label tanaman di batang.
- In: Legenda enam tanaman, tooltip berisi rentang tanggal dan sisa hari.
- In: Ringkasan `n penanaman aktif · m siap panen 14 hari`.
- Out: Menggeser rentang waktu atau zoom (rentang tetap 12 minggu).
- Out: Menambah atau mengubah penanaman.
- Out: Tampilan bulanan atau tahunan.

## Acceptance criteria
1. [ ] `/kalender` merender `<svg>` dengan satu baris berlabel kode petak untuk setiap petak yang punya penanaman aktif (20 baris dari seed), diurutkan kode A1..F4.
2. [ ] Setiap batang memiliki `data-crop` berisi nama tanaman dan warna isi sama dengan `crops.color` dari `getCalendarRows()`.
3. [ ] Ada sumbu waktu minimal 12 label minggu beserta tanggal awal minggu, dan satu garis vertikal `Hari ini` berwarna terakota.
4. [ ] Tooltip setiap batang memuat `<nama tanaman> · <tanggal tanam>–<tanggal panen> · <n> hari lagi` (atau `siap panen` bila ≤ 0 hari).
5. [ ] Legenda menampilkan enam tanaman dengan warna dan jumlah penanaman aktifnya.
6. [ ] Ringkasan di atas kalender menyebut jumlah penanaman aktif dan jumlah yang panen dalam 14 hari, cocok dengan `getCalendarRows()`.
7. [ ] Batang yang seluruhnya di masa lalu tetap tampil di tepi kiri dengan ujung terpotong, tidak hilang.
8. [ ] Pada 375 px kalender menggulir horizontal hanya di dalam kontainernya, halaman tidak melebar; baris kode tetap menempel di kiri.
9. [ ] Warna batang tetap terbaca di mode gelap (opasitas isi dinaikkan).

## How to check
1. Hitung baris berlabel kode petak di SVG = 20, urut A1..F4.
2. Cek setiap batang punya `data-crop` dan warnanya sama dengan `crops.color`.
3. Hitung label minggu ≥ 12 dan cari garis `Hari ini` berwarna terakota.
4. Hover batang; `<title>` memuat nama, rentang tanggal, dan `n hari lagi`/`siap panen`.
5. Hitung legenda enam tanaman beserta jumlah; bandingkan dengan `getCalendarRows`.
6. Bandingkan ringkasan `n penanaman aktif · m siap panen 14 hari` dengan data.
7. Cek batang yang dimulai sebelum jendela: ujung kiri terpotong di tepi, bukan hilang.
8. 375 px: `document.querySelector('.calendar-scroll').scrollWidth > clientWidth` sementara `document.documentElement.scrollWidth === 375`; label kode terlihat.
9. Tema gelap: opasitas batang naik, label terbaca.

## Standards
GLOSSARY: Penanaman aktif, Kalender tanam. Kualitas: `timeline.ts` murni dan teruji; tidak ada perhitungan tanggal di komponen. Aksesibilitas: `<title>` dan label teks.

## Spec
**What must exist:**
- Gantt 20 baris, 12 minggu, warna tanaman, garis hari ini, legenda, ringkasan.

**What must not:**
- Zoom atau rentang variabel.
- Menambah penanaman.
- Tampilan bulanan.

**Regression surface:** `getCalendarRows` dan shell tidak berubah.

## Probes
- Database tanpa penanaman aktif → empty state, SVG tidak dirender.
- Dua penanaman di satu petak → dua batang terlihat berbeda.
- Penanaman 110 hari lalu → batang mulai di tepi kiri.
- Reload di tema gelap → warna batang tidak hilang.

## Read first
- `src/components/calendar/timeline.ts` — pemotongan jendela waktu
- `src/components/calendar/PlantingCalendar.tsx` — SVG dan sticky label
- `src/app/(dashboard)/kalender/page.tsx` — sumber data

## Severity
P0: jumlah baris salah, batang warna salah, halaman error. P1: label minggu tidak terbaca di 375 px. P2: tooltip, jarak.

## Verify
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Design check
- Halaman `/kalender` 1440 dan 375, terang dan gelap.
- `craft-floor.md`: kontras label batang, fokus, tanpa overflow halaman.
- `critique.md`: keterbacaan Gantt, garis hari ini jelas, legenda konsisten dengan peta.
- Reviewer boleh mengambil screenshot ke `mktemp -d`.
