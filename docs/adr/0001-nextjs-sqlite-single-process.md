# 0001. Next.js App Router with SQLite in one process

- Status: accepted
- Date: 2026-12-07

## Context

Kebun Kita is a single-admin community-garden dashboard: one login, four pages, six read queries and one write form. The brief allows SQLite or Postgres and requires migrations, a repeatable seed, one dev command on one port, and automated tests for data logic. The build runs in a sandbox with no database service.

## Decision

Use Next.js (App Router, TypeScript) with `better-sqlite3` and SQL files under `src/db/migrations/`, run by a small migration script. Pages are React Server Components that call typed query functions; the harvest form is a Server Action. Styling is CSS Modules over one token sheet; charts are hand-written SVG components.

## Consequences

- One `npm run dev` on port 3000; no API server, no CORS, no client fetch layer.
- SQLite needs no service; the database file is created and migrated locally and can be deleted at any time.
- `better-sqlite3` is native; it builds with the sandbox toolchain. Pages that read the database set `export const dynamic = "force-dynamic"` so `next build` never needs the database.
- Server Components keep the SVG map and charts server-rendered; only the theme toggle, chart legend and map hover run on the client.
- Postgres is explicitly out; migrating later means replacing the driver and the SQL dialect.
