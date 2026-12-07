import type Database from "better-sqlite3";

import { getDb } from "@/db";

import { todayIso } from "./today";

export type HarvestInput = {
  readonly plotId: number;
  readonly cropId: number;
  readonly kg: number;
  readonly harvestedAt: string;
};

export type HarvestErrors = Record<string, string>;

export type HarvestValidation =
  | { readonly ok: true; readonly value: HarvestInput }
  | { readonly ok: false; readonly errors: HarvestErrors };

export type HarvestCreation =
  | { readonly ok: true; readonly id: number }
  | { readonly ok: false; readonly errors: HarvestErrors };

const MESSAGES = {
  plotId: "Petak tidak dikenal",
  cropId: "Tanaman tidak dikenal",
  kgInvalid: "Berat panen harus berupa angka",
  kgPositive: "Berat panen harus lebih dari 0",
  kgMaximum: "Berat panen maksimal 100 kg",
  dateInvalid: "Tanggal panen tidak valid",
  dateFuture: "Tanggal panen tidak boleh di masa depan",
} as const;

const KG_MAX = 100;

function parseId(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const parsed = Number(trimmed);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

function parseKg(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!/^-?\d+(\.\d+)?$/.test(trimmed)) return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function isIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function rowExists(
  db: Database.Database,
  table: "plots" | "crops",
  id: number,
): boolean {
  const hasTable = db
    .prepare("SELECT 1 AS value FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(table);
  if (!hasTable) return false;

  return (
    db.prepare(`SELECT 1 AS value FROM ${table} WHERE id = ?`).get(id) !== undefined
  );
}

/**
 * Validates a harvest form payload against the domain rules. The form sends
 * strings, so numeric strings are accepted; a comma decimal is rejected rather
 * than guessed.
 */
export function validateHarvest(input: unknown): HarvestValidation {
  if (typeof input !== "object" || input === null) {
    return {
      ok: false,
      errors: {
        plotId: MESSAGES.plotId,
        cropId: MESSAGES.cropId,
        kg: MESSAGES.kgInvalid,
        harvestedAt: MESSAGES.dateInvalid,
      },
    };
  }

  const raw = input as Record<string, unknown>;
  const db = getDb();
  const errors: HarvestErrors = {};

  const plotId = parseId(raw.plotId);
  if (plotId === null || !rowExists(db, "plots", plotId)) {
    errors.plotId = MESSAGES.plotId;
  }

  const cropId = parseId(raw.cropId);
  if (cropId === null || !rowExists(db, "crops", cropId)) {
    errors.cropId = MESSAGES.cropId;
  }

  const kg = parseKg(raw.kg);
  if (kg === null) {
    errors.kg = MESSAGES.kgInvalid;
  } else if (kg <= 0) {
    errors.kg = MESSAGES.kgPositive;
  } else if (kg > KG_MAX) {
    errors.kg = MESSAGES.kgMaximum;
  }

  const harvestedAt =
    typeof raw.harvestedAt === "string" ? raw.harvestedAt.trim() : "";
  if (!isIsoDate(harvestedAt)) {
    errors.harvestedAt = MESSAGES.dateInvalid;
  } else if (harvestedAt > todayIso()) {
    errors.harvestedAt = MESSAGES.dateFuture;
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      plotId: plotId as number,
      cropId: cropId as number,
      kg: kg as number,
      harvestedAt,
    },
  };
}

/**
 * Validates then inserts one harvest row. Returns the new row id so callers can
 * report the write without re-querying the table.
 */
export function createHarvest(input: unknown): HarvestCreation {
  const validation = validateHarvest(input);
  if (!validation.ok) return validation;

  const { plotId, cropId, kg, harvestedAt } = validation.value;
  const info = getDb()
    .prepare(
      "INSERT INTO harvests (plot_id, crop_id, kg, harvested_at) VALUES (?, ?, ?, ?)",
    )
    .run(plotId, cropId, kg, harvestedAt);

  return { ok: true, id: Number(info.lastInsertRowid) };
}
