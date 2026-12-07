"use client";

import styles from "./SeasonChart.module.css";

export type SeasonLegendCrop = {
  readonly name: string;
  readonly color: string;
};

/** Adds a crop to the hidden list, or removes it when it is already hidden. */
export function toggleHidden(
  hidden: readonly string[],
  name: string,
): readonly string[] {
  return hidden.includes(name)
    ? hidden.filter((entry) => entry !== name)
    : [...hidden, name];
}

/**
 * Six crop toggles. A button carries `aria-pressed`, so Space and Enter work
 * without extra key handling and screen readers announce the layer state.
 */
export function SeasonLegend({
  crops,
  hidden,
  onToggle,
}: {
  readonly crops: readonly SeasonLegendCrop[];
  readonly hidden: readonly string[];
  readonly onToggle: (name: string) => void;
}) {
  return (
    <div className={styles.legend} role="group" aria-label="Tanaman pada chart">
      {crops.map((crop) => {
        const shown = !hidden.includes(crop.name);
        return (
          <button
            key={crop.name}
            type="button"
            className={styles.legendButton}
            data-legend-crop={crop.name}
            data-color={crop.color}
            aria-pressed={shown}
            onClick={() => onToggle(crop.name)}
          >
            <span
              className={styles.legendDot}
              style={{ background: crop.color }}
              aria-hidden="true"
            />
            {crop.name}
          </button>
        );
      })}
    </div>
  );
}
