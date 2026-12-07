import fs from "node:fs";
import path from "node:path";

import Database from "better-sqlite3";

const DEFAULT_DATABASE_PATH = "data/kebun.db";

let db: Database.Database | null = null;

/**
 * Returns the process-wide SQLite connection, creating the data directory and
 * the database file when they do not exist yet.
 *
 * Override the location with `DATABASE_PATH` (`:memory:` works for tests).
 */
export function getDb(): Database.Database {
  if (db) return db;

  const databasePath = process.env.DATABASE_PATH ?? DEFAULT_DATABASE_PATH;
  if (databasePath !== ":memory:") {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  }

  db = new Database(databasePath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");

  return db;
}
