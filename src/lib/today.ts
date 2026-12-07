/** Today's calendar date as `YYYY-MM-DD`, in UTC so it does not shift by timezone. */
export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
