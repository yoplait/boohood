"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/features/auth/session";
import { createNeighborhood, createNeighborhoodSchema, setNeighborhoodTheme } from "./service";
import type { FormState } from "@/features/auth/actions";
import { log } from "@/server/logger";

export async function createNeighborhoodAction(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const user = await requireUser("/");
  const parsed = createNeighborhoodSchema.safeParse({
    name: fd.get("name"),
    description: fd.get("description") ?? "",
  });
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  const n = await createNeighborhood(user.id, parsed.data);
  redirect(`/n/${n.id}`);
}

export async function setThemeAction(fd: FormData): Promise<void> {
  const neighborhoodId = z.string().min(1).max(64).parse(fd.get("neighborhoodId"));
  const user = await requireUser(`/n/${neighborhoodId}`);
  const theme = await setNeighborhoodTheme(user.id, neighborhoodId, fd.get("theme"));
  log.info("neighborhood.theme_changed", { neighborhoodId, theme });
  revalidatePath(`/n/${neighborhoodId}`, "layout");
}
