import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/features/auth/session";
import { getDashboard } from "@/features/neighborhoods/service";
import { getRecipe } from "@/features/recipes/service";
import { themeText } from "@/i18n";
import { getI18n } from "@/i18n/server";
import { orNotFound } from "../../../guard";
import { RecipeForm } from "../../RecipeForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.recipes.edit };
}

export default async function EditRecipePage({ params }: PageProps<"/n/[id]/recipes/[rid]/edit">) {
  const { id, rid } = await params;
  const user = await requireUser(`/n/${id}/recipes/${rid}/edit`);
  const [dash, recipe] = await orNotFound(() =>
    Promise.all([getDashboard(user.id, id), getRecipe(user.id, id, rid)]),
  );
  // The server action enforces this too; hiding the form avoids a dead end.
  if (!recipe.canEdit) notFound();
  const { locale, t } = await getI18n();
  const theme = themeText(dash.theme, locale);
  return (
    <Shell neighborhoodId={id} active="recipes" theme={theme.id}>
      <Link href={`/n/${id}/recipes/${rid}`} className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-muted hover:text-ink">
        ← {t.recipes.backToRecipe}
      </Link>
      <h1 className="text-3xl font-black text-ink">{t.recipes.editTitle(recipe.title)}</h1>
      <RecipeForm
        neighborhoodId={id}
        recipeId={rid}
        categoryLabels={theme.categories}
        defaults={{
          title: recipe.title,
          description: recipe.description,
          servings: recipe.servings,
          ingredients: recipe.ingredients,
          steps: recipe.steps,
          allergens: recipe.allergens,
          allergenStatus: recipe.allergenStatus,
          crossContact: recipe.crossContact,
          mayContain: recipe.mayContain,
          dietaryTags: recipe.dietaryTags,
          emoji: recipe.emoji,
          category: recipe.category,
        }}
      />
    </Shell>
  );
}
