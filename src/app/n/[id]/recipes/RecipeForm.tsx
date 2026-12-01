"use client";

import { useActionState, useState } from "react";
import { saveRecipeAction } from "@/features/recipes/actions";
import { Field, FieldError, FormError, SubmitButton } from "@/components/forms";
import { EU_ALLERGENS, DIETARY_PREFERENCES } from "@/features/allergens/taxonomy";
import { RECIPE_CATEGORIES, type RecipeCategory } from "@/features/recipes/categories";
import { RECIPE_EMOJIS } from "@/features/recipes/schemas";
import type { FormState } from "@/features/auth/actions";

export interface RecipeDefaults {
  title: string;
  description: string;
  servings: number;
  ingredients: { name: string; quantity: string }[];
  steps: string[];
  allergens: string[];
  allergenStatus: "DECLARED" | "UNKNOWN";
  crossContact: "NONE" | "MAY_CONTAIN" | "UNKNOWN";
  mayContain: string[];
  dietaryTags: string[];
  emoji: string;
  category: string;
}

const EMPTY: RecipeDefaults = {
  title: "",
  description: "",
  servings: 4,
  ingredients: [],
  steps: [],
  allergens: [],
  allergenStatus: "DECLARED",
  crossContact: "UNKNOWN",
  mayContain: [],
  dietaryTags: [],
  emoji: "🎃",
  category: "SWEET",
};

const textarea =
  "block w-full rounded-xl border border-muted/25 bg-night/60 px-4 py-3 text-base text-ink placeholder:text-muted/60 focus:border-accent";

