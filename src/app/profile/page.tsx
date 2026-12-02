import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/features/auth/session";
import { getOwnProfile } from "@/features/allergens/profile";
import { nextPathSchema } from "@/features/auth/schemas";
import { ProfileForm } from "./ProfileForm";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.profile.title };
}

export default async function ProfilePage({ searchParams }: PageProps<"/profile">) {
  const { n, next } = await searchParams;
  const neighborhoodId = typeof n === "string" && n.length <= 64 ? n : undefined;
  const user = await requireUser("/profile");
  const profile = await getOwnProfile(user.id);
  const { t } = await getI18n();
  const p = t.profile;
  return (
    <Shell neighborhoodId={neighborhoodId} active="profile">
      <h1 className="mt-5 font-display text-4xl text-accent">{p.title}</h1>
      <p className="mt-1 text-muted">
        {p.intro(user.displayName)}
      </p>
      <p className="bh-card mt-4 flex gap-3 p-4 text-sm text-ink">
        <span aria-hidden="true">🔒</span>
        <span>
          <strong>{p.private}</strong> {p.privateText}
        </span>
      </p>
      <ProfileForm
        defaults={profile ?? { allergies: [], intolerances: [], preferences: [] }}
        next={typeof next === "string" ? nextPathSchema.parse(next) : undefined}
      />
    </Shell>
  );
}
