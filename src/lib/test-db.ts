import type Database from "better-sqlite3";

import { getDb } from "@/db";
import { seed } from "../../scripts/seed";

/**
 * Returns the process-wide in-memory database, migrated and seeded with the
 * deterministic demo dataset. The singleton is shared with the query modules,
 * so tests exercise the same connection production code uses.
 */
export function testDb(): Database.Database {
  process.env.DATABASE_PATH = ":memory:";
  const db = getDb();
  seed(db);
  return db;
}
