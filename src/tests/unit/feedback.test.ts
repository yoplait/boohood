/**
 * Suggestion box input rules and Spanish error messages.
 */
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { feedbackAdmins, feedbackSchema, safeFeedbackPath } from "@/features/feedback/schemas";
import { KNOWN_ERRORS, translateError } from "@/i18n";

const base = { kind: "IDEA", message: "Please add recipe photos", email: "", website: "", locale: "es" };

describe("feedbackSchema", () => {
  it("accepts a normal suggestion and treats an empty email as none", () => {
    const r = feedbackSchema.parse(base);
    expect(r.email).toBeUndefined();
    expect(r.kind).toBe("IDEA");
    expect(r.locale).toBe("es");
  });

  it("rejects messages that are too short or too long", () => {
    expect(feedbackSchema.safeParse({ ...base, message: "  ok  " }).success).toBe(false);
    expect(feedbackSchema.safeParse({ ...base, message: "x".repeat(2001) }).success).toBe(false);
    expect(feedbackSchema.safeParse({ ...base, message: "x".repeat(2000) }).success).toBe(true);
  });

  it("rejects an invalid reply email and normalizes a valid one", () => {
    expect(feedbackSchema.safeParse({ ...base, email: "not-an-email" }).success).toBe(false);
    expect(feedbackSchema.parse({ ...base, email: " Ana@Example.COM " }).email).toBe("ana@example.com");
  });

  it("fails when the honeypot is filled", () => {
    const r = feedbackSchema.safeParse({ ...base, website: "http://spam.example" });
    expect(r.success).toBe(false);
  });

  it("falls back to safe defaults for unknown kind or locale", () => {
    const r = feedbackSchema.parse({ ...base, kind: "HACK", locale: "fr" });
    expect(r.kind).toBe("IDEA");
    expect(r.locale).toBe("en");
  });
});

describe("safeFeedbackPath", () => {
  it("keeps only the path and never an invitation token", () => {
    expect(safeFeedbackPath("https://boohood.faresoft.tech/n/abc/recipes?q=x#y")).toBe("/n/abc/recipes");
    expect(safeFeedbackPath("https://boohood.faresoft.tech/join/SECRET_TOKEN_123")).toBe("/join/[token]");
    expect(safeFeedbackPath("")).toBeUndefined();
    expect(safeFeedbackPath(42)).toBeUndefined();
  });

  it("never returns a token for any join link", () => {
    fc.assert(
      fc.property(fc.stringMatching(/^[A-Za-z0-9_-]{1,60}$/), (tok) => {
        expect(safeFeedbackPath(`https://x.test/join/${tok}`)).toBe("/join/[token]");
      }),
    );
  });
});

describe("feedbackAdmins", () => {
  it("parses a comma-separated list and is empty by default", () => {
    expect(feedbackAdmins(" Owner@Example.com, , b@x.test ")).toEqual(["owner@example.com", "b@x.test"]);
    expect(feedbackAdmins(undefined)).toEqual([]);
    expect(feedbackAdmins("")).toEqual([]);
  });
});

describe("translateError", () => {
  it("translates every known server message to Spanish and keeps English as is", () => {
    for (const m of KNOWN_ERRORS) {
      expect(translateError(m, "en")).toBe(m);
      const es = translateError(m, "es");
      expect(es).toBeTruthy();
      expect(es).not.toBe(m);
    }
  });

  it("shows unknown messages unchanged instead of hiding them", () => {
    expect(translateError("Something new", "es")).toBe("Something new");
    expect(translateError(undefined, "es")).toBeUndefined();
  });

  it("covers every custom message in the validation schemas", async () => {
    const { readFileSync } = await import("node:fs");
    const files = [
      "features/auth/schemas.ts",
      "features/auth/accounts.ts",
      "features/neighborhoods/service.ts",
      "features/allergens/actions.ts",
      "features/recipes/schemas.ts",
      "features/recipes/service.ts",
      "features/feedback/schemas.ts",
    ];
    const found = new Set<string>();
    for (const f of files) {
      const src = readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
      for (const m of src.matchAll(/(?:min|max|email|Error|error:)\(?\s*(?:\d+,\s*)?"([A-Z][^"]{4,})"/g)) found.add(m[1]);
    }
    expect(found.size).toBeGreaterThan(10);
    for (const m of found) expect(KNOWN_ERRORS, m).toContain(m);
  });
});
