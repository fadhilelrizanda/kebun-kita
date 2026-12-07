import { describe, expect, test } from "vitest";

import { resolveSelectedCode } from "./selection";

describe("resolveSelectedCode", () => {
  test("keeps a plot code that exists on the map", () => {
    expect(resolveSelectedCode("A1")).toBe("A1");
    expect(resolveSelectedCode("F4")).toBe("F4");
  });

  test("ignores codes outside the A1..F4 range", () => {
    expect(resolveSelectedCode("Z9")).toBeNull();
    expect(resolveSelectedCode("A5")).toBeNull();
    expect(resolveSelectedCode("")).toBeNull();
    expect(resolveSelectedCode(undefined)).toBeNull();
  });

  test("takes the first value when the query repeats ?plot", () => {
    expect(resolveSelectedCode(["A1", "B2"])).toBe("A1");
    expect(resolveSelectedCode(["Z9", "B2"])).toBeNull();
  });
});
