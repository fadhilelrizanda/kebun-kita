import { EmptyState } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { NextHarvest } from "@/lib/queries";

import styles from "./NextHarvestList.module.css";

export function NextHarvestList({
  harvests,
}: {
  harvests: readonly NextHarvest[];
}) {
  return (
    <section className={styles.section}>
      <h3 className={styles.title}>Panen terdekat</h3>
      {harvests.length === 0 ? (
        <EmptyState
          title="Belum ada penanaman aktif"
          description="Tanam kembali petak kosong untuk mengisi jadwal panen."
        />
      ) : (
        <ul className={styles.list}>
          {harvests.map((harvest, index) => (
            <li
              key={`${harvest.plotCode}-${harvest.cropName}-${harvest.expectedHarvestAt}-${index}`}
              className={styles.row}
            >
              <span
                className={styles.dot}
                style={{ background: harvest.cropColor }}
                aria-hidden="true"
              />
              <span className={styles.plot}>{harvest.plotCode}</span>
              <span className={styles.separator} aria-hidden="true">
                ·
              </span>
              <span className={styles.crop} title={harvest.cropName}>
                {harvest.cropName}
              </span>
              <span className={styles.separator} aria-hidden="true">
                ·
              </span>
              <time
                className={styles.date}
                dateTime={harvest.expectedHarvestAt}
              >
                {formatDate(harvest.expectedHarvestAt)}
              </time>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
