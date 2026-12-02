import "server-only";
import { db } from "@/server/db";
import { AccessDeniedError } from "@/server/errors";
import { feedbackAdmins, safeFeedbackPath, type FeedbackInput } from "./schemas";

/** Per signed-in user, and for all anonymous senders together, per hour. */
export const USER_LIMIT_PER_HOUR = 5;
export const ANON_LIMIT_PER_HOUR = 30;

export type SubmitResult = { ok: true } | { ok: false; reason: "RATE_LIMITED" };

export async function submitFeedback(input: FeedbackInput, userId: string | null): Promise<SubmitResult> {
  const since = new Date(Date.now() - 60 * 60 * 1000);
  const recent = await db.feedback.count({ where: { userId, createdAt: { gte: since } } });
  if (recent >= (userId ? USER_LIMIT_PER_HOUR : ANON_LIMIT_PER_HOUR)) return { ok: false, reason: "RATE_LIMITED" };
  await db.feedback.create({
    data: {
      kind: input.kind,
      message: input.message,
      email: input.email ?? null,
      locale: input.locale,
      path: safeFeedbackPath(input.path) ?? null,
      userId,
    },
  });
  return { ok: true };
}

export function canReadFeedback(email: string | null | undefined, admins = feedbackAdmins()): boolean {
  return !!email && admins.includes(email.toLowerCase());
}

/** Owner-only inbox, newest first. */
export async function listFeedback(viewerEmail: string, admins = feedbackAdmins(), take = 200) {
  if (!canReadFeedback(viewerEmail, admins)) throw new AccessDeniedError("Only the app owner can read suggestions.");
  return db.feedback.findMany({
    orderBy: { createdAt: "desc" },
    take,
    select: {
      id: true,
      kind: true,
      message: true,
      email: true,
      locale: true,
      path: true,
      createdAt: true,
      user: { select: { displayName: true, email: true } },
    },
  });
}
