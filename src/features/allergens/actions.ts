"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/features/auth/session";
import { saveOwnProfile } from "./profile";
import { nextPathSchema } from "@/features/auth/schemas";
import { redirect } from "next/navigation";

export interface ProfileState {
  saved?: boolean;
  error?: string;
}

export async function saveProfileAction(
  _prev: ProfileState,
  fd: FormData,
): Promise<ProfileState> {
  const user = await requireUser("/profile");
  try {
    await saveOwnProfile(user.id, {
      allergies: fd.getAll("allergies"),
      intolerances: fd.getAll("intolerances"),
      preferences: fd.getAll("preferences"),
    });
  } catch {
    return { error: "Some selections were not recognized. Please try again." };
  }
  revalidatePath("/", "layout");
  const next = fd.get("next");
  if (next) redirect(nextPathSchema.parse(next));
  return { saved: true };
}
