/**
 * Seasonal Theme Engine registry and tokens. Requirements 6.1, 6.2, 6.6, 6.7, 6.9.
 */
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DEFAULT_THEME, THEMES, THEME_IDS, resolveTheme } from "@/theme/themes";
import { RECIPE_CATEGORIES } from "@/features/recipes/categories";

const css = readFileSync(fileURLToPath(new URL("../../src/theme/tokens.css", import.meta.url)), "utf8");

/** Collect `--name: value` pairs from the block that targets [data-theme="id"]. */
function tokensFor(id: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /([^{}]+)\{([^{}]*)\}/g;
  for (const m of css.matchAll(re)) {
    const selector = m[1];
    const applies = selector.includes(`[data-theme="${id}"]`) || /(^|,|\s):root(\s|,|$)/.test(selector.trim());
    if (!applies) continue;
    for (const d of m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
      // A themed block wins over :root.
      if (selector.includes(`[data-theme="${id}"]`) || !(d[1] in out)) out[d[1]] = d[2].trim();
    }
  }
  return out;
}

function luminance(hex: string): number {
  const n = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("theme registry", () => {
  it("contains the eight seasonal experiences with Halloween as primary", () => {
    expect(THEME_IDS).toEqual(["halloween", "christmas", "easter", "summer", "valentine", "carnival", "harvest", "birthday"]);
    expect(THEMES.halloween.tier).toBe("primary");
    expect(THEMES.christmas.tier).toBe("full");
    expect(THEMES.easter.tier).toBe("full");
    expect(THEME_IDS.filter((id) => THEMES[id].tier === "preview")).toHaveLength(5);
  });

  it("gives every theme a label for every neutral recipe category", () => {
    for (const id of THEME_IDS) {
      for (const c of RECIPE_CATEGORIES) expect(THEMES[id].categories[c].length).toBeGreaterThan(0);
    }
  });

  it("gives every theme its own brand, pass, assistant and points names", () => {
    const brands = new Set(THEME_IDS.map((id) => THEMES[id].brand));
    const passes = new Set(THEME_IDS.map((id) => THEMES[id].copy.pass));
    expect(brands.size).toBe(THEME_IDS.length);
    expect(passes.size).toBe(THEME_IDS.length);
    for (const id of THEME_IDS) {
      expect(THEMES[id].planned.assistant).toBeTruthy();
      expect(THEMES[id].planned.points).toBeTruthy();
    }
  });

  it("falls back to Halloween for any unknown id (property)", () => {
    fc.assert(
      fc.property(fc.oneof(fc.string(), fc.constant(null), fc.constant(undefined), fc.constant("__proto__"), fc.constant("toString")), (s) => {
        const resolved = resolveTheme(s);
        if (typeof s === "string" && (THEME_IDS as string[]).includes(s)) expect(resolved).toBe(s);
        else expect(resolved).toBe(DEFAULT_THEME);
      }),
    );
  });
});

describe("theme tokens", () => {
  it("defines a token block for every registered theme", () => {
    for (const id of THEME_IDS) expect(css).toContain(`[data-theme="${id}"]`);
  });

  it("never lets a theme override warning colors", () => {
    for (const id of THEME_IDS) {
      const block = css.split(`[data-theme="${id}"]`)[1]?.split("}")[0] ?? "";
      for (const t of ["--bh-danger", "--bh-caution", "--bh-magic"]) expect(block).not.toContain(t);
    }
  });

  it.each(THEME_IDS)("keeps readable contrast in %s", (id) => {
    const t = tokensFor(id);
    const bgs = [t["--bh-night"], t["--bh-surface"]];
    for (const bg of bgs) {
      expect(contrast(t["--bh-ink"], bg)).toBeGreaterThanOrEqual(7);
      expect(contrast(t["--bh-muted"], bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t["--bh-accent"], bg)).toBeGreaterThanOrEqual(4.5);
      for (const w of ["--bh-danger", "--bh-caution", "--bh-magic"]) expect(contrast(t[w], bg)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(t["--bh-accent-ink"], t["--bh-accent"])).toBeGreaterThanOrEqual(4.5);
  });
});
