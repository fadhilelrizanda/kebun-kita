import { describe, expect, test } from "vitest";

import {
  CELL_GAP,
  CELL_SIZE,
  MAP_HEIGHT,
  MAP_WIDTH,
  PADDING,
  PLOT_CODES,
  ROAD_WIDTH,
  cellRect,
  plotCodeToIndex,
  plotCodeToPosition,
} from "./geometry";

describe("plotCodeToIndex", () => {
  test("maps the corners of the A1..F4 grid to 0 and 23", () => {
    expect(plotCodeToIndex("A1")).toBe(0);
    expect(plotCodeToIndex("F4")).toBe(23);
  });

  test("maps all 24 codes to unique indexes", () => {
    const indexes = PLOT_CODES.map(plotCodeToIndex);
    expect(new Set(indexes).size).toBe(24);
    expect([...indexes].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 24 }, (_, index) => index),
    );
  });

  test("rejects codes outside rows A-F and columns 1-4", () => {
    for (const code of ["", "Z9", "A5", "G1", "A0", "a1", "A1x", "AA11"]) {
      expect(plotCodeToIndex(code)).toBe(-1);
    }
  });
});

describe("plotCodeToPosition", () => {
  test("treats the letter as the vertical row and the number as the horizontal column", () => {
    expect(plotCodeToPosition("A1")).toEqual({ rowIndex: 0, colIndex: 0 });
    expect(plotCodeToPosition("C2")).toEqual({ rowIndex: 2, colIndex: 1 });
    expect(plotCodeToPosition("F4")).toEqual({ rowIndex: 5, colIndex: 3 });
    expect(plotCodeToPosition("Z9")).toBeNull();
  });
});

describe("cellRect", () => {
  test("produces 24 rectangles that stay inside the viewBox and never overlap", () => {
    const rects = PLOT_CODES.map((code) => {
      const position = plotCodeToPosition(code);
      if (!position) throw new Error(`unparsed code ${code}`);
      return cellRect(position.rowIndex, position.colIndex);
    });

    expect(rects).toHaveLength(24);
    expect(new Set(rects.map((rect) => `${rect.x}:${rect.y}`)).size).toBe(24);
    for (const rect of rects) {
      expect(rect.x).toBeGreaterThanOrEqual(PADDING);
      expect(rect.y).toBeGreaterThanOrEqual(PADDING);
      expect(rect.x + rect.width).toBeLessThanOrEqual(MAP_WIDTH - PADDING);
      expect(rect.y + rect.height).toBeLessThanOrEqual(MAP_HEIGHT - PADDING);
    }

    for (let index = 0; index < rects.length; index += 1) {
      for (let other = index + 1; other < rects.length; other += 1) {
        const a = rects[index];
        const b = rects[other];
        const overlapsX = a.x < b.x + b.width && b.x < a.x + a.width;
        const overlapsY = a.y < b.y + b.height && b.y < a.y + a.height;
        expect(overlapsX && overlapsY).toBe(false);
      }
    }
  });

  test("leaves the wider path bands between rows C/D and columns 2/3", () => {
    expect(cellRect(1, 0).y - (cellRect(0, 0).y + CELL_SIZE)).toBe(CELL_GAP);
    expect(cellRect(3, 0).y - (cellRect(2, 0).y + CELL_SIZE)).toBe(ROAD_WIDTH);
    expect(cellRect(0, 1).x - (cellRect(0, 0).x + CELL_SIZE)).toBe(CELL_GAP);
    expect(cellRect(0, 2).x - (cellRect(0, 1).x + CELL_SIZE)).toBe(ROAD_WIDTH);
  });
});
