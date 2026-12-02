"use client";

import { useActionState } from "react";
import { sendFeedbackAction, type FeedbackState } from "@/features/feedback/actions";
import { FEEDBACK_KINDS, FEEDBACK_MAX } from "@/features/feedback/schemas";
import { Field, FieldError, FormError, SubmitButton } from "@/components/forms";
import { useT } from "@/i18n/client";

const textarea =
  "block w-full rounded-xl border border-muted/25 bg-night/60 px-4 py-3 text-base text-ink placeholder:text-muted/60 focus:border-accent";

export function FeedbackForm({ from, defaultEmail }: { from?: string; defaultEmail?: string }) {
  const [state, action] = useActionState<FeedbackState, FormData>(sendFeedbackAction, {});
  const f = useT().feedback;
  const errs = state.fieldErrors ?? {};

  if (state.sent) {
    return (
      <div className="mt-6 space-y-4">
        <p role="status" data-testid="feedback-sent" className="rounded-xl border border-magic/50 bg-magic/10 px-4 py-3 font-bold text-magic">
          <span aria-hidden="true">🦉 </span>
          {f.thanks}
        </p>
        <a href="/feedback" className="inline-flex min-h-12 w-full items-center justify-center rounded-full border-2 border-muted/30 font-bold text-ink">
          {f.another}
        </a>
      </div>
    );
  }

  return (
    <form action={action} className="mt-6 space-y-5">
      {from && <input type="hidden" name="from" value={from} />}
      <FormError message={state.error === "RATE_LIMITED" ? f.rateLimited : state.error === "FAILED" ? f.failed : undefined} />

      <fieldset>
        <legend className="text-sm font-bold text-ink">{f.kind}</legend>
        <div className="mt-2 grid gap-2">
          {FEEDBACK_KINDS.map((k) => (
            <label key={k} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-muted/20 px-3 has-[:checked]:border-accent has-[:checked]:bg-surface-2">
              <input type="radio" name="kind" value={k} defaultChecked={k === "IDEA"} className="h-5 w-5 accent-[var(--bh-accent)]" />
              <span className="text-sm text-ink">{f.kinds[k]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor="f-message" className="block text-sm font-bold text-ink">{f.message}</label>
        <textarea
          id="f-message"
          name="message"
          rows={6}
          required
          minLength={5}
          maxLength={FEEDBACK_MAX}
          aria-describedby="f-message-hint"
          aria-invalid={errs.message?.length ? true : undefined}
          className={textarea}
        />
        <p id="f-message-hint" className="text-xs text-muted">{f.messageHint}</p>
        <FieldError errors={errs.message} />
      </div>

      <Field label={f.email} name="email" type="email" autoComplete="email" defaultValue={defaultEmail} hint={f.emailHint} errors={errs.email} />

      {/* Honeypot: hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="f-website">Website</label>
        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <SubmitButton pendingLabel={f.sending}>{f.send}</SubmitButton>
    </form>
  );
}
