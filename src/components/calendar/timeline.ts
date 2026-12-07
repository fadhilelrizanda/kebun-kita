import { formatDate } from "@/lib/format";

const DAY_MS = 86_400_000;

export type CalendarTimeFrame = {
  readonly left: number;
  readonly width: number;
  readonly days: number;
};

/** Left rail plus the 12-week time area from the calendar view box. */
export const CALENDAR_TIME: CalendarTimeFrame = {
  left: 120,
  width: 880,
  days: 84,
};

export type WeekTick = {
  readonly iso: string;
  readonly x: number;
  readonly label: string;
};

export type BarRect = {
  readonly x: number;
  readonly width: number;
  readonly clippedLeft: boolean;
  readonly clippedRight: boolean;
};

const MIN_BAR_WIDTH = 4;

function parseIso(iso: string): number {
  const [year, month, day] = iso.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function toIso(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function addDays(iso: string, days: number): string {
  return toIso(parseIso(iso) + days * DAY_MS);
}

/** Whole calendar days from `fromIso` to `toIso`; negative when the target is earlier. */
export function daysBetween(fromIso: string, toIsoValue: string): number {
  return Math.round((parseIso(toIsoValue) - parseIso(fromIso)) / DAY_MS);
}

/**
 * Window start: the Monday of the current week minus four weeks, so the
 * current week sits inside the twelve-week frame with room for past plantings.
 */
export function calendarStart(todayIso: string): string {
  const weekday = new Date(parseIso(todayIso)).getUTCDay();
  const sinceMonday = (weekday + 6) % 7;
  return addDays(addDays(todayIso, -sinceMonday), -28);
}

/** Twelve week-start ticks with a fixed date label, left to right. */
export function weekTicks(startIso: string, weeks = 12): WeekTick[] {
  const days = weeks * 7;
  return Array.from({ length: weeks }, (_, index) => {
    const iso = addDays(startIso, index * 7);
    return {
      iso,
      x: CALENDAR_TIME.left + ((index * 7) / days) * CALENDAR_TIME.width,
      // Day and month only: twelve full dates overlap in the 73 px week columns.
      label: formatDate(iso).replace(/ \d{4}$/, ""),
    };
  });
}

/**
 * Maps a planting onto the time area, clamping both ends to the window. A bar
 * that is fully in the past stays visible as a 4 px clipped sliver at the left
 * edge instead of disappearing.
 */
export function barRect(
  plantedAt: string,
  harvestAt: string,
  startIso: string,
  size: CalendarTimeFrame = CALENDAR_TIME,
): BarRect {
  const planted = daysBetween(startIso, plantedAt);
  const harvest = daysBetween(startIso, harvestAt);
  const left = size.left;
  const right = size.left + size.width;

  if (harvest <= 0) {
    return {
      x: left,
      width: MIN_BAR_WIDTH,
      clippedLeft: true,
      clippedRight: false,
    };
  }

  if (planted >= size.days) {
    return {
      x: right - MIN_BAR_WIDTH,
      width: MIN_BAR_WIDTH,
      clippedLeft: false,
      clippedRight: true,
    };
  }

  const clippedLeft = planted < 0;
  const clippedRight = harvest > size.days;
  const x = left + (Math.max(0, planted) / size.days) * size.width;
  const end = left + (Math.min(size.days, harvest) / size.days) * size.width;

  return {

    x,
    width: Math.max(MIN_BAR_WIDTH, end - x),
    clippedLeft,
    clippedRight,
  };
}

/** Countdown shown in a bar tooltip; zero days already counts as ready. */
export function harvestNote(harvestIso: string, todayIso: string): string {
  const days = daysBetween(todayIso, harvestIso);
  return days > 0 ? `${days} hari lagi` : "siap panen";
}

/** True for a harvest from today through the next `days` days. */
export function isHarvestWithin(
  harvestIso: string,
  todayIso: string,
  days = 14,
): boolean {
  const remaining = daysBetween(todayIso, harvestIso);
  return remaining >= 0 && remaining <= days;
}
