// Records each demo scene as real use of BooHood on a Pixel 7 (one video per scene).
// Runs ONLY against a local server with synthetic seed data. Never point it at production.
// Usage: BASE_URL=http://localhost:3200 node scripts/video/record.mjs
// Needs voice durations in OUT/voice/durations.json so each scene lasts at least as long as its narration.
import { chromium, devices } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3200";
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASE)) throw new Error("Refusing to record against a non-local server");
const OUT = join(process.cwd(), "..", "05-hackathon", "video");
const RAW = join(OUT, "raw");
const PASSWORD = readFileSync(join(process.cwd(), ".env"), "utf8").match(/^DEMO_PASSWORD=["']?([^"'\n]+)/m)?.[1];
if (!PASSWORD) throw new Error("DEMO_PASSWORD missing in src/.env");
const DUR = JSON.parse(readFileSync(join(OUT, "voice", "durations.json"), "utf8"));
const PHONE = devices["Pixel 7"];
const SIZE = { width: PHONE.viewport.width, height: PHONE.viewport.height };
const run = Date.now().toString(36);
const TOM = { name: "Tom", email: `tom-${run}@demo.boohood.app` };

// Visible tap ripple, and hide the Next.js dev badge.
const OVERLAY = `(() => {
  const css = document.createElement('style');
  css.textContent = 'nextjs-portal{display:none!important}.bh-tap{position:fixed;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(255,171,82,.45);border:3px solid #ffab52;pointer-events:none;z-index:2147483647;animation:bhtap .7s ease-out forwards}@keyframes bhtap{from{transform:scale(.4);opacity:1}to{transform:scale(1.7);opacity:0}}';
  document.documentElement.appendChild(css);
  addEventListener('pointerdown', (e) => { const d = document.createElement('div'); d.className = 'bh-tap'; d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; document.documentElement.appendChild(d); setTimeout(() => d.remove(), 800); }, true);
})();`;

const pause = (p, ms) => p.waitForTimeout(ms);

async function tap(page, locator) {
  await locator.scrollIntoViewIfNeeded();
  await pause(page, 500);
  await locator.click();
  await pause(page, 700);
}

async function type(page, locator, value) {
  await locator.scrollIntoViewIfNeeded();
  await locator.click();
  await locator.pressSequentially(value, { delay: 45 });
  await pause(page, 250);
}

async function glide(page, y) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), y);
  await pause(page, 900);
}

async function signIn(browser, email) {
  const ctx = await browser.newContext({ ...PHONE });
  const p = await ctx.newPage();
  await p.goto(BASE + "/sign-in");
  await p.locator("#f-email").fill(email);
  await p.locator("#f-password").fill(PASSWORD);
  await Promise.all([p.waitForURL((u) => !u.pathname.startsWith("/sign-in")), p.getByRole("button", { name: "Sign in" }).click()]);
  const state = await ctx.storageState();
  await ctx.close();
  return state;
}

/** Record one scene in a fresh context so each scene is its own video file. */
async function scene(browser, id, storageState, act) {
  const ctx = await browser.newContext({ ...PHONE, storageState, recordVideo: { dir: RAW, size: SIZE } });
  await ctx.addInitScript(OVERLAY);
  const page = await ctx.newPage();
  const t0 = Date.now();
  let ready = null;
  page.once("load", () => { ready = Date.now() - t0 + 400; });
  await act(page);
  ready ??= 0;
  const minEnd = ready + DUR[id] * 1000 + 700;
  while (Date.now() - t0 < minEnd) await pause(page, 200);
  const video = page.video();
  await ctx.close();
  const file = join(RAW, `${id}.webm`);
  renameSync(await video.path(), file);
  console.log(`${id} recorded`);
  return { id, file, offset: ready / 1000 };
}

