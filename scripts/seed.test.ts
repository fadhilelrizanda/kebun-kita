import Database from "better-sqlite3";
import { compareSync } from "bcryptjs";
import { describe, expect, test } from "vitest";

import { seed } from "./seed";

const CROPS = [
  { name: "Bayam", color: "#4E8B57", days_to_harvest: 35 },
  { name: "Cabai rawit", color: "#C8553D", days_to_harvest: 90 },
  { name: "Kangkung", color: "#7FB069", days_to_harvest: 30 },
  { name: "Serai", color: "#B5C99A", days_to_harvest: 120 },
  { name: "Terong", color: "#6D4C7D", days_to_harvest: 80 },
  { name: "Tomat", color: "#E07A5F", days_to_harvest: 75 },
];

const RAINFALL_MM: Record<number, number> = {
  1: 384,
  2: 346,
  3: 247,
  4: 163,
  5: 128,
  6: 85,
  7: 68,
  8: 58,
  9: 88,
  10: 135,
  11: 219,
  12: 297,
};

function isoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function monthKey(date: Date): string {
  return isoDate(date).slice(0, 7);
}

function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

function lastTwelveMonths(today: Date): string[] {
  return Array.from({ length: 12 }, (_, index) =>
    monthKey(addMonths(today, index - 11)),
  );
}

function freshDb(): Database.Database {
  return new Database(":memory:");
}

