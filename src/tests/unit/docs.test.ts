/**
 * Documentation integrity: every relative link resolves, and every public
 * document has an English (canonical) and a Spanish (*.es.md) version that link to each other.
 */
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { en } from "@/i18n/en";
import { es } from "@/i18n/es";

// Repository root (the app lives in src/).
const root = resolve(__dirname, "../../..");
const SKIP = new Set(["node_modules", ".git", ".next", "src", "test-results", "playwright-report"]);

function markdownFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (SKIP.has(name)) return [];
    if (statSync(p).isDirectory()) return markdownFiles(p);
    return name.endsWith(".md") ? [p] : [];
  });
}

export const BILINGUAL = [
  "README.md",
  "PROVENANCE.md",
  "docs/progress.md",
  "01-product/MVP-Scope.md",
  "02-architecture/README.md",
  "03-design/Design-System.md",
  "05-hackathon/Requirements.md",
  "05-hackathon/Devpost-Submission.md",
  "05-hackathon/Demo-Script.md",
  "docs/deploy-vercel.md",
  "RELEASING.md",
  "06-marketing/README.md",
  "06-marketing/Press-Release.md",
  "06-marketing/Press-Kit.md",
  "06-marketing/Launch-Plan.md",
  "06-marketing/Social-Posts.md",
];

// Marketing copy: quoted text is what gets published, so it follows the same
// wording rules as the app. "safe" may appear only inside the app's own disclaimer.
const MARKETING = BILINGUAL.filter((f) => f.startsWith("06-marketing/")).flatMap((file) => [file, file.replace(/\.md$/, ".es.md")]);
const FORBIDDEN = /\b(safe|allergen-free|certified|guaranteed|risk-free)\b|\b(segur[oa]s?|sin alérgenos|certificad[oa]s?|garantizad[oa]s?|sin riesgo)\b/i;
const DISCLAIMERS = [en.shield.disclaimer, es.shield.disclaimer];

/** Consecutive "> " lines form one quoted block (a post or a quote). */
function quotedBlocks(text: string): { heading: string; body: string }[] {
  const blocks: { heading: string; body: string }[] = [];
  let heading = "";
  let current: string[] | null = null;
  for (const line of text.split("\n")) {
    if (line.startsWith("## ")) heading = line.slice(3);
    if (line.startsWith(">")) {
      (current ??= []).push(line.replace(/^>\s?/, ""));
    } else if (current) {
      blocks.push({ heading, body: current.join("\n").trim() });
      current = null;
    }
  }
  if (current) blocks.push({ heading, body: current.join("\n").trim() });
  return blocks;
}

describe("documentation", () => {
  it.each(markdownFiles(root).map((f) => relative(root, f)))("%s has no broken relative links", (file) => {
    const text = readFileSync(join(root, file), "utf8").replace(/```[\s\S]*?```/g, "");
    const broken: string[] = [];
    for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = m[1].split("#")[0];
      if (!target || /^[a-z]+:/i.test(target)) continue;
      if (!existsSync(resolve(root, dirname(file), decodeURI(target)))) broken.push(m[1]);
    }
    expect(broken).toEqual([]);
  });

  it.each(BILINGUAL)("%s has a linked Spanish version", (en) => {
    const es = en.replace(/\.md$/, ".es.md");
    expect(existsSync(join(root, es))).toBe(true);
    const enText = readFileSync(join(root, en), "utf8");
    const esText = readFileSync(join(root, es), "utf8");
    expect(enText).toContain(`[Español](${es.split("/").pop()})`);
    expect(esText).toContain(`[English](${en.split("/").pop()})`);
  });

  it.each(MARKETING)("%s quotes no forbidden safety wording", (file) => {
    const text = readFileSync(join(root, file), "utf8");
    const offending = quotedBlocks(text)
      .map((b) => DISCLAIMERS.reduce((s, d) => s.split(d).join(""), b.body))
      .filter((body) => FORBIDDEN.test(body));
    expect(offending).toEqual([]);
  });

  it.each(["06-marketing/Social-Posts.md", "06-marketing/Social-Posts.es.md"])(
    "%s posts start with #KiroweenHackathon26 and X posts fit in 280 characters",
    (file) => {
      const posts = quotedBlocks(readFileSync(join(root, file), "utf8"));
      expect(posts.length).toBeGreaterThan(0);
      for (const p of posts) {
        expect(p.body.startsWith("#KiroweenHackathon26")).toBe(true);
        if (p.heading.startsWith("X")) expect([...p.body].length).toBeLessThanOrEqual(280);
      }
    },
  );

  it("forbidden-wording check catches unsafe copy and allows the disclaimer", () => {
    const body = (s: string) => DISCLAIMERS.reduce((t, d) => t.split(d).join(""), s);
    expect(FORBIDDEN.test(body("These cookies are safe for everyone"))).toBe(true);
    expect(FORBIDDEN.test(body("Un plato sin alérgenos"))).toBe(true);
    expect(FORBIDDEN.test(body(`Share recipes. ${en.shield.disclaimer}`))).toBe(false);
    expect(FORBIDDEN.test(body(`Comparte recetas. ${es.shield.disclaimer}`))).toBe(false);
  });
});
