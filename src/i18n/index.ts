import { en, type Messages } from "./en";
import { es } from "./es";
import type { Locale } from "./locale";
import type { AllergenCode, DietaryPreference } from "@/features/allergens/taxonomy";
import { allergenLabel, preferenceLabel } from "@/features/allergens/taxonomy";
import type { WarningResult } from "@/features/allergens/warnings";
import type { RecipeCategory } from "@/features/recipes/categories";
import { getTheme } from "@/theme/themes";

export type { Messages };
export * from "./locale";

const DICTS: Record<Locale, Messages> = { en, es };

export function messages(locale: Locale): Messages {
  return DICTS[locale];
}

const ALLERGENS_ES: Record<AllergenCode, string> = {
  GLUTEN: "Gluten",
  CRUSTACEANS: "Crustáceos",
  EGGS: "Huevos",
  FISH: "Pescado",
  PEANUTS: "Cacahuetes",
  SOYBEANS: "Soja",
  MILK: "Leche",
  TREE_NUTS: "Frutos secos",
  CELERY: "Apio",
  MUSTARD: "Mostaza",
  SESAME: "Sésamo",
  SULPHITES: "Sulfitos",
  LUPIN: "Altramuces",
  MOLLUSCS: "Moluscos",
};

const PREFERENCES_ES: Record<DietaryPreference, string> = {
  VEGETARIAN: "Vegetariana",
  VEGAN: "Vegana",
  HALAL: "Halal",
  KOSHER: "Kosher",
};

export function allergenName(code: AllergenCode, locale: Locale): string {
  return locale === "es" ? (ALLERGENS_ES[code] ?? code) : allergenLabel(code);
}

export function preferenceName(code: DietaryPreference, locale: Locale): string {
  return locale === "es" ? (PREFERENCES_ES[code] ?? code) : preferenceLabel(code);
}

/** Spanish for the server's validation and error messages, keyed by the English text. */
const ERRORS_ES: Record<string, string> = {
  "Enter a display name": "Escribe tu nombre",
  "Enter a valid email": "Escribe un correo electrónico válido",
  "Use at least 8 characters": "Usa al menos 8 caracteres",
  "Use at most 200 characters": "Usa como máximo 200 caracteres",
  "Enter your password": "Escribe tu contraseña",
  "An account with this email already exists.": "Ya existe una cuenta con este correo.",
  "Email or password is incorrect.": "El correo o la contraseña no son correctos.",
  "Use at least 3 characters": "Usa al menos 3 caracteres",
  "Only neighborhood admins can do this.": "Solo quien administra el barrio puede hacer esto.",
  "Some selections were not recognized. Please try again.": "No hemos reconocido algunas opciones. Vuelve a intentarlo.",
  "Name each ingredient": "Pon nombre a cada ingrediente",
  "At least 1 serving": "Al menos 1 ración",
  "Add at least one ingredient": "Añade al menos un ingrediente",
  "Add at least one step": "Añade al menos un paso",
  "Recipe not found.": "No encontramos la receta.",
  "Only the author or an admin can edit this recipe.": "Solo quien la publicó o quien administra el barrio puede editar esta receta.",
  "You do not have access to this neighborhood.": "No tienes acceso a este barrio.",
  "Write at least 5 characters": "Escribe al menos 5 caracteres",
  "Use at most 2000 characters": "Usa como máximo 2000 caracteres",
};

/** Translate a server message; unknown messages are shown as they are. */
export function translateError(message: string | undefined, locale: Locale): string | undefined {
  if (!message || locale === "en") return message;
  return ERRORS_ES[message] ?? message;
}

export const KNOWN_ERRORS = Object.keys(ERRORS_ES);

