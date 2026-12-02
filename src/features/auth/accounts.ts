import "server-only";
import bcrypt from "bcryptjs";
import { db } from "@/server/db";
import type { GoogleIdentity } from "./google";

const BCRYPT_ROUNDS = 10;

export type AccountResult =
  | { ok: true; userId: string }
  | { ok: false; error: string };

export async function registerUser(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<AccountResult> {
  const existing = await db.user.findUnique({ where: { email: input.email } });
  if (existing) return { ok: false, error: "An account with this email already exists." };
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const user = await db.user.create({
    data: { email: input.email, passwordHash, displayName: input.displayName },
  });
  return { ok: true, userId: user.id };
}

export async function verifyCredentials(
  email: string,
  password: string,
): Promise<AccountResult> {
  const user = await db.user.findUnique({ where: { email } });
  // Compare against a dummy hash when the user is missing to keep timing similar.
  const hash = user?.passwordHash ?? "$2b$10$CwTycUXWue0Thq9StjUM0uJ8.ee9oPtXLmFUR4p7U4qxJoHnfvGa6";
  const valid = await bcrypt.compare(password, hash);
  if (!user || !user.passwordHash || !valid) return { ok: false, error: "Email or password is incorrect." };
  return { ok: true, userId: user.id };
}

export type GoogleLinkResult =
  | { ok: true; userId: string; created: boolean }
  | { ok: false; reason: "UNVERIFIED_EMAIL" };

/**
 * Find or create the BooHood user for a Google identity.
 * - A known Google account (provider + sub) always maps to the same user.
 * - A verified Google email that matches an existing user is linked to it (no duplicate).
 * - Unverified emails are refused, so nobody can take over an account by email alone.
 * Only the Google sub, email and display name are stored.
 */
export async function linkOrCreateGoogleUser(identity: GoogleIdentity): Promise<GoogleLinkResult> {
  const known = await db.account.findUnique({
    where: { provider_providerAccountId: { provider: "google", providerAccountId: identity.sub } },
    select: { userId: true },
  });
  if (known) return { ok: true, userId: known.userId, created: false };
  if (!identity.emailVerified) return { ok: false, reason: "UNVERIFIED_EMAIL" };

  return db.$transaction(async (tx) => {
    const existing = await tx.user.findUnique({ where: { email: identity.email }, select: { id: true } });
    const userId =
      existing?.id ??
      (await tx.user.create({ data: { email: identity.email, displayName: identity.name }, select: { id: true } })).id;
    await tx.account.upsert({
      where: { provider_providerAccountId: { provider: "google", providerAccountId: identity.sub } },
      create: { provider: "google", providerAccountId: identity.sub, userId },
      update: {},
    });
    return { ok: true as const, userId, created: !existing };
  });
}
