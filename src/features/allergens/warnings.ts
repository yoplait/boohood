import {
  allergenLabel,
  preferenceLabel,
  type AllergenCode,
  type DietaryPreference,
} from "./taxonomy";

export type AllergenStatus = "DECLARED" | "UNKNOWN";
export type CrossContact = "NONE" | "MAY_CONTAIN" | "UNKNOWN";

export interface RecipeDisclosure {
  allergens: AllergenCode[];
  allergenStatus: AllergenStatus;
  crossContact: CrossContact;
  mayContain: AllergenCode[];
  /** Preferences the author states the recipe is suitable for. */
  dietaryTags: DietaryPreference[];
}

export interface DietaryProfileInput {
  allergies: AllergenCode[];
  intolerances: AllergenCode[];
  preferences: DietaryPreference[];
}

export type WarningLevel =
  | "CONFLICT"
  | "CAUTION"
  | "NO_DECLARED_CONFLICT"
  | "NO_PROFILE";

export interface Finding {
  code: string;
  text: string;
  /** For conflicts and cross-contact: which part of the viewer's profile matched. */
  kind?: "allergy" | "intolerance";
}

export interface WarningResult {
  level: WarningLevel;
  title: string;
  conflicts: Finding[];
  crossContact: Finding[];
  unknowns: Finding[];
  preferenceMismatches: Finding[];
}

export const SAFETY_DISCLAIMER =
  "BooHood does not certify food safety. Check ingredients and cross-contact with the person who prepared the food. No warning does not mean a dish is safe.";

/**
 * Compare a recipe disclosure with the viewer's profile.
 * Never returns a "safe" state: the best outcome is NO_DECLARED_CONFLICT.
 */
export function evaluateRecipe(
  recipe: RecipeDisclosure,
  profile: DietaryProfileInput | null,
): WarningResult {
  const unknowns: Finding[] = [];
  if (recipe.allergenStatus === "UNKNOWN") {
    unknowns.push({
      code: "ALLERGENS_UNKNOWN",
      text: "The cook has not confirmed the allergen list.",
    });
  }
  if (recipe.crossContact === "UNKNOWN") {
    unknowns.push({
      code: "CROSS_CONTACT_UNKNOWN",
      text: "Cross-contact in the kitchen has not been declared.",
    });
  }

  if (!profile || isEmptyProfile(profile)) {
    return {
      level: "NO_PROFILE",
      title: "Set up your Magic Shield to see personal warnings",
      conflicts: [],
      crossContact: [],
      unknowns,
      preferenceMismatches: [],
    };
  }

  const sensitive = new Map<AllergenCode, "allergy" | "intolerance">();
  for (const a of profile.intolerances) sensitive.set(a, "intolerance");
  // Allergies take precedence over intolerances for the same allergen.
  for (const a of profile.allergies) sensitive.set(a, "allergy");

  const conflicts: Finding[] = [];
  for (const a of unique(recipe.allergens)) {
    const kind = sensitive.get(a);
    if (kind) {
      conflicts.push({
        code: a,
        kind,
        text: `Contains ${allergenLabel(a)} (your ${kind}).`,
      });
    }
  }

  const crossContact: Finding[] = [];
  if (recipe.crossContact === "MAY_CONTAIN") {
    for (const a of unique(recipe.mayContain)) {
      const kind = sensitive.get(a);
      if (kind && !recipe.allergens.includes(a)) {
        crossContact.push({
          code: a,
          kind,
          text: `May contain traces of ${allergenLabel(a)} (your ${kind}).`,
        });
      }
    }
  }

  const preferenceMismatches: Finding[] = [];
  for (const p of unique(profile.preferences)) {
    if (!recipe.dietaryTags.includes(p)) {
      preferenceMismatches.push({
        code: p,
        text: `Not marked as ${preferenceLabel(p)} by the cook.`,
      });
    }
  }

  let level: WarningLevel;
  let title: string;
  if (conflicts.length > 0) {
    level = "CONFLICT";
    title = `Conflict: contains ${conflicts.map((c) => allergenLabel(c.code as AllergenCode)).join(", ")}`;
  } else if (
    crossContact.length > 0 ||
    unknowns.length > 0 ||
    preferenceMismatches.length > 0
  ) {
    level = "CAUTION";
    title = "Check with the cook before eating";
  } else {
    level = "NO_DECLARED_CONFLICT";
    title = "No declared conflict";
  }

  return { level, title, conflicts, crossContact, unknowns, preferenceMismatches };
}

function isEmptyProfile(p: DietaryProfileInput): boolean {
  return (
    p.allergies.length === 0 &&
    p.intolerances.length === 0 &&
    p.preferences.length === 0
  );
}

function unique<T>(xs: T[]): T[] {
  return [...new Set(xs)];
}
