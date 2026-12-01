"use client";

import { useActionState } from "react";
import { saveProfileAction, type ProfileState } from "@/features/allergens/actions";
import { EU_ALLERGENS, DIETARY_PREFERENCES } from "@/features/allergens/taxonomy";
import { FormError, SubmitButton } from "@/components/forms";

export function ProfileForm({
  defaults,
  next,
}: {
  defaults: { allergies: string[]; intolerances: string[]; preferences: string[] };
  next?: string;
}) {
  const [state, action] = useActionState<ProfileState, FormData>(saveProfileAction, {});
  return (
    <form action={action} className="mt-6 space-y-6">
      {next && <input type="hidden" name="next" value={next} />}
      <FormError message={state.error} />
      {state.saved && (
        <p role="status" className="rounded-xl border border-magic/50 bg-magic/10 px-4 py-3 font-bold text-magic">
          <span aria-hidden="true">🛡️ </span>Your Magic Shield is saved.
        </p>
      )}

      <Group
        name="allergies"
        title="Allergies"
        help="Can cause a serious reaction. Matching recipes show a Conflict."
        items={EU_ALLERGENS.map((a) => ({ code: a.code, label: a.short }))}
        selected={defaults.allergies}
      />
      <Group
        name="intolerances"
        title="Intolerances"
        help="Cause discomfort, for example lactose. Matching recipes also show a Conflict."
        items={EU_ALLERGENS.map((a) => ({ code: a.code, label: a.short }))}
        selected={defaults.intolerances}
      />
      <Group
        name="preferences"
        title="Dietary preferences"
        help="Lifestyle choices. Recipes not marked for them show Check with cook."
        items={DIETARY_PREFERENCES.map((p) => ({ code: p.code, label: p.label }))}
        selected={defaults.preferences}
      />

      <SubmitButton pendingLabel="Casting the shield…">Save my Magic Shield</SubmitButton>
    </form>
  );
}

function Group({
  name,
  title,
  help,
  items,
  selected,
}: {
  name: string;
  title: string;
  help: string;
  items: { code: string; label: string }[];
  selected: string[];
}) {
  return (
    <fieldset className="bh-card p-4" aria-describedby={`${name}-help`}>
      <legend className="px-2 text-lg font-black text-ink">{title}</legend>
      <p id={`${name}-help`} className="text-sm text-muted">{help}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {items.map((it) => (
          <label
            key={it.code}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-muted/20 px-3 text-sm text-ink has-[:checked]:border-accent has-[:checked]:bg-surface-2"
          >
            <input type="checkbox" name={name} value={it.code} defaultChecked={selected.includes(it.code)} className="h-5 w-5 accent-[var(--bh-accent)]" />
            {it.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
