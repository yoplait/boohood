import Link from "next/link";
import { ShieldBadge } from "@/components/MagicShield";
import { allergenLabel, type AllergenCode } from "@/features/allergens/taxonomy";
import { evaluateRecipe, type DietaryProfileInput } from "@/features/allergens/warnings";
import { toDisclosure } from "@/features/recipes/disclosure";
import type { RecipeCategory } from "@/features/recipes/categories";

type Row = {
  id: string;
  title: string;
  servings: number;
  emoji: string;
  category: string;
  allergens: string[];
  allergenStatus: "DECLARED" | "UNKNOWN";
  crossContact: "NONE" | "MAY_CONTAIN" | "UNKNOWN";
  mayContain: string[];
  dietaryTags: string[];
  author: { displayName: string };
};

export function RecipeList({
  neighborhoodId,
  recipes,
  profile,
  categoryLabels,
}: {
  neighborhoodId: string;
  recipes: Row[];
  profile: DietaryProfileInput | null;
  categoryLabels: Record<RecipeCategory, string>;
}) {
  return (
    <ul className="space-y-3" data-testid="recipe-list">
      {recipes.map((r) => {
        const result = evaluateRecipe(toDisclosure(r), profile);
        return (
          <li key={r.id}>
            <Link
              href={`/n/${neighborhoodId}/recipes/${r.id}`}
              className="bh-card flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:border-accent/50"
            >
              <span aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-night/60 text-3xl">
                {r.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold uppercase tracking-wider text-accent">
                  {categoryLabels[r.category as RecipeCategory] ?? r.category}
                </span>
                <span className="block truncate text-lg font-bold text-ink">{r.title}</span>
                <span className="block text-sm text-muted">
                  By {r.author.displayName} · {r.servings} {r.servings === 1 ? "portion" : "portions"}
                </span>
                <span className="mt-1 block truncate text-xs text-muted">
                  {r.allergenStatus === "UNKNOWN"
                    ? "Allergens not confirmed"
                    : r.allergens.length
                      ? `Contains: ${r.allergens.map((a) => allergenLabel(a as AllergenCode)).join(", ")}`
                      : "No listed allergens declared"}
                </span>
                <span className="mt-2 block">
                  <ShieldBadge level={result.level} />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
