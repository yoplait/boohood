"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signInAction, signUpAction, type FormState } from "@/features/auth/actions";
import { Field, FormError, SubmitButton } from "@/components/forms";
import { useT } from "@/i18n/client";

export function AuthForm({ mode, next }: { mode: "sign-in" | "sign-up"; next: string }) {
  const tr = useT();
  const a = tr.auth;
  const [state, action] = useActionState<FormState, FormData>(
    mode === "sign-in" ? signInAction : signUpAction,
    {},
  );
  const other = mode === "sign-in" ? "/sign-up" : "/sign-in";
  const nextQs = next !== "/" ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <FormError message={state.error} />
      {mode === "sign-up" && (
        <Field label={a.displayName} name="displayName" autoComplete="nickname" required maxLength={60} errors={state.fieldErrors?.displayName} hint={a.displayNameHint} />
      )}
      <Field label={a.email} name="email" type="email" autoComplete="email" required errors={state.fieldErrors?.email} />
      <Field
        label={a.password}
        name="password"
        type="password"
        autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
        required
        minLength={mode === "sign-up" ? 8 : 1}
        errors={state.fieldErrors?.password}
        hint={mode === "sign-up" ? a.passwordHint : undefined}
      />
      <SubmitButton pendingLabel={a.pending}>
        {mode === "sign-in" ? a.signIn : a.createAccount}
      </SubmitButton>
      <p className="text-center text-sm text-muted">
        {mode === "sign-in" ? a.newHere : a.haveAccount}
        <Link href={`${other}${nextQs}`} className="font-bold text-accent underline underline-offset-4">
          {mode === "sign-in" ? tr.landing.createAccount : a.signIn}
        </Link>
      </p>
    </form>
  );
}
