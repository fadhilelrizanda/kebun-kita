import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import type { CalendarRow } from "@/lib/queries";

import { CalendarSummary } from "./CalendarSummary";

const TODAY = "2026-12-07";

function row(
  plantingId: number,
  plotCode: string,
  expectedHarvestAt: string,
): CalendarRow {
  return {
    plantingId,
    plotCode,
    cropName: "Tomat",
    cropColor: "#E07A5F",
    plantedAt: "2026-11-01",
    expectedHarvestAt,
  };
}

describe("CalendarSummary", () => {
  test("counts active plantings and those ready within fourteen days", () => {
    const markup = renderToStaticMarkup(
      <CalendarSummary
        today={TODAY}
        rows={[
          row(1, "A1", "2026-12-07"),
          row(2, "A2", "2026-12-21"),
          row(3, "A3", "2026-12-22"),
          row(4, "A4", "2027-01-30"),
        ]}
      />,
    );

    expect(markup).toContain('data-active="4"');
    expect(markup).toContain('data-ready="2"');
    expect(markup).toContain(
      'aria-label="4 penanaman aktif · 2 siap panen 14 hari"',
    );
  });

  test("still reports zero when there are no active plantings", () => {
    const markup = renderToStaticMarkup(
      <CalendarSummary today={TODAY} rows={[]} />,
    );

    expect(markup).toContain(
      'aria-label="0 penanaman aktif · 0 siap panen 14 hari"',
    );
  });
});
