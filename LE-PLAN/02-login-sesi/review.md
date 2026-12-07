---
id: 2
title: 'Login admin dan penguncian semua halaman dashboard'
verify:
  - 'npm run lint'
  - 'npm run typecheck'
  - 'npm run test'
  - 'npm run build'
---

## Goal
Halaman `/login` menerima `admin` / `admin12345` dan memasang cookie sesi HttpOnly bertanda tangan, sedangkan setiap halaman dashboard menolak permintaan tanpa sesi dengan redirect ke `/login?next=<path>`. Setelah plan ini tidak ada halaman dashboard yang bisa dibuka tanpa login.

## Scope
- In: `bcryptjs` verifikasi password, `jose` HS256 JWT di cookie `kk_session`.
- In: Server Action `login` dan `logout`.
- In: `src/middleware.ts` yang menjaga semua rute kecuali `/login`, `/_next`, `/favicon.ico`.
- In: Halaman login dengan form, pesan error, dan redirect `next` yang aman.
- In: Tombol keluar di shell dashboard (dipasang di plan 04, aksinya disiapkan di sini).
- Out: Registrasi, reset password, peran selain admin.
- Out: Rate limiting dan lockout.
- Out: Merancang tampilan lengkap shell dashboard.

## Acceptance criteria
1. [ ] GET `/` tanpa cookie merespons 307 ke `/login?next=%2F`.
2. [ ] POST login dengan password salah menampilkan pesan `Username atau password salah` dan tidak memasang cookie sesi.
3. [ ] POST login `admin` / `admin12345` memasang cookie `kk_session` dengan atribut `HttpOnly`, `SameSite=Lax`, `Path=/`, dan redirect ke `/`.
4. [ ] Cookie yang dimodifikasi satu karakter gagal diverifikasi dan dianggap belum login.
5. [ ] `/login` saat sudah punya sesi redirect ke `/`.
6. [ ] Aksi logout menghapus cookie dan redirect ke `/login`.
7. [ ] `/login?next=https%3A%2F%2Fevil.example` setelah login mendarat di `/`, bukan situs luar.
8. [ ] `src/middleware.ts` tidak mengimpor `better-sqlite3` maupun `bcryptjs`; `npm run build` membuktikan middleware edge-compatible.

## How to check
1. Jalankan `npm run dev` dan `curl -sI localhost:3000/`; periksa `307` dan `location: /login?next=%2F`.
2. `curl -s -X POST .../login -d 'username=admin&password=salah'` (atau lewat form) → halaman memuat `Username atau password salah`, respons tanpa `set-cookie: kk_session`.
3. Login benar → respons memuat `set-cookie: kk_session=...; Path=/; HttpOnly; SameSite=Lax` dan `location: /`.
4. Ambil cookie, ubah satu karakter di tengah, minta `/` → 307 ke `/login`.
5. Dengan cookie valid, minta `/login` → 307 ke `/`.
6. Panggil aksi logout (form POST) → `set-cookie` dengan `Max-Age=0` dan redirect `/login`.
7. Login dengan `?next=https%3A%2F%2Fevil.example` → `location: /`.
8. `grep -n 'better-sqlite3\|bcryptjs' src/middleware.ts` kosong dan `npm run build` exit 0.

## Standards
ADR 0002. Keamanan: cookie `HttpOnly`, `SameSite=Lax`, bukan localStorage; pesan error tidak membedakan username; `next` divalidasi; secret tidak di-commit (hanya default dev di kode dengan catatan README). Kualitas tes: tes token memakai `jose` publik, bukan memeriksa string JWT mentah.

## Spec
**What must exist:**
- `/login` dengan form dan aksi server.
- Middleware mengunci semua rute kecuali `/login` dan aset.
- Cookie `kk_session` HttpOnly.
- `safeNext`.

**What must not:**
- Registrasi atau multi-user.
- NextAuth atau dependensi auth lain.
- Rate limiting.

**Regression surface:** Halaman `/` yang sudah ada tetap bisa dibuka dengan sesi; aset `/_next` tidak terblokir.

## Probes
- Token dengan `exp` lampau → `/` redirect.
- Login dengan `username=ADMIN` → gagal (case-sensitive).
- `next=//evil.example` → `/`.
- Cookie tanpa tanda tangan valid → redirect, tanpa 500.

## Read first
- `src/middleware.ts` — satu-satunya gerbang; matcher mudah salah
- `src/lib/safe-redirect.ts` — celah open redirect
- `src/app/login/actions.ts` — atribut cookie dan redirect

## Severity
P0: halaman dashboard terbuka tanpa sesi, open redirect, atau cookie tidak HttpOnly. P1: pesan error membocorkan username, logout tidak menghapus cookie. P2: teks tombol.

## Verify
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.
