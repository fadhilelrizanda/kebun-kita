import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";

/** Cookie that carries the signed admin session. */
export const SESSION_COOKIE = "kk_session";

/** Seven days, in seconds, for both the JWT and the cookie. */
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

const SESSION_ISSUER = "kebun-kita";
const DEV_SECRET = "dev-only-secret-change-me";

let warnedAboutDevSecret = false;

/**
 * Reads `AUTH_SECRET`, falling back to the documented development secret.
 * The fallback is announced once per process so it cannot go unnoticed.
 */
function getSecret(): Uint8Array {
  const configured = process.env.AUTH_SECRET;
  if (!configured && !warnedAboutDevSecret) {
    warnedAboutDevSecret = true;
    console.warn(
      "[auth] AUTH_SECRET is not set; using the dev-only default secret.",
    );
  }
  return new TextEncoder().encode(configured ?? DEV_SECRET);
}

/** Signs an HS256 session token valid for seven days. */
export async function createSessionToken(payload: {
  sub: string;
  username: string;
}): Promise<string> {
  return new SignJWT({ username: payload.username })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuer(SESSION_ISSUER)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

/**
 * Verifies the token signature, issuer, and expiry. Any malformed, tampered,
 * or expired token is treated as "not signed in" rather than an error.
 */
export async function verifySessionToken(
  token: string | undefined,
): Promise<{ username: string } | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      issuer: SESSION_ISSUER,
      algorithms: ["HS256"],
    });
    if (typeof payload.username !== "string") return null;
    return { username: payload.username };
  } catch {
    return null;
  }
}
