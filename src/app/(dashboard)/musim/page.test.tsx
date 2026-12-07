import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";

import type { SeasonData } from "@/lib/queries";
import { getSeasonData } from "@/lib/queries";

import MusimPage from "./page";

vi.mock("@/lib/queries", () => ({
  getSeasonData: vi.fn(),
}));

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
] as const;

const CROPS = [
  { id: 1, name: "Kangkung", color: "#7FB069" },
  { id: 2, name: "Bayam", color: "#4E8B57" },
  { id: 3, name: "Cabai rawit", color: "#C8553D" },
  { id: 4, name: "Tomat", color: "#E07A5F" },
  { id: 5, name: "Terong", color: "#6D4C7D" },
  { id: 6, name: "Serai", color: "#B5C99A" },
] as const;

function season(harvest: boolean): SeasonData {
  return {
    crops: CROPS,
    months: MONTHS,
    series: CROPS.map((crop, cropIndex) => ({
      cropId: crop.id,
      values: MONTHS.map((_, monthIndex) =>
        harvest && cropIndex === 0 && monthIndex === 0
          ? 10
          : harvest && cropIndex === 1 && monthIndex === 0
            ? 2
            : 0,
      ),
    })),
    rainfall: MONTHS.map((_, index) => (index + 1) * 10),
  };
}

beforeEach(() => {
  vi.mocked(getSeasonData).mockReturnValue(season(true));
});

describe("MusimPage", () => {
  test("renders the chart, twelve table rows and the twelve-month summary", () => {
    const markup = renderToStaticMarkup(<MusimPage />);

    expect(markup).toContain("<svg");
    expect(markup).toContain("Panen (kg)");
    expect(markup).toContain("Curah hujan (mm)");
    expect(markup.match(/data-month="/g)).toHaveLength(12);
    expect(markup).toMatch(
      /data-month="2026-01"[^>]*aria-label="Jan · 12,0 kg · 10 mm"/,
    );
    expect(markup).toContain(
      "Total 12 bulan: 12,0 kg · curah hujan 780 mm",
    );
    expect(markup).toContain("Bulan terbasah");
  });

  test("keeps the table, zero line and empty note when nothing was harvested", () => {
    vi.mocked(getSeasonData).mockReturnValue(season(false));

    const markup = renderToStaticMarkup(<MusimPage />);

    expect(markup).toContain("Belum ada panen tercatat");
    expect(markup).toContain('data-zero-line="true"');
    expect(markup.match(/data-month="/g)).toHaveLength(12);
    expect(markup).toContain("Total 12 bulan: 0,0 kg · curah hujan 780 mm");
  });
});
