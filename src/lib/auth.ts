import { compare } from "bcryptjs";

import { getDb } from "@/db";

export {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  verifySessionToken,
} from "./auth-token";

export type AdminUser = { id: number; username: string };

type UserRow = { id: number; username: string; password_hash: string };

/**
 * Checks a username and password against the seeded `users` table with
 * bcrypt. An empty form, unknown username, and wrong password all return
 * `null` so callers cannot tell which one failed.
 */
export async function authenticate(
  username: string,
  password: string,
): Promise<AdminUser | null> {
  if (!username || !password) return null;

  const row = getDb()
    .prepare("SELECT id, username, password_hash FROM users WHERE username = ?")
    .get(username) as UserRow | undefined;
  if (!row) return null;

  const matches = await compare(password, row.password_hash);
  return matches ? { id: row.id, username: row.username } : null;
}
