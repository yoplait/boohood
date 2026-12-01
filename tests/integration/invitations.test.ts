/**
 * QR invitations against PostgreSQL. Requirements 2.1, 2.2, 2.3.
 */
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { db } from "@/server/db";
import { hashToken } from "@/server/tokens";
import {
  createInvitation,
  inspectInvitation,
  invitationUrl,
  redeemInvitation,
  revokeInvitation,
} from "@/features/invitations/service";
import { makeNeighborhood, makeUser } from "./helpers";

describe("invitation creation (2.1)", () => {
  it("stores only the token digest and builds a join URL", async () => {
    const { admin, neighborhood } = await makeNeighborhood();
    const inv = await createInvitation(admin.id, neighborhood.id);
    const row = await db.invitation.findUniqueOrThrow({ where: { id: inv.id } });
    expect(row.tokenHash).toBe(hashToken(inv.token));
    expect(JSON.stringify(row)).not.toContain(inv.token);
    expect(invitationUrl(inv.token)).toBe(`http://localhost:3100/join/${inv.token}`);
    expect(row.expiresAt.getTime()).toBeGreaterThan(Date.now() + 13 * 24 * 3600 * 1000);
  });
});

describe("redemption (2.2)", () => {
  it("is idempotent: any number of redemptions yields exactly one membership (property)", async () => {
    const { admin, neighborhood } = await makeNeighborhood();
    const { token } = await createInvitation(admin.id, neighborhood.id);
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: 1, max: 5 }), async (times) => {
        const u = await makeUser("Joiner");
        const results = [];
        for (let i = 0; i < times; i++) results.push(await redeemInvitation(u.id, token));
        expect(results.every((r) => r.ok)).toBe(true);
        expect(results.slice(1).every((r) => r.ok && r.alreadyMember)).toBe(true);
        expect(await db.membership.count({ where: { userId: u.id, neighborhoodId: neighborhood.id } })).toBe(1);
      }),
      { numRuns: 8 },
    );
  });

  it("handles concurrent redemptions by the same user", async () => {
    const { admin, neighborhood } = await makeNeighborhood();
    const { token } = await createInvitation(admin.id, neighborhood.id);
    const u = await makeUser("Racer");
    // A double tap on "Join" must not surface an error to the user.
    const results = await Promise.all([1, 2, 3].map(() => redeemInvitation(u.id, token)));
    expect(results.every((r) => r.ok)).toBe(true);
    expect(await db.membership.count({ where: { userId: u.id, neighborhoodId: neighborhood.id } })).toBe(1);
  });

  it("keeps an admin's role when the admin redeems their own invitation", async () => {
    const { admin, neighborhood } = await makeNeighborhood();
    const { token } = await createInvitation(admin.id, neighborhood.id);
    const r = await redeemInvitation(admin.id, token);
    expect(r).toMatchObject({ ok: true, alreadyMember: true });
    const m = await db.membership.findUniqueOrThrow({
      where: { userId_neighborhoodId: { userId: admin.id, neighborhoodId: neighborhood.id } },
    });
    expect(m.role).toBe("ADMIN");
  });
});

describe("invalid states (2.3)", () => {
  it("rejects expired, revoked and unknown tokens without creating memberships", async () => {
    const { admin, neighborhood } = await makeNeighborhood();
    const expired = await createInvitation(admin.id, neighborhood.id);
    await db.invitation.update({ where: { id: expired.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
    const revoked = await createInvitation(admin.id, neighborhood.id);
    await revokeInvitation(admin.id, neighborhood.id, revoked.id);

    const u = await makeUser("Late");
    expect(await redeemInvitation(u.id, expired.token)).toEqual({ ok: false, reason: "EXPIRED" });
    expect(await redeemInvitation(u.id, revoked.token)).toEqual({ ok: false, reason: "REVOKED" });
    expect(await inspectInvitation(expired.token)).toEqual({ state: "EXPIRED" });
    expect(await inspectInvitation(revoked.token)).toEqual({ state: "REVOKED" });
    expect(await db.membership.count({ where: { userId: u.id } })).toBe(0);
  });

  it("rejects any token that was never issued (property)", async () => {
    const u = await makeUser("Guesser");
    await fc.assert(
      fc.asyncProperty(fc.string({ minLength: 1, maxLength: 200 }), async (guess) => {
        expect((await inspectInvitation(guess)).state).toBe("INVALID");
        expect(await redeemInvitation(u.id, guess)).toEqual({ ok: false, reason: "INVALID" });
      }),
      { numRuns: 25 },
    );
    expect(await db.membership.count({ where: { userId: u.id } })).toBe(0);
  });

  it("reveals only the neighborhood name for a valid token", async () => {
    const { admin, neighborhood } = await makeNeighborhood();
    const { token } = await createInvitation(admin.id, neighborhood.id);
    const s = await inspectInvitation(token);
    expect(s).toEqual({ state: "VALID", neighborhoodId: neighborhood.id, neighborhoodName: neighborhood.name });
  });

  it("does not let an admin revoke another neighborhood's invitation", async () => {
    const a = await makeNeighborhood();
    const b = await makeNeighborhood();
    const invB = await createInvitation(b.admin.id, b.neighborhood.id);
    await revokeInvitation(a.admin.id, a.neighborhood.id, invB.id);
    expect((await inspectInvitation(invB.token)).state).toBe("VALID");
  });
});