/** Spanish wording for each seasonal theme. Brand names (BooHood, HollyHood…) stay as they are. */
const THEME_ES: Record<string, { season: string; tagline: string; menuTitle: string; pass: string; cookbook: string; categories: Record<RecipeCategory, string> }> = {
  halloween: { season: "Halloween", tagline: "Tu barrio. Tu magia.", menuTitle: "El menú mágico de esta noche", pass: "Pase Fantasma", cookbook: "El recetario de la bruja", categories: { SWEET: "Dulces terroríficos", SAVORY: "Bocados encantados", DRINK: "Pociones", BAKED: "Horneados del caldero", MAIN: "El festín de la noche" } },
  christmas: { season: "Navidad", tagline: "Cocinas calentitas, ventanas encendidas.", menuTitle: "El menú festivo de esta noche", pass: "Pase Navideño", cookbook: "El recetario navideño", categories: { SWEET: "Dulces navideños", SAVORY: "Picoteo de fiesta", DRINK: "Bebidas calientes", BAKED: "Horneados de Navidad", MAIN: "Banquete navideño" } },
  easter: { season: "Pascua", tagline: "Comparte lo que florece en tu cocina.", menuTitle: "La cesta de primavera de hoy", pass: "Pase de Pascua", cookbook: "La cesta de recetas", categories: { SWEET: "Dulces de primavera", SAVORY: "Bocados de picnic", DRINK: "Bebidas del jardín", BAKED: "Horneados de Pascua", MAIN: "Brunch familiar" } },
  summer: { season: "Fiestas de verano", tagline: "Tu calle. Tu fiesta.", menuTitle: "El banquete callejero de esta noche", pass: "Pase de Fiesta", cookbook: "El libro del banquete", categories: { SWEET: "Dulces de verano", SAVORY: "Tapas", DRINK: "Bebidas frescas", BAKED: "Horneados de fiesta", MAIN: "Barbacoa" } },
  valentine: { season: "San Valentín", tagline: "Cocina algo para alguien a quien quieres.", menuTitle: "El menú de enamorados de esta noche", pass: "Pase del Amor", cookbook: "El recetario de enamorados", categories: { SWEET: "Bombones", SAVORY: "Platos para compartir", DRINK: "Bebidas rosas", BAKED: "Horneados con corazón", MAIN: "Cena para dos" } },
  carnival: { season: "Carnaval", tagline: "Máscaras puestas, hornos encendidos.", menuTitle: "El menú del desfile de esta noche", pass: "Pase de Carnaval", cookbook: "El recetario de Carnaval", categories: { SWEET: "Dulces de Carnaval", SAVORY: "Aperitivos callejeros", DRINK: "Bebidas del desfile", BAKED: "Fritos y horneados", MAIN: "Festín del desfile" } },
  harvest: { season: "Cosecha de otoño", tagline: "Producto local, mesas compartidas.", menuTitle: "El menú del mercado de hoy", pass: "Pase de la Cosecha", cookbook: "El recetario de la cosecha", categories: { SWEET: "Dulces del huerto", SAVORY: "Bocados del mercado", DRINK: "Sidra y bebidas calientes", BAKED: "Horneados de cosecha", MAIN: "Guisos tradicionales" } },
  birthday: { season: "Cumpleaños", tagline: "Cada cumpleaños es una fiesta de barrio.", menuTitle: "El menú de fiesta de hoy", pass: "Pase de Cumpleaños", cookbook: "El recetario de fiesta", categories: { SWEET: "Dulces de fiesta", SAVORY: "Picoteo de fiesta", DRINK: "Bebidas de fiesta", BAKED: "Tartas de cumpleaños", MAIN: "Platos de fiesta" } },
};

/** Theme wording in the active language; visuals and data are unchanged. */
export function themeText(themeId: string | null | undefined, locale: Locale) {
  const t = getTheme(themeId);
  const es = THEME_ES[t.id];
  if (locale === "es" && es) return { ...t, season: es.season, categories: es.categories, copy: { ...t.copy, tagline: es.tagline, menuTitle: es.menuTitle, pass: es.pass, cookbook: es.cookbook } };
  return t;
}

/**
 * Rebuild the warning texts in the active language from the engine's codes.
 * The level never changes, so a translation can never turn a warning into "safe".
 */
export function localizeWarning(r: WarningResult, locale: Locale): WarningResult {
  const t = messages(locale).shield;
  const name = (c: string) => allergenName(c as AllergenCode, locale);
  const kind = (k: "allergy" | "intolerance" | undefined) => t.kind[k ?? "allergy"];
  return {
    level: r.level,
    title: r.level === "CONFLICT" ? t.title.CONFLICT(r.conflicts.map((c) => name(c.code)).join(", ")) : t.title[r.level],
    conflicts: r.conflicts.map((f) => ({ ...f, text: t.contains(name(f.code), kind(f.kind)) })),
    crossContact: r.crossContact.map((f) => ({ ...f, text: t.traces(name(f.code), kind(f.kind)) })),
    unknowns: r.unknowns.map((f) => ({ ...f, text: t.unknown[f.code] ?? f.text })),
    preferenceMismatches: r.preferenceMismatches.map((f) => ({ ...f, text: t.notMarked(preferenceName(f.code as DietaryPreference, locale)) })),
  };
}
