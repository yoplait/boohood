/**
 * Documentation integrity: every relative link resolves, and every public
 * document has an English (canonical) and a Spanish (*.es.md) version that link to each other.
 */
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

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
];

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
});
