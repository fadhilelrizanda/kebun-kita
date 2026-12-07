import type { PlotOnMap, PlotStatus } from "@/lib/queries";
import { formatDate } from "@/lib/format";

import {
  CELL_SIZE,
  MAP_HEIGHT,
  MAP_WIDTH,
  PLOT_CODES,
  ROAD_RECTS,
  cellRect,
  plotCodeToPosition,
} from "./geometry";
import { PlotStatusIcon } from "./icons";
import {
  PLOT_STATUS_FILL,
  PLOT_STATUS_FILL_OPACITY,
  PLOT_STATUS_LABEL,
  PLOT_STATUS_STROKE,
} from "./status";
import styles from "./PlotMap.module.css";

export type PlotMapSvgProps = {
  readonly plots: readonly PlotOnMap[];
  readonly selected: string | null;
  readonly hovered: string | null;
  /** Crop name to highlight, or null for every plot. */
  readonly activeCrop: string | null;
  readonly onHover: (code: string | null) => void;
  readonly onSelect: (code: string) => void;
};

function cellTitle(status: PlotStatus, code: string): string {
  return `${code} · ${status} · ${PLOT_STATUS_LABEL[status]}`;
}

function cellAriaLabel(plot: PlotOnMap | undefined, code: string, status: PlotStatus) {
  const parts = [`Petak ${code}`, PLOT_STATUS_LABEL[status]];
  if (plot?.memberName) parts.push(plot.memberName);
  if (plot && plot.cropNames.length > 0) parts.push(plot.cropNames.join(", "));
  return parts.join(", ");
}

/**
 * The static 6×4 SVG. Hover, selection and filtering arrive as props so the
 * renderer stays server-renderable and easy to assert on; the interactive
 * wrapper in `PlotMap` owns the router and state.
 */
export function PlotMapSvg({
  plots,
  selected,
  hovered,
  activeCrop,
  onHover,
  onSelect,
}: PlotMapSvgProps) {
  const byCode = new Map(plots.map((plot) => [plot.code, plot]));
  const hoveredPlot = hovered ? byCode.get(hovered) : undefined;
  const hoveredStatus = hoveredPlot?.status ?? "empty";
  const hoveredPosition = hovered ? plotCodeToPosition(hovered) : null;

  return (
    <div className={styles.mapWrap}>
      <svg
        className={styles.map}
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        role="listbox"
        aria-label="Peta 24 petak kebun"
        onMouseLeave={() => onHover(null)}
      >
        <rect
          data-road="horizontal"
          x={ROAD_RECTS.horizontal.x}
          y={ROAD_RECTS.horizontal.y}
          width={ROAD_RECTS.horizontal.width}
          height={ROAD_RECTS.horizontal.height}
          fill="var(--earth)"
          fillOpacity={0.25}
          rx={10}
        />
        <rect
          data-road="vertical"
          x={ROAD_RECTS.vertical.x}
          y={ROAD_RECTS.vertical.y}
          width={ROAD_RECTS.vertical.width}
          height={ROAD_RECTS.vertical.height}
          fill="var(--earth)"
          fillOpacity={0.25}
          rx={10}
        />
        <text
          className={styles.roadLabel}
          x={ROAD_RECTS.horizontal.x + 62}
          y={ROAD_RECTS.horizontal.y + 14}
        >
          Jalan setapak
        </text>

        {PLOT_CODES.map((code) => {
          const plot = byCode.get(code);
          const position = plotCodeToPosition(code);
          if (!position) return null;

          const status: PlotStatus = plot?.status ?? "empty";
          const rect = cellRect(position.rowIndex, position.colIndex);
          const isSelected = selected === code;
          const dimmed =
            activeCrop !== null && !(plot?.cropNames.includes(activeCrop) ?? false);

          return (
            <g
              key={code}
              data-code={code}
              data-status={status}
              data-dimmed={dimmed ? "true" : "false"}
              opacity={dimmed ? 0.28 : undefined}
              className={styles.cell}
              role="option"
              tabIndex={0}
              aria-selected={isSelected}
              aria-label={cellAriaLabel(plot, code, status)}
              onMouseEnter={() => onHover(code)}
              onMouseLeave={() => onHover(null)}
              onFocus={() => onHover(code)}
              onBlur={() => onHover(null)}
              onClick={() => onSelect(code)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(code);
                }
              }}
            >
              <title>{cellTitle(status, code)}</title>
              {isSelected ? (
                <rect
                  x={rect.x - 5}
                  y={rect.y - 5}
                  width={rect.width + 10}
                  height={rect.height + 10}
                  rx={16}
                  fill="none"
                  stroke="var(--sky)"
                  strokeOpacity={0.35}
                  strokeWidth={3}
                  aria-hidden="true"
                />
              ) : null}
              <rect
                className={styles.cellBox}
                x={rect.x}
                y={rect.y}
                width={rect.width}
                height={rect.height}
                rx={12}
                fill={PLOT_STATUS_FILL[status]}
                fillOpacity={PLOT_STATUS_FILL_OPACITY[status]}
                stroke={isSelected ? "var(--leaf)" : PLOT_STATUS_STROKE[status]}
                strokeWidth={isSelected ? 3 : 2}
                strokeDasharray={status === "empty" ? "6 4" : undefined}
              />
              <PlotStatusIcon status={status} x={rect.x + 14} y={rect.y + 12} />
              <text
                className={styles.code}
                x={rect.x + CELL_SIZE / 2}
                y={rect.y + CELL_SIZE / 2 + 8}
                textAnchor="middle"
              >
                {code}
              </text>
              <text
                className={styles.statusLabel}
                x={rect.x + CELL_SIZE / 2}
                y={rect.y + CELL_SIZE - 18}
                textAnchor="middle"
              >
                {PLOT_STATUS_LABEL[status]}
              </text>
            </g>
          );
        })}
      </svg>

      {hovered && hoveredPosition ? (
        <div
          className={styles.tooltip}
          role="tooltip"
          data-side={hoveredPosition.rowIndex === 0 ? "below" : "above"}
          style={tooltipPosition(hoveredPosition.rowIndex, hoveredPosition.colIndex)}
        >
          <span className={styles.tooltipTitle}>
            {hovered} · {PLOT_STATUS_LABEL[hoveredStatus]}
          </span>
          <span className={styles.tooltipLine}>
            {hoveredPlot?.memberName ?? "Tidak ada penyewa"}
          </span>
          {hoveredPlot && hoveredPlot.cropNames.length > 0 ? (
            <>
              <span className={styles.tooltipLine}>
                {hoveredPlot.cropNames.join(", ")}
              </span>
              {hoveredPlot.expectedHarvestAt ? (
                <span className={styles.tooltipLine}>
                  Panen {formatDate(hoveredPlot.expectedHarvestAt)}
                </span>
              ) : null}
            </>
          ) : (
            <span className={styles.tooltipLine}>Tidak ada penanaman aktif</span>
          )}
        </div>
      ) : null}
    </div>
  );
}

function tooltipPosition(rowIndex: number, colIndex: number) {
  const rect = cellRect(rowIndex, colIndex);
  const left = Math.min(
    Math.max(((rect.x + CELL_SIZE / 2) / MAP_WIDTH) * 100, 18),
    82,
  );
  const clampedLeft = `clamp(90px, ${left}%, calc(100% - 90px))`;
  if (rowIndex === 0) {
    return {
      left: clampedLeft,
      top: `${((rect.y + CELL_SIZE) / MAP_HEIGHT) * 100}%`,
    };
  }
  return {
    left: clampedLeft,
    top: `${(rect.y / MAP_HEIGHT) * 100}%`,
  };
}
