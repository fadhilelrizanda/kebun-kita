import type Database from "better-sqlite3";
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";

import { getCalendarRows, getKpi, getPlotMap } from "./queries";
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

describe("getPlotMap", () => {
  test("returns all 24 grid plots in row/column order with the documented shape", () => {
    const plots = getPlotMap();
    const codes = ["A", "B", "C", "D", "E", "F"].flatMap((row) =>
      [1, 2, 3, 4].map((col) => `${row}${col}`),
    );

    expect(plots).toHaveLength(24);
    expect(plots.map((plot) => plot.code)).toEqual(codes);
    for (const plot of plots) {
      expect(Object.keys(plot).sort()).toEqual([
        "code",
        "col",
        "cropNames",
        "expectedHarvestAt",
        "id",
        "memberName",
        "row",
        "sizeM2",
        "status",
      ]);
    }
  });

  test("mirrors active plantings and leaves empty plots bare", () => {
    const plots = getPlotMap();
    const empty = plots.filter((plot) => plot.status === "empty");

    expect(empty).toHaveLength(4);
    for (const plot of empty) {
      expect(plot.memberName).toBeNull();
      expect(plot.expectedHarvestAt).toBeNull();
      expect(plot.cropNames).toEqual([]);
    }

    const active = plots.filter((plot) => plot.status !== "empty");
    expect(active).toHaveLength(20);
    for (const plot of active) {
      const plantings = db
        .prepare(
          `SELECT c.name AS cropName, pl.expected_harvest_at AS expectedHarvestAt
           FROM plantings pl JOIN crops c ON c.id = pl.crop_id
           WHERE pl.plot_id = ? AND pl.expected_harvest_at >= ?
           ORDER BY pl.expected_harvest_at, c.name, pl.id`,
        )
        .all(plot.id, "2026-12-07") as Array<{
        cropName: string;
        expectedHarvestAt: string;
      }>;
      const member = db
        .prepare(
          "SELECT m.name AS name FROM plots p JOIN members m ON m.id = p.member_id WHERE p.id = ?",
        )
        .get(plot.id) as { name: string };

      expect(plantings.length).toBeGreaterThan(0);
      expect(plot.cropNames).toEqual(plantings.map((row) => row.cropName));
      expect(plot.expectedHarvestAt).toBe(plantings[0].expectedHarvestAt);
      expect(plot.memberName).toBe(member.name);
    }
  });

  test("status agrees with whether the plot has an active planting", () => {
    for (const plot of getPlotMap()) {
      const active = scalar(
        "SELECT COUNT(*) AS value FROM plantings WHERE plot_id = ? AND expected_harvest_at >= ?",
        plot.id,
        "2026-12-07",
      );
      expect(plot.status === "empty").toBe(active === 0);
      if (active > 0) expect(["growing", "ready"]).toContain(plot.status);
    }
  });
});

describe("getCalendarRows", () => {
  test("returns the 20 active plantings ordered by planted date", () => {
    const rows = getCalendarRows();

    expect(rows).toHaveLength(20);
    const planted = rows.map((row) => row.plantedAt);
    expect(planted).toEqual([...planted].sort());

    for (const row of rows) {
      const source = db
        .prepare(
          `SELECT pl.id AS plantingId, p.code AS plotCode, c.name AS cropName, c.color AS cropColor,
                  pl.planted_at AS plantedAt, pl.expected_harvest_at AS expectedHarvestAt
           FROM plantings pl
           JOIN plots p ON p.id = pl.plot_id
           JOIN crops c ON c.id = pl.crop_id
           WHERE pl.id = ?`,
        )
        .get(row.plantingId);

      expect(row).toEqual(source);
      expect(row.expectedHarvestAt >= "2026-12-07").toBe(true);
    }
  });

  test("excludes plantings whose expected harvest is in the past", () => {
    const today = "2026-12-07";
    const past = db
      .prepare(
        `INSERT INTO plantings (plot_id, crop_id, planted_at, expected_harvest_at)
         VALUES (1, 1, '2026-01-01', '2026-12-06')`,
      )
      .run();

    expect(Number(past.lastInsertRowid)).toBeGreaterThan(0);
    expect(getCalendarRows()).toHaveLength(20);
  });
});
