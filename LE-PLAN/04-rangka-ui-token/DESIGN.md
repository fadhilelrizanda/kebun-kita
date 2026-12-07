---
name: Kebun Kita
description: Dashboard kebun komunitas 24 petak — hangat, daun dan tanah
colors:
  leaf: "#2F5D3A"
  shoot: "#7FB069"
  cream: "#F4EFE3"
  terracotta: "#C8553D"
  earth: "#6B4F3A"
  sky: "#5B8DB8"
  bg: "#F4EFE3"
  surface: "#FBF8F1"
  ink: "#2A2218"
  muted: "#6B5A47"
  border: "#DED4C0"
  dark-bg: "#1C1712"
  dark-surface: "#241D16"
  dark-ink: "#F2EAD9"
  dark-muted: "#B8A98F"
  dark-border: "#3A3025"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "44px"
    fontWeight: 800
    lineHeight: 1.15
  title:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.06em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "18px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "24px"
  button-primary:
    backgroundColor: "{colors.leaf}"
    textColor: "{colors.cream}"
    rounded: "{rounded.md}"
    padding: "10px 18px"
    height: "44px"
  stat-tile:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "20px"
---

# Design System: Kebun Kita

## Overview

**Creative North Star: "Kebun Pagi"** — kertas krem yang dijemur matahari, daun segar, dan tanah basah. Dashboard ini hangat dan terang, bukan panel admin abu-abu.

Karakter: permukaan krem bertumpuk, garis tipis tanah, tinta hangat, aksen terakota hanya untuk tindakan dan hal yang siap panen. Angka besar dan tabular, grafik sebagai ilustrasi utama.

**Key Characteristics:**
- Krem kertas sebagai kanvas, hijau daun sebagai struktur, pucuk dan terakota sebagai data dan aksi.
- Sudut membulat 12–18 px, bayangan lembut hanya saat hover.
- Ilustrasi daun dan ikon sebagai SVG inline.
- Mode gelap berbasis tanah gelap (#1C1712), bukan hitam murni.

## Colors

Palet dari brief, dipakai dengan peran tetap.

### Primary
- **Daun / leaf** (#2F5D3A): navigasi aktif, judul, tombol utama, garis fokus struktural.
- **Pucuk / shoot** (#7FB069): status tumbuh, area panen, aksen data positif.
- **Terakota / terracotta** (#C8553D): status siap panen, aksi destruktif, garis "Hari ini", error.

### Secondary
- **Langit / sky** (#5B8DB8): curah hujan, fokus ring, tautan.
- **Tanah / earth** (#6B4F3A): jalan setapak, garis, teks sekunder terang.

### Neutral
- **Krem / bg** (#F4EFE3): kanvas terang.
- **Permukaan** (#FBF8F1): kartu di atas kanvas.
- **Tinta** (#2A2218): teks utama.
- **Muted** (#6B5A47): label sekunder.
- **Border** (#DED4C0): garis 1 px.

**The Rarity Rule.** Terakota menempati ≤ 10% layar; ia hanya menandai aksi dan petak siap panen.

## Typography

**Body & Display Font:** Plus Jakarta Sans (fallback `ui-sans-serif, system-ui, sans-serif`), dimuat lewat `@fontsource/plus-jakarta-sans` weight 400/600/800.

**Character:** sans yang ramah dan bulat, tegas di angka. Semua angka memakai `font-variant-numeric: tabular-nums`.

### Hierarchy
- **Display** (800, 44px, 1.15): judul halaman Ringkasan.
- **Title** (700, 22px, 1.25): judul kartu.
- **Body** (400, 15px, 1.55): teks isi, maksimum 72ch.
- **Label** (600, 12px, 0.06em, kapital): label KPI dan sumbu chart.
- **Angka KPI** (800, 30px, tabular): nilai kartu.

## Layout

Konten maksimum 1280 px, padding 32 px di ≥ 768 px dan 16 px di bawahnya. Grid shell `240px 1fr` di ≥ 1024 px; di bawah 768 px sidebar menjadi bar bawah 64 px (lima ikon + label, target sentuh ≥ 44 px). Header 72 px. Grid KPI 4 → 2 → 1 kolom pada 1024/640. Spasi mengikuti skala 4/8/12/16/24/32/48/64.

## Elevation & Depth

Datar saat diam; ketinggian lewat bidang tonal (krem → permukaan) dan border 1 px. Bayangan hanya muncul pada hover kartu: `0 2px 10px rgba(58,42,28,.08)`.

## Shapes

Radius 8 px (elemen kecil), 12 px (input, tombol, batang kalender), 18 px (kartu, peta), 999 px (pil legenda). Tanpa sudut tajam. Garis 1 px untuk pemisah, 2 px untuk fokus.

## Components

- **Card**: `--surface`, radius 18, border 1 px `--border`, padding 24; state hover menaikkan border ke `--earth` 0,4.
- **StatTile**: label 12 px kapital muted, nilai 30 px 800 tabular, delta/catatan 13 px; state memuat menampilkan kerangka 3 baris.
- **Button primary**: latar `--leaf`, teks `--cream`, radius 12, tinggi 44 px; hover `#264B2F`; fokus ring 2 px `--sky` offset 2; disabled 0,5.
- **Plot cell**: radius 12; growing isi `--shoot` 0,55 + tepi `--leaf` 2 px; ready isi `--terracotta` 0,2 + tepi `--terracotta`; empty transparan garis putus `--border`; terpilih tepi 3 px + ring `--sky`.
- **Chart axis**: label 11 px muted tabular, grid 1 px `--border` 0,4, tooltip `<title>` native.

## Do's and Don'ts

**Do**
- Pakai token di frontmatter ini; jangan menulis hex baru di komponen.
- Bedakan status dengan bentuk/ikon + label, bukan warna saja.
- Pertahankan kontras ≥ 4,5:1 di kedua tema.
- Angka selalu tabular.

**Don't**
- Jangan memakai hitam murni atau abu netral dingin untuk latar gelap.
- Jangan memakai bayangan berat, gradien ungu, atau glassmorphism.
- Jangan mengambil font, ikon, atau gambar dari internet saat runtime.
- Jangan memakai lebih dari satu aksen hangat bersamaan di satu kartu.
