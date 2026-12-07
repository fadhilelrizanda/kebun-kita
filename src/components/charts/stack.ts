export { niceMax } from "./scale";

type Series = { readonly values: readonly number[] };

function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Cumulative upper bounds for a stacked area chart: layer `i` holds the sum of
 * every series up to and including `i`, so layer `i - 1` is its lower edge.
 */
export function stackSeries(series: readonly Series[]): number[][] {
  const layers: number[][] = [];
  let lower: number[] = [];

  for (const row of series) {
    const upper = row.values.map((value, index) => {
      const safeValue = Number.isFinite(value) ? value : 0;
      return (lower[index] ?? 0) + safeValue;
    });
    layers.push(upper);
    lower = upper;
  }

  return layers;
}

/**
 * Closed SVG path between an upper and a lower edge: the upper edge runs
 * left-to-right, the lower edge returns right-to-left, then `Z` closes it.
 */
export function areaPath(
  upper: readonly number[],
  lower: readonly number[],
  x: (index: number) => number,
  y: (value: number) => number,
): string {
  if (upper.length === 0) return "";

  const upperPoints = upper.map(
    (value, index) => `${roundCoordinate(x(index))} ${roundCoordinate(y(value))}`,
  );
  const lowerPoints = lower
    .map(
      (value, index) =>
        `${roundCoordinate(x(index))} ${roundCoordinate(y(value))}`,
    )
    .reverse();

  return `M ${upperPoints[0]} L ${upperPoints.slice(1).join(" L ")} L ${lowerPoints.join(" L ")} Z`;
}
