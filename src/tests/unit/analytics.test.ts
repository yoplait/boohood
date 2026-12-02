/** Analytics never receives invitation tokens. */
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { redactUrl } from "@/components/SiteAnalytics";

describe("analytics URL redaction", () => {
  it("removes the token from invitation URLs (property)", () => {
    fc.assert(
      fc.property(fc.stringMatching(/^[A-Za-z0-9_-]{8,64}$/), fc.constantFrom("", "?x=1", "#top"), (token, tail) => {
        const out = redactUrl(`https://boohood.faresoft.tech/join/${token}${tail}`);
        expect(out).toBe(`https://boohood.faresoft.tech/join/[token]${tail}`);
        expect(out).not.toContain(token);
      }),
    );
  });

  it("leaves other URLs unchanged", () => {
    for (const u of ["https://boohood.faresoft.tech/", "https://boohood.faresoft.tech/n/abc/recipes", "https://boohood.faresoft.tech/privacy"]) {
      expect(redactUrl(u)).toBe(u);
    }
  });
});
