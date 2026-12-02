/**
 * Suggestion box persistence and owner-only inbox (allowed and denied paths).
 */
import { describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { AccessDeniedError } from "@/server/errors";
import { feedbackSchema } from "@/features/feedback/schemas";
import { canReadFeedback, listFeedback, submitFeedback, USER_LIMIT_PER_HOUR } from "@/features/feedback/service";
import { makeUser } from "./helpers";

const input = (message: string) =>
  feedbackSchema.parse({ kind: "PROBLEM", message, email: "", website: "", locale: "es", path: "https://x.test/join/TOKEN123" });

describe("suggestion box", () => {
  it("stores a signed-in suggestion with a redacted path", async () => {
    const u = await makeUser("Sender");
    const msg = `The search box is hard to find ${u.id}`;
    expect(await submitFeedback(input(msg), u.id)).toEqual({ ok: true });
    const row = await db.feedback.findFirstOrThrow({ where: { message: msg } });
    expect(row.userId).toBe(u.id);
    expect(row.kind).toBe("PROBLEM");
    expect(row.locale).toBe("es");
    expect(row.path).toBe("/join/[token]");
    expect(row.email).toBeNull();
  });

  it("limits each signed-in user per hour", async () => {
    const u = await makeUser("Chatty");
    for (let i = 0; i < USER_LIMIT_PER_HOUR; i++) {
      expect((await submitFeedback(input(`Idea number ${i} from ${u.id}`), u.id)).ok).toBe(true);
    }
    expect(await submitFeedback(input(`One too many from ${u.id}`), u.id)).toEqual({ ok: false, reason: "RATE_LIMITED" });
    expect(await db.feedback.count({ where: { userId: u.id } })).toBe(USER_LIMIT_PER_HOUR);
  });

  it("only the owner can read the inbox", async () => {
    const owner = await makeUser("Owner");
    const other = await makeUser("Neighbor");
    const admins = [owner.email];
    expect(canReadFeedback(owner.email.toUpperCase(), admins)).toBe(true);
    expect(canReadFeedback(other.email, admins)).toBe(false);
    expect(canReadFeedback(owner.email, [])).toBe(false);
    expect(canReadFeedback(null, admins)).toBe(false);

    await submitFeedback(input(`Visible to the owner ${owner.id}`), other.id);
    const items = await listFeedback(owner.email, admins);
    expect(items.some((i) => i.message === `Visible to the owner ${owner.id}`)).toBe(true);
    await expect(listFeedback(other.email, admins)).rejects.toBeInstanceOf(AccessDeniedError);
    await expect(listFeedback(owner.email, [])).rejects.toBeInstanceOf(AccessDeniedError);
  });

  it("keeps suggestions when the sender's account is deleted", async () => {
    const u = await makeUser("Leaving");
    const msg = `Kept after deletion ${u.id}`;
    await submitFeedback(input(msg), u.id);
    await db.user.delete({ where: { id: u.id } });
    const row = await db.feedback.findFirstOrThrow({ where: { message: msg } });
    expect(row.userId).toBeNull();
  });
});
