import { z } from "zod";
import { ALLERGEN_CODES, PREFERENCE_CODES } from "@/features/allergens/taxonomy";
import { RECIPE_CATEGORIES } from "./categories";

export const RECIPE_EMOJIS = ["🎃", "👻", "🦇", "🕷️", "🧪", "🍪", "🧁", "🍬", "🎄", "🐣", "🍰", "🍂"] as const;

export const ingredientSchema = z.object({
  name: z.string().trim().min(1, "Name each ingredient").max(80),
  quantity: z.string().trim().max(40).default(""),
});

export const recipeInputSchema = z
  .object({
    title: z.string().trim().min(3, "Use at least 3 characters").max(80),
    description: z.string().trim().max(400).default(""),
    servings: z.coerce.number().int().min(1, "At least 1 serving").max(200),
    ingredients: z.array(ingredientSchema).min(1, "Add at least one ingredient").max(40),
    steps: z
      .array(z.string().trim().min(1).max(500))
      .min(1, "Add at least one step")
      .max(30),
    allergens: z.array(z.enum(ALLERGEN_CODES)).max(14).default([]),
    allergenStatus: z.enum(["DECLARED", "UNKNOWN"]),
    crossContact: z.enum(["NONE", "MAY_CONTAIN", "UNKNOWN"]),
    mayContain: z.array(z.enum(ALLERGEN_CODES)).max(14).default([]),
    dietaryTags: z.array(z.enum(PREFERENCE_CODES)).max(4).default([]),
    emoji: z.enum(RECIPE_EMOJIS).default("🎃"),
    category: z.enum(RECIPE_CATEGORIES).default("SWEET"),
  })
  .transform((r) => ({
    ...r,
    allergens: [...new Set(r.allergens)],
    // "May contain" only applies when the cook selected MAY_CONTAIN.
    mayContain:
      r.crossContact === "MAY_CONTAIN"
        ? [...new Set(r.mayContain)].filter((a) => !r.allergens.includes(a))
        : [],
    dietaryTags: [...new Set(r.dietaryTags)],
  }));

export type RecipeInput = z.output<typeof recipeInputSchema>;

/** Parse the recipe form (multi-line textareas and checkbox groups). */
export function recipeFromFormData(fd: FormData): unknown {
  const lines = (key: string) =>
    String(fd.get(key) ?? "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
  const ingredients = lines("ingredients").map((line) => {
    // "200 g | flour" or "flour" or "2 cups flour" (quantity before a pipe)
    const [a, b] = line.split("|").map((s) => s.trim());
    return b !== undefined ? { quantity: a, name: b } : { quantity: "", name: a };
  });
  return {
    title: fd.get("title"),
    description: fd.get("description") ?? "",
    servings: fd.get("servings"),
    ingredients,
    steps: lines("steps"),
    allergens: fd.getAll("allergens"),
    allergenStatus: fd.get("allergenStatus"),
    crossContact: fd.get("crossContact"),
    mayContain: fd.getAll("mayContain"),
    dietaryTags: fd.getAll("dietaryTags"),
    emoji: fd.get("emoji") ?? undefined,
    category: fd.get("category") ?? undefined,
  };
}
