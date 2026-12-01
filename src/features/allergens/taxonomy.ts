/**
 * The 14 major food allergens defined in EU Regulation No 1169/2011, Annex II.
 * Codes are stable identifiers stored in the database. Labels are UI copy.
 */
export const EU_ALLERGENS = [
  { code: "GLUTEN", label: "Cereals containing gluten", short: "Gluten" },
  { code: "CRUSTACEANS", label: "Crustaceans", short: "Crustaceans" },
  { code: "EGGS", label: "Eggs", short: "Eggs" },
  { code: "FISH", label: "Fish", short: "Fish" },
  { code: "PEANUTS", label: "Peanuts", short: "Peanuts" },
  { code: "SOYBEANS", label: "Soybeans", short: "Soy" },
  { code: "MILK", label: "Milk (including lactose)", short: "Milk" },
  { code: "TREE_NUTS", label: "Tree nuts", short: "Tree nuts" },
  { code: "CELERY", label: "Celery", short: "Celery" },
  { code: "MUSTARD", label: "Mustard", short: "Mustard" },
  { code: "SESAME", label: "Sesame seeds", short: "Sesame" },
  { code: "SULPHITES", label: "Sulphur dioxide and sulphites", short: "Sulphites" },
  { code: "LUPIN", label: "Lupin", short: "Lupin" },
  { code: "MOLLUSCS", label: "Molluscs", short: "Molluscs" },
] as const;

export type AllergenCode = (typeof EU_ALLERGENS)[number]["code"];

export const ALLERGEN_CODES = EU_ALLERGENS.map((a) => a.code) as [
  AllergenCode,
  ...AllergenCode[],
];

const byCode = new Map<string, (typeof EU_ALLERGENS)[number]>(
  EU_ALLERGENS.map((a) => [a.code, a]),
);

export function allergenLabel(code: AllergenCode): string {
  return byCode.get(code)?.short ?? code;
}

/** Dietary preferences are lifestyle choices, not medical restrictions. */
export const DIETARY_PREFERENCES = [
  { code: "VEGETARIAN", label: "Vegetarian" },
  { code: "VEGAN", label: "Vegan" },
  { code: "HALAL", label: "Halal" },
  { code: "KOSHER", label: "Kosher" },
] as const;

export type DietaryPreference = (typeof DIETARY_PREFERENCES)[number]["code"];

export const PREFERENCE_CODES = DIETARY_PREFERENCES.map((p) => p.code) as [
  DietaryPreference,
  ...DietaryPreference[],
];

export function preferenceLabel(code: DietaryPreference): string {
  return DIETARY_PREFERENCES.find((p) => p.code === code)?.label ?? code;
}
