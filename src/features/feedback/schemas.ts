import { z } from "zod";

export const FEEDBACK_KINDS = ["IDEA", "PROBLEM", "OTHER"] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];

export const FEEDBACK_MIN = 5;
export const FEEDBACK_MAX = 2000;

export const feedbackSchema = z.object({
  kind: z.enum(FEEDBACK_KINDS).catch("IDEA"),
  message: z
    .string()
    .trim()
    .min(FEEDBACK_MIN, "Write at least 5 characters")
    .max(FEEDBACK_MAX, "Use at most 2000 characters"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(200)
    .transform((v) => (v === "" ? undefined : v))
    .pipe(z.email("Enter a valid email").optional()),
  /** Honeypot: hidden from people, so only bots fill it in. */
  website: z.string().max(0).optional(),
  locale: z.enum(["en", "es"]).catch("en"),
  path: z.string().max(200).optional(),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;

/** Keep only the path, and never store an invitation token. */
export function safeFeedbackPath(raw: unknown): string | undefined {
  if (typeof raw !== "string" || raw === "") return undefined;
  try {
    const p = new URL(raw, "http://local").pathname.slice(0, 200);
    return p.replace(/^\/join\/[^/]+/, "/join/[token]");
  } catch {
    return undefined;
  }
}

/** Owner emails from FEEDBACK_ADMIN_EMAILS (comma-separated). Empty means nobody can read the inbox. */
export function feedbackAdmins(env: string | undefined = process.env.FEEDBACK_ADMIN_EMAILS): string[] {
  return (env ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}
