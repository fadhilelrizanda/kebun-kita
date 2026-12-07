import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import type { PlotOnMap } from "@/lib/queries";

import { PlotMapSvg } from "./PlotMapSvg";

const PLOTS: readonly PlotOnMap[] = [
  {
    id: 1,
    code: "A1",
    row: "A",
    col: 1,
    sizeM2: 12,
    status: "ready",
    memberName: "Budi Santoso",
    cropNames: ["Tomat"],
    expectedHarvestAt: "2026-12-17",
  },
  {
    id: 2,
    code: "B1",
    row: "B",
    col: 1,
    sizeM2: 10,
    status: "empty",
    memberName: null,
    cropNames: [],
    expectedHarvestAt: null,
  },
  {
    id: 3,
    code: "C1",
    row: "C",
    col: 1,
    sizeM2: 11,
    status: "growing",
    memberName: "Dewi Lestari",
    cropNames: ["Cabai rawit"],
    expectedHarvestAt: "2027-01-11",
  },
];

function render(
  overrides: Partial<Parameters<typeof PlotMapSvg>[0]> = {},
): string {
  return renderToStaticMarkup(
    <PlotMapSvg
      plots={PLOTS}
      selected={null}
      hovered={null}
      activeCrop={null}
      onHover={() => {}}
      onSelect={() => {}}
      {...overrides}
    />,
  );
}

function group(markup: string, code: string): string {
  const start = markup.indexOf(`data-code="${code}"`);
  expect(start).toBeGreaterThan(-1);
  return markup.slice(start, start + 1600);
}

describe("PlotMapSvg", () => {
  test("renders exactly 24 unique plot groups from A1 to F4", () => {
    const markup = render();
    const codes = [...markup.matchAll(/data-code="([A-F][1-4])"/g)].map(
      (match) => match[1],
    );
    expect(codes).toHaveLength(24);
    expect(new Set(codes).size).toBe(24);
    expect(codes[0]).toBe("A1");
    expect(codes[23]).toBe("F4");
  });

  test("still renders all 24 cells when the database has no plots", () => {
    const markup = render({ plots: [] });
    expect(markup.match(/data-code="[A-F][1-4]"/g)).toHaveLength(24);
    expect(markup.match(/data-status="empty"/g)).toHaveLength(24);
  });

  test("titles each cell with its code and status", () => {
    const markup = render();
    expect(group(markup, "A1")).toContain("A1 · ready · Siap panen");
    expect(group(markup, "B1")).toContain("B1 · empty · Kosong");
    expect(group(markup, "C1")).toContain("C1 · growing · Tumbuh");
  });

  test("fills each cell from the plot status tokens, not from colour alone", () => {
    const markup = render();

    const ready = group(markup, "A1");
    expect(ready).toContain('data-status="ready"');
    expect(ready).toContain('fill="var(--terracotta)"');
    expect(ready).toContain('stroke="var(--terracotta)"');
    expect(ready).toContain('data-status-icon="ready"');
    expect(ready).toContain("Siap panen");

    const growing = group(markup, "C1");
    expect(growing).toContain('fill="var(--shoot)"');
    expect(growing).toContain('stroke="var(--leaf)"');
    expect(growing).toContain('data-status-icon="growing"');
    expect(growing).toContain("Tumbuh");

    const empty = group(markup, "B1");
    expect(empty).toContain('fill="var(--surface)"');
    expect(empty).toContain("stroke-dasharray");
    expect(empty).toContain('data-status-icon="empty"');
    expect(empty).toContain("Kosong");
  });

  test("draws both earth path strips and labels them", () => {
    const markup = render();
    expect(markup).toContain('data-road="horizontal"');
    expect(markup).toContain('data-road="vertical"');
    expect(markup.match(/fill="var\(--earth\)"/g)).toHaveLength(2);
    expect(markup).toContain("Jalan setapak");
  });

  test("marks exactly the selected cell with aria-selected and a 3px stroke", () => {
    const markup = render({ selected: "A1" });
    expect(markup.match(/aria-selected="true"/g)).toHaveLength(1);
    const selected = group(markup, "A1");
    expect(selected).toContain('aria-selected="true"');
    expect(selected).toContain('stroke-width="3"');
    expect(selected).toContain('stroke="var(--leaf)"');
    expect(selected).toContain('stroke="var(--sky)"');
    expect(group(markup, "C1")).toContain('aria-selected="false"');
  });

  test("dims plots that do not grow the filtered crop", () => {
    const markup = render({ activeCrop: "Cabai rawit" });
    expect(group(markup, "C1")).toContain('data-dimmed="false"');
    expect(group(markup, "A1")).toContain('data-dimmed="true"');
    expect(group(markup, "A1")).toContain('opacity="0.28"');
  });

  test("shows a tooltip with member, crop and harvest date on hover", () => {
    const markup = render({ hovered: "A1" });
    expect(markup).toContain('role="tooltip"');
    expect(markup).toContain("Budi Santoso");
    expect(markup).toContain("Tomat");
    expect(markup).toContain("17 Des 2026");
  });

  test("explains an idle plot in the tooltip instead of an empty date", () => {
    const markup = render({ hovered: "B1" });
    expect(markup).toContain("Tidak ada penanaman aktif");
    expect(markup).not.toContain("Panen ");
  });

  test("hides the tooltip when nothing is hovered", () => {
    expect(render()).not.toContain('role="tooltip"');
  });
});
