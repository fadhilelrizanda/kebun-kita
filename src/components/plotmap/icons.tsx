import type { PlotStatus } from "@/lib/queries";

/**
 * Status marks are shapes as well as colours: a leaf for growing, a basket for
 * ready, three dots for empty. They are decorative because each cell also
 * carries the written status label.
 */
export function PlotStatusIcon({
  status,
  x,
  y,
}: {
  status: PlotStatus;
  x: number;
  y: number;
}) {
  const transform = `translate(${x} ${y})`;

  if (status === "growing") {
    return (
      <g
        data-status-icon="growing"
        transform={transform}
        fill="none"
        stroke="var(--leaf)"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M12 21v-9" />
        <path d="M12 12C12 7.6 8.4 4 4 4c0 4.4 3.6 8 8 8Z" />
        <path d="M12 16c0-3.3 2.7-6 6-6 0 3.3-2.7 6-6 6Z" />
      </g>
    );
  }

  if (status === "ready") {
    return (
      <g
        data-status-icon="ready"
        transform={transform}
        fill="none"
        stroke="var(--terracotta)"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M4 9h16l-2 10H6L4 9Z" />
        <path d="M8 9V7a4 4 0 0 1 8 0v2" />
      </g>
    );
  }

  return (
    <g
      data-status-icon="empty"
      transform={transform}
      fill="var(--muted)"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="7" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="17" cy="12" r="1.6" />
    </g>
  );
}
