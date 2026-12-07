"use client";

import { useRef, useState, type UIEvent } from "react";

import { formatDate } from "@/lib/format";
import type { CalendarRow } from "@/lib/queries";

import styles from "./calendar.module.css";
import {
  CALENDAR_TIME,
  barRect,
  calendarStart,
  daysBetween,
  harvestNote,
  weekTicks,
} from "./timeline";

const SVG_WIDTH = 1000;
const AXIS_HEIGHT = 48;
const ROW_HEIGHT = 44;
const BAR_HEIGHT = 32;
const BAR_INSET = 6;
const LABEL_WIDTH = CALENDAR_TIME.left;
const LABEL_CHAR_WIDTH = 6.4;
const LABEL_PLATE_HEIGHT = 16;
const LABEL_PLATE_PADDING = 10;

type PlotRow = {
  readonly code: string;
  readonly rows: readonly CalendarRow[];
};

function comparePlotCode(left: string, right: string): number {
  const row = left.charCodeAt(0) - right.charCodeAt(0);
  if (row !== 0) return row;
  return Number(left.slice(1)) - Number(right.slice(1));
}

/** One row per planted plot, A1..F4; multiple plantings share the row. */
function groupByPlot(rows: readonly CalendarRow[]): PlotRow[] {
  const byPlot = new Map<string, CalendarRow[]>();
  for (const row of rows) {
    const current = byPlot.get(row.plotCode) ?? [];
    current.push(row);
    byPlot.set(row.plotCode, current);
  }

  return [...byPlot.entries()]
    .sort(([left], [right]) => comparePlotCode(left, right))
    .map(([code, group]) => ({
      code,
      rows: [...group].sort(
        (left, right) =>
          left.plantedAt.localeCompare(right.plantedAt) ||
          left.plantingId - right.plantingId,
      ),
    }));
}

function todayX(startIso: string, todayIso: string): number {
  const day = Math.min(
    Math.max(daysBetween(startIso, todayIso), 0),
    CALENDAR_TIME.days,
  );
  return CALENDAR_TIME.left + (day / CALENDAR_TIME.days) * CALENDAR_TIME.width;
}

function labelPlateWidth(cropName: string, barWidth: number): number {
  return Math.max(
    0,
    Math.min(
      barWidth - 8,
      cropName.length * LABEL_CHAR_WIDTH + LABEL_PLATE_PADDING,
    ),
  );
}

function barTitle(row: CalendarRow, today: string): string {
  return `${row.cropName} · ${formatDate(row.plantedAt)}–${formatDate(
    row.expectedHarvestAt,
  )} · ${harvestNote(row.expectedHarvestAt, today)}`;
}

/**
 * Twelve-week Gantt per planted plot. The time grid stays a single SVG while
 * the code column follows horizontal scroll inside the same container, which
 * keeps the labels visible at phone width.
 */
