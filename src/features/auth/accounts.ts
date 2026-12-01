import "server-only";
import bcrypt from "bcryptjs";
import { db } from "@/server/db";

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
  if (!user || !valid) return { ok: false, error: "Email or password is incorrect." };
  return { ok: true, userId: user.id };
}
