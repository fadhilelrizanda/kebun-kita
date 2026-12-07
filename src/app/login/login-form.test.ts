import { readFileSync } from "node:fs";

import { describe, expect, test } from "vitest";

function read(name: string): string {
  return readFileSync(new URL(name, import.meta.url), "utf8");
}

describe("login form palette", () => {
  const form = read("./login-form.tsx");

  test("uses Kebun Pagi tokens instead of hard-coded colours", () => {
    expect(form).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    for (const token of [
      "--muted",
      "--border",
      "--surface",
      "--ink",
      "--leaf",
      "--on-leaf",
      "--error",
    ]) {
      expect(form).toContain(`var(${token})`);
    }
  });
});
