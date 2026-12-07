import { describe, expect, test } from "vitest";

import { formatDate, formatKg, formatMonth, formatMonthLong } from "./format";

describe("formatKg", () => {
  test("groups thousands with dots, uses a comma decimal, and appends kg", () => {
    expect(formatKg(1234.5)).toBe("1.234,5 kg");
  });

  test("keeps exactly one decimal for whole numbers", () => {
    expect(formatKg(2)).toBe("2,0 kg");
  });

  test("formats small decimals without a thousands separator", () => {
    expect(formatKg(12.36)).toBe("12,4 kg");
  });
});

describe("formatDate", () => {
  test("formats an ISO date as a short Indonesian date", () => {
    expect(formatDate("2026-12-07")).toBe("7 Des 2026");
  });

  test("does not zero-pad the day", () => {
    expect(formatDate("2026-01-05")).toBe("5 Jan 2026");
  });
});

describe("formatMonth", () => {
  test("returns the short Indonesian month name", () => {
    expect(formatMonth("2026-01")).toBe("Jan");
    expect(formatMonth("2026-12")).toBe("Des");
  });
});

describe("formatMonthLong", () => {
  test("returns the long Indonesian month name with the year", () => {
    expect(formatMonthLong("2026-12")).toBe("Desember 2026");
  });
});
