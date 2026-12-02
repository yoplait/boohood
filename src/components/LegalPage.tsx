import Link from "next/link";
import { LocaleSwitch } from "./LocaleSwitch";
import type { Locale } from "@/i18n";

const LABELS: Record<Locale, { updated: string; nav: string; privacy: string; terms: string; feedback: string }> = {
  en: { updated: "Last updated", nav: "Legal", privacy: "Privacy policy", terms: "Terms of service", feedback: "Suggestions" },
  es: { updated: "Última actualización", nav: "Información legal", privacy: "Política de privacidad", terms: "Condiciones de uso", feedback: "Sugerencias" },
};

/** Shared frame for the privacy policy and the terms of service. */
export function LegalPage({
  title,
  updated,
  locale,
  children,
}: {
  title: string;
  updated: string;
  locale: Locale;
  children: React.ReactNode;
}) {
  const l = LABELS[locale];
  return (
    <main id="main" className="mx-auto max-w-xl px-5 pb-16">
      <div className="flex items-center justify-between pt-8">
        <Link href="/" className="inline-flex min-h-11 items-center font-display text-4xl text-accent">BooHood</Link>
        <LocaleSwitch />
      </div>
      <article className="bh-card mt-6 space-y-4 p-6 leading-relaxed text-ink [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-black [&_li]:ml-5 [&_li]:list-disc [&_a]:text-accent [&_a]:underline">
        <h1 className="text-3xl font-black">{title}</h1>
        <p className="text-sm text-muted">{l.updated}: {updated}</p>
        {children}
      </article>
      <nav aria-label={l.nav} className="mt-6 flex flex-wrap gap-x-4 text-sm text-muted">
        <Link href="/privacy" className="inline-flex min-h-11 items-center underline">{l.privacy}</Link>
        <Link href="/terms" className="inline-flex min-h-11 items-center underline">{l.terms}</Link>
        <Link href="/feedback" className="inline-flex min-h-11 items-center underline">{l.feedback}</Link>
      </nav>
    </main>
  );
}
