import type { RecentHarvest } from "@/lib/queries";
import { formatDate, formatKg } from "@/lib/format";

import styles from "./harvest.module.css";

/**
 * The fifteen newest harvests in a server-rendered table. The crop colour dot
 * repeats the colour used by the garden map and the season chart.
 */
export function RecentHarvestTable({
  harvests,
}: {
  harvests: readonly RecentHarvest[];
}) {
  return (
    <section className={styles.tableSection}>
      <header className={styles.tableHeader}>
        <h3 className={styles.sectionTitle}>Panen terakhir</h3>
        <p className={styles.sectionNote}>15 catatan terbaru.</p>
      </header>

      {harvests.length === 0 ? (
        <p className={styles.empty} role="status">
          Belum ada panen tercatat.
        </p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption className={styles.visuallyHidden}>
              Panen terakhir, terbaru di atas
            </caption>
            <thead>
              <tr>
                <th scope="col">Petak</th>
                <th scope="col">Tanaman</th>
                <th scope="col" className={styles.numeric}>
                  Berat
                </th>
                <th scope="col" className={styles.numeric}>
                  Tanggal
                </th>
              </tr>
            </thead>
            <tbody>
              {harvests.map((harvest) => (
                <tr key={harvest.id}>
                  <td className={styles.plotCell}>{harvest.plotCode}</td>
                  <td>
                    <span className={styles.cropCell}>
                      <span
                        className={styles.cropDot}
                        style={{ backgroundColor: harvest.cropColor }}
                        aria-hidden="true"
                      />
                      {harvest.cropName}
                    </span>
                  </td>
                  <td className={styles.numeric}>{formatKg(harvest.kg)}</td>
                  <td className={styles.numeric}>
                    {formatDate(harvest.harvestedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
