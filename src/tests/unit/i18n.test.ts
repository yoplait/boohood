/**
 * UI languages (English and Spanish). The translation layer must never weaken an allergen warning:
 * levels stay the same, no text claims a dish is safe, and the disclaimer is always present.
 */
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { ALLERGEN_CODES, PREFERENCE_CODES } from "@/features/allergens/taxonomy";
import {
  evaluateRecipe,
  SAFETY_DISCLAIMER,
  type DietaryProfileInput,
  type RecipeDisclosure,
} from "@/features/allergens/warnings";
import { RECIPE_CATEGORIES } from "@/features/recipes/categories";
import { THEME_IDS } from "@/theme/themes";
import {
  allergenName,
  DEFAULT_LOCALE,
  LOCALES,
  localizeWarning,
  messages,
  preferenceName,
  resolveLocale,
  themeText,
} from "@/i18n";
import { en } from "@/i18n/en";
import { es } from "@/i18n/es";

const allergenSet = fc.uniqueArray(fc.constantFrom(...ALLERGEN_CODES), { maxLength: 14 });
const preferenceSet = fc.uniqueArray(fc.constantFrom(...PREFERENCE_CODES), { maxLength: 4 });
const disclosure: fc.Arbitrary<RecipeDisclosure> = fc.record({
  allergens: allergenSet,
  allergenStatus: fc.constantFrom("DECLARED" as const, "UNKNOWN" as const),
  crossContact: fc.constantFrom("NONE" as const, "MAY_CONTAIN" as const, "UNKNOWN" as const),
  mayContain: allergenSet,
  dietaryTags: preferenceSet,
});
const profile: fc.Arbitrary<DietaryProfileInput | null> = fc.option(
  fc.record({ allergies: allergenSet, intolerances: allergenSet, preferences: preferenceSet }),
);

/** Every key path of a dictionary, with functions treated as leaves. */
function keyPaths(o: unknown, prefix = ""): string[] {
  if (o === null || typeof o !== "object" || Array.isArray(o)) return [prefix];
  return Object.entries(o as Record<string, unknown>).flatMap(([k, v]) => keyPaths(v, prefix ? `${prefix}.${k}` : k));
}

describe("dictionaries", () => {
  it("Spanish has exactly the same keys as English", () => {
    expect(keyPaths(es).sort()).toEqual(keyPaths(en).sort());
  });

  it("Spanish strings are filled in and differ from English where it matters", () => {
    expect(es.landing.tagline).not.toBe(en.landing.tagline);
    expect(es.shield.disclaimer).not.toBe(en.shield.disclaimer);
    for (const p of keyPaths(es)) {
      const v = p.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], es);
      if (typeof v === "string") expect(v.trim(), p).not.toBe("");
    }
  });

  it("the English disclaimer is the engine's disclaimer, word for word", () => {
    expect(en.shield.disclaimer).toBe(SAFETY_DISCLAIMER);
  });

  it("names every allergen, preference and theme category in both languages", () => {
    for (const l of LOCALES) {
      for (const a of ALLERGEN_CODES) expect(allergenName(a, l)).not.toBe(a);
      for (const p of PREFERENCE_CODES) expect(preferenceName(p, l)).toBeTruthy();
      for (const id of THEME_IDS) {
        const t = themeText(id, l);
        for (const c of RECIPE_CATEGORIES) expect(t.categories[c]).toBeTruthy();
      }
    }
    expect(allergenName("MILK", "es")).toBe("Leche");
    expect(themeText("halloween", "es").copy.tagline).toBe("Tu barrio. Tu magia.");
    expect(themeText("halloween", "en").brand).toBe(themeText("halloween", "es").brand);
  });
});

