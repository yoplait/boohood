import type { Metadata } from "next";
import { nextPathSchema } from "@/features/auth/schemas";
import { googleConfig } from "@/features/auth/google";
import { FormError } from "@/components/forms";
import { AuthForm } from "../AuthForm";
import { AuthFrame } from "../AuthFrame";
import { GoogleButton, GOOGLE_ERRORS } from "../GoogleButton";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const { next, error } = await searchParams;
  const safeNext = nextPathSchema.parse(next ?? "/");
  const googleError = typeof error === "string" ? GOOGLE_ERRORS[error] : undefined;
  return (
    <AuthFrame title="Welcome back" subtitle="Sign in to return to your village.">
      {googleError && (
        <div className="mb-4">
          <FormError message={googleError} />
        </div>
      )}
      {googleConfig() && <GoogleButton next={safeNext} />}
      <AuthForm mode="sign-in" next={safeNext} />
    </AuthFrame>
  );
}
