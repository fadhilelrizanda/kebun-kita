import { describe, expect, test } from "vitest";

import {
  CHART_FRAME,
  areaSegmentPath,
  niceMax,
  plotPoints,
  scaleX,
  scaleY,
} from "./scale";

const SQUARE = {
  width: 100,
  height: 100,
  top: 10,
  right: 10,
  bottom: 10,
  left: 10,
} as const;

describe("scaleX", () => {
  test("spreads twelve points evenly from the left to the right edge", () => {
    const xs = Array.from({ length: 12 }, (_, index) =>
      scaleX(index, 12, SQUARE),
    );

    expect(xs).toHaveLength(12);
    expect(xs[0]).toBeCloseTo(10);
    expect(xs[11]).toBeCloseTo(90);
    for (let index = 1; index < xs.length; index += 1) {
      expect(xs[index] - xs[index - 1]).toBeCloseTo(80 / 11);
    }
  });

  test("pins a single point to the left edge", () => {
    expect(scaleX(0, 1, SQUARE)).toBe(10);
  });
});

describe("scaleY", () => {
  test("puts the maximum at the top and zero at the bottom", () => {
    expect(scaleY(80, 80, SQUARE)).toBe(10);
    expect(scaleY(0, 80, SQUARE)).toBe(90);
  });

  test("falls back to a maximum of one when the series is all zero", () => {
    expect(scaleY(0, 0, SQUARE)).toBe(90);
    expect(scaleY(1, 0, SQUARE)).toBe(10);
  });
});

describe("plotPoints", () => {
  test("maps twelve values to twelve coordinates that rise with the value", () => {
    const values = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    const points = plotPoints(values, 55, SQUARE);

    expect(points).toHaveLength(12);
    expect(points[0].y).toBeCloseTo(90);
    expect(points[11].y).toBeCloseTo(10);
    for (let index = 1; index < points.length; index += 1) {
      expect(points[index].x).toBeGreaterThan(points[index - 1].x);
      expect(points[index].y).toBeLessThan(points[index - 1].y);
    }
  });

  test("keeps a flat line on the baseline for an all-zero series", () => {
    const points = plotPoints(new Array(12).fill(0), 0, SQUARE);

    expect(points).toHaveLength(12);
    for (const point of points) {
      expect(point.y).toBe(90);
    }
  });
});

describe("niceMax", () => {
  test("rounds the largest value up to a readable axis maximum", () => {
    expect(niceMax([0, 12.4, 42.4])).toBe(50);
    expect(niceMax([0])).toBe(1);
    expect(niceMax([1])).toBe(1);
    expect(niceMax([1234])).toBe(2000);
  });
});

describe("chart frame", () => {
  test("keeps the documented 720 by 280 view box", () => {
    expect(CHART_FRAME.width).toBe(720);
    expect(CHART_FRAME.height).toBe(280);
  });
});

describe("areaSegmentPath", () => {
  test("returns one bounded slice per month, touching its neighbours", () => {
    const values = [0, 10, 20, 30, 40, 50, 60, 50, 40, 30, 20, 10];
    const paths = values.map((_, index) =>
      areaSegmentPath(values, 60, index, SQUARE),
    );

    expect(paths).toHaveLength(12);
    for (const path of paths) {
      expect(path).toMatch(/^M [\d.]+ 90 /);
      expect(path.endsWith("Z")).toBe(true);
    }
  });

  test("returns an empty path outside the series", () => {
    expect(areaSegmentPath([10, 20], 20, 9, SQUARE)).toBe("");
  });
});
