import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import type { CalendarRow } from "@/lib/queries";

import { CalendarLegend, type LegendCrop } from "./CalendarLegend";

const CROPS: readonly LegendCrop[] = [
  { name: "Kangkung", color: "#7FB069" },
  { name: "Bayam", color: "#4E8B57" },
  { name: "Cabai rawit", color: "#C8553D" },
  { name: "Tomat", color: "#E07A5F" },
  { name: "Terong", color: "#6D4C7D" },
  { name: "Serai", color: "#B5C99A" },
];

function row(plantingId: number, cropName: string): CalendarRow {
  const crop = CROPS.find((entry) => entry.name === cropName);
  if (!crop) throw new Error(`unknown crop ${cropName}`);
  return {
    plantingId,
    plotCode: "A1",
    cropName,
    cropColor: crop.color,
    plantedAt: "2026-11-01",
    expectedHarvestAt: "2026-12-20",
  };
}

describe("CalendarLegend", () => {
  test("lists all six crops with colour, name and active count", () => {
    const markup = renderToStaticMarkup(
      <CalendarLegend
        crops={CROPS}
        rows={[
          row(1, "Tomat"),
          row(2, "Tomat"),
          row(3, "Kangkung"),
        ]}
      />,
    );

    expect(markup.match(/data-legend-crop="/g)).toHaveLength(6);
    for (const crop of CROPS) {
      expect(markup).toContain(`data-legend-crop="${crop.name}"`);
      expect(markup).toContain(`data-color="${crop.color}"`);
      expect(markup).toContain(`>${crop.name}<`);
    }

    expect(markup).toContain('data-legend-crop="Tomat"');
    expect(markup).toMatch(/data-legend-crop="Tomat"[^>]*data-count="2"/);
    expect(markup).toMatch(/data-legend-crop="Kangkung"[^>]*data-count="1"/);
    expect(markup).toMatch(/data-legend-crop="Serai"[^>]*data-count="0"/);
  });

  test("does not rely on colour alone", () => {
    const markup = renderToStaticMarkup(
      <CalendarLegend crops={CROPS} rows={[row(1, "Bayam")]} />,
    );

    expect(markup).toContain("Bayam");
    expect(markup).toContain("0 penanaman aktif");
    expect(markup).toContain("1 penanaman aktif");
    expect(markup).toContain("Legenda tanaman");
  });
});
