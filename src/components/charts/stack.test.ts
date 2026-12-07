import { describe, expect, test } from "vitest";

import { areaPath, niceMax, stackSeries } from "./stack";

describe("stackSeries", () => {
  test("adds each crop on top of the previous layer, month by month", () => {
    const layers = stackSeries([
      { values: [10, 0, 5] },
      { values: [2, 4, 0] },
      { values: [1, 1, 1] },
    ]);

    expect(layers).toHaveLength(3);
    expect(layers).toEqual([
      [10, 0, 5],
      [12, 4, 5],
      [13, 5, 6],
    ]);
  });

  test("keeps every month's cumulative value monotone across the layers", () => {
    const values = [
      [3.5, 0, 8],
      [0, 2, 1.5],
      [4, 0.5, 0],
      [0, 0, 0],
    ];
    const layers = stackSeries(values.map((row) => ({ values: row })));

    for (let month = 0; month < 3; month += 1) {
      for (let layer = 1; layer < layers.length; layer += 1) {
        expect(layers[layer][month]).toBeGreaterThanOrEqual(
          layers[layer - 1][month],
        );
      }
    }

    expect(layers[3]).toEqual([7.5, 2.5, 9.5]);
  });

  test("keeps an all-zero crop as a flat layer", () => {
    const layers = stackSeries([
      { values: [0, 0, 0] },
      { values: [5, 0, 2] },
    ]);

    expect(layers).toEqual([
      [0, 0, 0],
      [5, 0, 2],
    ]);
  });
});

describe("areaPath", () => {
  test("walks the upper edge forward and the lower edge back", () => {
    const path = areaPath(
      [10, 20],
      [0, 5],
      (index) => index * 10,
      (value) => 100 - value,
    );

    expect(path).toBe("M 0 90 L 10 80 L 10 95 L 0 100 Z");
  });

  test("closes a twelve-month path from M to Z", () => {
    const upper = new Array(12).fill(40);
    const lower = new Array(12).fill(20);
    const path = areaPath(
      upper,
      lower,
      (index) => index,
      (value) => value,
    );

    expect(path.startsWith("M ")).toBe(true);
    expect(path.endsWith(" Z")).toBe(true);
    expect(path.match(/L /g)).toHaveLength(23);
  });

  test("returns an empty path when the season has no months", () => {
    expect(areaPath([], [], () => 0, () => 0)).toBe("");
  });
});

describe("niceMax", () => {
  test("falls back to one for an empty or all-zero season", () => {
    expect(niceMax([0, 0])).toBe(1);
  });

  test("rounds a very large month up to the next multiple of fifty", () => {
    expect(niceMax([420])).toBe(500);
    expect(niceMax([420]) % 50).toBe(0);
  });
});
