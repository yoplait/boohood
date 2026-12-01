import type { Metadata } from "next";
import { nextPathSchema } from "@/features/auth/schemas";
import { AuthForm } from "../AuthForm";
import { AuthFrame } from "../AuthFrame";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  const { next } = await searchParams;
  return (
    <AuthFrame title="Join BooHood" subtitle="Create your account to enter private villages.">
      <AuthForm mode="sign-up" next={nextPathSchema.parse(next ?? "/")} />
    </AuthFrame>
  );
}
