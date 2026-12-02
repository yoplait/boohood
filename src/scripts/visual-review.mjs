// Mobile visual review (Pixel 7) of every main screen in English and Spanish.
// Saves screenshots and a report with automatic checks:
//   - horizontal overflow of the page
//   - text clipped inside buttons, links and labels
//   - touch targets smaller than 44 px
//   - leftover English words on Spanish screens
// Usage: BASE_URL=https://boohood.faresoft.tech node scripts/visual-review.mjs
// The demo password is read from DEMO_PASSWORD or src/.env.production and never printed.
import { chromium, devices } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const BASE = (process.env.BASE_URL ?? "https://boohood.faresoft.tech").replace(/\/$/, "");
const OUT = process.env.OUT_DIR ?? join(process.cwd(), "..", "docs", "screenshots", "review");
const EMAIL = process.env.DEMO_EMAIL ?? "judge@demo.boohood.app";

function demoPassword() {
  if (process.env.DEMO_PASSWORD) return process.env.DEMO_PASSWORD;
  const f = join(process.cwd(), ".env.production");
  if (!existsSync(f)) return null;
  const m = readFileSync(f, "utf8").match(/^DEMO_PASSWORD=["']?([^"'\n]+)/m);
  return m ? m[1] : null;
}

// Words that should not appear on Spanish screens (brand names excluded).
const EN_WORDS = /\b(Sign out|Sign in|Recipes|Village|Profile|Add a recipe|Invite neighbors|See all|Conflict|Check with cook|Shield not set|Create|Search|Ingredients|Preparation|Privacy|Terms|Back|Families|Expires|Revoke|portions?|Allergens|Magic Shield|Ghost Pass)\b/;

async function audit(page, locale) {
  return page.evaluate(
    ({ locale, enSrc }) => {
      const issues = [];
      const doc = document.documentElement;
      if (doc.scrollWidth > doc.clientWidth + 1) issues.push(`page overflows horizontally by ${doc.scrollWidth - doc.clientWidth}px`);
      const visible = (el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && !el.closest(".sr-only,[aria-hidden='true']");
      };
      for (const el of document.querySelectorAll("button, a, label, h1, h2, dt, dd, p, span")) {
        if (!visible(el)) continue;
        const s = getComputedStyle(el);
        const clips = s.overflow === "hidden" || s.textOverflow === "ellipsis" || s.whiteSpace === "nowrap";
        if (clips && el.scrollWidth > el.clientWidth + 1 && el.textContent.trim().length > 0) {
          issues.push(`text clipped: "${el.textContent.trim().slice(0, 50)}"`);
        }
      }
      for (const el of document.querySelectorAll("button, a[href], input[type=radio], input[type=checkbox], select")) {
        if (!visible(el)) continue;
        const target = el.matches("input") ? el.closest("label") ?? el : el;
        const r = target.getBoundingClientRect();
        // Links inside a sentence are exempt (WCAG 2.5.8 inline exception).
        const inline = el.matches("a") && getComputedStyle(el).display === "inline" && el.closest("p, li");
        if (!inline && (r.height < 43.5 || r.width < 43.5)) {
          issues.push(`small target ${Math.round(r.width)}x${Math.round(r.height)}: "${(target.textContent || target.getAttribute("aria-label") || "").trim().slice(0, 40)}"`);
        }
      }
      if (locale === "es") {
        const en = new RegExp(enSrc);
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const seen = new Set();
        while (walker.nextNode()) {
          const n = walker.currentNode;
          const el = n.parentElement;
          if (!el || !visible(el) || el.closest("[lang='en'],code,script,style")) continue;
          const t = n.textContent.trim();
          const m = t.match(en);
          if (m && !seen.has(t)) {
            seen.add(t);
            issues.push(`English on Spanish screen: "${t.slice(0, 60)}"`);
          }
        }
      }
      return { lang: doc.lang, title: document.title, issues };
    },
    { locale, enSrc: EN_WORDS.source },
  );
}

async function run() {
  const password = demoPassword();
  const browser = await chromium.launch();
  const report = { base: BASE, device: "Pixel 7", date: new Date().toISOString(), screens: [] };

  for (const locale of ["en", "es"]) {
    mkdirSync(join(OUT, locale), { recursive: true });
    const ctx = await browser.newContext({ ...devices["Pixel 7"], locale: locale === "es" ? "es-ES" : "en-US" });
    const page = await ctx.newPage();
    let n = 0;
    const shot = async (name, path, prep) => {
      n += 1;
      if (path) await page.goto(BASE + path, { waitUntil: "networkidle" });
      if (prep) await prep();
      await page.waitForTimeout(400);
      const file = `${String(n).padStart(2, "0")}-${name}.png`;
      await page.screenshot({ path: join(OUT, locale, file), fullPage: true });
      const a = await audit(page, locale);
      report.screens.push({ locale, name, url: page.url().replace(BASE, ""), file: `${locale}/${file}`, ...a });
      console.log(`${locale} ${file} lang=${a.lang} issues=${a.issues.length}`);
    };

    await shot("landing", "/");
    await shot("sign-in", "/sign-in");
    await shot("join-invalid", "/join/not-a-real-pass");
    await shot("privacy", "/privacy");
    await shot("terms", "/terms");
    await shot("feedback", "/feedback");
    await shot("not-found", "/n/does-not-exist");

    if (password) {
      await page.goto(BASE + "/sign-in", { waitUntil: "networkidle" });
      await page.locator("#f-email").fill(EMAIL);
      await page.locator("#f-password").fill(password);
      await Promise.all([page.waitForURL((u) => !u.pathname.startsWith("/sign-in"), { timeout: 20000 }), page.locator("form button[type=submit]").last().click()]);
      // A user in several villages lands on the village list; open the first one.
      if (!/^\/n\//.test(new URL(page.url()).pathname)) {
        await shot("home-villages", null);
        const first = page.locator('main a[href^="/n/"]').first();
        if (await first.count()) await Promise.all([page.waitForURL(/\/n\//), first.click()]);
      }
      const village = new URL(page.url()).pathname.match(/^\/n\/[^/]+/)?.[0];
      if (village) {
        await shot("village", village);
        await shot("recipes", `${village}/recipes`);
        const links = await page.locator("[data-testid=recipe-list] a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
        const levels = {};
        for (const href of links) {
          await page.goto(BASE + href, { waitUntil: "networkidle" });
          const lvl = await page.getByTestId("magic-shield").getAttribute("data-level");
          if (!levels[lvl]) levels[lvl] = href;
        }
        for (const [lvl, href] of Object.entries(levels)) await shot(`recipe-${lvl.toLowerCase()}`, href);
        await shot("recipe-new", `${village}/recipes/new`);
        await shot("invite", `${village}/invite`);
        await shot("profile", `/profile?n=${village.split("/")[2]}`);
      } else {
        report.screens.push({ locale, name: "village", issues: ["sign-in did not reach a village"] });
      }
    } else {
      report.screens.push({ locale, name: "signed-in screens", issues: ["skipped: no DEMO_PASSWORD"] });
    }
    await ctx.close();
  }
  await browser.close();

  const total = report.screens.reduce((s, x) => s + x.issues.length, 0);
  const md = [
    `# Mobile visual review`,
    ``,
    `Device: ${report.device}. Site: ${report.base}. Date: ${report.date}. Screens: ${report.screens.length}. Automatic findings: ${total}.`,
    ``,
    `Checks: horizontal overflow, clipped text, touch targets under 44 px, English words left on Spanish screens. Generated by \`src/scripts/visual-review.mjs\`.`,
    ``,
    `| Lang | Screen | Page lang | Findings | Screenshot |`,
    `| --- | --- | --- | --- | --- |`,
    ...report.screens.map((s) => `| ${s.locale} | ${s.name} | ${s.lang ?? ""} | ${s.issues.length ? s.issues.map((i) => i.replace(/\|/g, "/")).join("<br>") : "none"} | ${s.file ? `[${s.file}](${s.file})` : ""} |`),
    ``,
  ].join("\n");
  writeFileSync(join(OUT, "REPORT.md"), md);
  writeFileSync(join(OUT, "report.json"), JSON.stringify(report, null, 2));
  console.log(`DONE screens=${report.screens.length} findings=${total}`);
}

run().catch((e) => {
  console.error("FAILED", e.message);
  process.exit(1);
});
