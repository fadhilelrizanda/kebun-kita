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
