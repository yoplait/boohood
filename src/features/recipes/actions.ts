"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/features/auth/session";
import { createRecipe, updateRecipe } from "./service";
import { recipeFromFormData, recipeInputSchema } from "./schemas";
import { AccessDeniedError, NotFoundError } from "@/server/errors";
import type { FormState } from "@/features/auth/actions";

const idSchema = z.string().min(1).max(64);

export async function saveRecipeAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const neighborhoodId = idSchema.parse(fd.get("neighborhoodId"));
  const recipeId = fd.get("recipeId") ? idSchema.parse(fd.get("recipeId")) : null;
  const user = await requireUser(`/n/${neighborhoodId}/recipes`);

  const parsed = recipeInputSchema.safeParse(recipeFromFormData(fd));
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  let id: string;
  try {
    if (recipeId) {
      await updateRecipe(user.id, neighborhoodId, recipeId, parsed.data);
      id = recipeId;
    } else {
      id = (await createRecipe(user.id, neighborhoodId, parsed.data)).id;
    }
  } catch (e) {
    if (e instanceof AccessDeniedError || e instanceof NotFoundError) {
      return { error: e.message };
    }
    throw e;
  }
  redirect(`/n/${neighborhoodId}/recipes/${id}`);
}
