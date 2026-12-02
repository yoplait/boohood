/** Linking Google identities to BooHood users, against PostgreSQL. */
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { linkOrCreateGoogleUser, verifyCredentials } from "@/features/auth/accounts";
import { makeUser } from "./helpers";

const identity = (over: Partial<{ sub: string; email: string; emailVerified: boolean; name: string }> = {}) => ({
  sub: `g-${randomUUID()}`,
  email: `g-${randomUUID().slice(0, 8)}@test.boohood.local`,
  emailVerified: true,
  name: "Google Neighbor",
  ...over,
});

describe("linkOrCreateGoogleUser", () => {
  it("creates a passwordless user and stores only the Google id", async () => {
    const id = identity();
    const r = await linkOrCreateGoogleUser(id);
    expect(r).toMatchObject({ ok: true, created: true });
    const user = await db.user.findUniqueOrThrow({ where: { email: id.email }, include: { accounts: true } });
    expect(user.passwordHash).toBeNull();
    expect(user.accounts).toHaveLength(1);
    expect(user.accounts[0]).toMatchObject({ provider: "google", providerAccountId: id.sub });
    // A Google-only user cannot sign in with an empty or guessed password.
    expect((await verifyCredentials(id.email, "")).ok).toBe(false);
  });

  it("links a verified Google email to the existing account instead of duplicating it", async () => {
    const existing = await makeUser("Existing");
    const r = await linkOrCreateGoogleUser(identity({ email: existing.email }));
    expect(r).toEqual({ ok: true, userId: existing.id, created: false });
    expect(await db.user.count({ where: { email: existing.email } })).toBe(1);
  });

  it("refuses unverified emails, so an account cannot be taken over by email alone", async () => {
    const existing = await makeUser("Victim");
    const r = await linkOrCreateGoogleUser(identity({ email: existing.email, emailVerified: false }));
    expect(r).toEqual({ ok: false, reason: "UNVERIFIED_EMAIL" });
    expect(await db.account.count({ where: { userId: existing.id } })).toBe(0);
  });

  it("always maps the same Google account to one user, even if its email changes (property)", async () => {
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: 1, max: 4 }), async (logins) => {
        const sub = `g-${randomUUID()}`;
        const ids = new Set<string>();
        for (let i = 0; i < logins; i++) {
          const r = await linkOrCreateGoogleUser(identity({ sub }));
          if (r.ok) ids.add(r.userId);
        }
        expect(ids.size).toBe(1);
        expect(await db.account.count({ where: { provider: "google", providerAccountId: sub } })).toBe(1);
      }),
      { numRuns: 6 },
    );
  });
});
