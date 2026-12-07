import { formatDate } from "@/lib/format";
import type { CalendarRow, PlotOnMap } from "@/lib/queries";
import { todayIso } from "@/lib/today";

import { PLOT_STATUS_LABEL } from "./status";
import styles from "./PlotDetailPanel.module.css";

export type PlotDetailPanelProps = {
  readonly plot: PlotOnMap | null;
  /** Calendar rows for the selected plot (already filtered or filterable). */
  readonly rows: readonly CalendarRow[];
};

function daysUntil(iso: string): number {
  const [year, month, day] = iso.split("-").map(Number);
  const [todayYear, todayMonth, todayDay] = todayIso().split("-").map(Number);
  return Math.round(
    (Date.UTC(year, month - 1, day) -
      Date.UTC(todayYear, todayMonth - 1, todayDay)) /
      86_400_000,
  );
}

function remainingLabel(iso: string): string {
  const days = daysUntil(iso);
  if (days <= 0) return "Hari ini";
  return `${days} hari lagi`;
}

/**
 * Read-only detail for the selected plot. It is a Server Component: the
 * selection lives in the URL, so the panel needs no client state and the data
 * cannot drift from the map.
 */
export function PlotDetailPanel({ plot, rows }: PlotDetailPanelProps) {
  if (!plot) {
    return (
      <div className={styles.idle} role="status">
        <svg
          className={styles.idleIcon}
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M6 9h8M6 15h5M6 21h3" />
          <path d="M18 9h8v14H18z" />
          <path d="M22 12v8M18 16h8" />
        </svg>
        <h3 className={styles.idleTitle}>Pilih petak untuk melihat detail</h3>
        <p className={styles.idleDescription}>
          Klik, atau fokuskan petak dengan Tab lalu tekan Enter, untuk membaca
          penyewa, tanaman, dan perkiraan panennya.
        </p>
      </div>
    );
  }

  const plotRows = rows.filter((row) => row.plotCode === plot.code);

  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <h3 className={styles.title}>{`Petak ${plot.code}`}</h3>
        <span className={styles.badge} data-status={plot.status}>
          {PLOT_STATUS_LABEL[plot.status]}
        </span>
      </header>

      <dl className={styles.meta}>
        <div className={styles.metaItem}>
          <dt className={styles.metaLabel}>Penyewa</dt>
          <dd className={styles.metaValue}>
            {plot.memberName ?? "Tidak ada penyewa"}
          </dd>
        </div>
        <div className={styles.metaItem}>
          <dt className={styles.metaLabel}>Ukuran</dt>
          <dd className={styles.metaValue}>{`${plot.sizeM2} m²`}</dd>
        </div>
      </dl>

      {plotRows.length === 0 ? (
        <p className={styles.empty}>Petak kosong</p>
      ) : (
        <div className={styles.plantingsBlock}>
          <h4 className={styles.subheading}>Tanaman aktif</h4>
          <ul className={styles.plantings}>
            {plotRows.map((row) => (
              <li key={row.plantingId} className={styles.planting}>
                <span
                  className={styles.cropDot}
                  style={{ background: row.cropColor }}
                  aria-hidden="true"
                />
                <div className={styles.plantingBody}>
                  <span className={styles.cropName}>{row.cropName}</span>
                  <span className={styles.dateLine}>
                    {`Tanam ${formatDate(row.plantedAt)}`}
                  </span>
                  <span className={styles.dateLine}>
                    {`Perkiraan panen ${formatDate(row.expectedHarvestAt)}`}
                  </span>
                  <span className={styles.remaining}>
                    {remainingLabel(row.expectedHarvestAt)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
