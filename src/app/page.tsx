import Link from "next/link";
import { redirect } from "next/navigation";
import { VillageScene } from "@/components/VillageScene";
import { Shell } from "@/components/Shell";
import { getCurrentUser } from "@/features/auth/session";
import { listMyNeighborhoods } from "@/features/neighborhoods/service";
import { CreateNeighborhoodForm } from "./CreateNeighborhoodForm";
import { LocaleSwitch } from "@/components/LocaleSwitch";
import { getI18n } from "@/i18n/server";

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) return <Landing />;
  const { t } = await getI18n();
  const h = t.home;

  const memberships = await listMyNeighborhoods(user.id);
  if (memberships.length === 1) redirect(`/n/${memberships[0].neighborhood.id}`);

  return (
    <Shell active="village">
      <h1 className="mt-6 font-display text-4xl text-ink">{h.welcome(user.displayName)}</h1>
      <p className="mt-2 text-muted">{h.pick}</p>

      {memberships.length > 0 && (
        <ul className="mt-6 space-y-3">
          {memberships.map(({ neighborhood: n, role }) => (
            <li key={n.id}>
              <Link href={`/n/${n.id}`} className="bh-card flex min-h-16 items-center justify-between p-4 hover:border-accent/50">
                <span>
                  <span className="block text-lg font-bold text-ink">{n.name}</span>
                  <span className="text-sm text-muted">{role === "ADMIN" ? h.keeper : h.member}</span>
                </span>
                <span aria-hidden="true" className="text-2xl">🏚️</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section className="bh-card mt-8 p-5" aria-labelledby="create-title">
        <h2 id="create-title" className="text-xl font-bold text-ink">{h.foundTitle}</h2>
        <p className="mt-1 text-sm text-muted">
          {h.foundText}
        </p>
        <CreateNeighborhoodForm />
      </section>
    </Shell>
  );
}

async function Landing() {
  const { t } = await getI18n();
  const l = t.landing;
  return (
    <main id="main" className="mx-auto max-w-xl px-5 pb-16">
      <header className="pt-10">
        <div className="flex justify-end"><LocaleSwitch /></div>
        <h1 className="font-display text-6xl tracking-wide text-accent">BooHood</h1>
        <p className="mt-2 text-lg text-muted">{l.tagline}</p>
      </header>

      <div className="relative mt-6 overflow-hidden rounded-3xl border border-muted/15 shadow-[0_30px_80px_-30px_rgba(255,171,82,0.35)]">
        <VillageScene className="block aspect-[750/330] w-full" />
      </div>

      <p className="mt-6 text-lg leading-relaxed text-ink">
        {l.pitch}
      </p>

      <ul className="mt-6 grid gap-3">
        {l.features.map(([icon, title, text]) => (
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
          {l.createAccount}
        </Link>
        <Link href="/sign-in" className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-muted/30 px-6 font-bold text-ink">
          {l.signIn}
        </Link>
      </div>
      <p className="mt-6 text-center text-xs text-muted">
        {t.common.demoFictional} ·{" "}
        <Link href="/privacy" className="underline">{t.common.privacy}</Link> ·{" "}
        <Link href="/terms" className="underline">{t.common.terms}</Link> ·{" "}
        <Link href="/feedback" data-testid="feedback-link" className="underline">{t.common.feedback}</Link>
      </p>
    </main>
  );
}
