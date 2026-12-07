---
id: 2
title: 'Login admin dan penguncian semua halaman dashboard'
kind: backend
status: done
depends: [1]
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
1. [x] GET `/` tanpa cookie merespons 307 ke `/login?next=%2F`.
2. [x] POST login dengan password salah menampilkan pesan `Username atau password salah` dan tidak memasang cookie sesi.
3. [x] POST login `admin` / `admin12345` memasang cookie `kk_session` dengan atribut `HttpOnly`, `SameSite=Lax`, `Path=/`, dan redirect ke `/`.
4. [x] Cookie yang dimodifikasi satu karakter gagal diverifikasi dan dianggap belum login.
5. [x] `/login` saat sudah punya sesi redirect ke `/`.
6. [x] Aksi logout menghapus cookie dan redirect ke `/login`.
7. [x] `/login?next=https%3A%2F%2Fevil.example` setelah login mendarat di `/`, bukan situs luar.
8. [x] `src/middleware.ts` tidak mengimpor `better-sqlite3` maupun `bcryptjs`; `npm run build` membuktikan middleware edge-compatible.

## Log
- base: 0323bdcdd65daefc8458881a3cc92254e1a0711c
- build: done -> LE-PLAN/02-login-sesi/reports/01-builder-r0.md
- review 1: PASS, 0 blocking -> LE-PLAN/02-login-sesi/reports/02-reviewer-r1.md
- verify r1: ok -> reports/02-verify-r1.md
- done
