import fs from "node:fs";
import { pathToFileURL } from "node:url";

import { hashSync } from "bcryptjs";
import type Database from "better-sqlite3";

import { getDb } from "@/db";
import { migrate } from "@/db/migrate";

export type SeedSummary = {
  plots: number;
  members: number;
  crops: number;
  plantings: number;
  harvests: number;
  rainfall: number;
};

type Crop = { name: string; color: string; days_to_harvest: number };

const SEED = 20261207;
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin12345";
/** Fixed demo salt keeps the seeded hash identical on every run. */
const ADMIN_SALT = "$2b$10$abcdefghijklmnopqrstuv";

const MEMBER_NAMES = [
  "Siti Rahayu",
  "Budi Santoso",
  "Dewi Lestari",
  "Agus Setiawan",
  "Rina Marlina",
  "Joko Prasetyo",
  "Yuni Astuti",
  "Hendra Gunawan",
  "Maya Sari",
  "Rizky Ramadhan",
  "Nur Aisyah",
  "Andi Wijaya",
  "Fitri Handayani",
  "Bayu Nugroho",
  "Lestari Wulandari",
];

const CROPS: Crop[] = [
  { name: "Kangkung", color: "#7FB069", days_to_harvest: 30 },
  { name: "Bayam", color: "#4E8B57", days_to_harvest: 35 },
  { name: "Cabai rawit", color: "#C8553D", days_to_harvest: 90 },
  { name: "Tomat", color: "#E07A5F", days_to_harvest: 75 },
  { name: "Terong", color: "#6D4C7D", days_to_harvest: 80 },
  { name: "Serai", color: "#B5C99A", days_to_harvest: 120 },
];

const MONTH_WEIGHTS = [1.15, 1.0, 0.85, 0.7, 0.55, 0.4, 0.32, 0.3, 0.5, 0.75, 0.95, 1.1];
const RAINFALL_MM = [384, 346, 247, 163, 128, 85, 68, 58, 88, 135, 219, 297];
const HARVESTS_PER_WEIGHT_UNIT = 16;
const ROW_LETTERS = ["A", "B", "C", "D", "E", "F"];

