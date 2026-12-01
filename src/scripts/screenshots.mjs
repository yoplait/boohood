// Capture mobile screenshots of the seeded demo for docs and the Devpost gallery.
// Usage: DEMO_PASSWORD=... BASE_URL=http://localhost:3100 node scripts/screenshots.mjs
import { chromium, devices } from "@playwright/test";
import { mkdirSync } from "node:fs";

const base = process.env.BASE_URL ?? "http://localhost:3100";
const password = process.env.DEMO_PASSWORD;
if (!password) throw new Error("Set DEMO_PASSWORD");
const out = "../docs/screenshots";
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices["Pixel 7"], reducedMotion: "reduce" });
const page = await ctx.newPage();
const shot = (name) => page.screenshot({ path: `${out}/${name}.png`, fullPage: true });

await page.goto(`${base}/`);
await shot("01-landing");

await page.goto(`${base}/sign-in`);
await page.getByLabel("Email").fill("judge@demo.boohood.app");
await page.getByLabel("Password").fill(password);
await page.getByRole("button", { name: "Sign in" }).click();
await page.waitForURL((u) => !u.pathname.startsWith("/sign-in"));
await page.goto(`${base}/`);
const village = page.getByRole("link", { name: /Pumpkin Valley/ });
if (await village.count()) await village.click();
await page.waitForURL(/\/n\//);
const villageUrl = page.url().split("?")[0];

const setTheme = async (id) => {
  await page.goto(villageUrl);
  await page.getByTestId(`theme-${id}`).click();
  await page.waitForFunction((t) => document.querySelector("[data-testid=theme-root]")?.getAttribute("data-theme") === t, id);
};

await setTheme("halloween");
await shot("02-village-halloween");

await page.goto(`${villageUrl}/recipes`);
await shot("03-cookbook");
await page.getByRole("link", { name: /Monster cookies/ }).click();
await shot("04-recipe-conflict");
await page.goto(`${villageUrl}/recipes`);
await page.getByRole("link", { name: /Chocolate pumpkins/ }).click();
await shot("05-recipe-unknown");

await page.goto(`${villageUrl}/invite`);
await page.getByRole("button", { name: "Create a Ghost Pass" }).click();
await page.getByTestId("invite-qr").waitFor();
// Hide the one-time link text so no live token ends up in a public image.
await page.getByTestId("invite-url").evaluate((el) => (el.textContent = "https://boohood.example/join/••••••••"));
await page.getByTestId("invite-qr").evaluate((el) => (el.style.filter = "blur(6px)"));
await shot("06-ghost-pass");

await page.goto(`${base}/profile`);
await shot("07-magic-shield-profile");

for (const id of ["christmas", "easter", "valentine", "carnival", "harvest", "birthday", "summer"]) {
  await setTheme(id);
  await page.locator("svg[data-ornament]").first().screenshot({ path: `${out}/theme-${id}.png` });
}
await setTheme("christmas");
await shot("08-village-christmas");
await setTheme("easter");
await shot("09-village-easter");
await setTheme("halloween");
await page.locator("svg[data-ornament]").first().screenshot({ path: `${out}/theme-halloween.png` });

await browser.close();
console.log(`Screenshots written to ${out}/`);
