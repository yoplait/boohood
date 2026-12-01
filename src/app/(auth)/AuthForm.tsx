"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signInAction, signUpAction, type FormState } from "@/features/auth/actions";
import { Field, FormError, SubmitButton } from "@/components/forms";

export function AuthForm({ mode, next }: { mode: "sign-in" | "sign-up"; next: string }) {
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
        <Field label="Display name" name="displayName" autoComplete="nickname" required maxLength={60} errors={state.fieldErrors?.displayName} hint="Neighbors see this name on your recipes." />
      )}
      <Field label="Email" name="email" type="email" autoComplete="email" required errors={state.fieldErrors?.email} />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
        required
        minLength={mode === "sign-up" ? 8 : 1}
        errors={state.fieldErrors?.password}
        hint={mode === "sign-up" ? "At least 8 characters." : undefined}
      />
      <SubmitButton pendingLabel="Opening the gate…">
        {mode === "sign-in" ? "Sign in" : "Create account"}
      </SubmitButton>
      <p className="text-center text-sm text-muted">
        {mode === "sign-in" ? "New to BooHood? " : "Already have an account? "}
        <Link href={`${other}${nextQs}`} className="font-bold text-accent underline underline-offset-4">
          {mode === "sign-in" ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </form>
  );
}
