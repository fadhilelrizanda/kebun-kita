import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import type { CalendarRow } from "@/lib/queries";

import { PlantingCalendar } from "./PlantingCalendar";

const TODAY = "2026-12-07";

const ROWS: readonly CalendarRow[] = [
  {
    plantingId: 3,
    plotCode: "C3",
    cropName: "Kangkung",
    cropColor: "#7FB069",
    plantedAt: "2026-11-20",
    expectedHarvestAt: "2026-12-20",
  },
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
  {
    plantingId: 4,
    plotCode: "A1",
    cropName: "Serai",
    cropColor: "#B5C99A",
    plantedAt: "2026-09-06",
    expectedHarvestAt: "2027-01-04",
  },
  {
    plantingId: 5,
    plotCode: "E4",
    cropName: "Terong",
    cropColor: "#6D4C7D",
    plantedAt: "2026-08-01",
    expectedHarvestAt: "2026-09-01",
  },
];

function render(rows: readonly CalendarRow[] = ROWS): string {
  return renderToStaticMarkup(
    <PlantingCalendar rows={rows} today={TODAY} />,
  );
}

function plantingMarkup(markup: string, plantingId: number): string {
  const start = markup.indexOf(`data-planting="${plantingId}"`);
  expect(start).toBeGreaterThan(-1);
  return markup.slice(start, start + 600);
}

describe("PlantingCalendar", () => {
  test("renders one labelled row per planted plot, ordered A1..F4", () => {
    const markup = render();
    const plots = [...markup.matchAll(/data-plot-label="([A-F][1-4])"/g)].map(
      (match) => match[1],
    );

    expect(plots).toEqual(["A1", "B2", "C3", "E4"]);
    expect(markup.match(/data-plot-label="/g)).toHaveLength(4);
  });

  test("labels every bar with its crop name and crop colour", () => {
    const markup = render();

    for (const row of ROWS) {
      expect(markup).toContain(`data-crop="${row.cropName}"`);
    }

    expect(plantingMarkup(markup, 1)).toContain('fill="#E07A5F"');
    expect(plantingMarkup(markup, 2)).toContain('fill="#4E8B57"');
    expect(plantingMarkup(markup, 3)).toContain('fill="#7FB069"');
    expect(plantingMarkup(markup, 4)).toContain('fill="#B5C99A"');
    expect(plantingMarkup(markup, 5)).toContain('fill="#6D4C7D"');
  });

  test("renders twelve week labels and a terracotta Hari ini line", () => {
    const markup = render();
    const ticks = [...markup.matchAll(/data-week-tick="([^"]+)"/g)].map(
      (match) => match[1],
    );

    expect(ticks).toHaveLength(12);
    expect(ticks[0]).toBe("2026-11-09");
    expect(ticks[11]).toBe("2027-01-25");
    expect(markup).toContain("9 Nov");
    expect(markup).toContain('data-week-date="9 Nov 2026"');
    expect(markup).toContain('data-today-line="true"');
    expect(markup).toMatch(
      /data-today-line="true"[^>]*stroke="var\(--terracotta\)"/,
    );
    expect(markup).toContain("Hari ini");
  });

  test("titles each bar with crop, date range and remaining days", () => {
    const markup = render();

    expect(plantingMarkup(markup, 2)).toContain(
      "Bayam · 2 Des 2026–9 Des 2026 · 2 hari lagi",
    );
    expect(plantingMarkup(markup, 1)).toContain(
      "Tomat · 3 Okt 2026–17 Des 2026 · 10 hari lagi",
    );
    expect(plantingMarkup(markup, 4)).toContain(
      "Serai · 6 Sep 2026–4 Jan 2027 · 28 hari lagi",
    );
  });

  test("says siap panen when the expected harvest is today or past", () => {
    const markup = render([
      {
        plantingId: 9,
        plotCode: "A1",
        cropName: "Tomat",
        cropColor: "#E07A5F",
        plantedAt: "2026-11-01",
        expectedHarvestAt: "2026-12-07",
      },
    ]);

    expect(markup).toContain("siap panen");
  });

  test("keeps a wholly past planting as a clipped sliver at the left edge", () => {
    const markup = render();
    const past = plantingMarkup(markup, 5);

    expect(past).toContain('data-clipped-left="true"');
    expect(past).toMatch(/x="120"/);
    expect(past).toMatch(/width="4"/);
  });

  test("stacks two plantings in one plot on separate half-height bars", () => {
    const markup = render();
    const a1Start = markup.indexOf('data-plot="A1"');
    const a1End = markup.indexOf('data-plot="B2"');
    const a1 = markup.slice(a1Start, a1End);

    expect(a1.match(/data-crop="/g)).toHaveLength(2);
    expect(a1.match(/data-crop="[^"]+"[^>]*height="14"/g)).toHaveLength(2);
    expect(a1.match(/data-planting="/g)).toHaveLength(2);
  });

  test("uses the calendar scroll container with a labelled image role", () => {
    const markup = render();
    expect(markup).toContain("calendar-scroll");
    expect(markup).toContain('role="img"');
    expect(markup).toContain("Kalender tanam 4 petak");
  });
});
