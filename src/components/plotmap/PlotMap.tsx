"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { PlotOnMap } from "@/lib/queries";

import { PlotLegend } from "./PlotLegend";
import { PlotMapSvg } from "./PlotMapSvg";
import styles from "./PlotMap.module.css";

export type PlotMapProps = {
  readonly plots: readonly PlotOnMap[];
  readonly selected: string | null;
};

/**
 * Client seam for the garden map: selection is a URL change so links stay
 * shareable, while hover, keyboard focus and the crop filter stay local.
 */
export function PlotMap({ plots, selected }: PlotMapProps) {
  const router = useRouter();
  const [hovered, setHovered] = useState<string | null>(null);
  const [activeCrop, setActiveCrop] = useState<string | null>(null);

  function select(code: string) {
    router.push(`/peta?plot=${code}`, { scroll: false });
  }

  function clearSelection() {
    router.push("/peta", { scroll: false });
  }

  return (
    <div
      className={styles.shell}
      onKeyDown={(event) => {
        if (event.key === "Escape" && selected) {
          event.preventDefault();
          clearSelection();
        }
      }}
    >
      <PlotMapSvg
        plots={plots}
        selected={selected}
        hovered={hovered}
        activeCrop={activeCrop}
        onHover={setHovered}
        onSelect={select}
      />
      <PlotLegend
        plots={plots}
        activeCrop={activeCrop}
        onSelectCrop={setActiveCrop}
      />
    </div>
  );
}
