import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/features/auth/session";
import { getDashboard } from "@/features/neighborhoods/service";
import { listRecipes } from "@/features/recipes/service";
import { getOwnProfile } from "@/features/allergens/profile";
import { getTheme } from "@/theme/themes";
import { orNotFound } from "../guard";
import { RecipeList } from "../RecipeList";

export const metadata: Metadata = { title: "Recipes" };

export default async function RecipesPage({ params, searchParams }: PageProps<"/n/[id]/recipes">) {
  const { id } = await params;
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.slice(0, 80) : "";
  const user = await requireUser(`/n/${id}/recipes`);
  const [dash, recipes, profile] = await orNotFound(() =>
    Promise.all([getDashboard(user.id, id), listRecipes(user.id, id, query), getOwnProfile(user.id)]),
  );
  const theme = getTheme(dash.theme);

  return (
    <Shell neighborhoodId={id} active="recipes" theme={theme.id}>
      <h1 className="mt-5 font-display text-4xl text-accent">{theme.copy.cookbook}</h1>
      <p className="mt-1 text-muted">Recipes shared in {dash.name}. Warnings are personal to you.</p>

      <form role="search" className="mt-5 flex gap-2" action={`/n/${id}/recipes`}>
        <label htmlFor="q" className="sr-only">Search recipes by title</label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Search recipes…"
          className="min-h-12 flex-1 rounded-full border border-muted/25 bg-night/60 px-5 text-base text-ink placeholder:text-muted/60"
        />
        <button type="submit" className="min-h-12 rounded-full bg-surface-2 px-5 font-bold text-ink">
          Search
        </button>
      </form>

      <Link
        href={`/n/${id}/recipes/new`}
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-accent font-bold text-accent-ink"
      >
        Add a recipe
      </Link>

      <div className="mt-6">
        {recipes.length === 0 ? (
          <p className="bh-card p-5 text-muted">
            {query ? `No recipes match “${query}”.` : "No recipes yet. Add the first one!"}
          </p>
        ) : (
          <RecipeList neighborhoodId={id} recipes={recipes} profile={profile} categoryLabels={theme.categories} />
        )}
      </div>
    </Shell>
  );
}
