"use client";

import { useActionState } from "react";
import { createNeighborhoodAction } from "@/features/neighborhoods/actions";
import { Field, FormError, SubmitButton } from "@/components/forms";
import type { FormState } from "@/features/auth/actions";
import { useT } from "@/i18n/client";

export function CreateNeighborhoodForm() {
  const h = useT().home;
  const [state, action] = useActionState<FormState, FormData>(createNeighborhoodAction, {});
  return (
    <form action={action} className="mt-4 space-y-4">
      <FormError message={state.error} />
      <Field label={h.villageName} name="name" required minLength={3} maxLength={80} placeholder={h.villagePlaceholder} errors={state.fieldErrors?.name} />
      <Field label={h.description} name="description" maxLength={280} placeholder={h.descriptionPlaceholder} errors={state.fieldErrors?.description} />
      <SubmitButton pendingLabel={h.creating}>{h.create}</SubmitButton>
    </form>
  );
}
