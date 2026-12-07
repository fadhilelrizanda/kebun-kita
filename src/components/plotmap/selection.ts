import { plotCodeToIndex } from "./geometry";

/**
 * `?plot=` is shareable, so it is untrusted input: a repeated parameter takes
 * its first value and anything outside A1..F4 means "nothing selected".
 */
export function resolveSelectedCode(
  raw: string | readonly string[] | undefined,
): string | null {
  const code = typeof raw === "string" ? raw : raw?.[0];
  if (!code) return null;
  return plotCodeToIndex(code) >= 0 ? code : null;
}
