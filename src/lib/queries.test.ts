import type Database from "better-sqlite3";
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";

import {
  getCalendarRows,
  getKpi,
  getMonthlyHarvests,
  getNextHarvests,
  getPlotMap,
  getRecentHarvests,
  getSeasonData,
} from "./queries";
import { migrate } from "@/db/migrate";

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

describe("empty database", () => {
  test("returns valid empty shapes when the tables have no rows", () => {
    db.exec(
      "DELETE FROM harvests; DELETE FROM plantings; DELETE FROM rainfall; DELETE FROM plots; DELETE FROM crops; DELETE FROM members;",
    );

    expect(getKpi()).toEqual({
      activePlots: 0,
      growingCrops: 0,
      monthKg: 0,
      members: 0,
    });
    expect(getPlotMap()).toEqual([]);
    expect(getCalendarRows()).toEqual([]);
    expect(getNextHarvests(5)).toEqual([]);
    expect(getRecentHarvests(15)).toEqual([]);
    expect(getMonthlyHarvests().every((point) => point.kg === 0)).toBe(true);
    expect(getMonthlyHarvests()).toHaveLength(12);
    expect(getSeasonData()).toEqual({
      crops: [],
      months: MONTHS,
      series: [],
      rainfall: new Array(12).fill(0),
    });
  });

  test("does not throw before the schema has been migrated", () => {
    for (const table of [
      "harvests",
      "plantings",
      "rainfall",
      "plots",
      "crops",
      "members",
      "users",
    ]) {
      db.exec(`DROP TABLE ${table}`);
    }

    try {
      expect(getKpi()).toEqual({
        activePlots: 0,
        growingCrops: 0,
        monthKg: 0,
        members: 0,
      });
      expect(getPlotMap()).toEqual([]);
      expect(getCalendarRows()).toEqual([]);
      expect(getNextHarvests(5)).toEqual([]);
      expect(getRecentHarvests(15)).toEqual([]);
      expect(getMonthlyHarvests()).toEqual(
        MONTHS.map((month) => ({ month, kg: 0 })),
      );
      expect(getSeasonData()).toEqual({
        crops: [],
        months: MONTHS,
        series: [],
        rainfall: new Array(12).fill(0),
      });
    } finally {
      db.exec("DELETE FROM _migrations");
      migrate(db);
    }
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

const MONTHS = [
  "2026-01",
  "2026-02",
  "2026-03",
  "2026-04",
  "2026-05",
  "2026-06",
  "2026-07",
  "2026-08",
  "2026-09",
  "2026-10",
  "2026-11",
  "2026-12",
];

function monthKg(month: string): number {
  return scalar(
    "SELECT COALESCE(SUM(kg), 0) AS value FROM harvests WHERE substr(harvested_at, 1, 7) = ?",
    month,
  );
}

describe("getMonthlyHarvests", () => {
  test("returns twelve consecutive months ending with the current month", () => {
    const points = getMonthlyHarvests();

    expect(points.map((point) => point.month)).toEqual(MONTHS);
    for (const point of points) {
      expect(point.kg).toBe(monthKg(point.month));
    }
  });

  test("sums to the total harvest table", () => {
    const total = getMonthlyHarvests().reduce((sum, point) => sum + point.kg, 0);
    const tableTotal = scalar("SELECT COALESCE(SUM(kg), 0) AS value FROM harvests");

    expect(total).toBeCloseTo(tableTotal, 10);
  });

  test("keeps a zero point for a month without harvests", () => {
    db.prepare("DELETE FROM harvests WHERE substr(harvested_at, 1, 7) = '2026-06'").run();

    const points = getMonthlyHarvests();

    expect(points).toHaveLength(12);
    expect(points.find((point) => point.month === "2026-06")).toEqual({
      month: "2026-06",
      kg: 0,
    });
  });

  test("adds two harvests recorded on the same day", () => {
    db.prepare("DELETE FROM harvests WHERE substr(harvested_at, 1, 7) = '2026-07'").run();
    db.prepare(
      "INSERT INTO harvests (plot_id, crop_id, kg, harvested_at) VALUES (1, 1, 2.5, '2026-07-10'), (1, 1, 3, '2026-07-10')",
    ).run();

    expect(
      getMonthlyHarvests().find((point) => point.month === "2026-07"),
    ).toEqual({ month: "2026-07", kg: 5.5 });
  });
});

describe("getSeasonData", () => {
  test("returns crops and a twelve-value series per crop", () => {
    const season = getSeasonData();

    expect(season.months).toEqual(MONTHS);
    expect(season.crops.map((crop) => crop.name)).toEqual([
      "Kangkung",
      "Bayam",
      "Cabai rawit",
      "Tomat",
      "Terong",
      "Serai",
    ]);
    expect(season.series).toHaveLength(season.crops.length);
    for (const row of season.series) {
      expect(row.values).toHaveLength(12);
      expect(season.crops.some((crop) => crop.id === row.cropId)).toBe(true);
    }
  });

  test("sums every crop series to the monthly harvest total", () => {
    const season = getSeasonData();
    const seasonTotal = season.series.reduce(
      (sum, row) => sum + row.values.reduce((rowSum, value) => rowSum + value, 0),
      0,
    );
    const monthlyTotal = getMonthlyHarvests().reduce(
      (sum, point) => sum + point.kg,
      0,
    );

    expect(seasonTotal).toBeCloseTo(monthlyTotal, 10);
  });

  test("reads rainfall from the table for the same twelve months", () => {
    const season = getSeasonData();
    const rainfall = db
      .prepare("SELECT month, mm FROM rainfall ORDER BY month")
      .all() as Array<{ month: string; mm: number }>;

    expect(season.rainfall).toEqual(
      MONTHS.map(
        (month) => rainfall.find((row) => row.month === month)?.mm ?? 0,
      ),
    );
    expect(season.rainfall).toEqual([
      384, 346, 247, 163, 128, 85, 68, 58, 88, 135, 219, 297,
    ]);
  });

  test("keeps a crop with no harvests in the legend with a zero series", () => {
    const serai = db
      .prepare("SELECT id FROM crops WHERE name = 'Serai'")
      .get() as { id: number };
    db.prepare("DELETE FROM harvests WHERE crop_id = ?").run(serai.id);

    const season = getSeasonData();
    const series = season.series.find((row) => row.cropId === serai.id);

    expect(season.crops.some((crop) => crop.id === serai.id)).toBe(true);
    expect(series?.values).toEqual(new Array(12).fill(0));
  });
});

describe("getNextHarvests", () => {
  test("returns at most five active plantings closest to harvest", () => {
    const rows = getNextHarvests(5);
    const expected = db
      .prepare(
        `SELECT p.code AS plotCode, c.name AS cropName, c.color AS cropColor,
                pl.expected_harvest_at AS expectedHarvestAt
         FROM plantings pl
         JOIN plots p ON p.id = pl.plot_id
         JOIN crops c ON c.id = pl.crop_id
         WHERE pl.expected_harvest_at >= ?
         ORDER BY pl.expected_harvest_at, pl.id
         LIMIT 5`,
      )
      .all("2026-12-07");

    expect(rows).toHaveLength(5);
    expect(rows).toEqual(expected);
  });

  test("honours a smaller limit", () => {
    expect(getNextHarvests(2)).toHaveLength(2);
    expect(getNextHarvests(0)).toHaveLength(0);
  });
});

describe("getRecentHarvests", () => {
  test("returns the fifteen newest harvests, newest first", () => {
    const plot = db
      .prepare("SELECT id FROM plots WHERE code = 'A1'")
      .get() as { id: number };
    const crop = db
      .prepare("SELECT id FROM crops WHERE name = 'Kangkung'")
      .get() as { id: number };
    const inserted = db
      .prepare(
        "INSERT INTO harvests (plot_id, crop_id, kg, harvested_at) VALUES (?, ?, ?, ?)",
      )
      .run(plot.id, crop.id, 4.2, "2026-12-07");

    const rows = getRecentHarvests(15);

    expect(rows).toHaveLength(15);
    expect(rows[0]).toEqual({
      id: Number(inserted.lastInsertRowid),
      plotCode: "A1",
      cropName: "Kangkung",
      cropColor: "#7FB069",
      kg: 4.2,
      harvestedAt: "2026-12-07",
    });
    const dates = rows.map((row) => row.harvestedAt);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  test("orders same-day harvests by newest row first", () => {
    const first = db
      .prepare(
        "INSERT INTO harvests (plot_id, crop_id, kg, harvested_at) VALUES (1, 1, 1, '2026-12-07')",
      )
      .run();
    const second = db
      .prepare(
        "INSERT INTO harvests (plot_id, crop_id, kg, harvested_at) VALUES (1, 1, 2, '2026-12-07')",
      )
      .run();

    expect(
      getRecentHarvests(2).map((row) => row.id),
    ).toEqual([Number(second.lastInsertRowid), Number(first.lastInsertRowid)]);
  });

  test("honours a smaller limit", () => {
    expect(getRecentHarvests(1)).toHaveLength(1);
    expect(getRecentHarvests(0)).toHaveLength(0);
  });
});
