import type Database from "better-sqlite3";

import { getDb } from "@/db";

import { todayIso } from "./today";

export type PlotStatus = "growing" | "ready" | "empty";

export type Kpi = {
  readonly activePlots: number;
  readonly growingCrops: number;
  readonly monthKg: number;
  readonly members: number;
};

export type PlotOnMap = {
  readonly id: number;
  readonly code: string;
  readonly row: string;
  readonly col: number;
  readonly sizeM2: number;
  readonly status: PlotStatus;
  readonly memberName: string | null;
  readonly cropNames: readonly string[];
  readonly expectedHarvestAt: string | null;
};

export type CalendarRow = {
  readonly plantingId: number;
  readonly plotCode: string;
  readonly cropName: string;
  readonly cropColor: string;
  readonly plantedAt: string;
  readonly expectedHarvestAt: string;
};

export type MonthlyHarvest = {
  readonly month: string;
  readonly kg: number;
};

export type SeasonCrop = {
  readonly id: number;
  readonly name: string;
  readonly color: string;
};

export type SeasonRow = {
  readonly cropId: number;
  readonly values: readonly number[];
};

export type SeasonData = {
  readonly crops: readonly SeasonCrop[];
  readonly months: readonly string[];
  readonly series: readonly SeasonRow[];
  readonly rainfall: readonly number[];
};

export type NextHarvest = {
  readonly plotCode: string;
  readonly cropName: string;
  readonly cropColor: string;
  readonly expectedHarvestAt: string;
};

export type RecentHarvest = {
  readonly id: number;
  readonly plotCode: string;
  readonly cropName: string;
  readonly cropColor: string;
  readonly kg: number;
  readonly harvestedAt: string;
};

const REQUIRED_TABLES = [
  "crops",
  "harvests",
  "members",
  "plantings",
  "plots",
  "rainfall",
] as const;

/**
 * A freshly created database has no domain tables until the first migration.
 * Query helpers answer with their empty shape instead of throwing.
 */
function schemaReady(db: Database.Database): boolean {
  const row = db
    .prepare(
      `SELECT COUNT(*) AS value FROM sqlite_master WHERE type = 'table' AND name IN (${REQUIRED_TABLES.map(() => "?").join(", ")})`,
    )
    .get(...REQUIRED_TABLES) as { value: number };
  return Number(row.value) === REQUIRED_TABLES.length;
}

/**
 * The four Ringkasan KPIs. Each number comes from one SQL aggregate over the
 * same connection, so the dashboard cannot drift from the database.
 */
