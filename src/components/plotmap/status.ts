import type { PlotStatus } from "@/lib/queries";

/** Display order: living, ready, idle. */
export const PLOT_STATUS_ORDER = ["growing", "ready", "empty"] as const;

/** Indonesian wording shared by the map, tooltip, legend and detail panel. */
export const PLOT_STATUS_LABEL: Record<PlotStatus, string> = {
  growing: "Tumbuh",
  ready: "Siap panen",
  empty: "Kosong",
};

/** Fill/stroke keys in tokens.css — no new hex values in component code. */
export const PLOT_STATUS_FILL: Record<PlotStatus, string> = {
  growing: "var(--shoot)",
  ready: "var(--terracotta)",
  empty: "var(--surface)",
};

export const PLOT_STATUS_STROKE: Record<PlotStatus, string> = {
  growing: "var(--leaf)",
  ready: "var(--terracotta)",
  empty: "var(--border)",
};

export const PLOT_STATUS_FILL_OPACITY: Record<PlotStatus, number> = {
  growing: 0.55,
  ready: 0.2,
  empty: 1,
};
