/**
 * Mobile journey: invitation -> account -> join -> Magic Shield -> recipe warnings -> theme switch.
 * Requirements 1.1-1.3, 2.1-2.3, 3.1-3.2, 4.3-4.4, 5.1-5.2, 6.3-6.4, 6.8.
 * Uses fresh synthetic accounts on every run.
 */
import { expect, test, type Page } from "@playwright/test";

const run = Date.now().toString(36);
const PASSWORD = "spooky-pass-123";

async function signUp(page: Page, name: string, email: string) {
  await page.getByLabel("Display name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  // Wait for the server action to set the session cookie and redirect.
  await page.waitForURL((u) => !u.pathname.startsWith("/sign-up"));
}

async function publishRecipe(
  page: Page,
  r: { title: string; allergens: string[]; unsure?: boolean },
) {
  await page.getByRole("link", { name: "Add a recipe" }).first().click();
  await page.getByLabel("Recipe name").fill(r.title);
  await page.getByLabel("Servings").fill("6");
  await page.getByLabel("Ingredients").fill("200 g | wheat flour\n2 | eggs");
  await page.getByLabel("Preparation steps").fill("Mix\nBake");
  if (r.unsure) await page.getByLabel("No, I am not sure").check();
  const contains = page.getByRole("group", { name: "Contains (EU 14 major allergens)" });
  for (const a of r.allergens) await contains.getByLabel(a, { exact: true }).check();
  await page.getByLabel("No known cross-contact").check();
  await page.getByRole("button", { name: "Publish recipe" }).click();
  await expect(page.getByRole("heading", { level: 1, name: r.title })).toBeVisible();
}

test("a neighbor joins by invitation, sees personal allergen warnings, and keeps data across a theme switch", async ({ browser }) => {
  // --- Admin creates a village and a Ghost Pass ---
  const adminCtx = await browser.newContext();
  const admin = await adminCtx.newPage();
  await admin.goto("/sign-up");
  await signUp(admin, "Keeper", `keeper-${run}@e2e.boohood.local`);
  await admin.getByLabel("Village name").fill(`E2E Valley ${run}`);
  await admin.getByRole("button", { name: "Create village" }).click();
  await expect(admin.getByRole("heading", { level: 1, name: `E2E Valley ${run}` })).toBeVisible();
  const villageUrl = admin.url();

  await publishRecipe(admin, { title: "Monster cookies", allergens: ["Gluten", "Eggs"] });
  await admin.goto(villageUrl);
  await publishRecipe(admin, { title: "Mystery pumpkins", allergens: [], unsure: true });

  await admin.goto(`${villageUrl}/invite`);
  await admin.getByRole("button", { name: "Create a Ghost Pass" }).click();
  await expect(admin.getByTestId("invite-qr").locator("svg")).toBeVisible();
  const inviteUrl = (await admin.getByTestId("invite-url").textContent())!.trim();
  expect(inviteUrl).toMatch(/\/join\/[A-Za-z0-9_-]{43}$/);

  // --- A new neighbor scans the QR on their phone ---
  const guestCtx = await browser.newContext();
  const guest = await guestCtx.newPage();
  await guest.goto(inviteUrl);
  await expect(guest.getByRole("heading", { name: `E2E Valley ${run}` })).toBeVisible();
  await guest.getByRole("link", { name: "Create an account to join" }).click();
  await signUp(guest, "Newcomer", `newcomer-${run}@e2e.boohood.local`);
  await guest.getByRole("button", { name: `Join E2E Valley ${run}` }).click();
  await expect(guest.getByRole("status")).toContainText("Welcome to");

  // Requirement 2.2: re-opening the pass does not duplicate membership.
  await guest.goto(inviteUrl);
  await expect(guest.getByRole("link", { name: /already a member/ })).toBeVisible();

  // --- Set up the Magic Shield: gluten allergy ---
  await guest.goto(villageUrl);
  await guest.getByRole("link", { name: "My Magic Shield" }).click();
  await guest.getByRole("group", { name: "Allergies" }).getByLabel("Gluten", { exact: true }).check();
  await guest.getByRole("button", { name: "Save my Magic Shield" }).click();
  await expect(guest.getByRole("status")).toContainText("saved");

  // --- Recipe warnings (4.3, 4.4) ---
  await guest.goto(`${villageUrl}/recipes`);
  await guest.getByRole("link", { name: /Monster cookies/ }).click();
  const shield = guest.getByTestId("magic-shield");
  await expect(shield).toHaveAttribute("data-level", "CONFLICT");
  await expect(shield.getByRole("heading")).toHaveText("Conflict: contains Gluten");
  await expect(shield).toContainText("does not certify food safety");
  const monsterUrl = guest.url();

  await guest.goto(`${villageUrl}/recipes`);
  await guest.getByRole("link", { name: /Mystery pumpkins/ }).click();
  await expect(guest.getByTestId("magic-shield")).toHaveAttribute("data-level", "CAUTION");
  await expect(guest.getByTestId("magic-shield")).toContainText("has not confirmed the allergen list");

  // Search (3.2)
  await guest.goto(`${villageUrl}/recipes?q=monster`);
  await expect(guest.getByTestId("recipe-list").getByRole("listitem")).toHaveCount(1);

  // --- Spanish: same page, same URL, same warning level (UI language) ---
  await guest.goto(monsterUrl);
  await guest.getByTestId("locale-es").click();
  await expect(guest.locator("html")).toHaveAttribute("lang", "es");
  expect(guest.url()).toBe(monsterUrl);
  await expect(shield).toHaveAttribute("data-level", "CONFLICT");
  await expect(shield.getByRole("heading")).toHaveText("Conflicto: contiene Gluten");
  await expect(shield).toContainText("no certifica la seguridad alimentaria");
  await expect(guest.getByRole("button", { name: "Cerrar sesión" })).toBeVisible();
  await guest.getByTestId("locale-en").click();
  await expect(guest.locator("html")).toHaveAttribute("lang", "en");
  await expect(shield.getByRole("heading")).toHaveText("Conflict: contains Gluten");

  // --- Admin switches the season; data stays (6.3, 6.4) ---
  await admin.goto(villageUrl);
  await admin.getByTestId("theme-christmas").click();
  await expect(admin.getByTestId("theme-root")).toHaveAttribute("data-theme", "christmas");
  await expect(admin.getByTestId("theme-brand")).toContainText("HollyHood");

  await guest.goto(villageUrl);
  await expect(guest.getByTestId("theme-root")).toHaveAttribute("data-theme", "christmas");
  await expect(guest.getByText("Monster cookies")).toBeVisible();
  await expect(guest.getByText("Festive menu", { exact: false }).or(guest.getByText("festive menu"))).toBeVisible();
  // The pass still works after the switch.
  await guest.goto(inviteUrl);
  await expect(guest.getByRole("link", { name: /already a member/ })).toBeVisible();

  // Members cannot change the season.
  await guest.goto(villageUrl);
  await expect(guest.getByTestId("theme-christmas")).toHaveCount(0);

  // --- Tenant isolation in the UI (1.3) ---
  const outsiderCtx = await browser.newContext();
  const outsider = await outsiderCtx.newPage();
  await outsider.goto("/sign-up");
  await signUp(outsider, "Outsider", `outsider-${run}@e2e.boohood.local`);
  await outsider.goto(villageUrl);
  await expect(outsider.getByRole("heading", { name: "This path is not on the map" })).toBeVisible();

  await Promise.all([adminCtx.close(), guestCtx.close(), outsiderCtx.close()]);
});

test("an unknown invitation shows a clear recovery message (2.3)", async ({ page }) => {
  await page.goto("/join/not-a-real-pass");
  const err = page.getByTestId("invite-error");
  await expect(err).toHaveAttribute("data-state", "INVALID");
  await expect(err).toContainText("not recognized");
});

test("a phone set to Spanish opens BooHood in Spanish and can switch to English", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "es-ES" });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByText("Tu barrio. Tu magia.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Crear una cuenta" })).toBeVisible();

  // The legal pages follow the language too.
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { level: 1, name: "Política de privacidad" })).toBeVisible();
  await page.goto("/terms");
  await expect(page.getByRole("heading", { level: 1, name: "Condiciones de uso" })).toBeVisible();

  // Invitation links and QR codes are the same in every language.
  await page.goto("/join/not-a-real-pass");
  await expect(page.getByTestId("invite-error")).toContainText("No reconocemos este Pase Fantasma");
  await page.getByTestId("locale-en").click();
  await expect(page).toHaveURL(/\/join\/not-a-real-pass$/);
  await expect(page.getByTestId("invite-error")).toContainText("not recognized");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await ctx.close();
});

