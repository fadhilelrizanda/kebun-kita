/**
 * The A1–F4 map geometry. Letters are the six garden rows (A on top, F at the
 * bottom); numbers are the four columns (1 on the left, 4 on the right). Two
 * wider bands leave room for the paths between rows C/D and columns 2/3.
 */

export const ROWS = ["A", "B", "C", "D", "E", "F"] as const;
export const COLS = [1, 2, 3, 4] as const;

export const CELL_SIZE = 120;
export const CELL_GAP = 12;
export const ROAD_WIDTH = 20;
export const PADDING = 32;

export const MAP_WIDTH =
  PADDING * 2 + COLS.length * CELL_SIZE + (COLS.length - 1) * CELL_GAP + (ROAD_WIDTH - CELL_GAP);
export const MAP_HEIGHT =
  PADDING * 2 + ROWS.length * CELL_SIZE + (ROWS.length - 1) * CELL_GAP + (ROAD_WIDTH - CELL_GAP);

/** All 24 plot codes, left-to-right then top-to-bottom. */
export const PLOT_CODES: readonly string[] = ROWS.flatMap((row) =>
  COLS.map((col) => `${row}${col}`),
);

export type PlotPosition = {
  readonly rowIndex: number;
  readonly colIndex: number;
};

export type CellRect = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

/**
 * Splits a plot code into its letter row and number column. Anything outside
 * A-F / 1-4, including lowercase input, is not a plot on this map.
 */
export function plotCodeToPosition(code: string): PlotPosition | null {
  const match = /^([A-F])([1-4])$/.exec(code);
  if (!match) return null;
  return {
    rowIndex: ROWS.indexOf(match[1] as (typeof ROWS)[number]),
    colIndex: COLS.indexOf(Number(match[2]) as (typeof COLS)[number]),
  };
}

/** Index of a plot code in PLOT_CODES (`A1` → 0, `F4` → 23), or -1. */
export function plotCodeToIndex(code: string): number {
  const position = plotCodeToPosition(code);
  if (!position) return -1;
  return position.rowIndex * COLS.length + position.colIndex;
}

/** Top-left corner and size of one cell, with the path bands included. */
export function cellRect(
  rowIndex: number,
  colIndex: number,
  size = CELL_SIZE,
  gap = CELL_GAP,
): CellRect {
  return {
    x:
      PADDING +
      colIndex * (size + gap) +
      (colIndex >= 2 ? ROAD_WIDTH - gap : 0),
    y:
      PADDING +
      rowIndex * (size + gap) +
      (rowIndex >= 3 ? ROAD_WIDTH - gap : 0),
    width: size,
    height: size,
  };
}

/** The two visible path strips: one between rows C/D and one between cols 2/3. */
export const ROAD_RECTS = {
  horizontal: {
    x: PADDING,
    y: cellRect(2, 0).y + CELL_SIZE,
    width: MAP_WIDTH - PADDING * 2,
    height: ROAD_WIDTH,
  },
  vertical: {
    x: cellRect(0, 1).x + CELL_SIZE,
    y: PADDING,
    width: ROAD_WIDTH,
    height: MAP_HEIGHT - PADDING * 2,
  },
} as const;
