import type { CalendarRow } from "@/lib/queries";

import styles from "./calendar.module.css";

export type LegendCrop = {
  readonly name: string;
  readonly color: string;
};

export type LegendEntry = LegendCrop & {
  readonly count: number;
};

/** The six-crop catalogue joined with its active planting count. */
export function legendEntries(
  crops: readonly LegendCrop[],
  rows: readonly CalendarRow[],
): LegendEntry[] {
  return crops.map((crop) => ({
    ...crop,
    count: rows.filter((row) => row.cropName === crop.name).length,
  }));
}

/** Crop key: swatch plus name and count, so the legend does not rely on colour. */
export function CalendarLegend({
  crops,
  rows,
}: {
  readonly crops: readonly LegendCrop[];
  readonly rows: readonly CalendarRow[];
}) {
  const entries = legendEntries(crops, rows);

  return (
    <section className={styles.legend} aria-labelledby="calendar-legend-title">
      <h3 className={styles.legendTitle} id="calendar-legend-title">
        Legenda tanaman
      </h3>
      <ul className={styles.legendList}>
        {entries.map((entry) => (
          <li
            key={entry.name}
            className={styles.legendItem}
            data-legend-crop={entry.name}
            data-color={entry.color}
            data-count={entry.count}
            aria-label={`${entry.name}: ${entry.count} penanaman aktif`}
          >
            <span
              className={styles.legendSwatch}
              style={{ background: entry.color }}
              aria-hidden="true"
            />
            <span className={styles.legendName}>{entry.name}</span>
            <span className={styles.legendCount}>{entry.count}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