async function main() {
  mkdirSync(RAW, { recursive: true });
  const browser = await chromium.launch();
  // Warm up every page once so the dev server does not compile on camera.
  const warm = await browser.newPage();
  for (const p of ["/", "/sign-in", "/sign-up", "/join/x", "/feedback"]) await warm.goto(BASE + p);
  await warm.close();

  const sarah = await signIn(browser, "sarah@demo.boohood.app");
  const wctx = await browser.newContext({ ...PHONE, storageState: sarah });
  const wp = await wctx.newPage();
  await wp.goto(BASE + "/");
  if (!/\/n\//.test(wp.url())) await wp.locator('main a[href^="/n/"]').first().click();
  await wp.waitForURL(/\/n\//);
  const village = new URL(wp.url()).pathname.match(/^\/n\/[^/]+/)[0];
  for (const p of [`${village}/invite`, `${village}/recipes`, "/profile"]) await wp.goto(BASE + p);
  await wctx.close();

  const scenes = [];
  let invite = "";
  let tom = null;
  const since = (t0) => Date.now() - t0;

  scenes.push(await scene(browser, "02-pass", sarah, async (page) => {
    await page.goto(BASE + village);
    const t0 = Date.now();
    await pause(page, 1200);
    await tap(page, page.getByRole("link", { name: "Invite neighbors" }));
    await tap(page, page.getByRole("button", { name: "Create a Ghost Pass" }));
    await page.getByTestId("invite-qr").waitFor();
    await page.getByTestId("invite-qr").scrollIntoViewIfNeeded();
    invite = (await page.getByTestId("invite-url").textContent()).trim().replace(/^https?:\/\/[^/]+/, "");
    await pause(page, 2500);
    await glide(page, 1400);
    return 0 * since(t0);
  }));

  scenes.push(await scene(browser, "03-join", undefined, async (page) => {
    await page.goto(BASE + invite);
    await pause(page, 1500);
    await tap(page, page.getByRole("link", { name: "Create an account to join" }));
    await type(page, page.getByLabel("Display name"), TOM.name);
    await type(page, page.getByLabel("Email"), TOM.email);
    await type(page, page.getByLabel("Password"), PASSWORD);
    await tap(page, page.getByRole("button", { name: "Create account" }));
    await page.waitForURL((u) => u.pathname.startsWith("/join/"));
    await pause(page, 900);
    await tap(page, page.getByRole("button", { name: /^Join / }));
    await page.getByRole("status").waitFor();
    tom = await page.context().storageState();
    await pause(page, 1800);
    return 0;
  }));

  scenes.push(await scene(browser, "04-twice", tom, async (page) => {
    await page.goto(BASE + invite);
    await pause(page, 1200);
    const link = page.getByRole("link", { name: /already a member/ });
    await link.scrollIntoViewIfNeeded();
    await pause(page, 2200);
    await tap(page, link);
    await pause(page, 1200);
    return 0;
  }));

  scenes.push(await scene(browser, "05-shield", tom, async (page) => {
    await page.goto(BASE + village);
    await pause(page, 1000);
    await tap(page, page.getByRole("link", { name: "Profile" }));
    await pause(page, 800);
    await tap(page, page.getByRole("group", { name: "Allergies" }).getByLabel("Gluten", { exact: true }));
    await tap(page, page.getByRole("button", { name: "Save my Magic Shield" }));
    await page.getByRole("status").waitFor();
    await glide(page, 0);
    await pause(page, 1500);
    return 0;
  }));

  scenes.push(await scene(browser, "06-conflict", tom, async (page) => {
    await page.goto(BASE + village + "/recipes");
    await pause(page, 1600);
    await glide(page, 300);
    await tap(page, page.getByRole("link", { name: /Monster cookies/ }));
    await page.getByTestId("magic-shield").scrollIntoViewIfNeeded();
    await pause(page, 2500);
    return 0;
  }));

  let monster = "";
  scenes.push(await scene(browser, "07-fog", tom, async (page) => {
    await page.goto(BASE + village + "/recipes");
    await pause(page, 1000);
    monster = await page.getByRole("link", { name: /Monster cookies/ }).getAttribute("href");
    await tap(page, page.getByRole("link", { name: /Chocolate pumpkins/ }));
    await page.getByTestId("magic-shield").scrollIntoViewIfNeeded();
    await pause(page, 2500);
    const disclaimer = page.getByText("does not certify food safety");
    await disclaimer.scrollIntoViewIfNeeded();
    await pause(page, 1500);
    return 0;
  }));

  scenes.push(await scene(browser, "08-spanish", tom, async (page) => {
    await page.goto(BASE + monster);
    await page.getByTestId("magic-shield").scrollIntoViewIfNeeded();
    await pause(page, 1500);
    await glide(page, 0);
    await tap(page, page.getByTestId("locale-es"));
    await page.locator("html[lang=es]").waitFor();
    await page.getByTestId("magic-shield").scrollIntoViewIfNeeded();
    await pause(page, 2500);
    await glide(page, 0);
    await tap(page, page.getByTestId("locale-en"));
    await pause(page, 600);
    return 0;
  }));

  scenes.push(await scene(browser, "09-season", sarah, async (page) => {
    await page.goto(BASE + village);
    await pause(page, 1200);
    await tap(page, page.getByTestId("theme-christmas"));
    await page.locator("[data-theme=christmas]").first().waitFor();
    await glide(page, 0);
    await pause(page, 2500);
    await glide(page, 900);
    return 0;
  }));

  scenes.push(await scene(browser, "10-limits", tom, async (page) => {
    await page.goto(BASE + village);
    await pause(page, 900);
    await glide(page, 4000);
    await pause(page, 1200);
    await page.goto(BASE + "/join/fake-pass-from-a-stranger");
    await pause(page, 2200);
    await page.goto(BASE + village);
    await pause(page, 600);
    await tap(page, page.getByRole("button", { name: "Sign out" }));
    await page.goto(BASE + village);
    await pause(page, 1800);
    return 0;
  }));

  // Put the village back to Halloween (not recorded).
  const c = await browser.newContext({ ...PHONE, storageState: sarah });
  const p = await c.newPage();
  await p.goto(BASE + village);
  await p.getByTestId("theme-halloween").click();
  await p.locator("[data-theme=halloween]").first().waitFor();
  await c.close();
  await browser.close();
  writeFileSync(join(OUT, "raw", "scenes.json"), JSON.stringify(scenes, null, 2));
  console.log("DONE");
}

main().catch((e) => {
  console.error("FAILED", e);
  process.exit(1);
});
