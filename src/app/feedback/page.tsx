import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { LocaleSwitch } from "@/components/LocaleSwitch";
import { getCurrentUser } from "@/features/auth/session";
import { safeFeedbackPath } from "@/features/feedback/schemas";
import { canReadFeedback } from "@/features/feedback/service";
import { getI18n } from "@/i18n/server";
import { FeedbackForm } from "./FeedbackForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.feedback.title };
}

export default async function FeedbackPage() {
  const [{ t }, user, h] = await Promise.all([getI18n(), getCurrentUser(), headers()]);
  const f = t.feedback;
  const ref = h.get("referer");
  const from = ref && ref.startsWith(process.env.APP_URL ?? "\u0000") ? safeFeedbackPath(ref) : undefined;
  return (
    <main id="main" className="mx-auto max-w-xl px-5 pb-16">
      <div className="flex items-center justify-between pt-8">
        <Link href="/" className="inline-flex min-h-11 items-center font-display text-4xl text-accent">BooHood</Link>
        <LocaleSwitch />
      </div>
      <section className="bh-card mt-6 p-6" aria-labelledby="feedback-title">
        <h1 id="feedback-title" className="text-3xl font-black text-ink">
          <span aria-hidden="true">💡 </span>
          {f.title}
        </h1>
        <p className="mt-2 text-muted">{f.intro}</p>
        <FeedbackForm from={from} defaultEmail={user?.email} />
      </section>
      {canReadFeedback(user?.email) && (
        <p className="mt-4 text-center text-sm">
          <Link href="/feedback/inbox" className="font-bold text-accent underline">{f.inboxTitle}</Link>
        </p>
      )}
      <p className="mt-6 text-center text-xs text-muted">
        <Link href="/" className="underline">{t.common.back}</Link> ·{" "}
        <Link href="/privacy" className="underline">{t.common.privacy}</Link>
      </p>
    </main>
  );
}
