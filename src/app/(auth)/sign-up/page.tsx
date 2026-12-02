import type { Metadata } from "next";
import { nextPathSchema } from "@/features/auth/schemas";
import { googleConfig } from "@/features/auth/google";
import { AuthForm } from "../AuthForm";
import { AuthFrame } from "../AuthFrame";
import { GoogleButton } from "../GoogleButton";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  const { next } = await searchParams;
  const safeNext = nextPathSchema.parse(next ?? "/");
  return (
    <AuthFrame title="Join BooHood" subtitle="Create your account to enter private villages.">
      {googleConfig() && <GoogleButton next={safeNext} />}
      <AuthForm mode="sign-up" next={safeNext} />
    </AuthFrame>
  );
}
