import type { CalendarRow } from "@/lib/queries";

import styles from "./calendar.module.css";
import { isHarvestWithin } from "./timeline";

/**
 * The calendar headline. Active plantings are the rows the calendar draws;
 * "siap panen 14 hari" counts the same rows whose harvest is due within two weeks.
 */
export function CalendarSummary({
  rows,
  today,
}: {
  readonly rows: readonly CalendarRow[];
  readonly today: string;
}) {
  const active = rows.length;
  const ready = rows.filter((row) =>
    isHarvestWithin(row.expectedHarvestAt, today),
  ).length;
  const text = `${active} penanaman aktif · ${ready} siap panen 14 hari`;

  return (
    <section
      className={styles.summary}
      aria-label={text}
      data-active={active}
      data-ready={ready}
    >
      <p className={styles.summaryLine}>
        <span className={styles.summaryGroup}>
          <strong className={styles.number}>{active}</strong> penanaman aktif
        </span>
        <span className={styles.separator} aria-hidden="true">
          {" · "}
        </span>
        <span className={styles.summaryGroup}>
          <strong className={styles.number}>{ready}</strong> siap panen 14 hari
        </span>
      </p>
    </section>
  );
}
