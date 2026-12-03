// Real screenshots for the "Built with Kiro" part of the demo video (public GitHub pages, read-only)
// plus terminal frames rendered from the real outputs captured by kiro-capture.sh.
// Usage (from src/): node scripts/video/kiro-shots.mjs
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "..", "05-hackathon", "video", "kiro");
const REPO = "https://github.com/yoplait/boohood";
const VIEW = { width: 1280, height: 800 };

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function terminal(title, text) {
  const lines = esc(text)
    .split("\n")
    .map((l) =>
      l.startsWith("$ ")
        ? `<span class="p">$</span> <span class="c">${l.slice(2)}</span>`
        : /Blocked by guard-shell/.test(l)
          ? `<span class="r">${l}</span>`
          : /✓|passed/.test(l)
            ? `<span class="g">${l}</span>`
            : /^exit 2/.test(l)
              ? `<span class="r">${l}</span>`
              : l,
    )
    .join("\n");
  return `<!doctype html><meta charset="utf-8"><style>
    body{margin:0;background:#0b0a14;font:20px/1.5 ui-monospace,Menlo,monospace;color:#d8d0ea}
    .bar{background:#1b1630;color:#a98bd6;padding:12px 18px;font:600 17px system-ui;display:flex;gap:8px;align-items:center}
    .dot{width:12px;height:12px;border-radius:50%;display:inline-block}
    pre{margin:0;padding:22px 26px;white-space:pre-wrap;word-break:break-word}
    .p{color:#ffab52}.c{color:#fff}.r{color:#ff8a8a}.g{color:#7ee0c3}
  </style><div class="bar"><span class="dot" style="background:#ff5f57"></span><span class="dot" style="background:#febc2e"></span><span class="dot" style="background:#28c840"></span>&nbsp;${esc(title)}</div><pre>${lines}</pre>`;
}

async function shot(page, name, url, { scrollTo, full = false } = {}) {
  await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
  if (scrollTo) {
    const el = page.getByText(scrollTo, { exact: false }).first();
    if (await el.count()) await el.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, -120));
  }
  await page.waitForTimeout(800);
  await page.screenshot({ path: join(OUT, `${name}.png`), fullPage: full });
  console.log(name);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: VIEW, deviceScaleFactor: 1.5, colorScheme: "dark" });

await shot(page, "1-spec", `${REPO}/blob/main/.kiro/specs/boohood-mvp/requirements.md`, { scrollTo: "7. Interface language" });
await shot(page, "2-steering", `${REPO}/tree/main/.kiro/steering`);
await shot(page, "4-ci", `${REPO}/actions/runs/47101707365`);
await shot(page, "6-release", `${REPO}/releases/tag/v0.5.0`, { scrollTo: "Verification" });

const t = await browser.newPage({ viewport: VIEW, deviceScaleFactor: 1.5 });
await t.setContent(terminal("Kiro hook · guard-shell (PreToolUse)", readFileSync(join(OUT, "hook.txt"), "utf8")));
await t.screenshot({ path: join(OUT, "3-hook.png") });
console.log("3-hook");
await t.setContent(terminal("npx vitest run · property-based tests (fast-check)", readFileSync(join(OUT, "pbt.txt"), "utf8")));
await t.screenshot({ path: join(OUT, "5-pbt.png") });
console.log("5-pbt");

await browser.close();
console.log("DONE");
