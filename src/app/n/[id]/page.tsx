import Link from "next/link";
import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
import { VillageScene } from "@/components/VillageScene";
import { requireUser } from "@/features/auth/session";
import { getDashboard } from "@/features/neighborhoods/service";
import { listRecipes, toDisclosure } from "@/features/recipes/service";
import { getOwnProfile } from "@/features/allergens/profile";
import { evaluateRecipe } from "@/features/allergens/warnings";
import { getTheme } from "@/theme/themes";
import { orNotFound } from "./guard";
import { RecipeList } from "./RecipeList";
import { ThemePicker } from "./ThemePicker";

export const metadata: Metadata = { title: "Village" };

export default async function Dashboard({ params, searchParams }: PageProps<"/n/[id]">) {
  const { id } = await params;
  const { welcome } = await searchParams;
  const user = await requireUser(`/n/${id}`);
  const [dash, recipes, profile] = await orNotFound(() =>
    Promise.all([getDashboard(user.id, id), listRecipes(user.id, id), getOwnProfile(user.id)]),
  );
  const theme = getTheme(dash.theme);
  const conflicts = profile
    ? recipes.filter((r) => evaluateRecipe(toDisclosure(r), profile).level === "CONFLICT").length
    : null;

  return (
    <Shell neighborhoodId={id} active="village" theme={theme.id}>
      {welcome && (
        <p role="status" className="bh-page-in mt-4 rounded-2xl border border-magic/50 bg-magic/10 px-4 py-3 font-bold text-magic">
          <span aria-hidden="true">✨ </span>Your {theme.copy.pass} worked. Welcome to {dash.name}!
        </p>
      )}
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-accent" data-testid="theme-brand">
        {theme.brand} · {theme.season}
      </p>
      <h1 className="mt-1 text-3xl font-black text-ink">{dash.name}</h1>
      <p className="mt-1 text-muted">{dash.description || theme.copy.tagline}</p>

      <div className="mt-5 overflow-hidden rounded-3xl border border-muted/15 shadow-[0_30px_80px_-30px_var(--bh-glow)]">
        <VillageScene ornament={theme.ornament} ambient={theme.ambient} className="block aspect-[750/330] w-full" />
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-3">
        <Stat value={dash.stats.families} label="Families" />
        <Stat value={dash.stats.recipes} label="Recipes" />
        <Stat value={conflicts ?? "—"} label={conflicts === null ? "Shield not set" : "Conflicts for you"} />
      </dl>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Link href={`/n/${id}/recipes/new`} className="inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-4 text-center font-bold text-accent-ink">
          Add a recipe
        </Link>
        {dash.role === "ADMIN" ? (
          <Link href={`/n/${id}/invite`} className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-accent/60 px-4 text-center font-bold text-accent">
            Invite neighbors
          </Link>
        ) : (
          <Link href={`/profile?n=${id}`} className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-accent/60 px-4 text-center font-bold text-accent">
            My Magic Shield
          </Link>
        )}
      </div>

      <section className="mt-8" aria-labelledby="menu-title">
        <div className="flex items-baseline justify-between">
          <h2 id="menu-title" className="text-2xl font-black text-ink">{theme.copy.menuTitle}</h2>
          <Link href={`/n/${id}/recipes`} className="text-sm font-bold text-accent underline underline-offset-4">
            See all
          </Link>
        </div>
        <div className="mt-4">
          {recipes.length === 0 ? (
            <p className="bh-card p-5 text-muted">The cookbook is empty. Add the first recipe!</p>
          ) : (
            <RecipeList neighborhoodId={id} recipes={recipes.slice(0, 4)} profile={profile} categoryLabels={theme.categories} />
          )}
        </div>
      </section>

      {dash.role === "ADMIN" && <ThemePicker neighborhoodId={id} current={theme.id} />}
    </Shell>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="bh-card flex flex-col p-4">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="order-first text-3xl font-black text-accent">{value}</dd>
    </div>
  );
}
