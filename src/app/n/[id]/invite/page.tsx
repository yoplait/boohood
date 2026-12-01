import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/features/auth/session";
import { getDashboard } from "@/features/neighborhoods/service";
import { listActiveInvitations } from "@/features/invitations/service";
import { revokeInvitationAction } from "@/features/invitations/actions";
import { resolveTheme } from "@/theme/themes";
import { orNotFound } from "../guard";
import { InvitePanel } from "./InvitePanel";

export const metadata: Metadata = { title: "Ghost Pass invitations" };

export default async function InvitePage({ params }: PageProps<"/n/[id]/invite">) {
  const { id } = await params;
  const user = await requireUser(`/n/${id}/invite`);
  const [dash, invites] = await orNotFound(() =>
    Promise.all([getDashboard(user.id, id), listActiveInvitations(user.id, id)]),
  );

  return (
    <Shell neighborhoodId={id} active="village" theme={resolveTheme(dash.theme)}>
      <Link href={`/n/${id}`} className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-muted hover:text-ink">
        ← Back to {dash.name}
      </Link>
      <h1 className="mt-2 text-3xl font-black text-ink">Ghost Pass</h1>
      <p className="mt-1 text-muted">
        Create a magic invitation scroll. Share the QR code on a door, a poster or a group chat. Each
        pass lasts 14 days and you can revoke it at any time.
      </p>

      <InvitePanel neighborhoodId={id} neighborhoodName={dash.name} />

      <section className="mt-8" aria-labelledby="active-title">
        <h2 id="active-title" className="text-xl font-black text-ink">Active passes</h2>
        {invites.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No active passes.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {invites.map((inv) => (
              <li key={inv.id} className="bh-card flex items-center justify-between gap-3 p-4">
                <span className="text-sm text-ink">
                  Created {inv.createdAt.toLocaleDateString("en-GB")}
                  <span className="block text-xs text-muted">
                    Expires {inv.expiresAt.toLocaleDateString("en-GB")}
                  </span>
                </span>
                <form action={revokeInvitationAction}>
                  <input type="hidden" name="neighborhoodId" value={id} />
                  <input type="hidden" name="invitationId" value={inv.id} />
                  <button type="submit" className="min-h-11 rounded-full border border-danger/60 px-4 text-sm font-bold text-danger hover:bg-danger/10">
                    Revoke
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-muted">
          For privacy, a pass link is shown only once, when you create it.
        </p>
      </section>
    </Shell>
  );
}
