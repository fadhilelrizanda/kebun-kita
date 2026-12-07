"use client";

import { useState } from "react";

import { formatKg, formatMonth, formatMonthLong } from "@/lib/format";
import type { SeasonData } from "@/lib/queries";

import styles from "./SeasonChart.module.css";
import { SeasonLegend, toggleHidden } from "./SeasonLegend";
import { areaPath, niceMax, stackSeries } from "./stack";
import { scaleX, scaleY, type ChartFrame } from "./scale";

const RAINFALL_MAX_MM = 400;
const GRID_LINES = 5;
const SEASON_FRAME: ChartFrame = {
  width: 960,
  height: 420,
  top: 56,
  right: 96,
  bottom: 56,
  left: 72,
};

function compactKg(value: number): string {
  return formatKg(value).replace(" kg", "");
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

/**
 * Twelve-month stacked area per crop, with rainfall on a fixed 400 mm right
 * axis. The client owns only which layers are visible; data stays server-side.
 */
export function SeasonChart({ data }: { readonly data: SeasonData }) {
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const { crops, months, series, rainfall } = data;
  const layers = stackSeries(series);
  const zeroLayer = months.map(() => 0);
  const totals = months.map((_, monthIndex) =>
    series.reduce(
      (total, row) => total + (row.values[monthIndex] ?? 0),
      0,
    ),
  );
  const axisMax = niceMax(totals);
  const totalKg = sum(totals);
  const totalMm = sum(rainfall);
  const wetIndex = rainfall.reduce(
    (wettest, mm, index) => (mm > (rainfall[wettest] ?? 0) ? index : wettest),
    0,
  );
  const wettest = rainfall[wetIndex] ?? 0;
  const allHidden = crops.length > 0 && hidden.length === crops.length;
  const baseline = SEASON_FRAME.height - SEASON_FRAME.bottom;
  const leftEdge = SEASON_FRAME.left;
  const rightEdge = SEASON_FRAME.width - SEASON_FRAME.right;
  const xAt = (index: number) => scaleX(index, months.length, SEASON_FRAME);
  const yAt = (value: number) => scaleY(value, axisMax, SEASON_FRAME);
  const rainY = (mm: number) => scaleY(mm, RAINFALL_MAX_MM, SEASON_FRAME);
  const first = months[0];
  const last = months[months.length - 1];
  const range =
    first && last ? `${formatMonthLong(first)}–${formatMonthLong(last)}` : "";
  const rainPoints = rainfall
    .map((mm, index) => `${xAt(index)},${rainY(mm)}`)
    .join(" ");
  const ariaLabel = `Panen musiman ${months.length} bulan, total ${formatKg(totalKg)}, curah hujan ${totalMm} mm`;

  function handleToggle(name: string) {
    setHidden((current) => toggleHidden(current, name));
  }

  return (
    <section className={styles.section} aria-labelledby="season-chart-title">
      <header className={styles.header}>
        <div>
          <h3 className={styles.title} id="season-chart-title">
            Panen musiman
          </h3>
          <p className={styles.caption}>{range}</p>
        </div>
        <SeasonLegend
          crops={crops}
          hidden={hidden}
          onToggle={handleToggle}
        />
      </header>

      {totalKg <= 0 ? (
        <p className={styles.emptyNote}>Belum ada panen tercatat</p>
      ) : null}

      <div className={styles.plot}>
        <svg
          className={styles.chart}
          viewBox={`0 0 ${SEASON_FRAME.width} ${SEASON_FRAME.height}`}
          role="img"
          aria-label={ariaLabel}
          data-axis-max={axisMax}
          data-rain-max={RAINFALL_MAX_MM}
        >
          {Array.from({ length: GRID_LINES }, (_, index) => {
            const ratio = index / (GRID_LINES - 1);
            const kg = axisMax * (1 - ratio);
            const mm = RAINFALL_MAX_MM * (1 - ratio);
            const lineY = yAt(kg);
            return (
              <g key={index}>
                <line
                  className={styles.gridLine}
                  x1={leftEdge}
                  y1={lineY}
                  x2={rightEdge}
                  y2={lineY}
                />
                <text
                  className={styles.axisLabel}
                  x={leftEdge - 8}
                  y={lineY + 4}
                  textAnchor="end"
                >
                  {compactKg(kg)}
                </text>
                <text
                  className={styles.axisLabel}
                  x={rightEdge + 8}
                  y={rainY(mm) + 4}
                  textAnchor="start"
                >
                  {Math.round(mm)}
                </text>
              </g>
            );
          })}

          <text
            className={styles.axisTitle}
            x={8}
            y={SEASON_FRAME.top - 26}
            textAnchor="start"
          >
            Panen (kg)
          </text>
          <text
            className={styles.axisTitle}
            x={SEASON_FRAME.width - 8}
            y={SEASON_FRAME.top - 26}
            textAnchor="end"
          >
            Curah hujan (mm)
          </text>

          {crops.map((crop, layerIndex) => {
            if (hidden.includes(crop.name)) return null;
            const upper = layers[layerIndex] ?? zeroLayer;
            const lower =
              layerIndex === 0
                ? zeroLayer
                : (layers[layerIndex - 1] ?? zeroLayer);
            const values = series[layerIndex]?.values ?? zeroLayer;
            const isEmpty = values.every(
              (value) => !Number.isFinite(value) || value === 0,
            );

            return (
              <path
                key={crop.id}
                data-season-layer={crop.name}
                data-color={crop.color}
                data-points={upper.length}
                data-empty={isEmpty ? "true" : undefined}
                d={areaPath(upper, lower, xAt, yAt)}
                fill={crop.color}
                fillOpacity={isEmpty ? 0 : 0.75}
                stroke={crop.color}
                strokeWidth={isEmpty ? 0 : 1.5}
                strokeLinejoin="round"
              />
            );
          })}

          {totalKg <= 0 ? (
            <line
              className={styles.zeroLine}
              data-zero-line="true"
              x1={leftEdge}
              y1={baseline}
              x2={rightEdge}
              y2={baseline}
            />
          ) : null}

          <polyline
            className={styles.rainLine}
            data-rain-line="true"
            points={rainPoints}
          />
          {rainfall.map((mm, index) => (
            <circle
              key={months[index] ?? index}
              className={styles.rainDot}
              data-rain-month={months[index]}
              data-rain-mm={mm}
              cx={xAt(index)}
              cy={rainY(mm)}
              r={2.5}
            >
              <title>{`${formatMonth(months[index] ?? "")}: ${mm} mm`}</title>
            </circle>
          ))}
          {wettest > 0 && first ? (
            <text
              className={styles.wetLabel}
              data-wet-month={months[wetIndex]}
              x={
                xAt(wetIndex) +
                (wetIndex <= 1 ? 10 : wetIndex >= months.length - 2 ? -8 : 0)
              }
              y={rainY(wettest) + 22}
              textAnchor={
                wetIndex <= 1
                  ? "start"
                  : wetIndex >= months.length - 2
                    ? "end"
                    : "middle"
              }
            >
              Bulan terbasah
            </text>
          ) : null}

          {months.map((month, index) => (
            <text
              key={month}
              className={styles.monthLabel}
              data-hide-small={index % 2 === 1 ? "true" : undefined}
              x={xAt(index)}
              y={SEASON_FRAME.height - SEASON_FRAME.bottom + 24}
              textAnchor="middle"
            >
              {formatMonth(month)}
            </text>
          ))}
        </svg>

        {allHidden ? (
          <p className={styles.overlay}>Semua tanaman disembunyikan</p>
        ) : null}
      </div>
    </section>
  );
}

