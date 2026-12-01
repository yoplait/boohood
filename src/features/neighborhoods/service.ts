import "server-only";
import { z } from "zod";
import { db } from "@/server/db";
import { AccessDeniedError } from "@/server/errors";
import type { Role } from "@/generated/prisma/client";
import { THEME_IDS, type ThemeId } from "@/theme/themes";

export const createNeighborhoodSchema = z.object({
  name: z.string().trim().min(3, "Use at least 3 characters").max(80),
  description: z.string().trim().max(280).default(""),
});

export interface MembershipContext {
  userId: string;
  neighborhoodId: string;
  role: Role;
}

/** Requirement 1.1: creator becomes ADMIN in the same transaction. */
export async function createNeighborhood(
  userId: string,
  input: z.input<typeof createNeighborhoodSchema>,
) {
  const data = createNeighborhoodSchema.parse(input);
  return db.$transaction(async (tx) => {
    const n = await tx.neighborhood.create({
      data: { ...data, createdById: userId },
    });
    await tx.membership.create({
      data: { userId, neighborhoodId: n.id, role: "ADMIN" },
    });
    return n;
  });
}

/** Requirement 1.3: the single gate for every tenant read and mutation. */
export async function requireMembership(
  userId: string,
  neighborhoodId: string,
  role?: Role,
): Promise<MembershipContext> {
  const m = await db.membership.findUnique({
    where: { userId_neighborhoodId: { userId, neighborhoodId } },
    select: { role: true },
  });
  if (!m) throw new AccessDeniedError();
  if (role === "ADMIN" && m.role !== "ADMIN") {
    throw new AccessDeniedError("Only neighborhood admins can do this.");
  }
  return { userId, neighborhoodId, role: m.role };
}

export const themeSchema = z.enum(THEME_IDS);

/**
 * Seasonal theme switch: admin-only, tenant-scoped, and it touches only the
 * `theme` column. Members, recipes, profiles and invitation tokens are unchanged.
 */
export async function setNeighborhoodTheme(
  userId: string,
  neighborhoodId: string,
  theme: unknown,
): Promise<ThemeId> {
  await requireMembership(userId, neighborhoodId, "ADMIN");
  const parsed = themeSchema.parse(theme);
  await db.neighborhood.update({
    where: { id: neighborhoodId },
    data: { theme: parsed },
  });
  return parsed;
}

export async function listMyNeighborhoods(userId: string) {
  return db.membership.findMany({
    where: { userId },
    orderBy: { joinedAt: "asc" },
    select: {
      role: true,
      neighborhood: { select: { id: true, name: true, description: true, theme: true } },
    },
  });
}

/** Requirement 1.2: dashboard data for an authorized member. */
export async function getDashboard(userId: string, neighborhoodId: string) {
  const ctx = await requireMembership(userId, neighborhoodId);
  const [neighborhood, families, recipes] = await Promise.all([
    db.neighborhood.findUniqueOrThrow({
      where: { id: neighborhoodId },
      select: { id: true, name: true, description: true, theme: true },
    }),
    db.membership.count({ where: { neighborhoodId } }),
    db.recipe.count({ where: { neighborhoodId } }),
  ]);
  return { ...neighborhood, role: ctx.role, stats: { families, recipes } };
}
