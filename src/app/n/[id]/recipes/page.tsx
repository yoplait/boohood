import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/features/auth/session";
import { getDashboard } from "@/features/neighborhoods/service";
import { listRecipes } from "@/features/recipes/service";
import { getOwnProfile } from "@/features/allergens/profile";
import { themeText } from "@/i18n";
import { getI18n } from "@/i18n/server";
import { orNotFound } from "../guard";
import { RecipeList } from "../RecipeList";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.nav.recipes };
}

export default async function RecipesPage({ params, searchParams }: PageProps<"/n/[id]/recipes">) {
  const { id } = await params;
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.slice(0, 80) : "";
  const user = await requireUser(`/n/${id}/recipes`);
  const [dash, recipes, profile] = await orNotFound(() =>
    Promise.all([getDashboard(user.id, id), listRecipes(user.id, id, query), getOwnProfile(user.id)]),
  );
  const { locale, t } = await getI18n();
  const r = t.recipes;
  const theme = themeText(dash.theme, locale);

  return (
    <Shell neighborhoodId={id} active="recipes" theme={theme.id}>
      <h1 className="mt-5 font-display text-4xl text-accent">{theme.copy.cookbook}</h1>
      <p className="mt-1 text-muted">{r.intro(dash.name)}</p>

      <form role="search" className="mt-5 flex gap-2" action={`/n/${id}/recipes`}>
        <label htmlFor="q" className="sr-only">{r.searchLabel}</label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={query}
          placeholder={r.searchPlaceholder}
          className="min-h-12 flex-1 rounded-full border border-muted/25 bg-night/60 px-5 text-base text-ink placeholder:text-muted/60"
        />
        <button type="submit" className="min-h-12 rounded-full bg-surface-2 px-5 font-bold text-ink">
          {r.search}
        </button>
      </form>

      <Link
        href={`/n/${id}/recipes/new`}
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-accent font-bold text-accent-ink"
      >
        {t.village.addRecipe}
      </Link>

      <div className="mt-6">
        {recipes.length === 0 ? (
          <p className="bh-card p-5 text-muted">
            {r.none(query)}
          </p>
        ) : (
          <RecipeList neighborhoodId={id} recipes={recipes} profile={profile} categoryLabels={theme.categories} locale={locale} />
        )}
      </div>
    </Shell>
  );
}
