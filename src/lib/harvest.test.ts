import type Database from "better-sqlite3";
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";

import { createHarvest, validateHarvest } from "./harvest";
import { getMonthlyHarvests } from "./queries";
import { testDb } from "./test-db";

const NOW = new Date("2026-12-07T12:00:00.000Z");
const TODAY = "2026-12-07";

const VALID = {
  plotId: 1,
  cropId: 1,
  kg: 2.5,
  harvestedAt: TODAY,
};

let db: Database.Database;

function countHarvests(): number {
  const row = db.prepare("SELECT COUNT(*) AS value FROM harvests").get() as {
    value: number;
  };
  return Number(row.value);
}

function currentMonthKg(): number {
  return (
    getMonthlyHarvests().find((point) => point.month === "2026-12")?.kg ?? 0
  );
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

describe("validateHarvest", () => {
  test("accepts valid input and normalises numeric form strings", () => {
    expect(
      validateHarvest({ plotId: "1", cropId: "1", kg: "2.5", harvestedAt: TODAY }),
    ).toEqual({
      ok: true,
      value: { plotId: 1, cropId: 1, kg: 2.5, harvestedAt: TODAY },
    });
    expect(validateHarvest(VALID)).toEqual({ ok: true, value: VALID });
  });

  test("rejects kg at or below zero with an Indonesian message", () => {
    for (const kg of [0, -1, "-0.5"]) {
      const result = validateHarvest({ ...VALID, kg });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.kg).toBe("Berat panen harus lebih dari 0");
      }
    }
  });

  test("rejects kg above 100 but accepts exactly 100", () => {
    const tooHeavy = validateHarvest({ ...VALID, kg: 100.1 });
    expect(tooHeavy.ok).toBe(false);
    if (!tooHeavy.ok) {
      expect(tooHeavy.errors.kg).toBe("Berat panen maksimal 100 kg");
    }

    expect(validateHarvest({ ...VALID, kg: 100 }).ok).toBe(true);
  });

  test("rejects a harvest date in the future", () => {
    const result = validateHarvest({ ...VALID, harvestedAt: "2026-12-08" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.harvestedAt).toBe(
        "Tanggal panen tidak boleh di masa depan",
      );
    }
  });

  test("rejects an unknown plot", () => {
    const result = validateHarvest({ ...VALID, plotId: 999 });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.plotId).toBe("Petak tidak dikenal");
    }
  });

  test("rejects an unknown crop", () => {
    const result = validateHarvest({ ...VALID, cropId: 999 });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.cropId).toBe("Tanaman tidak dikenal");
    }
  });

  test("rejects a date that is not YYYY-MM-DD or not a real date", () => {
    for (const harvestedAt of ["07-12-2026", "2026-02-30", "2026-1-5", ""]) {
      const result = validateHarvest({ ...VALID, harvestedAt });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.harvestedAt).toBe("Tanggal panen tidak valid");
      }
    }
  });

  test("rejects a comma decimal instead of guessing it", () => {
    const result = validateHarvest({ ...VALID, kg: "2,5" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.kg).toBe("Berat panen harus berupa angka");
    }
  });

  test("reports every invalid field at once", () => {
    const result = validateHarvest({
      plotId: 999,
      cropId: 999,
      kg: 0,
      harvestedAt: "2026-12-08",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(Object.keys(result.errors).sort()).toEqual([
        "cropId",
        "harvestedAt",
        "kg",
        "plotId",
      ]);
    }
  });

  test("rejects a non-object payload", () => {
    const result = validateHarvest(null);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(Object.keys(result.errors).sort()).toEqual([
        "cropId",
        "harvestedAt",
        "kg",
        "plotId",
      ]);
    }
  });
});

describe("createHarvest", () => {
  test("inserts one row and raises the current month total", () => {
    const beforeKg = currentMonthKg();
    const beforeCount = countHarvests();

    const result = createHarvest(VALID);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.id).toBeGreaterThan(0);
      const row = db
        .prepare(
          "SELECT plot_id AS plotId, crop_id AS cropId, kg, harvested_at AS harvestedAt FROM harvests WHERE id = ?",
        )
        .get(result.id);
      expect(row).toEqual({
        plotId: 1,
        cropId: 1,
        kg: 2.5,
        harvestedAt: TODAY,
      });
    }
    expect(countHarvests()).toBe(beforeCount + 1);
    expect(currentMonthKg() - beforeKg).toBeCloseTo(2.5, 10);
  });

  test("does not insert when validation fails", () => {
    const before = countHarvests();

    const result = createHarvest({ ...VALID, kg: 0 });

    expect(result.ok).toBe(false);
    expect(countHarvests()).toBe(before);
  });
});
