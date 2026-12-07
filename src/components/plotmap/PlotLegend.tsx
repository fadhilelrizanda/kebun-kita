import type { PlotOnMap } from "@/lib/queries";

import { PLOT_CODES } from "./geometry";
import {
  PLOT_STATUS_LABEL,
  PLOT_STATUS_ORDER,
  PLOT_STATUS_STROKE,
  PLOT_STATUS_FILL,
} from "./status";
import styles from "./PlotLegend.module.css";

/** The six crops from the seed model; "Semua" clears the filter. */
export const CROP_FILTERS = [
  "Kangkung",
  "Bayam",
  "Cabai rawit",
  "Tomat",
  "Terong",
  "Serai",
] as const;

export type PlotLegendProps = {
  readonly plots: readonly PlotOnMap[];
  readonly activeCrop: string | null;
  readonly onSelectCrop: (crop: string | null) => void;
};

/** Status key plus the crop filter and its live count. */
export function PlotLegend({ plots, activeCrop, onSelectCrop }: PlotLegendProps) {
  const matching = activeCrop
    ? plots.filter((plot) => plot.cropNames.includes(activeCrop)).length
    : PLOT_CODES.length;

  return (
    <section className={styles.legendBlock} aria-label="Legenda dan filter peta">
      <div className={styles.group}>
        <h3 className={styles.heading}>Legenda status</h3>
        <ul className={styles.statusList}>
          {PLOT_STATUS_ORDER.map((status) => (
            <li key={status} className={styles.statusItem}>
              <span
                className={styles.swatch}
                data-swatch={status}
                style={{
                  background: PLOT_STATUS_FILL[status],
                  borderColor: PLOT_STATUS_STROKE[status],
                }}
                aria-hidden="true"
              />
              <span>{PLOT_STATUS_LABEL[status]}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.group}>
        <h3 className={styles.heading} id="plot-crop-filter-label">
          Filter tanaman
        </h3>
        <div
          className={styles.filters}
          role="group"
          aria-labelledby="plot-crop-filter-label"
        >
          <button
            type="button"
            className={styles.filterButton}
            aria-pressed={activeCrop === null}
            onClick={() => onSelectCrop(null)}
          >
            Semua
          </button>
          {CROP_FILTERS.map((crop) => (
            <button
              key={crop}
              type="button"
              className={styles.filterButton}
              aria-pressed={activeCrop === crop}
              onClick={() => onSelectCrop(activeCrop === crop ? null : crop)}
            >
              {crop}
            </button>
          ))}
        </div>
        <p className={styles.count} aria-live="polite">
          {matching} petak
        </p>
      </div>
    </section>
  );
}