export function PlantingCalendar({
  rows,
  today,
}: {
  readonly rows: readonly CalendarRow[];
  readonly today: string;
}) {
  const [stickyX, setStickyX] = useState(0);
  const svgRef = useRef<SVGSVGElement>(null);
  const start = calendarStart(today);
  const ticks = weekTicks(start);
  const plots = groupByPlot(rows);
  const height = AXIS_HEIGHT + plots.length * ROW_HEIGHT;
  const todayLineX = todayX(start, today);

  function handleScroll(event: UIEvent<HTMLDivElement>) {
    const svg = svgRef.current;
    if (!svg) return;
    const renderedWidth = svg.getBoundingClientRect().width;
    const scale = renderedWidth > 0 ? renderedWidth / SVG_WIDTH : 1;
    setStickyX(event.currentTarget.scrollLeft / scale);
  }

  return (
    <div className={styles.calendar}>
      <div
        className={`calendar-scroll ${styles.scroll}`}
        role="region"
        aria-label="Kalender tanam, gulir untuk melihat semua minggu"
        tabIndex={0}
        onScroll={handleScroll}
      >
        <svg
          ref={svgRef}
          className={styles.chart}
          viewBox={`0 0 ${SVG_WIDTH} ${height}`}
          role="img"
          aria-label={`Kalender tanam ${plots.length} petak, 12 minggu`}
        >
          <g aria-hidden="true">
            {ticks.map((tick, index) => (
              <g key={tick.iso}>
                <line
                  className={styles.weekLine}
                  x1={tick.x}
                  y1={AXIS_HEIGHT - 8}
                  x2={tick.x}
                  y2={height}
                />
                <text
                  className={styles.weekLabel}
                  data-week-tick={tick.iso}
                  data-week-date={formatDate(tick.iso)}
                  x={index === 0 ? tick.x + 4 : tick.x}
                  y={20}
                  textAnchor={index === 0 ? "start" : "middle"}
                >
                  {tick.label}
                </text>
              </g>
            ))}

            {plots.map((plot, index) => (
              <line
                key={plot.code}
                className={styles.rowLine}
                x1={0}
                y1={AXIS_HEIGHT + index * ROW_HEIGHT}
                x2={SVG_WIDTH}
                y2={AXIS_HEIGHT + index * ROW_HEIGHT}
              />
            ))}
            <line
              className={styles.rowLine}
              x1={0}
              y1={height}
              x2={SVG_WIDTH}
              y2={height}
            />
          </g>

          {plots.map((plot, index) => {
            const rowY = AXIS_HEIGHT + index * ROW_HEIGHT;
            const slot = BAR_HEIGHT / plot.rows.length;
            const barHeight =
              plot.rows.length > 1 ? Math.max(6, slot - 2) : BAR_HEIGHT;

            return (
              <g
                key={plot.code}
                data-plot={plot.code}
                data-row={index}
                aria-label={`Petak ${plot.code}`}
              >
                {plot.rows.map((row, barIndex) => {
                  const rect = barRect(
                    row.plantedAt,
                    row.expectedHarvestAt,
                    start,
                  );
                  const y = rowY + BAR_INSET + barIndex * slot;
                  const clipId = `calendar-bar-${row.plantingId}`;

                  return (
                    <g key={row.plantingId}>
                      <rect
                        data-crop={row.cropName}
                        data-planting={row.plantingId}
                        data-clipped-left={String(rect.clippedLeft)}
                        data-clipped-right={String(rect.clippedRight)}
                        className={styles.bar}
                        x={rect.x}
                        y={y}
                        width={rect.width}
                        height={barHeight}
                        rx={8}
                        fill={row.cropColor}
                        stroke={row.cropColor}
                        role="img"
                        tabIndex={0}
                        aria-label={barTitle(row, today)}
                      >
                        <title>{barTitle(row, today)}</title>
                      </rect>
                      <clipPath id={clipId}>
                        <rect
                          x={rect.x}
                          y={y}
                          width={rect.width}
                          height={barHeight}
                          rx={8}
                        />
                      </clipPath>
                      <g clipPath={`url(#${clipId})`}>
                        <rect
                          className={styles.barLabelPlate}
                          x={rect.x + 4}
                          y={y + (barHeight - 16) / 2}
                          width={labelPlateWidth(row.cropName, rect.width)}
                          height={LABEL_PLATE_HEIGHT}
                          rx={4}
                        />
                        <text
                          className={styles.barLabel}
                          x={rect.x + 9}
                          y={y + barHeight / 2 + 4}
                        >
                          {row.cropName}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </g>
            );
          })}

          <g>
            <line
              data-today-line="true"
              className={styles.todayLine}
              stroke="var(--terracotta)"
              x1={todayLineX}
              y1={AXIS_HEIGHT - 10}
              x2={todayLineX}
              y2={height}
            />
            <text
              className={styles.todayLabel}
              x={todayLineX}
              y={AXIS_HEIGHT - 14}
              textAnchor="middle"
            >
              Hari ini
            </text>
          </g>

          <g transform={`translate(${stickyX} 0)`} data-code-labels="true">
            <rect
              className={styles.labelBackdrop}
              x={0}
              y={0}
              width={LABEL_WIDTH}
              height={height}
            />
            <line
              className={styles.labelDivider}
              x1={LABEL_WIDTH}
              y1={0}
              x2={LABEL_WIDTH}
              y2={height}
            />
            {plots.map((plot, index) => (
              <text
                key={plot.code}
                className={styles.plotCode}
                data-plot-label={plot.code}
                x={16}
                y={AXIS_HEIGHT + index * ROW_HEIGHT + ROW_HEIGHT / 2 + 5}
              >
                {plot.code}
              </text>
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
