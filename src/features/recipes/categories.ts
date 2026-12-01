/**
 * Neutral recipe categories stored in the database. Each seasonal theme gives
 * them its own label (src/theme/themes.ts), so switching seasons relabels
 * recipes without touching data.
 */
export const RECIPE_CATEGORIES = ["SWEET", "SAVORY", "DRINK", "BAKED", "MAIN"] as const;

export type RecipeCategory = (typeof RECIPE_CATEGORIES)[number];
