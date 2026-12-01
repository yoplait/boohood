import "server-only";
import { z } from "zod";
import { db } from "@/server/db";
import { ALLERGEN_CODES, PREFERENCE_CODES } from "./taxonomy";
import type { DietaryProfileInput } from "./warnings";

export const profileSchema = z
  .object({
    allergies: z.array(z.enum(ALLERGEN_CODES)).max(14).default([]),
    intolerances: z.array(z.enum(ALLERGEN_CODES)).max(14).default([]),
    preferences: z.array(z.enum(PREFERENCE_CODES)).max(4).default([]),
  })
  .transform((p) => {
    const allergies = [...new Set(p.allergies)];
    return {
      allergies,
      // An allergen marked as an allergy is not also listed as an intolerance.
      intolerances: [...new Set(p.intolerances)].filter((a) => !allergies.includes(a)),
      preferences: [...new Set(p.preferences)],
    };
  });

/** Requirement 4.2: owner-only. There is deliberately no API to read another user's profile. */
export async function getOwnProfile(userId: string): Promise<DietaryProfileInput | null> {
  const p = await db.dietaryProfile.findUnique({ where: { userId } });
  if (!p) return null;
  return profileSchema.parse(p);
}

export async function saveOwnProfile(userId: string, input: unknown): Promise<void> {
  const data = profileSchema.parse(input);
  await db.dietaryProfile.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });
}
