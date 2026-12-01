import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/features/auth/session";
import { getOwnProfile } from "@/features/allergens/profile";
import { nextPathSchema } from "@/features/auth/schemas";
import { ProfileForm } from "./ProfileForm";

export const metadata: Metadata = { title: "My Magic Shield" };

export default async function ProfilePage({ searchParams }: PageProps<"/profile">) {
  const { n, next } = await searchParams;
  const neighborhoodId = typeof n === "string" && n.length <= 64 ? n : undefined;
  const user = await requireUser("/profile");
  const profile = await getOwnProfile(user.id);
  return (
    <Shell neighborhoodId={neighborhoodId} active="profile">
      <h1 className="mt-5 font-display text-4xl text-accent">My Magic Shield</h1>
      <p className="mt-1 text-muted">
        Hello {user.displayName}. Tell BooHood what your family needs to avoid. BooHood compares this
        with each recipe&apos;s declared ingredients and warns you.
      </p>
      <p className="bh-card mt-4 flex gap-3 p-4 text-sm text-ink">
        <span aria-hidden="true">🔒</span>
        <span>
          <strong>Private.</strong> Only you can see this profile. Neighbors never see it. Warnings are
          calculated for you alone.
        </span>
      </p>
      <ProfileForm
        defaults={profile ?? { allergies: [], intolerances: [], preferences: [] }}
        next={typeof next === "string" ? nextPathSchema.parse(next) : undefined}
      />
    </Shell>
  );
}
