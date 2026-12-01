"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession } from "./session";
import { registerUser, verifyCredentials } from "./accounts";
import { nextPathSchema, signInSchema, signUpSchema } from "./schemas";
import { log } from "@/server/logger";

export interface FormState {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

export async function signUpAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const parsed = signUpSchema.safeParse({
    displayName: fd.get("displayName"),
    email: fd.get("email"),
    password: fd.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const result = await registerUser(parsed.data);
  if (!result.ok) return { error: result.error };
  await createSession(result.userId);
  log.info("user.registered", { userId: result.userId });
  redirect(nextPathSchema.parse(fd.get("next") ?? "/"));
}

export async function signInAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const parsed = signInSchema.safeParse({
    email: fd.get("email"),
    password: fd.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const result = await verifyCredentials(parsed.data.email, parsed.data.password);
  if (!result.ok) return { error: result.error };
  await createSession(result.userId);
  redirect(nextPathSchema.parse(fd.get("next") ?? "/"));
}

export async function signOutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}
