const DEFAULT_NEXT = "/";

/**
 * Returns a same-site path for the post-login redirect.
 *
 * Only paths that start with a single `/` are accepted. Absolute URLs,
 * protocol-relative paths (`//host`), and backslash variants (`/\host`) fall
 * back to the dashboard root so `next` cannot become an open redirect.
 */
export function safeNext(next: string | undefined): string {
  if (!next) return DEFAULT_NEXT;
  if (!next.startsWith("/")) return DEFAULT_NEXT;
  if (next.startsWith("//") || next.startsWith("/\\")) return DEFAULT_NEXT;
  return next;
}
