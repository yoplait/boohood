import "server-only";
import { db } from "@/server/db";
import { AccessDeniedError, NotFoundError } from "@/server/errors";
import { requireMembership } from "@/features/neighborhoods/service";
import { recipeInputSchema } from "./schemas";

const listSelect = {
  id: true,
  title: true,
  servings: true,
  emoji: true,
  category: true,
  allergens: true,
  allergenStatus: true,
  crossContact: true,
  mayContain: true,
  dietaryTags: true,
  createdAt: true,
  author: { select: { displayName: true } },
} as const;

/** Requirement 3.1. */
export async function createRecipe(userId: string, neighborhoodId: string, input: unknown) {
  await requireMembership(userId, neighborhoodId);
  const data = recipeInputSchema.parse(input);
  return db.recipe.create({
    data: { ...data, neighborhoodId, authorId: userId },
    select: { id: true },
  });
}

/** Requirement 3.3: author or admin, within the same neighborhood. */
export async function updateRecipe(
  userId: string,
  neighborhoodId: string,
  recipeId: string,
  input: unknown,
) {
  const ctx = await requireMembership(userId, neighborhoodId);
  const existing = await db.recipe.findFirst({
    where: { id: recipeId, neighborhoodId },
    select: { authorId: true },
  });
  if (!existing) throw new NotFoundError("Recipe not found.");
  if (existing.authorId !== userId && ctx.role !== "ADMIN") {
    throw new AccessDeniedError("Only the author or an admin can edit this recipe.");
  }
  const data = recipeInputSchema.parse(input);
  await db.recipe.updateMany({ where: { id: recipeId, neighborhoodId }, data });
}

/** Requirement 3.2: neighborhood-scoped list with optional title search. */
export async function listRecipes(userId: string, neighborhoodId: string, q?: string) {
  await requireMembership(userId, neighborhoodId);
  const query = q?.trim().slice(0, 80);
  return db.recipe.findMany({
    where: {
      neighborhoodId,
      ...(query ? { title: { contains: query, mode: "insensitive" as const } } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: listSelect,
  });
}

export async function getRecipe(userId: string, neighborhoodId: string, recipeId: string) {
  const ctx = await requireMembership(userId, neighborhoodId);
  const recipe = await db.recipe.findFirst({
    where: { id: recipeId, neighborhoodId },
    select: {
      ...listSelect,
      description: true,
      ingredients: true,
      steps: true,
      authorId: true,
    },
  });
  if (!recipe) throw new NotFoundError("Recipe not found.");
  return {
    ...recipe,
    ingredients: recipe.ingredients as { name: string; quantity: string }[],
    steps: recipe.steps as string[],
    canEdit: recipe.authorId === userId || ctx.role === "ADMIN",
  };
}

export { toDisclosure } from "./disclosure";
