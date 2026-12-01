/**
 * Allergen warning engine. Requirements 4.1, 4.3, 4.4.
 * Property-based tests (fast-check) cover the deterministic matching rules.
 */
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { ALLERGEN_CODES, PREFERENCE_CODES, type AllergenCode } from "@/features/allergens/taxonomy";
import {
  evaluateRecipe,
  type DietaryProfileInput,
  type RecipeDisclosure,
  type WarningLevel,
} from "@/features/allergens/warnings";

const allergen = fc.constantFrom(...ALLERGEN_CODES);
const allergenSet = fc.uniqueArray(allergen, { maxLength: 14 });
const preferenceSet = fc.uniqueArray(fc.constantFrom(...PREFERENCE_CODES), { maxLength: 4 });

const disclosure: fc.Arbitrary<RecipeDisclosure> = fc.record({
  allergens: allergenSet,
  allergenStatus: fc.constantFrom("DECLARED" as const, "UNKNOWN" as const),
  crossContact: fc.constantFrom("NONE" as const, "MAY_CONTAIN" as const, "UNKNOWN" as const),
  mayContain: allergenSet,
  dietaryTags: preferenceSet,
});

const profile: fc.Arbitrary<DietaryProfileInput> = fc.record({
  allergies: allergenSet,
  intolerances: allergenSet,
  preferences: preferenceSet,
});

const SEVERITY: Record<WarningLevel, number> = {
  NO_PROFILE: -1,
  NO_DECLARED_CONFLICT: 0,
  CAUTION: 1,
  CONFLICT: 2,
};

const isEmpty = (p: DietaryProfileInput) =>
  !p.allergies.length && !p.intolerances.length && !p.preferences.length;

describe("evaluateRecipe — examples from the Magic Shield mockup", () => {
  const glutenAndNuts: DietaryProfileInput = { allergies: ["GLUTEN"], intolerances: ["TREE_NUTS"], preferences: [] };
  const base: Omit<RecipeDisclosure, "allergens"> = {
    allergenStatus: "DECLARED",
    crossContact: "NONE",
    mayContain: [],
    dietaryTags: [],
  };

  it("flags Monster cookies (gluten, tree nuts, eggs) as a conflict", () => {
    const r = evaluateRecipe({ ...base, allergens: ["GLUTEN", "TREE_NUTS", "EGGS"] }, glutenAndNuts);
    expect(r.level).toBe("CONFLICT");
    expect(r.conflicts.map((c) => c.code).sort()).toEqual(["GLUTEN", "TREE_NUTS"]);
    expect(r.conflicts[0].text).toMatch(/your allergy|your intolerance/);
  });

  it("reports meringue ghosts (eggs) as no declared conflict, never as safe", () => {
    const r = evaluateRecipe({ ...base, allergens: ["EGGS"] }, glutenAndNuts);
    expect(r.level).toBe("NO_DECLARED_CONFLICT");
    expect(r.title).not.toMatch(/safe/i);
  });

  it("asks to check with the cook when cross-contact is possible", () => {
    const r = evaluateRecipe({ ...base, allergens: [], crossContact: "MAY_CONTAIN", mayContain: ["TREE_NUTS"] }, glutenAndNuts);
    expect(r.level).toBe("CAUTION");
    expect(r.crossContact[0].text).toContain("Tree nuts");
  });

  it("asks to check with the cook when the allergen list is not confirmed", () => {
    const r = evaluateRecipe({ ...base, allergens: [], allergenStatus: "UNKNOWN" }, glutenAndNuts);
    expect(r.level).toBe("CAUTION");
    expect(r.unknowns.map((u) => u.code)).toContain("ALLERGENS_UNKNOWN");
  });

  it("invites viewers without a profile to set one up", () => {
    expect(evaluateRecipe({ ...base, allergens: ["MILK"] }, null).level).toBe("NO_PROFILE");
  });
});

describe("evaluateRecipe — properties", () => {
  it("never produces a state outside the four documented levels, and never says 'safe'", () => {
    fc.assert(
      fc.property(disclosure, fc.option(profile, { nil: null }), (d, p) => {
        const r = evaluateRecipe(d, p);
        expect(Object.keys(SEVERITY)).toContain(r.level);
        expect(r.title.toLowerCase()).not.toContain("safe");
      }),
    );
  });

  it("returns CONFLICT exactly when a declared allergen is an allergy or intolerance", () => {
    fc.assert(
      fc.property(disclosure, profile, (d, p) => {
        fc.pre(!isEmpty(p));
        const sensitive = new Set<AllergenCode>([...p.allergies, ...p.intolerances]);
        const expected = d.allergens.some((a) => sensitive.has(a));
        expect(evaluateRecipe(d, p).level === "CONFLICT").toBe(expected);
      }),
    );
  });

  it("never reports NO_DECLARED_CONFLICT when allergens or cross-contact are unknown", () => {
    fc.assert(
      fc.property(disclosure, profile, (d, p) => {
        fc.pre(d.allergenStatus === "UNKNOWN" || d.crossContact === "UNKNOWN");
        expect(evaluateRecipe(d, p).level).not.toBe("NO_DECLARED_CONFLICT");
      }),
    );
  });

  it("is deterministic and independent of list order", () => {
    fc.assert(
      fc.property(disclosure, profile, (d, p) => {
        const reversed: RecipeDisclosure = { ...d, allergens: [...d.allergens].reverse(), mayContain: [...d.mayContain].reverse() };
        const a = evaluateRecipe(d, p);
        const b = evaluateRecipe(reversed, { ...p, allergies: [...p.allergies].reverse() });
        expect(b.level).toBe(a.level);
        expect(new Set(b.conflicts.map((c) => c.code))).toEqual(new Set(a.conflicts.map((c) => c.code)));
      }),
    );
  });

  it("never lowers the warning when the viewer adds an allergy", () => {
    fc.assert(
      fc.property(disclosure, profile, allergen, (d, p, extra) => {
        fc.pre(!isEmpty(p));
        const before = evaluateRecipe(d, p);
        const after = evaluateRecipe(d, { ...p, allergies: [...new Set([...p.allergies, extra])] });
        expect(SEVERITY[after.level]).toBeGreaterThanOrEqual(SEVERITY[before.level]);
      }),
    );
  });

  it("reports each matching allergen once, even if listed as both allergy and intolerance", () => {
    fc.assert(
      fc.property(disclosure, allergenSet, (d, both) => {
        fc.pre(both.length > 0);
        const r = evaluateRecipe(d, { allergies: both, intolerances: both, preferences: [] });
        const codes = r.conflicts.map((c) => c.code);
        expect(new Set(codes).size).toBe(codes.length);
        for (const c of r.conflicts) expect(c.text).toContain("your allergy");
      }),
    );
  });
});
