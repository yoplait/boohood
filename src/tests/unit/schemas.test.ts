/**
 * Input validation and tokens. Requirements 2.1, 3.1, 4.2.
 */
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { ALLERGEN_CODES } from "@/features/allergens/taxonomy";
import { recipeInputSchema, recipeFromFormData } from "@/features/recipes/schemas";
import { nextPathSchema } from "@/features/auth/schemas";
import { generateToken, hashToken } from "@/server/tokens";

const valid = {
  title: "Ghostly cupcakes",
  servings: 12,
  ingredients: [{ name: "Flour", quantity: "200 g" }],
  steps: ["Mix", "Bake"],
  allergenStatus: "DECLARED",
  crossContact: "MAY_CONTAIN",
};

describe("recipe schema", () => {
  it("never lists an allergen both as contained and as may-contain (property)", () => {
    const set = fc.uniqueArray(fc.constantFrom(...ALLERGEN_CODES));
    fc.assert(
      fc.property(set, set, (allergens, mayContain) => {
        const r = recipeInputSchema.parse({ ...valid, allergens, mayContain });
        for (const a of r.mayContain) expect(r.allergens).not.toContain(a);
      }),
    );
  });

  it("drops may-contain entries unless cross-contact is MAY_CONTAIN", () => {
    const r = recipeInputSchema.parse({ ...valid, crossContact: "NONE", mayContain: ["MILK"] });
    expect(r.mayContain).toEqual([]);
  });

  it("rejects unknown allergen codes and out-of-range servings", () => {
    expect(recipeInputSchema.safeParse({ ...valid, allergens: ["POISON"] }).success).toBe(false);
    expect(recipeInputSchema.safeParse({ ...valid, servings: 0 }).success).toBe(false);
    expect(recipeInputSchema.safeParse({ ...valid, ingredients: [] }).success).toBe(false);
  });

  it("parses the form textarea format", () => {
    const fd = new FormData();
    fd.set("title", "Witch's potion");
    fd.set("servings", "8");
    fd.set("ingredients", "1 l | pumpkin juice\ncinnamon\n");
    fd.set("steps", "Stir\nServe");
    fd.set("allergenStatus", "DECLARED");
    fd.set("crossContact", "NONE");
    const r = recipeInputSchema.parse(recipeFromFormData(fd));
    expect(r.ingredients).toEqual([
      { quantity: "1 l", name: "pumpkin juice" },
      { quantity: "", name: "cinnamon" },
    ]);
    expect(r.servings).toBe(8);
  });
});

describe("redirect target", () => {
  it("only allows same-site relative paths (property)", () => {
    fc.assert(
      fc.property(fc.string(), (s) => {
        const out = nextPathSchema.parse(s);
        expect(out.startsWith("/")).toBe(true);
        expect(out.startsWith("//")).toBe(false);
        expect(out).not.toMatch(/^\/\\|:/);
      }),
    );
    expect(nextPathSchema.parse("https://evil.example")).toBe("/");
    expect(nextPathSchema.parse("//evil.example")).toBe("/");
    expect(nextPathSchema.parse("/join/abc")).toBe("/join/abc");
  });
});

describe("tokens", () => {
  it("generates URL-safe, unique 256-bit tokens", () => {
    const tokens = new Set(Array.from({ length: 500 }, generateToken));
    expect(tokens.size).toBe(500);
    for (const t of tokens) expect(t).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it("hashes deterministically and never returns the raw token", () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), (t) => {
        expect(hashToken(t)).toBe(hashToken(t));
        expect(hashToken(t)).toMatch(/^[0-9a-f]{64}$/);
        expect(hashToken(t)).not.toBe(t);
      }),
    );
  });
});
