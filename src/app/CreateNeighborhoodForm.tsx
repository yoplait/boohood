"use client";

import { useActionState } from "react";
import { createNeighborhoodAction } from "@/features/neighborhoods/actions";
import { Field, FormError, SubmitButton } from "@/components/forms";
import type { FormState } from "@/features/auth/actions";

export function CreateNeighborhoodForm() {
  const [state, action] = useActionState<FormState, FormData>(createNeighborhoodAction, {});
  return (
    <form action={action} className="mt-4 space-y-4">
      <FormError message={state.error} />
      <Field label="Village name" name="name" required minLength={3} maxLength={80} placeholder="Pumpkin Valley" errors={state.fieldErrors?.name} />
      <Field label="Short description (optional)" name="description" maxLength={280} placeholder="Elm Street, houses 1–40" errors={state.fieldErrors?.description} />
      <SubmitButton pendingLabel="Summoning…">Create village</SubmitButton>
    </form>
  );
}
