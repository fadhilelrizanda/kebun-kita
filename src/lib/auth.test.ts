import { afterEach, describe, expect, test, vi } from "vitest";

import { createSessionToken, verifySessionToken } from "@/lib/auth";

const PAYLOAD = { sub: "1", username: "admin" };

afterEach(() => {
  vi.useRealTimers();
});

describe("session tokens", () => {
  test("round-trips the signed username", async () => {
    const token = await createSessionToken(PAYLOAD);

    await expect(verifySessionToken(token)).resolves.toEqual({
      username: "admin",
    });
  });

  test("rejects a token whose payload was changed by one character", async () => {
    const token = await createSessionToken(PAYLOAD);
    const [header, payload, signature] = token.split(".");
    const characters = payload.split("");
    const middle = Math.floor(characters.length / 2);
    characters[middle] = characters[middle] === "A" ? "B" : "A";
    const tampered = [header, characters.join(""), signature].join(".");

    await expect(verifySessionToken(tampered)).resolves.toBeNull();
  });

  test("rejects a token after its seven-day lifetime", async () => {
    const token = await createSessionToken(PAYLOAD);

    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 8 * 24 * 60 * 60 * 1000);

    await expect(verifySessionToken(token)).resolves.toBeNull();
  });

  test("treats a missing or empty cookie as signed out", async () => {
    await expect(verifySessionToken(undefined)).resolves.toBeNull();
    await expect(verifySessionToken("")).resolves.toBeNull();
  });
});