function mulberry32(initialSeed: number): () => number {
  let state = initialSeed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function isoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function roundKg(value: number): number {
  return Math.round(value * 10) / 10;
}

function pick<T>(items: T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

/**
 * Replaces every domain table with the deterministic Kebun Kita demo dataset.
 * `_migrations` is left untouched.
 */
export function seed(db: Database.Database): SeedSummary {
  migrate(db);

  const today = new Date();
  const readyLimitIso = isoDate(addDays(today, 14));
  const random = mulberry32(SEED);

  const insertMember = db.prepare(
    "INSERT INTO members (name, phone, joined_at) VALUES (?, ?, ?)",
  );
  const insertCrop = db.prepare(
    "INSERT INTO crops (name, color, days_to_harvest) VALUES (?, ?, ?)",
  );
  const insertPlot = db.prepare(
    'INSERT INTO plots (code, "row", "col", size_m2, status, member_id) VALUES (?, ?, ?, ?, ?, ?)',
  );
  const insertPlanting = db.prepare(
    "INSERT INTO plantings (plot_id, crop_id, planted_at, expected_harvest_at) VALUES (?, ?, ?, ?)",
  );
  const insertHarvest = db.prepare(
    "INSERT INTO harvests (plot_id, crop_id, kg, harvested_at) VALUES (?, ?, ?, ?)",
  );
  const insertRainfall = db.prepare(
    "INSERT INTO rainfall (month, mm) VALUES (?, ?)",
  );
  const insertUser = db.prepare(
    "INSERT INTO users (username, password_hash) VALUES (?, ?)",
  );
  const setPlotStatus = db.prepare("UPDATE plots SET status = ? WHERE id = ?");

  const summary = db.transaction((): SeedSummary => {
    db.exec(
      "DELETE FROM harvests; DELETE FROM plantings; DELETE FROM plots; DELETE FROM users; DELETE FROM rainfall; DELETE FROM crops; DELETE FROM members;",
    );

    for (const [index, name] of MEMBER_NAMES.entries()) {
      const joinedAt = addDays(today, -(120 + index * 25));
      const phone = `0812${String(3400 + index * 17).padStart(4, "0")}${String(
        1000 + index * 53,
      ).padStart(4, "0")}`;
      insertMember.run(name, phone, isoDate(joinedAt));
    }
    const members = MEMBER_NAMES.length;

    for (const crop of CROPS) {
      insertCrop.run(crop.name, crop.color, crop.days_to_harvest);
    }
    const cropRows = db
      .prepare("SELECT id, days_to_harvest FROM crops ORDER BY id")
      .all() as Array<{ id: number; days_to_harvest: number }>;

    const plotIds: number[] = [];
    for (const row of ROW_LETTERS) {
      for (let col = 1; col <= 4; col += 1) {
        const sizeM2 = 9 + Math.floor(random() * 8);
        const memberId = ((plotIds.length + 1) % members) + 1;
        const result = insertPlot.run(
          `${row}${col}`,
          row,
          col,
          sizeM2,
          "empty",
          memberId,
        );
        plotIds.push(Number(result.lastInsertRowid));
      }
    }
    const plots = plotIds.length;

    // Shuffle the grid, then plant the first twenty plots so four stay empty.
    const shuffledPlots = [...plotIds];
    for (let index = shuffledPlots.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(random() * (index + 1));
      [shuffledPlots[index], shuffledPlots[swap]] = [
        shuffledPlots[swap],
        shuffledPlots[index],
      ];
    }
    const plantedPlotIds = shuffledPlots.slice(0, 20);

    for (const [index, plotId] of plantedPlotIds.entries()) {
      const crop = cropRows[index % cropRows.length];
      const maxAge = Math.min(110, crop.days_to_harvest);
      // The first five plantings are always within reach of harvest, which
      // guarantees the dataset contains both growing and ready plots.
      const ageDays =
        index < 5
          ? maxAge - Math.floor(random() * 15)
          : 5 + Math.floor(random() * (maxAge - 5 + 1));
      const plantedAt = addDays(today, -ageDays);
      const expectedHarvestAt = addDays(
        today,
        crop.days_to_harvest - ageDays,
      );
      insertPlanting.run(
        plotId,
        crop.id,
        isoDate(plantedAt),
        isoDate(expectedHarvestAt),
      );
      setPlotStatus.run(
        isoDate(expectedHarvestAt) <= readyLimitIso ? "ready" : "growing",
        plotId,
      );
    }
    const plantings = plantedPlotIds.length;

    // Twelve consecutive months ending with the current month.
    let harvests = 0;
    let rainfall = 0;
    for (let offset = -11; offset <= 0; offset += 1) {
      const monthStart = new Date(
        today.getFullYear(),
        today.getMonth() + offset,
        1,
      );
      const calendarMonth = monthStart.getMonth();
      const daysInMonth = new Date(
        monthStart.getFullYear(),
        calendarMonth + 1,
        0,
      ).getDate();
      const dayLimit = offset === 0 ? today.getDate() : daysInMonth;
      const rowsThisMonth = Math.max(
        1,
        Math.round(MONTH_WEIGHTS[calendarMonth] * HARVESTS_PER_WEIGHT_UNIT),
      );

      for (let row = 0; row < rowsThisMonth; row += 1) {
        const day = 1 + Math.floor(random() * dayLimit);
        const harvestedAt = new Date(
          monthStart.getFullYear(),
          calendarMonth,
          day,
        );
        const plotId = pick(plotIds, random);
        const crop = pick(cropRows, random);
        const cropWeight = 0.6 + crop.days_to_harvest / 100;
        const kg = roundKg((0.6 + random() * 2) * cropWeight);
        insertHarvest.run(plotId, crop.id, kg, isoDate(harvestedAt));
        harvests += 1;
      }

      insertRainfall.run(
        isoDate(monthStart).slice(0, 7),
        RAINFALL_MM[calendarMonth],
      );
      rainfall += 1;
    }

    insertUser.run(ADMIN_USERNAME, hashSync(ADMIN_PASSWORD, ADMIN_SALT));

    return {
      plots,
      members,
      crops: cropRows.length,
      plantings,
      harvests,
      rainfall,
    };
  })();

  return summary;
}

function main(): void {
  const databasePath = process.env.DATABASE_PATH ?? "data/kebun.db";
  if (databasePath !== ":memory:") {
    for (const suffix of ["", "-shm", "-wal"]) {
      fs.rmSync(`${databasePath}${suffix}`, { force: true });
    }
  }

  const db = getDb();
  const summary = seed(db);
  db.close();
  console.log(JSON.stringify(summary));
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  main();
}