export function getKpi(): Kpi {
  const db = getDb();
  if (!schemaReady(db)) {
    return { activePlots: 0, growingCrops: 0, monthKg: 0, members: 0 };
  }

  const today = todayIso();
  const month = today.slice(0, 7);
  const row = db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM plots WHERE status != 'empty') AS activePlots,
        (SELECT COUNT(*) FROM plantings WHERE expected_harvest_at >= ?) AS growingCrops,
        (SELECT COALESCE(SUM(kg), 0) FROM harvests WHERE substr(harvested_at, 1, 7) = ?) AS monthKg,
        (SELECT COUNT(*) FROM members) AS members`,
    )
    .get(today, month) as {
    activePlots: number;
    growingCrops: number;
    monthKg: number;
    members: number;
  };

  return {
    activePlots: Number(row.activePlots),
    growingCrops: Number(row.growingCrops),
    monthKg: Number(row.monthKg),
    members: Number(row.members),
  };
}

type PlotRow = {
  id: number;
  code: string;
  row: string;
  col: number;
  sizeM2: number;
  status: PlotStatus;
  memberName: string | null;
};

type ActivePlantingRow = {
  plotId: number;
  cropName: string;
  expectedHarvestAt: string;
};

/** All 24 plots for the garden map, ordered A1..F4, with their active crops. */
export function getPlotMap(): readonly PlotOnMap[] {
  const db = getDb();
  if (!schemaReady(db)) return [];

  const today = todayIso();
  const plots = db
    .prepare(
      `SELECT p.id, p.code, p."row" AS "row", p."col" AS "col",
              p.size_m2 AS sizeM2, p.status, m.name AS memberName
       FROM plots p
       LEFT JOIN members m ON m.id = p.member_id
       ORDER BY p."row", p."col", p.id`,
    )
    .all() as PlotRow[];

  const plantings = db
    .prepare(
      `SELECT pl.plot_id AS plotId, c.name AS cropName, pl.expected_harvest_at AS expectedHarvestAt
       FROM plantings pl
       JOIN crops c ON c.id = pl.crop_id
       WHERE pl.expected_harvest_at >= ?
       ORDER BY pl.plot_id, pl.expected_harvest_at, c.name, pl.id`,
    )
    .all(today) as ActivePlantingRow[];

  const cropNames = new Map<number, string[]>();
  const expectedHarvestAt = new Map<number, string>();
  for (const planting of plantings) {
    const names = cropNames.get(planting.plotId) ?? [];
    names.push(planting.cropName);
    cropNames.set(planting.plotId, names);
    if (!expectedHarvestAt.has(planting.plotId)) {
      expectedHarvestAt.set(planting.plotId, planting.expectedHarvestAt);
    }
  }

  return plots.map((plot) => {
    const names = cropNames.get(plot.id) ?? [];
    return {
      id: Number(plot.id),
      code: plot.code,
      row: plot.row,
      col: Number(plot.col),
      sizeM2: Number(plot.sizeM2),
      status: plot.status,
      memberName: names.length > 0 ? plot.memberName : null,
      cropNames: names,
      expectedHarvestAt: expectedHarvestAt.get(plot.id) ?? null,
    };
  });
}

type CalendarDbRow = {
  plantingId: number;
  plotCode: string;
  cropName: string;
  cropColor: string;
  plantedAt: string;
  expectedHarvestAt: string;
};

/** Every active planting as a calendar row, oldest planted date first. */
export function getCalendarRows(): readonly CalendarRow[] {
  const db = getDb();
  if (!schemaReady(db)) return [];

  const rows = db
    .prepare(
      `SELECT pl.id AS plantingId, p.code AS plotCode, c.name AS cropName,
              c.color AS cropColor, pl.planted_at AS plantedAt,
              pl.expected_harvest_at AS expectedHarvestAt
       FROM plantings pl
       JOIN plots p ON p.id = pl.plot_id
       JOIN crops c ON c.id = pl.crop_id
       WHERE pl.expected_harvest_at >= ?
       ORDER BY pl.planted_at, p.code, pl.id`,
    )
    .all(todayIso()) as CalendarDbRow[];

  return rows.map((row) => ({
    plantingId: Number(row.plantingId),
    plotCode: row.plotCode,
    cropName: row.cropName,
    cropColor: row.cropColor,
    plantedAt: row.plantedAt,
    expectedHarvestAt: row.expectedHarvestAt,
  }));
}

/** The last `count` calendar months as `YYYY-MM`, oldest first, ending this month. */
function lastMonths(count: number): string[] {
  const [year, month] = todayIso().split("-").map(Number);
  const months: string[] = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(Date.UTC(year, month - 1 - offset, 1));
    months.push(
      `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`,
    );
  }
  return months;
}

type MonthKgRow = { month: string; kg: number };

/** Harvest kilograms for the twelve months ending with the current month. */
export function getMonthlyHarvests(): readonly MonthlyHarvest[] {
  const months = lastMonths(12);
  const db = getDb();
  if (!schemaReady(db)) {
    return months.map((month) => ({ month, kg: 0 }));
  }

  const rows = db
    .prepare(
      `SELECT substr(harvested_at, 1, 7) AS month, COALESCE(SUM(kg), 0) AS kg
       FROM harvests
       WHERE substr(harvested_at, 1, 7) BETWEEN ? AND ?
       GROUP BY month`,
    )
    .all(months[0], months[months.length - 1]) as MonthKgRow[];
  const byMonth = new Map(rows.map((row) => [row.month, Number(row.kg)]));

  return months.map((month) => ({ month, kg: byMonth.get(month) ?? 0 }));
}

type SeasonHarvestRow = { cropId: number; month: string; kg: number };
type RainfallRow = { month: string; mm: number };

/**
 * Harvest kilograms per crop per month for the same twelve months as the
 * monthly series, plus the rainfall line. Crops with no harvests stay in the
 * legend with a zero series.
 */
export function getSeasonData(): SeasonData {
  const months = lastMonths(12);
  const db = getDb();
  if (!schemaReady(db)) {
    return {
      crops: [],
      months,
      series: [],
      rainfall: months.map(() => 0),
    };
  }

  const crops = db
    .prepare("SELECT id, name, color FROM crops ORDER BY id")
    .all() as SeasonCrop[];
  const harvests = db
    .prepare(
      `SELECT crop_id AS cropId, substr(harvested_at, 1, 7) AS month,
              COALESCE(SUM(kg), 0) AS kg
       FROM harvests
       WHERE substr(harvested_at, 1, 7) BETWEEN ? AND ?
       GROUP BY crop_id, month`,
    )
    .all(months[0], months[months.length - 1]) as SeasonHarvestRow[];
  const rainfall = db
    .prepare("SELECT month, mm FROM rainfall WHERE month BETWEEN ? AND ?")
    .all(months[0], months[months.length - 1]) as RainfallRow[];

  const kgByCropMonth = new Map<string, number>();
  for (const row of harvests) {
    kgByCropMonth.set(`${row.cropId}:${row.month}`, Number(row.kg));
  }
  const mmByMonth = new Map(rainfall.map((row) => [row.month, Number(row.mm)]));

  return {
    crops: crops.map((crop) => ({
      id: Number(crop.id),
      name: crop.name,
      color: crop.color,
    })),
    months,
    series: crops.map((crop) => ({
      cropId: Number(crop.id),
      values: months.map(
        (month) => kgByCropMonth.get(`${crop.id}:${month}`) ?? 0,
      ),
    })),
    rainfall: months.map((month) => mmByMonth.get(month) ?? 0),
  };
}

type NextHarvestRow = {
  plotCode: string;
  cropName: string;
  cropColor: string;
  expectedHarvestAt: string;
};

/** The nearest active plantings to their expected harvest date. */
export function getNextHarvests(limit = 5): readonly NextHarvest[] {
  const db = getDb();
  if (!schemaReady(db)) return [];

  const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 0;
  const rows = db
    .prepare(
      `SELECT p.code AS plotCode, c.name AS cropName, c.color AS cropColor,
              pl.expected_harvest_at AS expectedHarvestAt
       FROM plantings pl
       JOIN plots p ON p.id = pl.plot_id
       JOIN crops c ON c.id = pl.crop_id
       WHERE pl.expected_harvest_at >= ?
       ORDER BY pl.expected_harvest_at, pl.id
       LIMIT ?`,
    )
    .all(todayIso(), safeLimit) as NextHarvestRow[];

  return rows.map((row) => ({
    plotCode: row.plotCode,
    cropName: row.cropName,
    cropColor: row.cropColor,
    expectedHarvestAt: row.expectedHarvestAt,
  }));
}

type RecentHarvestRow = {
  id: number;
  plotCode: string;
  cropName: string;
  cropColor: string;
  kg: number;
  harvestedAt: string;
};

/** Harvest rows joined to their plot and crop, newest harvest first. */
export function getRecentHarvests(limit = 15): readonly RecentHarvest[] {
  const db = getDb();
  if (!schemaReady(db)) return [];

  const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 0;
  const rows = db
    .prepare(
      `SELECT h.id, p.code AS plotCode, c.name AS cropName, c.color AS cropColor,
              h.kg, h.harvested_at AS harvestedAt
       FROM harvests h
       JOIN plots p ON p.id = h.plot_id
       JOIN crops c ON c.id = h.crop_id
       ORDER BY h.harvested_at DESC, h.id DESC
       LIMIT ?`,
    )
    .all(safeLimit) as RecentHarvestRow[];

  return rows.map((row) => ({
    id: Number(row.id),
    plotCode: row.plotCode,
    cropName: row.cropName,
    cropColor: row.cropColor,
    kg: Number(row.kg),
    harvestedAt: row.harvestedAt,
  }));
}
