import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

type PackageJson = { scripts?: Record<string, string> };

test("package exposes a production start command for the page probe", () => {
  const packageJson = JSON.parse(
    readFileSync(new URL("../package.json", import.meta.url), "utf8"),
  ) as PackageJson;

  expect(packageJson.scripts?.start).toBe("next start");
});
