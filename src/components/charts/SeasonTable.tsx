import { formatKg, formatMonth } from "@/lib/format";
import type { SeasonData } from "@/lib/queries";

import styles from "./SeasonTable.module.css";

/**
 * Twelve month rows under the chart. Totals come from the same series and
 * rainfall arrays as the stacked areas, so table and chart cannot drift.
 */
export function SeasonTable({ data }: { readonly data: SeasonData }) {
  const totals = data.months.map((_, monthIndex) =>
    data.series.reduce(
      (total, row) => total + (row.values[monthIndex] ?? 0),
      0,
    ),
  );

  return (
    <section className={styles.section} aria-labelledby="season-table-title">
      <h3 className={styles.title} id="season-table-title">
        Rincian per bulan
      </h3>
      <table className={styles.table}>
        <caption className={styles.caption}>
          Total panen dan curah hujan setiap bulan
        </caption>
        <thead>
          <tr>
            <th scope="col">Bulan</th>
            <th scope="col">Panen</th>
            <th scope="col">Curah hujan</th>
          </tr>
        </thead>
        <tbody>
          {data.months.map((month, monthIndex) => {
            const kg = totals[monthIndex] ?? 0;
            const mm = data.rainfall[monthIndex] ?? 0;
            return (
              <tr
                key={month}
                data-month={month}
                aria-label={`${formatMonth(month)} · ${formatKg(kg)} · ${mm} mm`}
              >
                <th scope="row">{formatMonth(month)}</th>
                <td>{formatKg(kg)}</td>
                <td>{mm} mm</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
