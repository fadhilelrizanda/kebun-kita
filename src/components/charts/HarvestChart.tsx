import { formatKg, formatMonth, formatMonthLong } from "@/lib/format";

import styles from "./HarvestChart.module.css";
import {
  CHART_FRAME,
  areaSegmentPath,
  niceMax,
  plotPoints,
  scaleY,
} from "./scale";

const RAINFALL_MAX_MM = 400;
const GRID_LINES = 4;

export type HarvestPoint = {
  readonly month: string;
  readonly kg: number;
};

function compactKg(value: number): string {
  return formatKg(value).replace(" kg", "");
}

function linePoints(points: readonly { x: number; y: number }[]): string {
  return points.map((point) => `${point.x},${point.y}`).join(" ");
}

/**
 * Twelve-month harvest area with the rainfall line on a fixed right axis.
 * Every month owns one titled slice, so a hover names the month and weight.
 */
export function HarvestChart({
  data,
  rainfall,
}: {
  data: readonly HarvestPoint[];
  rainfall: readonly number[];
}) {
  const values = data.map((point) => point.kg);
  const total = values.reduce((sum, value) => sum + value, 0);
  const max = niceMax(values);
  const points = plotPoints(values, max);
  const rain = rainfall.map((mm) => scaleY(mm, RAINFALL_MAX_MM, CHART_FRAME));
  const first = data[0]?.month;
  const last = data[data.length - 1]?.month;
  const range =
    first && last ? `${formatMonthLong(first)}–${formatMonthLong(last)}` : "";
  const ariaLabel = `Panen ${first && last ? `${formatMonthLong(first)} sampai ${formatMonthLong(last)}` : "12 bulan"}, total ${formatKg(total)}`;
  const baseline = CHART_FRAME.height - CHART_FRAME.bottom;
  const leftEdge = CHART_FRAME.left;
  const rightEdge = CHART_FRAME.width - CHART_FRAME.right;

  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <div>
          <h3 className={styles.title}>Panen 12 bulan</h3>
          <p className={styles.caption}>{range}</p>
        </div>
        <ul className={styles.legend}>
          <li className={styles.legendItem}>
            <span className={styles.areaSwatch} aria-hidden="true" />
            Panen (kg)
          </li>
          <li className={styles.legendItem}>
            <span className={styles.rainSwatch} aria-hidden="true" />
            Curah hujan (mm)
          </li>
        </ul>
      </header>

      {total === 0 ? (
        <p className={styles.emptyNote}>Belum ada panen tercatat</p>
      ) : null}

      <svg
        className={styles.chart}
        viewBox={`0 0 ${CHART_FRAME.width} ${CHART_FRAME.height}`}
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <linearGradient
            id="harvest-area"
            gradientUnits="userSpaceOnUse"
            x1={leftEdge}
            y1={CHART_FRAME.top}
            x2={leftEdge}
            y2={baseline}
          >
            <stop offset="0%" className={styles.areaTop} />
            <stop offset="100%" className={styles.areaBottom} />
          </linearGradient>
        </defs>

        {Array.from({ length: GRID_LINES }, (_, index) => {
          const value = max - (max * index) / (GRID_LINES - 1);
          const y = scaleY(value, max);
          return (
            <g key={index}>
              <line
                className={styles.gridLine}
                x1={leftEdge}
                y1={y}
                x2={rightEdge}
                y2={y}
              />
              <text
                className={styles.axisLabel}
                x={leftEdge - 8}
                y={y + 4}
                textAnchor="end"
              >
                {compactKg(value)}
              </text>
              <text
                className={styles.axisLabel}
                x={rightEdge + 8}
                y={y + 4}
                textAnchor="start"
              >
                {Math.round(
                  RAINFALL_MAX_MM - (RAINFALL_MAX_MM * index) / (GRID_LINES - 1),
                )}
              </text>
            </g>
          );
        })}

        <text
          className={styles.axisTitle}
          x={leftEdge - 8}
          y={CHART_FRAME.top - 8}
          textAnchor="end"
        >
          kg
        </text>
        <text
          className={styles.axisTitle}
          x={rightEdge + 8}
          y={CHART_FRAME.top - 8}
          textAnchor="start"
        >
          mm
        </text>

        {data.map((point, index) => (
          <path
            key={point.month}
            className={styles.areaSlice}
            d={areaSegmentPath(values, max, index)}
            fill="url(#harvest-area)"
          >
            <title>{`${formatMonthLong(point.month)} · ${formatKg(point.kg)}`}</title>
          </path>
        ))}

        <polyline
          className={styles.harvestLine}
          points={linePoints(points)}
          aria-hidden="true"
        />

        <g aria-hidden="true">
          <polyline
            className={styles.rainLine}
            points={linePoints(
              rain.map((y, index) => ({ x: points[index]?.x ?? 0, y })),
            )}
          >
            <title>Curah hujan (mm)</title>
          </polyline>
        </g>

        {data.map((point, index) => {
          const month = formatMonth(point.month);
          return (
            <text
              key={`label-${point.month}`}
              className={styles.monthLabel}
              data-hide-small={index % 2 === 1 ? "true" : undefined}
              x={points[index]?.x ?? 0}
              y={CHART_FRAME.height - CHART_FRAME.bottom + 20}
              textAnchor="middle"
            >
              {month}
            </text>
          );
        })}
      </svg>
    </section>
  );
}
