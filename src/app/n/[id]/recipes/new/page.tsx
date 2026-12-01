import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/features/auth/session";
import { getDashboard } from "@/features/neighborhoods/service";
import { getTheme } from "@/theme/themes";
import { orNotFound } from "../../guard";
import { RecipeForm } from "../RecipeForm";

export const metadata: Metadata = { title: "New recipe" };

export default async function NewRecipePage({ params }: PageProps<"/n/[id]/recipes/new">) {
  const { id } = await params;
  const user = await requireUser(`/n/${id}/recipes/new`);
  const dash = await orNotFound(() => getDashboard(user.id, id));
  const theme = getTheme(dash.theme);
  return (
    <Shell neighborhoodId={id} active="recipes" theme={theme.id}>
      <Link href={`/n/${id}/recipes`} className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-muted hover:text-ink">
        ← {theme.copy.cookbook}
      </Link>
      <h1 className="text-3xl font-black text-ink">Add a page to the cookbook</h1>
      <p className="mt-1 text-muted">Share it with {dash.name}.</p>
      <RecipeForm neighborhoodId={id} categoryLabels={theme.categories} />
    </Shell>
  );
}
