import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import type { CalendarRow, SeasonData } from "@/lib/queries";
import { getCalendarRows, getSeasonData } from "@/lib/queries";

import KalenderPage from "./page";

vi.mock("@/lib/queries", () => ({
  getCalendarRows: vi.fn(),
  getSeasonData: vi.fn(),
}));

const NOW = new Date("2026-12-07T12:00:00.000Z");

const ROWS: readonly CalendarRow[] = [
  {
    plantingId: 1,
    plotCode: "A1",
    cropName: "Tomat",
    cropColor: "#E07A5F",
    plantedAt: "2026-10-03",
    expectedHarvestAt: "2026-12-17",
  },
  {
    plantingId: 2,
    plotCode: "B2",
    cropName: "Bayam",
    cropColor: "#4E8B57",
    plantedAt: "2026-12-02",
    expectedHarvestAt: "2026-12-09",
  },
];

const SEASON: SeasonData = {
  crops: [
    { id: 1, name: "Kangkung", color: "#7FB069" },
    { id: 2, name: "Bayam", color: "#4E8B57" },
    { id: 3, name: "Cabai rawit", color: "#C8553D" },
    { id: 4, name: "Tomat", color: "#E07A5F" },
    { id: 5, name: "Terong", color: "#6D4C7D" },
    { id: 6, name: "Serai", color: "#B5C99A" },
  ],
  months: [],
  series: [],
  rainfall: [],
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  vi.mocked(getCalendarRows).mockReturnValue(ROWS);
  vi.mocked(getSeasonData).mockReturnValue(SEASON);
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("KalenderPage", () => {
  test("composes the summary, the Gantt and the six-crop legend", () => {
    const markup = renderToStaticMarkup(<KalenderPage />);

    expect(markup).toContain("Kalender tanam");
    expect(markup).toContain('<svg');
    expect(markup.match(/data-plot-label="/g)).toHaveLength(2);
    expect(markup).toContain(
      'aria-label="2 penanaman aktif · 2 siap panen 14 hari"',
    );
    expect(markup.match(/data-legend-crop="/g)).toHaveLength(6);
    expect(markup).toContain("Tomat");
  });

  test("shows the empty state and no calendar when nothing is planted", () => {
    vi.mocked(getCalendarRows).mockReturnValue([]);

    const markup = renderToStaticMarkup(<KalenderPage />);

    expect(markup).toContain("Belum ada penanaman aktif");
    expect(markup).not.toContain("calendar-scroll");
    expect(markup).not.toContain("data-plot-label");
  });
});
