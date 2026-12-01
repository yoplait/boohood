import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { MagicShield } from "@/components/MagicShield";
import { requireUser } from "@/features/auth/session";
import { getDashboard } from "@/features/neighborhoods/service";
import { getRecipe, toDisclosure } from "@/features/recipes/service";
import { getOwnProfile } from "@/features/allergens/profile";
import { evaluateRecipe } from "@/features/allergens/warnings";
import { allergenLabel, preferenceLabel, type AllergenCode, type DietaryPreference } from "@/features/allergens/taxonomy";
import type { RecipeCategory } from "@/features/recipes/categories";
import { getTheme } from "@/theme/themes";
import { orNotFound } from "../../guard";

export const metadata: Metadata = { title: "Recipe" };

const CROSS_CONTACT_TEXT = {
  NONE: "The cook declares no known cross-contact.",
  MAY_CONTAIN: "The cook declares possible cross-contact.",
  UNKNOWN: "Cross-contact has not been declared.",
} as const;

export default async function RecipePage({ params }: PageProps<"/n/[id]/recipes/[rid]">) {
  const { id, rid } = await params;
  const user = await requireUser(`/n/${id}/recipes/${rid}`);
  const [dash, recipe, profile] = await orNotFound(() =>
    Promise.all([getDashboard(user.id, id), getRecipe(user.id, id, rid), getOwnProfile(user.id)]),
  );
  const theme = getTheme(dash.theme);
  const result = evaluateRecipe(toDisclosure(recipe), profile);
  const declared =
    recipe.allergenStatus === "UNKNOWN"
      ? []
      : recipe.allergens.map((a) => allergenLabel(a as AllergenCode));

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
              By {recipe.author.displayName} · {recipe.servings} {recipe.servings === 1 ? "portion" : "portions"}
            </p>
          </div>
        </div>
        {recipe.description && <p className="mt-4 leading-relaxed text-ink">{recipe.description}</p>}
        {recipe.dietaryTags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Marked by the cook as">
            {recipe.dietaryTags.map((t) => (
              <li key={t} className="rounded-full border border-magic/50 px-3 py-1 text-xs font-bold text-magic">
                {preferenceLabel(t as DietaryPreference)}
              </li>
            ))}
          </ul>
        )}
      </article>

      <div className="mt-5">
        <MagicShield result={result} declaredAllergens={declared} profileHref={`/profile?n=${id}&next=/n/${id}/recipes/${rid}`} />
      </div>

      <section className="bh-card mt-5 p-5" aria-labelledby="disclosure-title">
        <h2 id="disclosure-title" className="text-lg font-black text-ink">What the cook declared</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div>
            <dt className="font-bold text-ink">Allergens</dt>
            <dd className="text-muted">
              {recipe.allergenStatus === "UNKNOWN"
                ? "Not confirmed by the cook."
                : declared.length
                  ? declared.join(", ")
                  : "None of the 14 major allergens declared."}
            </dd>
          </div>
          <div>
            <dt className="font-bold text-ink">Cross-contact</dt>
            <dd className="text-muted">
              {CROSS_CONTACT_TEXT[recipe.crossContact]}
              {recipe.crossContact === "MAY_CONTAIN" && recipe.mayContain.length > 0 &&
                ` May contain: ${recipe.mayContain.map((a) => allergenLabel(a as AllergenCode)).join(", ")}.`}
            </dd>
          </div>
        </dl>
      </section>

      <section className="bh-card mt-5 p-5" aria-labelledby="ingredients-title">
        <h2 id="ingredients-title" className="text-lg font-black text-ink">Ingredients</h2>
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
        <h2 id="steps-title" className="text-lg font-black text-ink">Preparation</h2>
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
          Edit recipe
        </Link>
      )}
    </Shell>
  );
}
