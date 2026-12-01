import type { AllergenCode, DietaryPreference } from "@/features/allergens/taxonomy";
import type { RecipeDisclosure } from "@/features/allergens/warnings";

/** Map a stored recipe row to the warning engine's input. Pure, client-safe. */
export function toDisclosure(r: {
  allergens: string[];
  allergenStatus: "DECLARED" | "UNKNOWN";
  crossContact: "NONE" | "MAY_CONTAIN" | "UNKNOWN";
  mayContain: string[];
  dietaryTags: string[];
}): RecipeDisclosure {
  return {
    allergens: r.allergens as AllergenCode[],
    allergenStatus: r.allergenStatus,
    crossContact: r.crossContact,
    mayContain: r.mayContain as AllergenCode[],
    dietaryTags: r.dietaryTags as DietaryPreference[],
  };
}
