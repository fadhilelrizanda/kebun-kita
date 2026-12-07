import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { describe, expect, test } from "vitest";

import HomePage from "../app/(dashboard)/page";
import KalenderPage from "../app/(dashboard)/kalender/page";
import MusimPage from "../app/(dashboard)/musim/page";
import PanenPage from "../app/(dashboard)/panen/page";
import PetaPage from "../app/(dashboard)/peta/page";
import { Header } from "./Header";
import { LeafMark } from "./LeafMark";
import { Sidebar } from "./Sidebar";
import { NAV_ITEMS, isActivePath, pageTitle } from "./navigation";

const SRC = fileURLToPath(new URL("..", import.meta.url));

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(tsx?|css)$/.test(entry) && !/\.test\.tsx?$/.test(entry)
      ? [path]
      : [];
  });
}

function read(relative: string): string {
  return readFileSync(join(SRC, relative), "utf8");
}

describe("dashboard destinations", () => {
  test("are the five labelled routes from the brief", () => {
    expect(NAV_ITEMS.map((item) => [item.href, item.label])).toEqual([
      ["/", "Ringkasan"],
      ["/peta", "Peta petak"],
      ["/kalender", "Kalender"],
      ["/panen", "Panen"],
      ["/musim", "Musim"],
    ]);
  });

  test("mark only the current destination active", () => {
    expect(isActivePath("/", "/")).toBe(true);
    expect(isActivePath("/", "/peta")).toBe(false);
    expect(isActivePath("/peta", "/peta")).toBe(true);
    expect(isActivePath("/peta/12", "/peta")).toBe(true);
    expect(isActivePath("/panen", "/peta")).toBe(false);
  });

  test("carry their page title into the header", () => {
    expect(pageTitle("/")).toBe("Ringkasan");
    expect(pageTitle("/kalender")).toBe("Kalender");
    expect(pageTitle("/musim")).toBe("Musim");
    expect(pageTitle("/tidak-ada")).toBe("Kebun Kita");
  });
});

describe("Sidebar", () => {
  const markup = renderToStaticMarkup(
    createElement(Sidebar, { currentPath: "/peta" }),
  );

  test("renders a nav landmark with five labelled links", () => {
    expect(markup).toContain("<nav");
    for (const item of NAV_ITEMS) {
      expect(markup).toContain(`href="${item.href}"`);
      expect(markup).toContain(item.label);
    }
  });

  test("sets aria-current=page on the active link only", () => {
    expect(markup.match(/aria-current="page"/g)).toHaveLength(1);
    expect(markup).toMatch(/<a(?=[^>]*href="\/peta")(?=[^>]*aria-current="page")[^>]*>/);
  });
});

describe("Header", () => {
  const markup = renderToStaticMarkup(
    createElement(Header, {
      title: "Peta petak",
      today: "7 Des 2026",
      username: "admin",
      logoutAction: async () => {},
    }),
  );

  test("renders the page title, date, user and logout control", () => {
    expect(markup).toContain("Peta petak");
    expect(markup).toContain("7 Des 2026");
    expect(markup).toContain("admin");
    expect(markup).toContain("Keluar");
    expect(markup).toContain("<form");
  });

  test("shows the leaf illustration as inline SVG rather than an image", () => {
    expect(markup).toContain("<svg");
    expect(markup).not.toContain("<img");
  });
});

describe("LeafMark", () => {
  test("is a decorative-ready inline SVG", () => {
    const markup = renderToStaticMarkup(createElement(LeafMark, { size: 40 }));
    expect(markup).toContain("<svg");
    expect(markup).toContain('width="40"');
    expect(markup).toContain('aria-hidden="true"');
  });
});

describe("ThemeToggle", () => {
  const toggle = read("components/ThemeToggle.tsx");
  const rootLayout = read("app/layout.tsx");

  test("stores the visitor choice under kk-theme", () => {
    expect(toggle).toContain('"kk-theme"');
    expect(toggle).toContain("localStorage");
    expect(toggle).toContain("data-theme");
  });

  test("boots from the stored choice or prefers-color-scheme before paint", () => {
    expect(rootLayout).toContain("kk-theme");
    expect(rootLayout).toContain("prefers-color-scheme");
    expect(rootLayout).toContain("data-theme");
  });
});

describe("placeholder pages", () => {
  const pages: Array<[string, ComponentType]> = [
    ["/", HomePage],
    ["/peta", PetaPage],
    ["/kalender", KalenderPage],
    ["/panen", PanenPage],
    ["/musim", MusimPage],
  ];

  test.each(pages)("%s renders the shared empty state", (_route, Page) => {
    const markup = renderToStaticMarkup(createElement(Page));
    expect(markup).toContain("Segera hadir");
  });
});

describe("local assets", () => {
  test("nothing under src requests a font or image from the internet", () => {
    for (const file of sourceFiles(SRC)) {
      const source = readFileSync(file, "utf8");
      expect(source).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
      expect(source).not.toMatch(/url\(\s*['"]?(https?:)?\/\//);
      expect(source).not.toMatch(/<img\b/);
    }
  });
});
