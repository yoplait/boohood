import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/features/auth/session";
import { getDashboard } from "@/features/neighborhoods/service";
import { themeText } from "@/i18n";
import { getI18n } from "@/i18n/server";
import { orNotFound } from "../../guard";
import { RecipeForm } from "../RecipeForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.recipes.newTitle };
}

export default async function NewRecipePage({ params }: PageProps<"/n/[id]/recipes/new">) {
  const { id } = await params;
  const user = await requireUser(`/n/${id}/recipes/new`);
  const dash = await orNotFound(() => getDashboard(user.id, id));
  const { locale, t } = await getI18n();
  const theme = themeText(dash.theme, locale);
  return (
    <Shell neighborhoodId={id} active="recipes" theme={theme.id}>
      <Link href={`/n/${id}/recipes`} className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-muted hover:text-ink">
        ← {theme.copy.cookbook}
      </Link>
      <h1 className="text-3xl font-black text-ink">{t.recipes.newTitle}</h1>
      <p className="mt-1 text-muted">{t.recipes.shareWith(dash.name)}</p>
      <RecipeForm neighborhoodId={id} categoryLabels={theme.categories} />
    </Shell>
  );
}
