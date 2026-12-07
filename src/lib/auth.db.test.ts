process.env.DATABASE_PATH = ":memory:";

import { afterAll, beforeAll, describe, expect, test } from "vitest";

import { getDb } from "@/db";
import { authenticate } from "@/lib/auth";
import { seed } from "../../scripts/seed";

describe("authenticate", () => {
  beforeAll(() => {
    seed(getDb());
  });

  afterAll(() => {
    getDb().close();
  });

  test("returns the seeded admin for the correct password", async () => {
    await expect(authenticate("admin", "admin12345")).resolves.toEqual({
      id: 1,
      username: "admin",
    });
  });

  test("returns null for a wrong password", async () => {
    await expect(authenticate("admin", "salah")).resolves.toBeNull();
  });

  test("returns null for an unknown username", async () => {
    await expect(authenticate("ADMIN", "admin12345")).resolves.toBeNull();
  });

  test("returns null for an empty form without querying a match", async () => {
    await expect(authenticate("", "")).resolves.toBeNull();
  });
});
