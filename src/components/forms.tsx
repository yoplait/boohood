"use client";

import { useFormStatus } from "react-dom";
import { useState } from "react";
import { useLocale, useT } from "@/i18n/client";
import { translateError } from "@/i18n";

export function SubmitButton({
  children,
  pendingLabel,
  className = "",
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  const t = useT();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 text-base font-bold text-accent-ink shadow-[0_8px_30px_-10px_var(--bh-accent)] transition hover:brightness-110 disabled:opacity-70 ${className}`}
    >
      {pending ? (pendingLabel ?? t.loading) : children}
    </button>
  );
}

export function Field({
  label,
  name,
  type = "text",
  errors,
  hint,
  ...rest
}: {
  label: string;
  name: string;
  type?: string;
  errors?: string[];
  hint?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `f-${name}`;
  const describedBy = [hint ? `${id}-hint` : null, errors?.length ? `${id}-err` : null]
    .filter(Boolean)
    .join(" ");
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-bold text-ink">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        aria-invalid={errors?.length ? true : undefined}
        aria-describedby={describedBy || undefined}
        className="block min-h-12 w-full rounded-xl border border-muted/25 bg-night/60 px-4 text-base text-ink placeholder:text-muted/60 focus:border-accent"
        {...rest}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-err`} errors={errors} />
    </div>
  );
}

export function FieldError({ id, errors }: { id?: string; errors?: string[] }) {
  const locale = useLocale();
  if (!errors?.length) return null;
  return (
    <p id={id} className="text-sm font-semibold text-danger">
      <span aria-hidden="true">⚠ </span>
      {translateError(errors[0], locale)}
    </p>
  );
}

export function FormError({ message }: { message?: string }) {
  const locale = useLocale();
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl border border-danger/50 bg-danger/10 px-4 py-3 text-sm font-semibold text-danger">
      <span aria-hidden="true">⚠ </span>
      {translateError(message, locale)}
    </p>
  );
}

export function CopyButton({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const t = useT();
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
      className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-parchment-ink/40 px-5 text-sm font-bold text-parchment-ink hover:bg-parchment-ink/10"
    >
      <span aria-live="polite">{copied ? t.invite.copied : (label ?? t.invite.copy)}</span>
    </button>
  );
}