describe("resolveLocale", () => {
  it("defaults to English", () => {
    expect(DEFAULT_LOCALE).toBe("en");
    expect(resolveLocale(undefined, undefined)).toBe("en");
    expect(resolveLocale(undefined, "fr-FR,de;q=0.8")).toBe("en");
  });

  it("uses Accept-Language when there is no choice yet", () => {
    expect(resolveLocale(undefined, "es-ES,es;q=0.9,en;q=0.8")).toBe("es");
    expect(resolveLocale(undefined, "en-US,es;q=0.5")).toBe("en");
    expect(resolveLocale(undefined, "fr;q=0.9,es;q=0.8")).toBe("es");
    expect(resolveLocale(undefined, "es;q=0")).toBe("en");
  });

  it("an explicit cookie choice wins; unknown cookie values are ignored", () => {
    expect(resolveLocale("en", "es-ES")).toBe("en");
    expect(resolveLocale("es", "en-US")).toBe("es");
    expect(resolveLocale("de", "es-ES")).toBe("es");
  });

  it("always returns a supported language for any input", () => {
    fc.assert(
      fc.property(fc.option(fc.string()), fc.option(fc.string()), (c, h) => {
        expect(LOCALES).toContain(resolveLocale(c, h));
      }),
    );
  });
});

describe("localizeWarning", () => {
  const forbidden = /\bsafe\b|\bsegur[oa]s?\b/i;

  it("keeps the level and every finding, in both languages", () => {
    fc.assert(
      fc.property(disclosure, profile, fc.constantFrom(...LOCALES), (d, p, l) => {
        const base = evaluateRecipe(d, p);
        const out = localizeWarning(base, l);
        expect(out.level).toBe(base.level);
        expect(out.conflicts.map((f) => f.code)).toEqual(base.conflicts.map((f) => f.code));
        expect(out.crossContact.map((f) => f.code)).toEqual(base.crossContact.map((f) => f.code));
        expect(out.unknowns.map((f) => f.code)).toEqual(base.unknowns.map((f) => f.code));
        expect(out.preferenceMismatches.map((f) => f.code)).toEqual(base.preferenceMismatches.map((f) => f.code));
      }),
    );
  });

  it("never tells anyone a dish is safe", () => {
    fc.assert(
      fc.property(disclosure, profile, fc.constantFrom(...LOCALES), (d, p, l) => {
        const out = localizeWarning(evaluateRecipe(d, p), l);
        const texts = [out.title, ...[...out.conflicts, ...out.crossContact, ...out.unknowns, ...out.preferenceMismatches].map((f) => f.text)];
        for (const t of texts) {
          expect(t).toBeTruthy();
          expect(t).not.toMatch(forbidden);
        }
      }),
    );
  });

  it("English output matches the engine's own text", () => {
    fc.assert(
      fc.property(disclosure, profile, (d, p) => {
        const base = evaluateRecipe(d, p);
        expect(localizeWarning(base, "en")).toEqual(base);
      }),
    );
  });

  it("names the allergen and the profile kind in Spanish", () => {
    const r = localizeWarning(
      evaluateRecipe(
        { allergens: ["MILK"], allergenStatus: "DECLARED", crossContact: "NONE", mayContain: [], dietaryTags: [] },
        { allergies: [], intolerances: ["MILK"], preferences: [] },
      ),
      "es",
    );
    expect(r.level).toBe("CONFLICT");
    expect(r.title).toContain("Leche");
    expect(r.conflicts[0].text).toContain("Leche");
    expect(r.conflicts[0].text).toContain(messages("es").shield.kind.intolerance);
  });

  it("an unknown disclosure stays a caution in Spanish", () => {
    const r = localizeWarning(
      evaluateRecipe(
        { allergens: [], allergenStatus: "UNKNOWN", crossContact: "UNKNOWN", mayContain: [], dietaryTags: [] },
        { allergies: ["PEANUTS"], intolerances: [], preferences: [] },
      ),
      "es",
    );
    expect(r.level).toBe("CAUTION");
    expect(r.unknowns.length).toBe(2);
    for (const u of r.unknowns) expect(u.text).not.toBe("");
  });
});
