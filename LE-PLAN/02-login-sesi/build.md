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

## Context
- Tabel `users` dari plan 01 berisi `admin` dan hash bcrypt.
- `GLOSSARY.md`: Admin = satu-satunya login; Anggota bukan login.
- ADR `docs/adr/0002-cookie-session-auth.md` mengikat pilihan cookie HttpOnly, bukan localStorage.
- `src/db/index.ts` (plan 01) menyediakan `getDb()`; `scripts/seed.ts` menyediakan hash.

## Design
- `src/lib/auth.ts`:
  `export const SESSION_COOKIE = 'kk_session'`;
  `export async function createSessionToken(payload: {sub:string; username:string}): Promise<string>` (7 hari, `SignJWT` HS256);
  `export async function verifySessionToken(token: string|undefined): Promise<{username:string}|null>`;
  `export async function authenticate(username: string, password: string): Promise<{id:number; username:string}|null>` — baca `users` lewat `getDb()`, `bcrypt.compare`.
  Secret: `process.env.AUTH_SECRET ?? 'dev-only-secret-change-me'`; dev default boleh, dicatat di README.
- `src/middleware.ts` hanya memakai `verifySessionToken` dari `jose` (Web Crypto), matcher `['/((?!_next/static|_next/image|favicon.ico|login).*)']`, dan mengembalikan redirect dengan `next` = path + query asli.
- `src/app/login/actions.ts`: `'use server'`; `login(prevState, formData)` mengembalikan `{error?: string}`; `logout()` — keduanya `redirect` di akhir. Halaman login adalah Server Component yang membaca `searchParams.next`, divalidasi: hanya path relatif yang dimulai `/` dan tidak diawali `//` atau `/\`.
- `src/lib/safe-redirect.ts`: `export function safeNext(next: string | undefined): string` (default `/`); fungsi murni, batas tes unit.
- Batas tes: `src/lib/auth.test.ts` menguji `createSessionToken`/`verifySessionToken` bolak-balik, token yang diubah, dan kedaluwarsa (payload `exp` lampau); `src/lib/safe-redirect.test.ts` menguji lima input termasuk `https://evil.example`, `//evil.example`, `/peta?plot=A1`.
- Halaman login memakai token DESIGN.md plan 04 bila sudah ada; bila belum, inline style minimal dan diganti di plan 04.

## Steps
1. **Fungsi murni** — Files: `src/lib/safe-redirect.ts`, `src/lib/safe-redirect.test.ts`. Test first: tabel kasus di atas. Done when: `npm run test -- safe-redirect` lulus.
2. **Token sesi** — Files: `src/lib/auth.ts` (token bagian), `src/lib/auth.test.ts`. Change: `jose` HS256, `exp` 7 hari, `iss: 'kebun-kita'`. Test first: round-trip, tamper, expired. Done when: tes lulus.
3. **Autentikasi DB** — Files: `src/lib/auth.ts` (fungsi `authenticate`), `src/lib/auth.db.test.ts`. Change: baca `users` dari database `:memory:` yang di-seed. Test first: password benar mengembalikan user, salah `null`, username tak dikenal `null`. Done when: tes lulus.
4. **Middleware dan aksi** — Files: `src/middleware.ts`, `src/app/login/page.tsx`, `src/app/login/actions.ts`, `src/app/(dashboard)/layout.tsx` (shell minimal berisi tombol keluar). Change: seperti `## Design`; `cookies().set` dengan atribut lengkap; `logout` menghapus cookie. Done when: `npm run build` lulus dan probe `curl -I localhost:3000/` memberi 307 ke `/login`.

## Files
**May touch:** `src/lib/auth.ts`, `src/lib/safe-redirect.ts`, `src/middleware.ts`, `src/app/login/**`, `src/app/(dashboard)/layout.tsx`, `src/lib/*.test.ts`, `README.md`

**Must not touch:** `src/db/migrations/**`, `scripts/seed.ts`, `LE-PLAN/**`, `GLOSSARY.md`, `docs/adr/**`

## Edge cases
- `AUTH_SECRET` tidak diset: memakai default dev dan menulis peringatan sekali di log; produksi di luar cakupan.
- Cookie kedaluwarsa: middleware menganggap belum login dan redirect; tidak ada loop karena `/login` dikecualikan.
- Form kosong: `authenticate('','')` mengembalikan `null` tanpa query yang error.
- Username dengan spasi/karakter aneh: dibandingkan persis, tidak ditemukan, pesan sama dengan password salah (tidak membocorkan user mana yang ada).
- `next` berupa URL absolut, `//host`, atau `\\host`: jatuh ke `/`.

## Decisions
- Cookie HttpOnly + JWT HS256 (ADR 0002), bukan NextAuth, karena satu akun tetap.
- Pesan error tunggal untuk semua kegagalan login agar tidak bisa dipakai menebak username.
- Middleware memakai `jose` saja agar tetap edge-compatible; `bcryptjs` hanya di Server Action.

## Risks
- `middleware.ts` di root `src/` diabaikan bila `next.config` memakai `srcDir` lain → verifikasi dengan `npm run build` dan probe redirect.
- `cookies()` di Next 15 asinkron → `await cookies()`.
- Redirect terbuka bila `next` dipercaya mentah → semua jalur lewat `safeNext`.

## Verify
Keempat perintah exit 0; `npm run build` membuktikan middleware tidak menarik modul Node-only.
- `npm run lint` — exit 0.
- `npm run typecheck` — exit 0.
- `npm run test` — exit 0.
- `npm run build` — exit 0.

## Done
Semua kriteria terpenuhi, verify exit 0, tidak ada halaman dashboard yang terbuka tanpa sesi.
