import { readFileSync } from "node:fs";

import { describe, expect, test } from "vitest";

function read(name: string): string {
  return readFileSync(new URL(name, import.meta.url), "utf8");
}

function declarations(css: string, selectorPattern: RegExp): string {
  const block = selectorPattern.exec(css);
  return block?.[1] ?? "";
}

function customColors(css: string, selectorPattern: RegExp): Map<string, string> {
  const colors = new Map<string, string>();
  const block = declarations(css, selectorPattern);
  for (const match of block.matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-f]{3,8})\b/gi)) {
    colors.set(match[1], match[2]);
  }
  return colors;
}

function luminance(hex: string): number {
  const channels = hex
    .replace("#", "")
    .match(/../g)!
    .map((part) => parseInt(part, 16) / 255)
    .map((value) =>
      value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    );
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(foreground: string, background: string): number {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a,
  );
  return (lighter + 0.05) / (darker + 0.05);
}

const PALETTE: Record<string, string> = {
  "--leaf": "#2F5D3A",
  "--shoot": "#7FB069",
  "--cream": "#F4EFE3",
  "--terracotta": "#C8553D",
  "--earth": "#6B4F3A",
  "--sky": "#5B8DB8",
};

describe("Kebun Pagi token sheet", () => {
  const tokens = read("./tokens.css");

  test("exposes every brief colour as a light custom property", () => {
    const light = declarations(tokens, /:root\s*\{([\s\S]*?)\}/);
    for (const [name, value] of Object.entries(PALETTE)) {
      expect(light).toMatch(new RegExp(`${name}\\s*:\\s*${value}`, "i"));
    }
  });

  test("overrides the surface palette inside the dark theme block", () => {
    const dark = declarations(tokens, /\[data-theme=['"]dark['"]\]\s*\{([\s\S]*?)\}/);
    expect(dark).not.toBe("");
    expect(dark).toMatch(/--bg\s*:\s*#1C1712/i);
    expect(dark).toMatch(/--surface\s*:\s*#241D16/i);
    expect(dark).toMatch(/--ink\s*:\s*#F2EAD9/i);
    expect(dark).toMatch(/--muted\s*:\s*#B8A98F/i);
    expect(dark).toMatch(/--border\s*:\s*#3A3025/i);
    expect(dark).toMatch(/--leaf\s*:\s*#8FBF7E/i);
  });

  test("follows the operating system when JavaScript has not set a theme", () => {
    expect(tokens).toMatch(/@media\s*\(prefers-color-scheme:\s*dark\)/);
    expect(tokens).toMatch(/:root:not\(\[data-theme\]\)/);
  });

  test("publishes the type, spacing, radius and motion scale from DESIGN.md", () => {
    for (const value of ["12px", "13px", "15px", "17px", "22px", "30px", "44px"]) {
      expect(tokens).toContain(value);
    }
    for (const value of ["4px", "8px", "12px", "16px", "24px", "32px", "48px", "64px"]) {
      expect(tokens).toContain(value);
    }
    for (const value of ["1280px", "160ms", "240ms", "cubic-bezier(.2,.8,.2,1)"]) {
      expect(tokens).toContain(value);
    }
  });
});

describe("global styles", () => {
  const globals = read("./globals.css");

  test("sets Plus Jakarta Sans and tabular numerals on the body", () => {
    const body = declarations(globals, /body\s*\{([\s\S]*?)\}/);
    expect(body).toMatch(/font-family:\s*[^;]*Plus Jakarta Sans/i);
    expect(body).toMatch(/font-variant-numeric:\s*tabular-nums/i);
  });

  test("keeps fonts and images local", () => {
    for (const css of [read("./tokens.css"), globals]) {
      expect(css).not.toMatch(/url\(\s*['"]?https?:/i);
      expect(css).not.toMatch(/fonts\.(googleapis|gstatic)\.com/i);
    }
  });
});

describe("error message contrast", () => {
  const tokens = read("./tokens.css");
  const themes: Record<string, Map<string, string>> = {
    light: customColors(tokens, /:root\s*\{([\s\S]*?)\}/),
    dark: customColors(
      tokens,
      /\[data-theme=['"]dark['"]\]\s*\{([\s\S]*?)\}/,
    ),
    "system dark": customColors(
      tokens,
      /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{([\s\S]*?)\n\}/,
    ),
    print: customColors(tokens, /@media\s*print\s*\{([\s\S]*?)\n\}/),
  };

  test.each(Object.entries(themes))(
    "%s keeps the error colour at 4.5:1 on surface and background",
    (_theme, colors) => {
      const error = colors.get("--error");
      expect(error).toBeDefined();
      for (const surface of ["--surface", "--bg"]) {
        const background = colors.get(surface);
        expect(background).toBeDefined();
        expect(contrast(error!, background!)).toBeGreaterThanOrEqual(4.5);
      }
    },
  );
});
