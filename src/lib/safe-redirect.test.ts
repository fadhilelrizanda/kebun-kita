import { describe, expect, test } from "vitest";

import { safeNext } from "@/lib/safe-redirect";

describe("safeNext", () => {
  test.each([
    [undefined, "/"],
    ["", "/"],
    ["https://evil.example", "/"],
    ["//evil.example", "/"],
    ["/\\evil.example", "/"],
    ["\\evil.example", "/"],
    ["/peta?plot=A1", "/peta?plot=A1"],
    ["/login?next=/peta", "/login?next=/peta"],
  ])("maps %j to %j", (input, expected) => {
    expect(safeNext(input)).toBe(expected);
  });
});