export function RecipeForm({
  neighborhoodId,
  recipeId,
  defaults = EMPTY,
  categoryLabels,
}: {
  neighborhoodId: string;
  recipeId?: string;
  defaults?: RecipeDefaults;
  categoryLabels: Record<RecipeCategory, string>;
}) {
  const [state, action] = useActionState<FormState, FormData>(saveRecipeAction, {});
  const [crossContact, setCrossContact] = useState(defaults.crossContact);
  const errs = state.fieldErrors ?? {};

  return (
    <form action={action} className="mt-5 space-y-6" noValidate>
      <input type="hidden" name="neighborhoodId" value={neighborhoodId} />
      {recipeId && <input type="hidden" name="recipeId" value={recipeId} />}
      <FormError message={state.error ?? (Object.keys(errs).length ? "Please fix the highlighted fields." : undefined)} />

      <Field label="Recipe name" name="title" required maxLength={80} defaultValue={defaults.title} errors={errs.title} />

      <div className="space-y-1.5">
        <label htmlFor="f-description" className="block text-sm font-bold text-ink">Short description (optional)</label>
        <textarea id="f-description" name="description" rows={2} maxLength={400} defaultValue={defaults.description} className={textarea} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Servings" name="servings" type="number" inputMode="numeric" min={1} max={200} required defaultValue={defaults.servings} errors={errs.servings} />
        <div className="space-y-1.5">
          <label htmlFor="f-category" className="block text-sm font-bold text-ink">Category</label>
          <select id="f-category" name="category" defaultValue={defaults.category} className="block min-h-12 w-full rounded-xl border border-muted/25 bg-night/60 px-3 text-base text-ink">
            {RECIPE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{categoryLabels[c]}</option>
            ))}
          </select>
        </div>
      </div>

      <fieldset>
        <legend className="text-sm font-bold text-ink">Cover</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {RECIPE_EMOJIS.map((e) => (
            <label key={e} className="cursor-pointer">
              <input type="radio" name="emoji" value={e} defaultChecked={defaults.emoji === e} className="peer sr-only" />
              <span className="grid h-12 w-12 place-items-center rounded-xl border-2 border-muted/20 text-2xl peer-checked:border-accent peer-checked:bg-surface-2 peer-focus-visible:outline peer-focus-visible:outline-accent">
                <span aria-hidden="true">{e}</span>
                <span className="sr-only">Cover {e}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor="f-ingredients" className="block text-sm font-bold text-ink">Ingredients</label>
        <p id="f-ingredients-hint" className="text-xs text-muted">One per line. Optional quantity before a bar: <code>200 g | flour</code></p>
        <textarea
          id="f-ingredients"
          name="ingredients"
          rows={6}
          required
          aria-describedby="f-ingredients-hint"
          defaultValue={defaults.ingredients.map((i) => (i.quantity ? `${i.quantity} | ${i.name}` : i.name)).join("\n")}
          className={textarea}
        />
        <FieldError errors={errs.ingredients} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="f-steps" className="block text-sm font-bold text-ink">Preparation steps</label>
        <p id="f-steps-hint" className="text-xs text-muted">One step per line.</p>
        <textarea id="f-steps" name="steps" rows={5} required aria-describedby="f-steps-hint" defaultValue={defaults.steps.join("\n")} className={textarea} />
        <FieldError errors={errs.steps} />
      </div>

      <fieldset className="bh-card space-y-4 border-2 border-accent/30 p-4">
        <legend className="px-2 text-base font-black text-accent">Allergen disclosure</legend>
        <p className="text-sm text-muted">
          Neighbors use this to check their Magic Shield. Be accurate. If you are not sure, say so.
        </p>

        <div role="radiogroup" aria-labelledby="status-label" className="space-y-2">
          <p id="status-label" className="text-sm font-bold text-ink">Have you checked every ingredient label?</p>
          <Radio name="allergenStatus" value="DECLARED" label="Yes, the list below is complete" defaultChecked={defaults.allergenStatus === "DECLARED"} />
          <Radio name="allergenStatus" value="UNKNOWN" label="No, I am not sure" defaultChecked={defaults.allergenStatus === "UNKNOWN"} />
        </div>

        <AllergenChecks name="allergens" legend="Contains (EU 14 major allergens)" selected={defaults.allergens} />

        <div role="radiogroup" aria-labelledby="cc-label" className="space-y-2">
          <p id="cc-label" className="text-sm font-bold text-ink">Cross-contact in your kitchen</p>
          {(
            [
              ["NONE", "No known cross-contact"],
              ["MAY_CONTAIN", "May contain traces"],
              ["UNKNOWN", "I don't know"],
            ] as const
          ).map(([v, l]) => (
            <Radio key={v} name="crossContact" value={v} label={l} defaultChecked={defaults.crossContact === v} onChange={() => setCrossContact(v)} />
          ))}
        </div>

        {crossContact === "MAY_CONTAIN" && (
          <AllergenChecks name="mayContain" legend="May contain traces of" selected={defaults.mayContain} />
        )}
      </fieldset>

      <fieldset>
        <legend className="text-sm font-bold text-ink">Suitable for (optional)</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {DIETARY_PREFERENCES.map((p) => (
            <Chip key={p.code} name="dietaryTags" value={p.code} label={p.label} defaultChecked={defaults.dietaryTags.includes(p.code)} />
          ))}
        </div>
      </fieldset>

      <SubmitButton pendingLabel="Writing the spell…">{recipeId ? "Save changes" : "Publish recipe"}</SubmitButton>
    </form>
  );
}

function Radio({
  name,
  value,
  label,
  defaultChecked,
  onChange,
}: {
  name: string;
  value: string;
  label: string;
  defaultChecked?: boolean;
  onChange?: () => void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-muted/20 px-3 has-[:checked]:border-accent has-[:checked]:bg-surface-2">
      <input type="radio" name={name} value={value} defaultChecked={defaultChecked} onChange={onChange} className="h-5 w-5 accent-[var(--bh-accent)]" />
      <span className="text-sm text-ink">{label}</span>
    </label>
  );
}

function AllergenChecks({ name, legend, selected }: { name: string; legend: string; selected: string[] }) {
  return (
    <fieldset>
      <legend className="text-sm font-bold text-ink">{legend}</legend>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {EU_ALLERGENS.map((a) => (
          <Chip key={a.code} name={name} value={a.code} label={a.short} defaultChecked={selected.includes(a.code)} />
        ))}
      </div>
    </fieldset>
  );
}

function Chip({ name, value, label, defaultChecked }: { name: string; value: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-muted/20 px-3 text-sm text-ink has-[:checked]:border-accent has-[:checked]:bg-surface-2">
      <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} className="h-5 w-5 accent-[var(--bh-accent)]" />
      {label}
    </label>
  );
}
