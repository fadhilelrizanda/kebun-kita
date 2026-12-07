import type { PlotOnMap, PlotStatus } from "@/lib/queries";

import styles from "./MiniPlotMap.module.css";

const ROWS = ["A", "B", "C", "D", "E", "F"] as const;
const COLS = [1, 2, 3, 4] as const;
const PADDING = 8;
const CELL_WIDTH = 54;
const CELL_HEIGHT = 40;
const GAP = 6;
const WIDTH = PADDING * 2 + COLS.length * CELL_WIDTH + (COLS.length - 1) * GAP;
const HEIGHT = PADDING * 2 + ROWS.length * CELL_HEIGHT + (ROWS.length - 1) * GAP;

const STATUS_LABEL: Record<PlotStatus, string> = {
  growing: "Tumbuh",
  ready: "Siap panen",
  empty: "Kosong",
};

const STATUS_CLASS: Record<PlotStatus, string> = {
  growing: styles.growing,
  ready: styles.ready,
  empty: styles.empty,
};

function cellTitle(plot: PlotOnMap | undefined, code: string): string {
  if (!plot || plot.status === "empty") return `Petak ${code} · Kosong`;
  const crops = plot.cropNames.length > 0 ? ` · ${plot.cropNames.join(", ")}` : "";
  const member = plot.memberName ? ` · ${plot.memberName}` : "";
  return `Petak ${code} · ${STATUS_LABEL[plot.status]}${member}${crops}`;
}

/**
 * The fixed A1–F4 garden grid as a compact SVG. Every cell is a plain link, so
 * selecting a plot works without JavaScript.
 */
export function MiniPlotMap({ plots }: { plots: readonly PlotOnMap[] }) {
  const byCode = new Map(plots.map((plot) => [plot.code, plot]));

  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <h3 className={styles.title}>Peta petak</h3>
        <a className={styles.more} href="/peta">
          Peta penuh
        </a>
      </header>

      <svg
        className={styles.map}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="group"
        aria-label="Mini peta 24 petak kebun"
      >
        {ROWS.map((row, rowIndex) =>
          COLS.map((col, colIndex) => {
            const code = `${row}${col}`;
            const plot = byCode.get(code);
            const status = plot?.status ?? "empty";
            const x = PADDING + colIndex * (CELL_WIDTH + GAP);
            const y = PADDING + rowIndex * (CELL_HEIGHT + GAP);
            return (
              <a
                key={code}
                className={styles.cell}
                href={`/peta?plot=${code}`}
                aria-label={cellTitle(plot, code)}
              >
                <title>{cellTitle(plot, code)}</title>
                <rect
                  className={`${styles.cellBox} ${STATUS_CLASS[status]}`}
                  x={x}
                  y={y}
                  width={CELL_WIDTH}
                  height={CELL_HEIGHT}
                  rx={12}
                />
                <text
                  className={styles.code}
                  x={x + CELL_WIDTH / 2}
                  y={y + CELL_HEIGHT / 2 + 4}
                  textAnchor="middle"
                >
                  {code}
                </text>
                {status === "ready" ? (
                  <path
                    className={styles.readyMark}
                    d={`M ${x + CELL_WIDTH - 11} ${y + 7} l 4 -4 l 4 4 l -4 4 Z`}
                  />
                ) : null}
                {status === "growing" ? (
                  <circle
                    className={styles.growingMark}
                    cx={x + CELL_WIDTH - 9}
                    cy={y + 9}
                    r={3}
                  />
                ) : null}
              </a>
            );
          }),
        )}
      </svg>

      <ul className={styles.legend}>
        <li className={styles.legendItem}>
          <span className={`${styles.swatch} ${styles.growing}`} aria-hidden="true" />
          Tumbuh
        </li>
        <li className={styles.legendItem}>
          <span className={`${styles.swatch} ${styles.ready}`} aria-hidden="true" />
          Siap panen
        </li>
        <li className={styles.legendItem}>
          <span className={`${styles.swatch} ${styles.empty}`} aria-hidden="true" />
          Kosong
        </li>
      </ul>
    </section>
  );
}
