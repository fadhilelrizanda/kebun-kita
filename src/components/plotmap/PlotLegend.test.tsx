import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import type { PlotOnMap } from "@/lib/queries";

import { CROP_FILTERS, PlotLegend } from "./PlotLegend";

const PLOTS: readonly PlotOnMap[] = [
  {
    id: 1,
    code: "A1",
    row: "A",
    col: 1,
    sizeM2: 12,
    status: "ready",
    memberName: "Budi Santoso",
    cropNames: ["Tomat"],
    expectedHarvestAt: "2026-12-17",
  },
  {
    id: 2,
    code: "C1",
    row: "C",
    col: 1,
    sizeM2: 11,
    status: "growing",
    memberName: "Dewi Lestari",
    cropNames: ["Cabai rawit"],
    expectedHarvestAt: "2027-01-11",
  },
];

function render(
  overrides: Partial<Parameters<typeof PlotLegend>[0]> = {},
): string {
  return renderToStaticMarkup(
    <PlotLegend
      plots={PLOTS}
      activeCrop={null}
      onSelectCrop={() => {}}
      {...overrides}
    />,
  );
}

describe("PlotLegend", () => {
  test("shows the three statuses with a swatch and a written label", () => {
    const markup = render();
    expect(markup).toContain("Tumbuh");
    expect(markup).toContain("Siap panen");
    expect(markup).toContain("Kosong");
    expect(markup).toContain('data-swatch="growing"');
    expect(markup).toContain('data-swatch="ready"');
    expect(markup).toContain('data-swatch="empty"');
  });

  test("offers exactly six crops plus Semua", () => {
    expect(CROP_FILTERS).toEqual([
      "Kangkung",
      "Bayam",
      "Cabai rawit",
      "Tomat",
      "Terong",
      "Serai",
    ]);
    const markup = render();
    const buttons = [...markup.matchAll(/<button[^>]*type="button"[^>]*>(.*?)<\/button>/g)];
    expect(buttons).toHaveLength(7);
    expect(markup).toContain(">Semua</button>");
    for (const crop of CROP_FILTERS) {
      expect(markup).toContain(`>${crop}</button>`);
    }
  });

  test("marks the active crop and counts the matching plots", () => {
    const markup = render({ activeCrop: "Cabai rawit" });
    const active = [...markup.matchAll(/<button[^>]*aria-pressed="true"[^>]*>(.*?)<\/button>/g)];
    expect(active).toHaveLength(1);
    expect(active[0][1]).toBe("Cabai rawit");
    expect(markup).toContain("1 petak");
  });

  test("counts all 24 plots when Semua is active", () => {
    expect(render()).toContain("24 petak");
  });
});
