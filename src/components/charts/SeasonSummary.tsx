import { formatKg } from "@/lib/format";
import type { SeasonData } from "@/lib/queries";

import styles from "./SeasonSummary.module.css";

/** The one-line season total: harvest over all crops and rainfall over 12 months. */
export function SeasonSummary({ data }: { readonly data: SeasonData }) {
  const totalKg = data.series.reduce(
    (total, row) =>
      total + row.values.reduce((subtotal, value) => subtotal + value, 0),
    0,
  );
  const totalMm = data.rainfall.reduce(
    (total, value) => total + value,
    0,
  );
  const text = `Total 12 bulan: ${formatKg(totalKg)} · curah hujan ${totalMm} mm`;

  return (
    <section
      className={styles.summary}
      aria-label={text}
      data-total-kg={totalKg}
      data-total-mm={totalMm}
    >
      <p className={styles.line}>{text}</p>
    </section>
  );
}
