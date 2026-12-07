import type Database from "better-sqlite3";
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";

import { getKpi } from "./queries";
import { testDb } from "./test-db";

const NOW = new Date("2026-12-07T12:00:00.000Z");
const MONTH = "2026-12";

let db: Database.Database;

function scalar(sql: string, ...params: unknown[]): number {
  const row = db.prepare(sql).get(...params) as { value: number };
  return Number(row.value);
}

beforeAll(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});

beforeEach(() => {
  db = testDb();
});

afterAll(() => {
  db.close();
  vi.useRealTimers();
});

describe("getKpi", () => {
  test("matches direct SQL aggregates on the seeded database", () => {
    const expected = {
      activePlots: scalar("SELECT COUNT(*) AS value FROM plots WHERE status != 'empty'"),
      growingCrops: scalar(
        "SELECT COUNT(*) AS value FROM plantings WHERE expected_harvest_at >= '2026-12-07'",
      ),
      monthKg: scalar(
        "SELECT COALESCE(SUM(kg), 0) AS value FROM harvests WHERE substr(harvested_at, 1, 7) = ?",
        MONTH,
      ),
      members: scalar("SELECT COUNT(*) AS value FROM members"),
    };

    expect(getKpi()).toEqual(expected);
    expect(expected.activePlots).toBe(20);
    expect(expected.growingCrops).toBe(20);
    expect(expected.members).toBe(15);
  });

  test("ignores harvests outside the current calendar month", () => {
    const before = getKpi().monthKg;

    db.prepare(
      "INSERT INTO harvests (plot_id, crop_id, kg, harvested_at) VALUES (1, 1, 50, '2026-11-30'), (1, 1, 70, '2027-01-01')",
    ).run();

    expect(getKpi().monthKg).toBe(before);
  });

  test("returns zeros when the domain tables are empty", () => {
    db.exec(
      "DELETE FROM harvests; DELETE FROM plantings; DELETE FROM plots; DELETE FROM members;",
    );

    expect(getKpi()).toEqual({
      activePlots: 0,
      growingCrops: 0,
      monthKg: 0,
      members: 0,
    });
  });
});
