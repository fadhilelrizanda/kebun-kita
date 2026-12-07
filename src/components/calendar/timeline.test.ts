import { describe, expect, test } from "vitest";

import {
  CALENDAR_TIME,
  barRect,
  calendarStart,
  daysBetween,
  harvestNote,
  isHarvestWithin,
  weekTicks,
} from "./timeline";

const START = "2026-11-09";
const WEEK = (880 / 12).toFixed(6);

describe("calendarStart", () => {
  test("starts on the Monday four weeks before the current week", () => {
    expect(calendarStart("2026-12-07")).toBe(START);
    expect(calendarStart("2026-12-09")).toBe(START);
  });

  test("keeps the Monday across a year boundary", () => {
    expect(calendarStart("2027-01-01")).toBe("2026-11-30");
  });
});

describe("weekTicks", () => {
  test("returns twelve fixed-spacing ticks carrying the week-start date", () => {
    const ticks = weekTicks(START);

    expect(ticks).toHaveLength(12);
    expect(ticks[0]).toEqual({ iso: START, x: 120, label: "9 Nov 2026" });
    expect(ticks[11].iso).toBe("2027-01-25");
    expect(ticks[11].label).toBe("25 Jan 2027");
    expect(Number(ticks[1].x - ticks[0].x).toFixed(6)).toBe(WEEK);
    for (let index = 1; index < ticks.length; index += 1) {
      expect(Number(ticks[index].x - ticks[index - 1].x).toFixed(6)).toBe(WEEK);
    }
  });

  test("keeps labels in date order when the window crosses New Year", () => {
    const labels = weekTicks(START).map((tick) => tick.label);
    expect(labels).toContain("28 Des 2026");
    expect(labels).toContain("4 Jan 2027");
    expect(labels.indexOf("4 Jan 2027")).toBeGreaterThan(
      labels.indexOf("28 Des 2026"),
    );
  });
});

describe("barRect", () => {
  test("maps a planting fully inside the window without clipping", () => {
    const rect = barRect("2026-11-16", "2026-11-30", START);

    expect(rect.x).toBeCloseTo(120 + (7 / 84) * 880);
    expect(rect.width).toBeCloseTo((14 / 84) * 880);
    expect(rect.clippedLeft).toBe(false);
    expect(rect.clippedRight).toBe(false);
  });

  test("cuts a planting that started before the window at the left edge", () => {
    const rect = barRect("2026-10-01", "2026-11-16", START);

    expect(rect.x).toBe(120);
    expect(rect.width).toBeCloseTo((7 / 84) * 880);
    expect(rect.clippedLeft).toBe(true);
    expect(rect.clippedRight).toBe(false);
  });

  test("cuts a planting that ends after the window at the right edge", () => {
    const rect = barRect("2026-11-30", "2027-03-01", START);

    expect(rect.x).toBeCloseTo(120 + (21 / 84) * 880);
    expect(rect.x + rect.width).toBeCloseTo(1000);
    expect(rect.clippedLeft).toBe(false);
    expect(rect.clippedRight).toBe(true);
  });

  test("keeps a planting wholly in the past as a four-pixel sliver at the left", () => {
    const rect = barRect("2026-08-01", "2026-09-01", START);

    expect(rect.x).toBe(120);
    expect(rect.width).toBe(4);
    expect(rect.clippedLeft).toBe(true);
    expect(rect.clippedRight).toBe(false);
  });

  test("spans the whole window when both ends are outside it", () => {
    const rect = barRect("2026-08-01", "2027-03-01", START);

    expect(rect.x).toBe(120);
    expect(rect.width).toBe(880);
    expect(rect.clippedLeft).toBe(true);
    expect(rect.clippedRight).toBe(true);
  });

  test("keeps a zero-length or inverted planting at least four pixels wide", () => {
    expect(barRect("2026-11-16", "2026-11-16", START).width).toBe(4);
    expect(barRect("2026-11-20", "2026-11-16", START).width).toBe(4);
  });

  test("scales with an injected time frame", () => {
    const rect = barRect("2026-11-16", "2026-11-30", START, {
      left: 10,
      width: 840,
      days: 84,
    });

    expect(rect.x).toBeCloseTo(10 + (7 / 84) * 840);
    expect(rect.width).toBeCloseTo((14 / 84) * 840);
  });
});

describe("daysBetween", () => {
  test("counts calendar days across months and years", () => {
    expect(daysBetween("2026-12-07", "2026-12-14")).toBe(7);
    expect(daysBetween("2026-12-31", "2027-01-02")).toBe(2);
    expect(daysBetween("2026-12-14", "2026-12-07")).toBe(-7);
  });
});

describe("harvestNote", () => {
  test("names the remaining days while the harvest is ahead", () => {
    expect(harvestNote("2026-12-14", "2026-12-07")).toBe("7 hari lagi");
  });

  test("switches to siap panen on the harvest day or later", () => {
    expect(harvestNote("2026-12-07", "2026-12-07")).toBe("siap panen");
    expect(harvestNote("2026-12-01", "2026-12-07")).toBe("siap panen");
  });
});

describe("isHarvestWithin", () => {
  test("includes the next fourteen days but not later or overdue harvests", () => {
    expect(isHarvestWithin("2026-12-07", "2026-12-07")).toBe(true);
    expect(isHarvestWithin("2026-12-21", "2026-12-07")).toBe(true);
    expect(isHarvestWithin("2026-12-22", "2026-12-07")).toBe(false);
    expect(isHarvestWithin("2026-12-06", "2026-12-07")).toBe(false);
  });
});

describe("calendar time frame", () => {
  test("documents the 880px time area over 84 days", () => {
    expect(CALENDAR_TIME).toEqual({ left: 120, width: 880, days: 84 });
  });
});