describe("seed", () => {
  test("fills the brief dataset and reports the row counts", () => {
    const db = freshDb();

    const summary = seed(db);

    expect(summary.plots).toBe(24);
    expect(summary.members).toBe(15);
    expect(summary.crops).toBe(6);
    expect(summary.plantings).toBe(20);
    expect(summary.harvests).toBeGreaterThanOrEqual(120);
    expect(summary.harvests).toBeLessThanOrEqual(180);
    expect(summary.rainfall).toBe(12);

    expect(
      db.prepare("SELECT COUNT(*) AS count FROM plots").get(),
    ).toEqual({ count: summary.plots });
    expect(
      db.prepare("SELECT COUNT(*) AS count FROM harvests").get(),
    ).toEqual({ count: summary.harvests });
    db.close();
  });

  test("is deterministic and repeatable on the same database", () => {
    const db = freshDb();

    const first = seed(db);
    const second = seed(db);

    expect(second).toEqual(first);
    expect(
      db.prepare("SELECT COUNT(*) AS count FROM plantings").get(),
    ).toEqual({ count: first.plantings });
    expect(
      db.prepare("SELECT COUNT(*) AS count FROM members").get(),
    ).toEqual({ count: first.members });
    db.close();
  });

  test("writes exactly the A1..F4 grid with consistent row and column", () => {
    const db = freshDb();
    seed(db);

    const plots = db
      .prepare(
        'SELECT code, "row" AS row, "col" AS col, size_m2, status, member_id FROM plots ORDER BY code',
      )
      .all() as Array<{
      code: string;
      row: string;
      col: number;
      size_m2: number;
      status: string;
      member_id: number | null;
    }>;

    const expectedCodes = ["A", "B", "C", "D", "E", "F"].flatMap((row) =>
      [1, 2, 3, 4].map((col) => `${row}${col}`),
    );
    expect(plots.map((plot) => plot.code)).toEqual(expectedCodes);

    for (const plot of plots) {
      expect(plot.row).toBe(plot.code[0]);
      expect(plot.col).toBe(Number(plot.code.slice(1)));
      expect(plot.size_m2).toBeGreaterThanOrEqual(9);
      expect(plot.size_m2).toBeLessThanOrEqual(16);
      expect(["growing", "ready", "empty"]).toContain(plot.status);
      expect(plot.member_id).toBeGreaterThanOrEqual(1);
      expect(plot.member_id).toBeLessThanOrEqual(15);
    }

    db.close();
  });

  test("writes the six crops from the brief", () => {
    const db = freshDb();
    seed(db);

    const crops = db
      .prepare(
        "SELECT name, color, days_to_harvest FROM crops ORDER BY name",
      )
      .all();

    expect(crops).toEqual(CROPS);
    db.close();
  });

  test("writes the twelve calendar months of rainfall", () => {
    const db = freshDb();
    seed(db);

    const rows = db
      .prepare("SELECT month, mm FROM rainfall ORDER BY month")
      .all() as Array<{ month: string; mm: number }>;

    expect(rows).toHaveLength(12);
    expect(rows.map((row) => row.month)).toEqual(
      lastTwelveMonths(new Date()),
    );
    for (const row of rows) {
      expect(row.mm).toBe(RAINFALL_MM[Number(row.month.slice(5))]);
    }

    db.close();
  });

  test("harvests span the last twelve months with valid plots and crops", () => {
    const db = freshDb();
    const today = new Date();
    const todayIso = isoDate(today);
    seed(db);

    const { count } = db
      .prepare("SELECT COUNT(*) AS count FROM harvests")
      .get() as { count: number };
    expect(count).toBeGreaterThanOrEqual(120);
    expect(count).toBeLessThanOrEqual(180);

    const broken = db
      .prepare(
        `SELECT COUNT(*) AS count
         FROM harvests h
         LEFT JOIN plots p ON p.id = h.plot_id
         LEFT JOIN crops c ON c.id = h.crop_id
         WHERE p.id IS NULL OR c.id IS NULL`,
      )
      .get() as { count: number };
    expect(broken.count).toBe(0);

    const future = db
      .prepare("SELECT COUNT(*) AS count FROM harvests WHERE harvested_at > ?")
      .get(todayIso) as { count: number };
    expect(future.count).toBe(0);

    const months = (
      db
        .prepare(
          "SELECT DISTINCT substr(harvested_at, 1, 7) AS month FROM harvests ORDER BY month",
        )
        .all() as Array<{ month: string }>
    ).map((row) => row.month);
    expect(months).toEqual(lastTwelveMonths(today));

    const badWeight = db
      .prepare(
        "SELECT COUNT(*) AS count FROM harvests WHERE kg <= 0 OR round(kg * 10) <> kg * 10",
      )
      .get() as { count: number };
    expect(badWeight.count).toBe(0);

    db.close();
  });

  test("keeps twenty active plantings on twenty different plots", () => {
    const db = freshDb();
    const todayIso = isoDate(new Date());
    seed(db);

    const plantings = db
      .prepare(
        "SELECT plot_id, planted_at, expected_harvest_at FROM plantings",
      )
      .all() as Array<{
      plot_id: number;
      planted_at: string;
      expected_harvest_at: string;
    }>;

    expect(plantings).toHaveLength(20);
    expect(new Set(plantings.map((row) => row.plot_id)).size).toBe(20);
    for (const planting of plantings) {
      expect(planting.expected_harvest_at >= todayIso).toBe(true);
      expect(planting.planted_at < planting.expected_harvest_at).toBe(true);
    }

    db.close();
  });

  test("derives plot status from its active plantings", () => {
    const db = freshDb();
    seed(db);

    const plots = db
      .prepare(
        `SELECT p.id, p.status,
                COUNT(pl.id) AS plantings,
                MIN(pl.expected_harvest_at) AS next_harvest
         FROM plots p
         LEFT JOIN plantings pl ON pl.plot_id = p.id
         GROUP BY p.id`,
      )
      .all() as Array<{
      id: number;
      status: string;
      plantings: number;
      next_harvest: string | null;
    }>;

    const readyLimit = isoDate(
      new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        new Date().getDate() + 14,
      ),
    );

    for (const plot of plots) {
      if (plot.plantings === 0) {
        expect(plot.status).toBe("empty");
      } else if (plot.next_harvest !== null && plot.next_harvest <= readyLimit) {
        expect(plot.status).toBe("ready");
      } else {
        expect(plot.status).toBe("growing");
      }
    }

    expect(plots.filter((plot) => plot.status === "empty")).toHaveLength(4);
    expect(plots.filter((plot) => plot.plantings > 0)).toHaveLength(20);
    db.close();
  });

  test("seeds one admin whose bcrypt hash matches the demo password", () => {
    const db = freshDb();
    seed(db);

    const users = db
      .prepare("SELECT username, password_hash FROM users")
      .all() as Array<{ username: string; password_hash: string }>;

    expect(users).toHaveLength(1);
    expect(users[0].username).toBe("admin");
    expect(users[0].password_hash).not.toBe("admin12345");
    expect(compareSync("admin12345", users[0].password_hash)).toBe(true);
    db.close();
  });
});
