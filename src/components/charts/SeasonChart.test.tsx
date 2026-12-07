import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import type { SeasonData } from "@/lib/queries";

import { SeasonChart } from "./SeasonChart";
import { SeasonLegend, toggleHidden } from "./SeasonLegend";

const CROPS = [
  { id: 1, name: "Kangkung", color: "#7FB069" },
  { id: 2, name: "Bayam", color: "#4E8B57" },
  { id: 3, name: "Cabai rawit", color: "#C8553D" },
  { id: 4, name: "Tomat", color: "#E07A5F" },
  { id: 5, name: "Terong", color: "#6D4C7D" },
  { id: 6, name: "Serai", color: "#B5C99A" },
] as const;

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

const RAINFALL = [384, 346, 247, 163, 128, 85, 68, 58, 88, 135, 219, 297];

function season(overrides: Partial<SeasonData> = {}): SeasonData {
  return {
    crops: CROPS,
    months: MONTHS,
    series: CROPS.map((crop, cropIndex) => ({
      cropId: crop.id,
      values: MONTHS.map((_, monthIndex) =>
        monthIndex === 0 ? (cropIndex + 1) * 2 : 0,
      ),
    })),
    rainfall: RAINFALL,
    ...overrides,
  };
}

describe("SeasonChart", () => {
  test("renders one twelve-point area layer per crop in legend order", () => {
    const markup = renderToStaticMarkup(<SeasonChart data={season()} />);

    const names = [...markup.matchAll(/data-season-layer="([^"]+)"/g)].map(
      (match) => match[1],
    );
    expect(names).toEqual(CROPS.map((crop) => crop.name));
    expect(markup.match(/data-points="12"/g)).toHaveLength(6);
  });

  test("paints each layer in its crop colour with 75% opacity and a 1.5px top border", () => {
    const markup = renderToStaticMarkup(<SeasonChart data={season()} />);

    for (const crop of CROPS) {
      expect(markup).toContain(`data-season-layer="${crop.name}"`);
    }
    expect(markup).toContain('fill="#7FB069"');
    expect(markup).toContain('fill-opacity="0.75"');
    expect(markup).toContain('stroke="#7FB069"');
    expect(markup).toContain('stroke-width="1.5"');
  });

  test("puts the rainfall line on a 400mm right axis with a titled point per month", () => {
    const markup = renderToStaticMarkup(<SeasonChart data={season()} />);

    expect(markup).toContain('data-rain-line="true"');
    expect(markup).toContain("Curah hujan (mm)");
    expect(markup.match(/data-rain-month="/g)).toHaveLength(12);
    expect(markup).toContain("<title>Jan: 384 mm</title>");
    expect(markup).toContain("<title>Des: 297 mm</title>");
    expect(markup).toContain(">400<");
  });

  test("labels the left axis Panen (kg) and rounds its maximum above the biggest month", () => {
    const markup = renderToStaticMarkup(<SeasonChart data={season()} />);

    expect(markup).toContain("Panen (kg)");
    expect(markup).toContain('data-axis-max="50"');
  });

  test("marks the wettest month in the rainfall data", () => {
    // The brief's own series peaks in January (384 mm); December is 297 mm.
    const markup = renderToStaticMarkup(<SeasonChart data={season()} />);

    expect(markup).toContain("Bulan terbasah");
    expect(markup).toContain('data-wet-month="2026-01"');

    const decemberPeak = RAINFALL.map((mm, index) => (index === 11 ? 400 : mm / 2));
    const custom = renderToStaticMarkup(
      <SeasonChart data={season({ rainfall: decemberPeak })} />,
    );
    expect(custom).toContain('data-wet-month="2026-12"');
  });

  test("keeps an all-zero crop in the stack without painting an area", () => {
    const data = season();
    const empty = data.series.map((row, index) =>
      index === 3 ? { ...row, values: MONTHS.map(() => 0) } : row,
    );
    const markup = renderToStaticMarkup(
      <SeasonChart data={{ ...data, series: empty }} />,
    );

    expect(markup.match(/data-season-layer="/g)).toHaveLength(6);
    expect(markup).toMatch(
      /data-season-layer="Tomat"[^>]*data-empty="true"/,
    );
  });

  test("shows a zero line and the empty note when nothing was harvested", () => {
    const data = season({
      series: CROPS.map((crop) => ({
        cropId: crop.id,
        values: MONTHS.map(() => 0),
      })),
    });
    const markup = renderToStaticMarkup(<SeasonChart data={data} />);

    expect(markup).toContain("Belum ada panen tercatat");
    expect(markup).toContain('data-zero-line="true"');
    expect(markup.match(/data-season-layer="/g)).toHaveLength(6);
    expect(markup).toContain("Curah hujan (mm)");
  });
});

describe("SeasonLegend", () => {
  test("renders six pressed crop buttons by default", () => {
    const markup = renderToStaticMarkup(
      <SeasonLegend
        crops={CROPS}
        hidden={[]}
        onToggle={() => undefined}
      />,
    );

    expect(markup.match(/data-legend-crop="/g)).toHaveLength(6);
    expect(markup.match(/aria-pressed="true"/g)).toHaveLength(6);
    for (const crop of CROPS) {
      expect(markup).toContain(`data-legend-crop="${crop.name}"`);
      expect(markup).toContain(`data-color="${crop.color}"`);
    }
  });

  test("marks a hidden crop as not pressed", () => {
    const markup = renderToStaticMarkup(
      <SeasonLegend
        crops={CROPS}
        hidden={["Tomat"]}
        onToggle={() => undefined}
      />,
    );

    expect(markup).toMatch(
      /data-legend-crop="Tomat"[^>]*aria-pressed="false"/,
    );
    expect(markup.match(/aria-pressed="true"/g)).toHaveLength(5);
  });

  test("toggleHidden hides then restores one crop without touching the others", () => {
    const hidden = toggleHidden([], "Tomat");

    expect(hidden).toEqual(["Tomat"]);
    expect(toggleHidden(hidden, "Kangkung")).toEqual(["Tomat", "Kangkung"]);
    expect(toggleHidden(hidden, "Tomat")).toEqual([]);
  });
});
