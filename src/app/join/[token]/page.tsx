import type { Metadata } from "next";
import Link from "next/link";
import { VillageScene } from "@/components/VillageScene";
import { SubmitButton } from "@/components/forms";
import { getCurrentUser } from "@/features/auth/session";
import { inspectInvitation } from "@/features/invitations/service";
import { acceptInvitationAction } from "@/features/invitations/actions";
import { db } from "@/server/db";
import { googleConfig } from "@/features/auth/google";
import { LocaleSwitch } from "@/components/LocaleSwitch";
import { getI18n } from "@/i18n/server";

export const metadata: Metadata = { title: "Ghost Pass", robots: { index: false } };

export default async function JoinPage({ params }: PageProps<"/join/[token]">) {
  const { token: raw } = await params;
  const token = decodeURIComponent(raw);
  const [inv, user] = await Promise.all([inspectInvitation(token), getCurrentUser()]);
  const here = `/join/${encodeURIComponent(token)}`;
  const { t } = await getI18n();
  const j = t.join;

  if (inv.state !== "VALID") {
    const [title, text] = j.recovery[inv.state];
    return (
      <Frame>
        <div role="alert" data-testid="invite-error" data-state={inv.state} className="bh-card border-2 border-caution p-5">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-caution">
            <span aria-hidden="true">⚠ </span>{j.problem}
          </p>
          <h1 className="mt-1 text-2xl font-black text-ink">{title}</h1>
          <p className="mt-2 text-muted">{text}</p>
        </div>
        <Link href="/" className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full border-2 border-muted/30 font-bold text-ink">
          {j.goHome}
        </Link>
      </Frame>
    );
  }

  const alreadyMember = user
    ? !!(await db.membership.findUnique({
        where: { userId_neighborhoodId: { userId: user.id, neighborhoodId: inv.neighborhoodId } },
        select: { id: true },
      }))
    : false;

  return (
    <Frame>
      <article aria-labelledby="pass-title" className="bh-parchment bh-page-in relative rounded-[2rem] px-6 pb-7 pt-8 text-center">
        <span aria-hidden="true" className="absolute inset-x-3 -top-2 h-4 rounded-full bg-gradient-to-b from-[#c99a5b] to-[#8a5a2b]" />
        <p className="text-xs font-black uppercase tracking-[0.25em] opacity-70">{t.common.pass}</p>
        <h1 id="pass-title" className="mt-2 font-display text-4xl leading-tight">
          {inv.neighborhoodName}
        </h1>
        <p className="mt-3">
          {j.invite}
        </p>
        <span aria-hidden="true" className="absolute inset-x-3 -bottom-2 h-4 rounded-full bg-gradient-to-b from-[#c99a5b] to-[#8a5a2b]" />
      </article>

      <div className="mt-8 space-y-3">
        {!user ? (
          <>
            {googleConfig() && (
              <a
                href={`/api/auth/google?next=${encodeURIComponent(here)}`}
                data-testid="google-join"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-white font-bold text-[#1f1f1f] shadow"
              >
                {j.google}
              </a>
            )}
            <Link href={`/sign-up?next=${encodeURIComponent(here)}`} className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-accent font-bold text-accent-ink">
              {j.createToJoin}
            </Link>
            <Link href={`/sign-in?next=${encodeURIComponent(here)}`} className="inline-flex min-h-12 w-full items-center justify-center rounded-full border-2 border-muted/30 font-bold text-ink">
              {j.haveAccount}
            </Link>
          </>
        ) : alreadyMember ? (
          <Link href={`/n/${inv.neighborhoodId}`} className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-accent font-bold text-accent-ink">
            {j.alreadyMember}
          </Link>
        ) : (
          <form action={acceptInvitationAction}>
            <input type="hidden" name="token" value={token} />
            <SubmitButton pendingLabel={j.joining}>{j.joinX(inv.neighborhoodName)}</SubmitButton>
            <p className="mt-3 text-center text-sm text-muted">{j.signedInAs(user.displayName)}</p>
          </form>
        )}
      </div>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" className="mx-auto max-w-md px-5 pb-16">
      <div className="flex items-center justify-between pt-8">
        <Link href="/" className="inline-flex min-h-11 items-center font-display text-4xl text-accent">BooHood</Link>
        <LocaleSwitch />
      </div>
      <div className="mt-5 overflow-hidden rounded-3xl border border-muted/15">
        <VillageScene className="block aspect-[750/260] w-full" />
      </div>
      <div className="mt-8">{children}</div>
    </main>
  );
}
