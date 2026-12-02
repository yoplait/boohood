"use client";

import { useActionState } from "react";
import { saveProfileAction, type ProfileState } from "@/features/allergens/actions";
import { EU_ALLERGENS, DIETARY_PREFERENCES } from "@/features/allergens/taxonomy";
import { FormError, SubmitButton } from "@/components/forms";
import { useLocale, useT } from "@/i18n/client";
import { allergenName, preferenceName } from "@/i18n";

export function ProfileForm({
  defaults,
  next,
}: {
  defaults: { allergies: string[]; intolerances: string[]; preferences: string[] };
  next?: string;
}) {
  const [state, action] = useActionState<ProfileState, FormData>(saveProfileAction, {});
  const p = useT().profile;
  const locale = useLocale();
  const allergenItems = EU_ALLERGENS.map((a) => ({ code: a.code, label: locale === "es" ? allergenName(a.code, locale) : a.short }));
  return (
    <form action={action} className="mt-6 space-y-6">
      {next && <input type="hidden" name="next" value={next} />}
      <FormError message={state.error} />
      {state.saved && (
        <p role="status" className="rounded-xl border border-magic/50 bg-magic/10 px-4 py-3 font-bold text-magic">
          <span aria-hidden="true">🛡️ </span>{p.saved}
        </p>
      )}

      <Group
        name="allergies"
        title={p.allergies[0]}
        help={p.allergies[1]}
        items={allergenItems}
        selected={defaults.allergies}
      />
      <Group
        name="intolerances"
        title={p.intolerances[0]}
        help={p.intolerances[1]}
        items={allergenItems}
        selected={defaults.intolerances}
      />
      <Group
        name="preferences"
        title={p.preferences[0]}
        help={p.preferences[1]}
        items={DIETARY_PREFERENCES.map((d) => ({ code: d.code, label: preferenceName(d.code, locale) }))}
        selected={defaults.preferences}
      />

      <SubmitButton pendingLabel={p.saving}>{p.save}</SubmitButton>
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
