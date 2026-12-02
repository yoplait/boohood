"use client";

import { useActionState } from "react";
import { createInvitationAction, type InviteState } from "@/features/invitations/actions";
import { CopyButton, FormError, SubmitButton } from "@/components/forms";
import { useLocale, useT } from "@/i18n/client";
import { dateLocale } from "@/i18n/locale";

export function InvitePanel({
  neighborhoodId,
  neighborhoodName,
}: {
  neighborhoodId: string;
  neighborhoodName: string;
}) {
  const [state, action] = useActionState<InviteState, FormData>(createInvitationAction, {});
  const tr = useT();
  const iv = tr.invite;
  const locale = useLocale();

  return (
    <div className="mt-6">
      <FormError message={state.error} />
      {state.url && state.qrSvg ? (
        <article
          aria-labelledby="scroll-title"
          className="bh-parchment bh-page-in relative mx-auto max-w-sm rounded-[2rem] px-6 pb-6 pt-8 shadow-[0_30px_80px_-20px_rgba(248,221,170,0.45)]"
        >
          <ScrollRoll position="top" />
          <p className="text-center text-xs font-black uppercase tracking-[0.25em] opacity-70">
            {tr.common.pass}
          </p>
          <h2 id="scroll-title" className="mt-1 text-center font-display text-3xl leading-tight">
            {iv.youAreInvited(neighborhoodName)}
          </h2>
          <div
            className="mx-auto mt-4 w-56 rounded-xl bg-[#f8ddaa] p-2 ring-4 ring-[#3b2412]/20"
            role="img"
            aria-label={iv.qrLabel(neighborhoodName)}
            data-testid="invite-qr"
            // SVG generated on the server by the qrcode library from our own URL.
            dangerouslySetInnerHTML={{ __html: state.qrSvg }}
          />
          <p className="mt-4 text-center text-sm">{iv.scan}</p>
          <p className="mt-2 break-all rounded-lg bg-[#3b2412]/10 p-3 text-center font-mono text-xs" data-testid="invite-url">
            {state.url}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <CopyButton value={state.url} />
          </div>
          <p className="mt-4 text-center text-xs opacity-80">
            {iv.expires(state.expiresAt ? new Date(state.expiresAt).toLocaleDateString(dateLocale(locale)) : "+14")}
          </p>
          <ScrollRoll position="bottom" />
        </article>
      ) : null}

      <form action={action} className="mt-6">
        <input type="hidden" name="neighborhoodId" value={neighborhoodId} />
        <SubmitButton pendingLabel={iv.creating}>
          {state.url ? iv.another : iv.create}
        </SubmitButton>
      </form>
    </div>
  );
}

function ScrollRoll({ position }: { position: "top" | "bottom" }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute inset-x-3 h-4 rounded-full bg-gradient-to-b from-[#c99a5b] to-[#8a5a2b] shadow ${
        position === "top" ? "-top-2" : "-bottom-2"
      }`}
    />
  );
}
