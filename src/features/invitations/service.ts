import "server-only";
import { db } from "@/server/db";
import { generateToken, hashToken } from "@/server/tokens";
import { requireMembership } from "@/features/neighborhoods/service";

export const INVITE_TTL_DAYS = 14;

/** Requirement 2.1: admin-only, returns the raw token once. */
export async function createInvitation(
  userId: string,
  neighborhoodId: string,
  ttlDays = INVITE_TTL_DAYS,
): Promise<{ id: string; token: string; expiresAt: Date }> {
  await requireMembership(userId, neighborhoodId, "ADMIN");
  const token = generateToken();
  const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000);
  const inv = await db.invitation.create({
    data: { neighborhoodId, tokenHash: hashToken(token), expiresAt, createdById: userId },
  });
  return { id: inv.id, token, expiresAt };
}

export async function revokeInvitation(
  userId: string,
  neighborhoodId: string,
  invitationId: string,
): Promise<void> {
  await requireMembership(userId, neighborhoodId, "ADMIN");
  // Scoped by tenant and id in the same query.
  await db.invitation.updateMany({
    where: { id: invitationId, neighborhoodId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function listActiveInvitations(userId: string, neighborhoodId: string) {
  await requireMembership(userId, neighborhoodId, "ADMIN");
  return db.invitation.findMany({
    where: { neighborhoodId, revokedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
    select: { id: true, expiresAt: true, createdAt: true },
  });
}

export type InvitationState =
  | { state: "VALID"; neighborhoodId: string; neighborhoodName: string }
  | { state: "EXPIRED" | "REVOKED" | "INVALID" };

/** Public lookup used by the invitation landing page. Reveals only the name. */
export async function inspectInvitation(token: string): Promise<InvitationState> {
  if (!token || token.length > 128) return { state: "INVALID" };
  const inv = await db.invitation.findUnique({
    where: { tokenHash: hashToken(token) },
    select: {
      neighborhoodId: true,
      expiresAt: true,
      revokedAt: true,
      neighborhood: { select: { name: true } },
    },
  });
  if (!inv) return { state: "INVALID" };
  if (inv.revokedAt) return { state: "REVOKED" };
  if (inv.expiresAt <= new Date()) return { state: "EXPIRED" };
  return {
    state: "VALID",
    neighborhoodId: inv.neighborhoodId,
    neighborhoodName: inv.neighborhood.name,
  };
}

export type RedeemResult =
  | { ok: true; neighborhoodId: string; alreadyMember: boolean }
  | { ok: false; reason: "EXPIRED" | "REVOKED" | "INVALID" };

/**
 * Requirement 2.2 / 2.3: transactional and idempotent. The (userId, neighborhoodId)
 * unique key guarantees a single membership; an existing ADMIN role is preserved.
 */
export async function redeemInvitation(userId: string, token: string): Promise<RedeemResult> {
  return db.$transaction(async (tx) => {
    const inv = await tx.invitation.findUnique({
      where: { tokenHash: hashToken(token) },
      select: { neighborhoodId: true, expiresAt: true, revokedAt: true },
    });
    if (!inv) return { ok: false, reason: "INVALID" } as const;
    if (inv.revokedAt) return { ok: false, reason: "REVOKED" } as const;
    if (inv.expiresAt <= new Date()) return { ok: false, reason: "EXPIRED" } as const;

    const existing = await tx.membership.findUnique({
      where: { userId_neighborhoodId: { userId, neighborhoodId: inv.neighborhoodId } },
      select: { id: true },
    });
    await tx.membership.upsert({
      where: { userId_neighborhoodId: { userId, neighborhoodId: inv.neighborhoodId } },
      create: { userId, neighborhoodId: inv.neighborhoodId, role: "MEMBER" },
      update: {},
    });
    return { ok: true, neighborhoodId: inv.neighborhoodId, alreadyMember: !!existing } as const;
  }).catch(async (e: unknown) => {
    // A concurrent redemption by the same user won the unique (userId, neighborhoodId) race.
    if (isUniqueViolation(e)) {
      const inv = await db.invitation.findUnique({
        where: { tokenHash: hashToken(token) },
        select: { neighborhoodId: true },
      });
      if (inv) return { ok: true, neighborhoodId: inv.neighborhoodId, alreadyMember: true } as const;
    }
    throw e;
  });
}

function isUniqueViolation(e: unknown): boolean {
  return typeof e === "object" && e !== null && (e as { code?: string }).code === "P2002";
}

export function invitationUrl(token: string): string {
  const base = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${base}/join/${encodeURIComponent(token)}`;
}
