import type { Metadata } from "next";
import { nextPathSchema } from "@/features/auth/schemas";
import { AuthForm } from "../AuthForm";
import { AuthFrame } from "../AuthFrame";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const { next } = await searchParams;
  return (
    <AuthFrame title="Welcome back" subtitle="Sign in to return to your village.">
      <AuthForm mode="sign-in" next={nextPathSchema.parse(next ?? "/")} />
    </AuthFrame>
  );
}
