import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";

import type { CalendarRow, PlotOnMap } from "@/lib/queries";

import { PlotDetailPanel } from "./PlotDetailPanel";

const A1: PlotOnMap = {
  id: 1,
  code: "A1",
  row: "A",
  col: 1,
  sizeM2: 12,
  status: "ready",
  memberName: "Budi Santoso",
  cropNames: ["Tomat"],
  expectedHarvestAt: "2026-12-17",
};

const B1: PlotOnMap = {
  id: 2,
  code: "B1",
  row: "B",
  col: 1,
  sizeM2: 10,
  status: "empty",
  memberName: null,
  cropNames: [],
  expectedHarvestAt: null,
};

const A1_ROWS: readonly CalendarRow[] = [
  {
    plantingId: 7,
    plotCode: "A1",
    cropName: "Tomat",
    cropColor: "#E07A5F",
    plantedAt: "2026-10-03",
    expectedHarvestAt: "2026-12-17",
  },
];

beforeAll(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-07T09:00:00.000Z"));
});

afterAll(() => {
  vi.useRealTimers();
});

describe("PlotDetailPanel", () => {
  test("asks for a plot when nothing is selected", () => {
    const markup = renderToStaticMarkup(
      <PlotDetailPanel plot={null} rows={[]} />,
    );
    expect(markup).toContain("Pilih petak untuk melihat detail");
  });

  test("shows the renter, size, crops and both dates for A1", () => {
    const markup = renderToStaticMarkup(
      <PlotDetailPanel plot={A1} rows={A1_ROWS} />,
    );
    expect(markup).toContain("Petak A1");
    expect(markup).toContain("Budi Santoso");
    expect(markup).toContain("12 m²");
    expect(markup).toContain("Tomat");
    expect(markup).toContain("Tanam 3 Okt 2026");
    expect(markup).toContain("Perkiraan panen 17 Des 2026");
    expect(markup).toContain("10 hari lagi");
  });

  test("says a plot is empty and has no renter instead of inventing a crop", () => {
    const markup = renderToStaticMarkup(
      <PlotDetailPanel plot={B1} rows={[]} />,
    );
    expect(markup).toContain("Petak kosong");
    expect(markup).toContain("Tidak ada penyewa");
    expect(markup).not.toContain("Perkiraan panen");
  });

  test("keeps the detail visible for a plot dimmed by the crop filter", () => {
    const markup = renderToStaticMarkup(
      <PlotDetailPanel plot={A1} rows={A1_ROWS} />,
    );
    expect(markup).toContain("Budi Santoso");
    expect(markup).toContain("Perkiraan panen 17 Des 2026");
  });
});
