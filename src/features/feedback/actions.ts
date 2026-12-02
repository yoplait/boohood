"use server";

import { z } from "zod";
import { getCurrentUser } from "@/features/auth/session";
import { getLocale } from "@/i18n/server";
import { log } from "@/server/logger";
import { feedbackSchema } from "./schemas";
import { submitFeedback } from "./service";

export interface FeedbackState {
  sent?: boolean;
  error?: "RATE_LIMITED" | "FAILED";
  fieldErrors?: Record<string, string[] | undefined>;
}

export async function sendFeedbackAction(_prev: FeedbackState, fd: FormData): Promise<FeedbackState> {
  const parsed = feedbackSchema.safeParse({
    kind: fd.get("kind"),
    message: fd.get("message") ?? "",
    email: fd.get("email") ?? "",
    website: fd.get("website") ?? "",
    locale: await getLocale(),
    path: fd.get("from") ?? undefined,
  });
  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    // A filled honeypot looks like success to the bot, and nothing is stored.
    if (fieldErrors.website) return { sent: true };
    return { fieldErrors };
  }
  const user = await getCurrentUser();
  try {
    const r = await submitFeedback(parsed.data, user?.id ?? null);
    if (!r.ok) return { error: "RATE_LIMITED" };
  } catch {
    return { error: "FAILED" };
  }
  // Never log the message or the email.
  log.info("feedback.received", { kind: parsed.data.kind, signedIn: !!user });
  return { sent: true };
}