test("anyone can leave a suggestion in Spanish, and the inbox stays private", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "es-ES" });
  const page = await ctx.newPage();
  await page.goto("/");
  await page.getByTestId("feedback-link").click();
  await expect(page.getByRole("heading", { level: 1, name: /Buzón de sugerencias/ })).toBeVisible();
  await page.getByLabel("Una idea").check();
  await page.getByLabel("Tu mensaje").fill("Sería genial poder subir fotos de las recetas.");
  await page.getByRole("button", { name: "Enviar sugerencia" }).click();
  await expect(page.getByTestId("feedback-sent")).toContainText("¡Gracias!");

  // A too-short message shows the error in Spanish.
  await page.goto("/feedback");
  await page.getByLabel("Tu mensaje").fill("ok");
  await page.getByLabel("Tu mensaje").evaluate((el) => el.removeAttribute("minlength"));
  await page.getByRole("button", { name: "Enviar sugerencia" }).click();
  await expect(page.getByText("Escribe al menos 5 caracteres")).toBeVisible();

  // The inbox is not visible to visitors.
  await page.goto("/feedback/inbox");
  await expect(page).toHaveURL(/\/sign-in/);
  await ctx.close();
});

test("ambient animations stop under reduced motion (5.2, 6.8)", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/");
  const star = page.locator(".bh-twinkle").first();
  await expect(star).toBeAttached();
  expect(await star.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  await ctx.close();

  const moving = await browser.newContext({ reducedMotion: "no-preference" });
  const p2 = await moving.newPage();
  await p2.goto("/");
  expect(await p2.locator(".bh-twinkle").first().evaluate((el) => getComputedStyle(el).animationName)).toBe("bh-twinkle");
  await moving.close();
});
