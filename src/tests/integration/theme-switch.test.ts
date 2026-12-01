/**
 * Seasonal Theme Engine persistence. Requirements 6.3, 6.4, 6.5, 6.6.
 */
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { db } from "@/server/db";
import { AccessDeniedError } from "@/server/errors";
import { setNeighborhoodTheme } from "@/features/neighborhoods/service";
import { createRecipe } from "@/features/recipes/service";
import { createInvitation, inspectInvitation, invitationUrl } from "@/features/invitations/service";
import { saveOwnProfile } from "@/features/allergens/profile";
import { THEME_IDS } from "@/theme/themes";
import { addMember, makeNeighborhood, makeUser, sampleRecipe } from "./helpers";

async function snapshot(neighborhoodId: string, userIds: string[]) {
  const [members, recipes, invitations, profiles] = await Promise.all([
    db.membership.findMany({ where: { neighborhoodId }, orderBy: { id: "asc" }, select: { id: true, userId: true, role: true } }),
    db.recipe.findMany({ where: { neighborhoodId }, orderBy: { id: "asc" } }),
    db.invitation.findMany({ where: { neighborhoodId }, orderBy: { id: "asc" } }),
    db.dietaryProfile.findMany({ where: { userId: { in: userIds } }, orderBy: { userId: "asc" } }),
  ]);
  return { members, recipes, invitations, profiles };
}

describe("theme switching", () => {
  it("never changes members, recipes, profiles, invitation tokens or URLs (property over switch sequences)", async () => {
    const { admin, neighborhood } = await makeNeighborhood();
    const member = await makeUser("Member");
    await addMember(member.id, neighborhood.id);
    await saveOwnProfile(member.id, { allergies: ["MILK"], intolerances: [], preferences: ["VEGAN"] });
    await createRecipe(admin.id, neighborhood.id, sampleRecipe);
    const { token } = await createInvitation(admin.id, neighborhood.id);
    const url = invitationUrl(token);
    const before = await snapshot(neighborhood.id, [admin.id, member.id]);

    await fc.assert(
      fc.asyncProperty(fc.array(fc.constantFrom(...THEME_IDS), { minLength: 1, maxLength: 6 }), async (sequence) => {
        for (const t of sequence) await setNeighborhoodTheme(admin.id, neighborhood.id, t);
        const stored = await db.neighborhood.findUniqueOrThrow({ where: { id: neighborhood.id } });
        expect(stored.theme).toBe(sequence.at(-1));
        expect(await snapshot(neighborhood.id, [admin.id, member.id])).toEqual(before);
        expect(invitationUrl(token)).toBe(url);
        expect((await inspectInvitation(token)).state).toBe("VALID");
      }),
      { numRuns: 10 },
    );
  });

  it("rejects non-admins and leaves the theme unchanged", async () => {
    const { admin, neighborhood } = await makeNeighborhood();
    await setNeighborhoodTheme(admin.id, neighborhood.id, "easter");
    const member = await makeUser("Member");
    await addMember(member.id, neighborhood.id);
    const outsider = await makeUser("Outsider");
    for (const u of [member, outsider]) {
      await expect(setNeighborhoodTheme(u.id, neighborhood.id, "christmas")).rejects.toBeInstanceOf(AccessDeniedError);
    }
    expect((await db.neighborhood.findUniqueOrThrow({ where: { id: neighborhood.id } })).theme).toBe("easter");
  });

  it("rejects theme ids that are not registered", async () => {
    const { admin, neighborhood } = await makeNeighborhood();
    await fc.assert(
      fc.asyncProperty(fc.string().filter((s) => !(THEME_IDS as string[]).includes(s)), async (bad) => {
        await expect(setNeighborhoodTheme(admin.id, neighborhood.id, bad)).rejects.toThrow();
      }),
      { numRuns: 15 },
    );
    expect((await db.neighborhood.findUniqueOrThrow({ where: { id: neighborhood.id } })).theme).toBe("halloween");
  });

  it("only changes the targeted neighborhood", async () => {
    const a = await makeNeighborhood();
    const b = await makeNeighborhood();
    await setNeighborhoodTheme(a.admin.id, a.neighborhood.id, "christmas");
    expect((await db.neighborhood.findUniqueOrThrow({ where: { id: b.neighborhood.id } })).theme).toBe("halloween");
  });
});
