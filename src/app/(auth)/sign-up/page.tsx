import type { Metadata } from "next";
import { nextPathSchema } from "@/features/auth/schemas";
import { googleConfig } from "@/features/auth/google";
import { AuthForm } from "../AuthForm";
import { AuthFrame } from "../AuthFrame";
import { GoogleButton } from "../GoogleButton";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.landing.createAccount };
}

export default async function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  const { next } = await searchParams;
  const safeNext = nextPathSchema.parse(next ?? "/");
  const { t } = await getI18n();
  return (
    <AuthFrame title={t.auth.signUpTitle} subtitle={t.auth.signUpSubtitle}>
      {googleConfig() && <GoogleButton next={safeNext} />}
      <AuthForm mode="sign-up" next={safeNext} />
    </AuthFrame>
  );
}
