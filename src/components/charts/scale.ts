export type ChartFrame = {
  readonly width: number;
  readonly height: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
};

export type ChartPoint = {
  readonly x: number;
  readonly y: number;
};

/** Geometry shared by the harvest area and the rainfall line. */
export const CHART_FRAME: ChartFrame = {
  width: 720,
  height: 280,
  top: 24,
  right: 56,
  bottom: 36,
  left: 56,
};

/** Horizontal position for one point in a series, padded inside the frame. */
export function scaleX(
  index: number,
  count: number,
  frame: ChartFrame = CHART_FRAME,
): number {
  const innerWidth = frame.width - frame.left - frame.right;
  if (count <= 1) return frame.left;
  return frame.left + (innerWidth * index) / (count - 1);
}

/** Vertical position for a value; a zero maximum falls back to one. */
export function scaleY(
  value: number,
  max: number,
  frame: ChartFrame = CHART_FRAME,
): number {
  const innerHeight = frame.height - frame.top - frame.bottom;
  const safeMax = max > 0 && Number.isFinite(max) ? max : 1;
  const safeValue = Number.isFinite(value) ? value : 0;
  return frame.top + innerHeight * (1 - safeValue / safeMax);
}

/** One coordinate per value, month order preserved. */
export function plotPoints(
  values: readonly number[],
  max: number,
  frame: ChartFrame = CHART_FRAME,
): readonly ChartPoint[] {
  return values.map((value, index) => ({
    x: scaleX(index, values.length, frame),
    y: scaleY(value, max, frame),
  }));
}

/**
 * Rounds a series maximum up to an axis-friendly step (1, 2, 2.5, 5 or 10
 * times a power of ten) so the Y scale does not divide by zero.
 */
export function niceMax(values: readonly number[]): number {
  const max = values.reduce(
    (largest, value) =>
      Number.isFinite(value) ? Math.max(largest, value) : largest,
    0,
  );
  if (max <= 0) return 1;

  const magnitude = 10 ** Math.floor(Math.log10(max));
  const normalized = max / magnitude;
  const step =
    normalized <= 1
      ? 1
      : normalized <= 2
        ? 2
        : normalized <= 2.5
          ? 2.5
          : normalized <= 5
            ? 5
            : 10;
  return step * magnitude;
}

function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * SVG path for one month's slice of the harvest area. Slices meet at the
 * midpoint between neighbouring points so their gradient reads as one area,
 * while each slice still owns a `<title>` for its own month.
 */
export function areaSegmentPath(
  values: readonly number[],
  max: number,
  index: number,
  frame: ChartFrame = CHART_FRAME,
): string {
  const points = plotPoints(values, max, frame);
  const point = points[index];
  if (!point) return "";

  const baseline = frame.height - frame.bottom;
  const previous = points[index - 1];
  const next = points[index + 1];
  const leftEdge =
    previous === undefined ? frame.left : (previous.x + point.x) / 2;
  const rightEdge =
    next === undefined ? frame.width - frame.right : (point.x + next.x) / 2;
  const yAtLeft =
    previous === undefined
      ? point.y
      : point.y +
        ((previous.y - point.y) * (point.x - leftEdge)) /
          (point.x - previous.x);
  const yAtRight =
    next === undefined
      ? point.y
      : point.y +
        ((next.y - point.y) * (rightEdge - point.x)) / (next.x - point.x);

  return [
    `M ${roundCoordinate(leftEdge)} ${baseline}`,
    `L ${roundCoordinate(leftEdge)} ${roundCoordinate(yAtLeft)}`,
    `L ${roundCoordinate(point.x)} ${roundCoordinate(point.y)}`,
    `L ${roundCoordinate(rightEdge)} ${roundCoordinate(yAtRight)}`,
    `L ${roundCoordinate(rightEdge)} ${baseline}`,
    "Z",
  ].join(" ");
}
