# Kebun Kita

Dashboard kebun komunitas Kebun Kita: satu aplikasi Next.js (App Router, TypeScript)
dengan database SQLite lokal dan seed data demo yang deterministik.

## Kebutuhan

- Node.js 20 atau lebih baru
- npm

## Mulai

```bash
npm install
npm run db:reset
npm run dev
```

Buka <http://localhost:3000>. `npm run db:reset` membuat `data/kebun.db`, menjalankan
migrasi, lalu mengisi ulang data demo. Perintah itu aman dijalankan berulang kali.

## Akun demo

| Username | Password     |
| -------- | ------------ |
| `admin`  | `admin12345` |

Nilai ini adalah kredensial dev yang tetap; halaman `/login` memakainya.

## Login

Semua halaman dashboard butuh sesi. Tanpa sesi, permintaan diarahkan ke
`/login?next=<path>`. Setelah masuk, sesi disimpan di cookie `kk_session`
(`HttpOnly`, `SameSite=Lax`, `Path=/`) selama 7 hari. Tombol **Keluar** di shell
dashboard menghapus cookie dan kembali ke `/login`. Halaman login hanya menerima
`next` berupa path relatif di situs yang sama; URL absolut jatuh ke `/`.

## Perintah

| Perintah            | Kegunaan                                               |
| ------------------- | ------------------------------------------------------ |
| `npm run dev`       | Menjalankan aplikasi di port 3000                      |
| `npm run db:reset`  | Menghapus database, menjalankan migrasi, dan seed ulang |
| `npm run lint`      | Menjalankan ESLint                                     |
| `npm run typecheck` | Memeriksa tipe TypeScript tanpa menghasilkan file      |
| `npm run test`      | Menjalankan tes Vitest                                 |
| `npm run build`     | Build produksi Next.js                                 |

`npm run build` tidak membutuhkan `data/kebun.db`; halaman yang membaca database
wajib memakai `export const dynamic = "force-dynamic"`.

## Struktur folder

```
src/app/                 App Router (layout dan halaman)
src/db/index.ts          Koneksi SQLite singleton (DATABASE_PATH, default data/kebun.db)
src/db/migrate.ts        Runner migrasi SQL + tabel _migrations
src/db/migrations/       Berkas migrasi .sql
scripts/seed.ts          Seed deterministik dan perintah db:reset
scripts/seed.test.ts     Tes isi seed dan idempotensinya
```

## Database

- Lokasi default: `data/kebun.db` (tidak di-commit).
- Ubah lokasi dengan `DATABASE_PATH`; `DATABASE_PATH=:memory:` dipakai tes.
- Driver `better-sqlite3` dengan `journal_mode = WAL`, `foreign_keys = ON`, dan
  `busy_timeout = 5000`.
- Tujuh tabel domain: `plots`, `members`, `crops`, `plantings`, `harvests`,
  `rainfall`, `users`.

## Environment

Salin `.env.example` menjadi `.env.local` bila perlu. `AUTH_SECRET` menandatangani
cookie sesi. Bila kosong, aplikasi memakai default dev `dev-only-secret-change-me`
dan menulis satu peringatan di log; set nilai acak untuk pemakaian nyata. Mengganti
nilai ini membuat semua sesi lama tidak berlaku.
