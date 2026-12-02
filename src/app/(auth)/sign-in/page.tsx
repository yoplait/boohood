import type { Metadata } from "next";
import { nextPathSchema } from "@/features/auth/schemas";
import { googleConfig } from "@/features/auth/google";
import { FormError } from "@/components/forms";
import { AuthForm } from "../AuthForm";
import { AuthFrame } from "../AuthFrame";
import { GoogleButton } from "../GoogleButton";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.auth.signIn };
}

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const { next, error } = await searchParams;
  const safeNext = nextPathSchema.parse(next ?? "/");
  const { t } = await getI18n();
  const googleError = typeof error === "string" && Object.hasOwn(t.auth.googleErrors, error) ? t.auth.googleErrors[error] : undefined;
  return (
    <AuthFrame title={t.auth.signInTitle} subtitle={t.auth.signInSubtitle}>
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
