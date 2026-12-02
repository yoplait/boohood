import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth/session";
import { canReadFeedback, listFeedback } from "@/features/feedback/service";
import { dateLocale } from "@/i18n";
import { getI18n } from "@/i18n/server";

export const metadata: Metadata = { title: "Inbox", robots: { index: false } };

/** Owner-only list of suggestions. Anyone else gets a 404, so the page stays hidden. */
export default async function FeedbackInboxPage() {
  const user = await requireUser("/feedback/inbox");
  if (!canReadFeedback(user.email)) notFound();
  const [{ locale, t }, items] = await Promise.all([getI18n(), listFeedback(user.email)]);
  const f = t.feedback;
  const fmt = new Intl.DateTimeFormat(dateLocale(locale), { dateStyle: "medium", timeStyle: "short" });
  return (
    <main id="main" className="mx-auto max-w-xl px-5 pb-16">
      <div className="pt-8">
        <Link href="/" className="inline-flex min-h-11 items-center font-display text-4xl text-accent">BooHood</Link>
      </div>
      <h1 className="mt-6 text-3xl font-black text-ink">{f.inboxTitle} ({items.length})</h1>
      {items.length === 0 ? (
        <p className="bh-card mt-4 p-5 text-muted">{f.inboxEmpty}</p>
      ) : (
        <ul className="mt-4 space-y-3" data-testid="feedback-inbox">
          {items.map((it) => (
            <li key={it.id} className="bh-card p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-accent">
                {f.kinds[it.kind]} · {fmt.format(it.createdAt)} · {it.locale.toUpperCase()}
              </p>
              <p className="mt-2 whitespace-pre-wrap break-words text-ink">{it.message}</p>
              <p className="mt-2 text-xs text-muted">
                {f.from}: {it.user ? `${it.user.displayName} (${it.user.email})` : f.anonymous}
                {it.path && <> · {f.page}: <code>{it.path}</code></>}
                {it.email && (
                  <>
                    {" "}· {f.replyTo}: <a className="underline" href={`mailto:${it.email}`}>{it.email}</a>
                  </>
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
