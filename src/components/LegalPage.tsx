import Link from "next/link";

/** Shared frame for the privacy policy and the terms of service. */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <main id="main" className="mx-auto max-w-xl px-5 pb-16">
      <div className="pt-8">
        <Link href="/" className="font-display text-4xl text-accent">BooHood</Link>
      </div>
      <article className="bh-card mt-6 space-y-4 p-6 leading-relaxed text-ink [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-black [&_li]:ml-5 [&_li]:list-disc [&_a]:text-accent [&_a]:underline">
        <h1 className="text-3xl font-black">{title}</h1>
        <p className="text-sm text-muted">Last updated: {updated}</p>
        {children}
      </article>
      <nav aria-label="Legal" className="mt-6 flex gap-4 text-sm text-muted">
        <Link href="/privacy" className="underline">Privacy policy</Link>
        <Link href="/terms" className="underline">Terms of service</Link>
      </nav>
    </main>
  );
}
