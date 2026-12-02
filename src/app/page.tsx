import Link from "next/link";
import { redirect } from "next/navigation";
import { VillageScene } from "@/components/VillageScene";
import { Shell } from "@/components/Shell";
import { getCurrentUser } from "@/features/auth/session";
import { listMyNeighborhoods } from "@/features/neighborhoods/service";
import { CreateNeighborhoodForm } from "./CreateNeighborhoodForm";

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) return <Landing />;

  const memberships = await listMyNeighborhoods(user.id);
  if (memberships.length === 1) redirect(`/n/${memberships[0].neighborhood.id}`);

  return (
    <Shell active="village">
      <h1 className="mt-6 font-display text-4xl text-ink">Welcome, {user.displayName}</h1>
      <p className="mt-2 text-muted">Pick a village or found a new one for your street.</p>

      {memberships.length > 0 && (
        <ul className="mt-6 space-y-3">
          {memberships.map(({ neighborhood: n, role }) => (
            <li key={n.id}>
              <Link href={`/n/${n.id}`} className="bh-card flex min-h-16 items-center justify-between p-4 hover:border-accent/50">
                <span>
                  <span className="block text-lg font-bold text-ink">{n.name}</span>
                  <span className="text-sm text-muted">{role === "ADMIN" ? "You are the keeper" : "Member"}</span>
                </span>
                <span aria-hidden="true" className="text-2xl">🏚️</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section className="bh-card mt-8 p-5" aria-labelledby="create-title">
        <h2 id="create-title" className="text-xl font-bold text-ink">Found a new village</h2>
        <p className="mt-1 text-sm text-muted">
          You become its keeper and can hand out Ghost Pass invitations.
        </p>
        <CreateNeighborhoodForm />
      </section>
    </Shell>
  );
}

function Landing() {
  return (
    <main id="main" className="mx-auto max-w-xl px-5 pb-16">
      <header className="pt-10">
        <h1 className="font-display text-6xl tracking-wide text-accent">BooHood</h1>
        <p className="mt-2 text-lg text-muted">Your neighborhood. Your magic.</p>
      </header>

      <div className="relative mt-6 overflow-hidden rounded-3xl border border-muted/15 shadow-[0_30px_80px_-30px_rgba(255,171,82,0.35)]">
        <VillageScene className="block aspect-[750/330] w-full" />
      </div>

      <p className="mt-6 text-lg leading-relaxed text-ink">
        A private Halloween village for your street. Invite neighbors with a QR Ghost Pass, share
        spellbook recipes, and see clear allergen warnings for your family before you take a bite.
      </p>

      <ul className="mt-6 grid gap-3">
        {[
          ["📜", "Ghost Pass", "Join a private neighborhood by scanning a QR invitation."],
          ["📖", "The Witch's Cookbook", "Share recipes with ingredients, servings and allergens."],
          ["🛡️", "Magic Shield", "Compare declared allergens with your family's profile."],
        ].map(([icon, title, text]) => (
          <li key={title} className="bh-card flex gap-4 p-4">
            <span aria-hidden="true" className="text-3xl">{icon}</span>
            <span>
              <span className="block font-bold text-ink">{title}</span>
              <span className="text-sm text-muted">{text}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-3">
        <Link href="/sign-up" className="inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 font-bold text-accent-ink">
          Create an account
        </Link>
        <Link href="/sign-in" className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-muted/30 px-6 font-bold text-ink">
          Sign in
        </Link>
      </div>
      <p className="mt-6 text-center text-xs text-muted">
        Demo data is fictional ·{" "}
        <Link href="/privacy" className="underline">Privacy</Link> ·{" "}
        <Link href="/terms" className="underline">Terms</Link>
      </p>
    </main>
  );
}
