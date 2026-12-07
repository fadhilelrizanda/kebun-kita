import Database from "better-sqlite3";
import { describe, expect, test } from "vitest";

import { migrate } from "@/db/migrate";

const DOMAIN_TABLES = [
  "crops",
  "harvests",
  "members",
  "plantings",
  "plots",
  "rainfall",
  "users",
];

function tableNames(db: Database.Database): string[] {
  return db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
    .all()
    .map((row) => (row as { name: string }).name);
}

describe("migrate", () => {
  test("creates the seven domain tables plus the migrations ledger", () => {
    const db = new Database(":memory:");

    const applied = migrate(db);

    expect(applied).toEqual(["0001_init"]);
    expect(tableNames(db)).toEqual(["_migrations", ...DOMAIN_TABLES]);
    db.close();
  });

  test("is idempotent and records each migration once", () => {
    const db = new Database(":memory:");

    expect(migrate(db)).toEqual(["0001_init"]);
    expect(migrate(db)).toEqual([]);

    const ledger = db
      .prepare("SELECT name FROM _migrations ORDER BY name")
      .all()
      .map((row) => (row as { name: string }).name);

    expect(ledger).toEqual(["0001_init"]);
    expect(tableNames(db)).toHaveLength(8);
    db.close();
  });
});
