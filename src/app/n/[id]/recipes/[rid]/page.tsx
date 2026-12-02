import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { MagicShield } from "@/components/MagicShield";
import { requireUser } from "@/features/auth/session";
import { getDashboard } from "@/features/neighborhoods/service";
import { getRecipe, toDisclosure } from "@/features/recipes/service";
import { getOwnProfile } from "@/features/allergens/profile";
import { evaluateRecipe } from "@/features/allergens/warnings";
import type { AllergenCode, DietaryPreference } from "@/features/allergens/taxonomy";
import type { RecipeCategory } from "@/features/recipes/categories";
import { allergenName, localizeWarning, preferenceName, themeText } from "@/i18n";
import { getI18n } from "@/i18n/server";
import { orNotFound } from "../../guard";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.nav.recipes };
}

export default async function RecipePage({ params }: PageProps<"/n/[id]/recipes/[rid]">) {
  const { id, rid } = await params;
  const user = await requireUser(`/n/${id}/recipes/${rid}`);
  const [dash, recipe, profile] = await orNotFound(() =>
    Promise.all([getDashboard(user.id, id), getRecipe(user.id, id, rid), getOwnProfile(user.id)]),
  );
  const { locale, t } = await getI18n();
  const r = t.recipes;
  const theme = themeText(dash.theme, locale);
  const result = localizeWarning(evaluateRecipe(toDisclosure(recipe), profile), locale);
  const declared =
    recipe.allergenStatus === "UNKNOWN"
      ? []
      : recipe.allergens.map((a) => allergenName(a as AllergenCode, locale));

  return (
    <Shell neighborhoodId={id} active="recipes" theme={theme.id}>
      <Link href={`/n/${id}/recipes`} className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-muted hover:text-ink">
        ← {theme.copy.cookbook}
      </Link>

      <article className="bh-spellbook bh-page-in mt-2 p-5" aria-labelledby="recipe-title">
        <div className="flex items-start gap-4">
          <span aria-hidden="true" className="text-5xl">{recipe.emoji}</span>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-accent">
              {theme.categories[recipe.category as RecipeCategory] ?? recipe.category}
            </p>
            <h1 id="recipe-title" className="text-3xl font-black leading-tight text-ink">{recipe.title}</h1>
            <p className="mt-1 text-sm text-muted">
              {t.common.by(recipe.author.displayName)} · {t.common.portions(recipe.servings)}
            </p>
          </div>
        </div>
        {recipe.description && <p className="mt-4 leading-relaxed text-ink">{recipe.description}</p>}
        {recipe.dietaryTags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label={r.markedAs}>
            {recipe.dietaryTags.map((tag) => (
              <li key={tag} className="rounded-full border border-magic/50 px-3 py-1 text-xs font-bold text-magic">
                {preferenceName(tag as DietaryPreference, locale)}
              </li>
            ))}
          </ul>
        )}
      </article>

      <div className="mt-5">
        <MagicShield result={result} declaredAllergens={declared} profileHref={`/profile?n=${id}&next=/n/${id}/recipes/${rid}`} locale={locale} />
      </div>

      <section className="bh-card mt-5 p-5" aria-labelledby="disclosure-title">
        <h2 id="disclosure-title" className="text-lg font-black text-ink">{r.declared}</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div>
            <dt className="font-bold text-ink">{r.allergens}</dt>
            <dd className="text-muted">
              {recipe.allergenStatus === "UNKNOWN"
                ? r.notConfirmedLong
                : declared.length
                  ? declared.join(", ")
                  : r.noneOf14}
            </dd>
          </div>
          <div>
            <dt className="font-bold text-ink">{r.crossContact}</dt>
            <dd className="text-muted">
              {r.cc[recipe.crossContact]}
              {recipe.crossContact === "MAY_CONTAIN" && recipe.mayContain.length > 0 &&
                r.mayContain(recipe.mayContain.map((a) => allergenName(a as AllergenCode, locale)).join(", "))}
            </dd>
          </div>
        </dl>
      </section>

      <section className="bh-card mt-5 p-5" aria-labelledby="ingredients-title">
        <h2 id="ingredients-title" className="text-lg font-black text-ink">{r.ingredients}</h2>
        <ul className="mt-3 space-y-2">
          {recipe.ingredients.map((ing, i) => (
            <li key={i} className="flex gap-3 border-b border-muted/10 pb-2 text-ink last:border-0">
              <span className="min-w-20 font-bold text-accent">{ing.quantity || "—"}</span>
              <span>{ing.name}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="bh-card mt-5 p-5" aria-labelledby="steps-title">
        <h2 id="steps-title" className="text-lg font-black text-ink">{r.preparation}</h2>
        <ol className="mt-3 space-y-3">
          {recipe.steps.map((s, i) => (
            <li key={i} className="flex gap-3 text-ink">
              <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-sm font-black text-accent-ink">
                {i + 1}
              </span>
              <span className="leading-relaxed">{s}</span>
            </li>
          ))}
        </ol>
      </section>

      {recipe.canEdit && (
        <Link href={`/n/${id}/recipes/${rid}/edit`} className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full border-2 border-accent/60 font-bold text-accent">
          {r.edit}
        </Link>
      )}
    </Shell>
  );
}
