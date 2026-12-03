// Phone-sized screenshots for the presentation deck (Pixel 7 viewport, read-only: no data is changed).
// Usage: BASE_URL=https://boohood.app node scripts/deck-shots.mjs
// The demo password is read from DEMO_PASSWORD or src/.env.production and never printed.
import { chromium, devices } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BASE = (process.env.BASE_URL ?? "https://boohood.app").replace(/\/$/, "");
const OUT = join(process.cwd(), "..", "05-hackathon", "presentation", "img");
const EMAIL = process.env.DEMO_EMAIL ?? "judge@demo.boohood.app";

function demoPassword() {
  if (process.env.DEMO_PASSWORD) return process.env.DEMO_PASSWORD;
  const f = join(process.cwd(), ".env.production");
  if (!existsSync(f)) return null;
  return readFileSync(f, "utf8").match(/^DEMO_PASSWORD=["']?([^"'\n]+)/m)?.[1] ?? null;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const locale of ["en", "es"]) {
    const ctx = await browser.newContext({ ...devices["Pixel 7"], locale: locale === "es" ? "es-ES" : "en-US" });
    const page = await ctx.newPage();
    const shot = async (name, path, scrollTo) => {
      if (path) await page.goto(BASE + path, { waitUntil: "networkidle" });
      if (scrollTo) await page.locator(scrollTo).first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(600);
      await page.screenshot({ path: join(OUT, `${locale}-${name}.png`) });
      console.log(`${locale}-${name}.png`);
    };

    await shot("landing", "/");
    await shot("join-invalid", "/join/not-a-real-pass");
    await shot("feedback", "/feedback");

    const password = demoPassword();
    if (!password) {
      console.log("skip signed-in screens: no DEMO_PASSWORD");
      await ctx.close();
      continue;
    }
    await page.goto(BASE + "/sign-in", { waitUntil: "networkidle" });
    await page.locator("#f-email").fill(EMAIL);
    await page.locator("#f-password").fill(password);
    await Promise.all([
      page.waitForURL((u) => !u.pathname.startsWith("/sign-in"), { timeout: 20000 }),
      page.locator("form button[type=submit]").last().click(),
    ]);
    if (!/^\/n\//.test(new URL(page.url()).pathname)) {
      await Promise.all([page.waitForURL(/\/n\//), page.locator('main a[href^="/n/"]').first().click()]);
    }
    const village = new URL(page.url()).pathname.match(/^\/n\/[^/]+/)[0];
    await shot("village", village);
    await shot("village-menu", null, "#menu-title");
    await shot("recipes", `${village}/recipes`);

    const links = await page.locator("[data-testid=recipe-list] a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    const seen = new Set();
    for (const href of links) {
      await page.goto(BASE + href, { waitUntil: "networkidle" });
      const lvl = await page.getByTestId("magic-shield").getAttribute("data-level");
      if (seen.has(lvl)) continue;
      seen.add(lvl);
      await shot(`shield-${lvl.toLowerCase()}`, null, "[data-testid=magic-shield]");
    }
    await shot("recipe-form", `${village}/recipes/new`, "fieldset legend");
    await shot("invite", `${village}/invite`);
    await shot("theme-picker", village, "#theme-title");
    await shot("profile", `/profile?n=${village.split("/")[2]}`);
    await ctx.close();
  }
  await browser.close();
  console.log("DONE");
}

main().catch((e) => {
  console.error("FAILED", e.message);
  process.exit(1);
});
