# 0002. Signed HttpOnly cookie for the admin session

- Status: accepted
- Date: 2026-12-07

## Context

Every dashboard page must be closed without a login. The only account is the demo admin (`admin` / `admin12345`, a fixed dev value per the brief). Options were a signed cookie, NextAuth, or a localStorage token.

## Decision

Hash the seeded password with `bcryptjs` and verify it in a Server Action at `/login`. On success issue an HS256 JWT (`jose`) in the `kk_session` cookie: `HttpOnly`, `SameSite=Lax`, `Path=/`, 7 days, secret from `AUTH_SECRET` with a documented dev default. `src/middleware.ts` verifies the cookie for every route except `/login` and static assets and redirects to `/login?next=<path>` otherwise. The layout re-reads the session server-side and renders the admin name and logout button.

## Consequences

- No client-side token, so XSS cannot read the session; CSRF is limited by `SameSite=Lax` and Server Actions' origin checks.
- Middleware verifies the JWT on the edge, so `jose` must stay edge-compatible (no `bcryptjs` or `better-sqlite3` import there).
- Rotating `AUTH_SECRET` logs everyone out, which is acceptable for a demo.
- NextAuth is out: it adds configuration and a session store for one fixed account.
