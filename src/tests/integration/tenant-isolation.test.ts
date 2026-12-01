/**
 * Tenant isolation against PostgreSQL. Requirements 1.1, 1.3, 3.3, 4.2.
 * Covers allowed and denied paths for every tenant-scoped service.
 */
import { beforeAll, describe, expect, it } from "vitest";
import fc from "fast-check";
import { db } from "@/server/db";
import { AccessDeniedError, NotFoundError } from "@/server/errors";
import { getDashboard, requireMembership, setNeighborhoodTheme } from "@/features/neighborhoods/service";
import { createRecipe, getRecipe, listRecipes, updateRecipe } from "@/features/recipes/service";
import { createInvitation, listActiveInvitations } from "@/features/invitations/service";
import { getOwnProfile, saveOwnProfile } from "@/features/allergens/profile";
import { addMember, makeNeighborhood, makeUser, sampleRecipe } from "./helpers";

type Ctx = Awaited<ReturnType<typeof makeNeighborhood>> & { recipeId: string };
let A: Ctx;
let B: Ctx;
let outsider: Awaited<ReturnType<typeof makeUser>>;

beforeAll(async () => {
  const a = await makeNeighborhood("AdminA");
  const b = await makeNeighborhood("AdminB");
  A = { ...a, recipeId: (await createRecipe(a.admin.id, a.neighborhood.id, sampleRecipe)).id };
  B = { ...b, recipeId: (await createRecipe(b.admin.id, b.neighborhood.id, { ...sampleRecipe, title: "Secret B stew" })).id };
  outsider = await makeUser("Outsider");
});

describe("neighborhood creation (1.1)", () => {
  it("makes the creator an ADMIN", async () => {
    const m = await requireMembership(A.admin.id, A.neighborhood.id);
    expect(m.role).toBe("ADMIN");
  });
});

describe("allowed paths", () => {
  it("lets members read the dashboard and recipes of their own neighborhood", async () => {
    const member = await makeUser("Member");
    await addMember(member.id, A.neighborhood.id);
    expect((await getDashboard(member.id, A.neighborhood.id)).name).toBe(A.neighborhood.name);
    const list = await listRecipes(member.id, A.neighborhood.id);
    expect(list.map((r) => r.id)).toContain(A.recipeId);
    expect((await getRecipe(member.id, A.neighborhood.id, A.recipeId)).canEdit).toBe(false);
  });
});

describe("denied paths (1.3)", () => {
  const ops = (userId: string, nId: string, recipeId: string) =>
    [
      ["getDashboard", () => getDashboard(userId, nId)],
      ["listRecipes", () => listRecipes(userId, nId)],
      ["getRecipe", () => getRecipe(userId, nId, recipeId)],
      ["createRecipe", () => createRecipe(userId, nId, sampleRecipe)],
      ["updateRecipe", () => updateRecipe(userId, nId, recipeId, sampleRecipe)],
      ["createInvitation", () => createInvitation(userId, nId)],
      ["listActiveInvitations", () => listActiveInvitations(userId, nId)],
      ["setNeighborhoodTheme", () => setNeighborhoodTheme(userId, nId, "christmas")],
    ] as const;

  it("denies every tenant operation to a user who is not a member (property over operations and tenants)", async () => {
    await fc.assert(
      fc.asyncProperty(fc.constantFrom("A", "B"), fc.integer({ min: 0, max: 7 }), async (which, opIndex) => {
        const t = which === "A" ? A : B;
        const [, run] = ops(outsider.id, t.neighborhood.id, t.recipeId)[opIndex];
        await expect(run()).rejects.toBeInstanceOf(AccessDeniedError);
      }),
      { numRuns: 30 },
    );
  });

  it("does not leak another tenant's recipe through a neighborhood the user belongs to", async () => {
    // Admin of A asks for B's recipe id under A's neighborhood id.
    await expect(getRecipe(A.admin.id, A.neighborhood.id, B.recipeId)).rejects.toBeInstanceOf(NotFoundError);
    await expect(updateRecipe(A.admin.id, A.neighborhood.id, B.recipeId, sampleRecipe)).rejects.toBeInstanceOf(NotFoundError);
    const list = await listRecipes(A.admin.id, A.neighborhood.id);
    expect(list.map((r) => r.id)).not.toContain(B.recipeId);
    const unchanged = await db.recipe.findUniqueOrThrow({ where: { id: B.recipeId } });
    expect(unchanged.title).toBe("Secret B stew");
  });

  it("keeps search scoped to the tenant", async () => {
    const hits = await listRecipes(A.admin.id, A.neighborhood.id, "Secret B");
    expect(hits).toHaveLength(0);
  });

  it("lets only the author or an admin edit a recipe (3.3)", async () => {
    const member = await makeUser("Member");
    await addMember(member.id, A.neighborhood.id);
    await expect(updateRecipe(member.id, A.neighborhood.id, A.recipeId, sampleRecipe)).rejects.toBeInstanceOf(AccessDeniedError);
    const own = await createRecipe(member.id, A.neighborhood.id, { ...sampleRecipe, title: "Member pie" });
    await updateRecipe(member.id, A.neighborhood.id, own.id, { ...sampleRecipe, title: "Member pie v2" });
    await updateRecipe(A.admin.id, A.neighborhood.id, own.id, { ...sampleRecipe, title: "Member pie v3" });
    expect((await db.recipe.findUniqueOrThrow({ where: { id: own.id } })).title).toBe("Member pie v3");
  });

  it("denies invitation management to plain members", async () => {
    const member = await makeUser("Member");
    await addMember(member.id, A.neighborhood.id);
    await expect(createInvitation(member.id, A.neighborhood.id)).rejects.toBeInstanceOf(AccessDeniedError);
  });
});

describe("dietary profiles are owner-only (4.2)", () => {
  it("stores and returns a profile only for its owner, and never inside recipe data", async () => {
    const u = await makeUser("Allergic");
    await saveOwnProfile(u.id, { allergies: ["PEANUTS"], intolerances: ["MILK", "PEANUTS"], preferences: [] });
    expect(await getOwnProfile(u.id)).toEqual({ allergies: ["PEANUTS"], intolerances: ["MILK"], preferences: [] });
    expect(await getOwnProfile(outsider.id)).toBeNull();
    const r = await getRecipe(A.admin.id, A.neighborhood.id, A.recipeId);
    expect(JSON.stringify(r)).not.toContain("PEANUTS");
  });
});
