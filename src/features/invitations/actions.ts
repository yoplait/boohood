"use server";

import QRCode from "qrcode";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/features/auth/session";
import {
  createInvitation,
  invitationUrl,
  redeemInvitation,
  revokeInvitation,
} from "./service";
import { AccessDeniedError } from "@/server/errors";
import { log } from "@/server/logger";

const idSchema = z.string().min(1).max(64);

export interface InviteState {
  url?: string;
  qrSvg?: string;
  expiresAt?: string;
  error?: string;
}

export async function createInvitationAction(
  _prev: InviteState,
  fd: FormData,
): Promise<InviteState> {
  const neighborhoodId = idSchema.parse(fd.get("neighborhoodId"));
  const user = await requireUser(`/n/${neighborhoodId}/invite`);
  try {
    const inv = await createInvitation(user.id, neighborhoodId);
    const url = invitationUrl(inv.token);
    const qrSvg = await QRCode.toString(url, {
      type: "svg",
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#1a1030", light: "#f8ddaa" },
    });
    log.info("invitation.created", { neighborhoodId, invitationId: inv.id });
    revalidatePath(`/n/${neighborhoodId}/invite`);
    return { url, qrSvg, expiresAt: inv.expiresAt.toISOString() };
  } catch (e) {
    if (e instanceof AccessDeniedError) return { error: e.message };
    throw e;
  }
}

export async function revokeInvitationAction(fd: FormData): Promise<void> {
  const neighborhoodId = idSchema.parse(fd.get("neighborhoodId"));
  const invitationId = idSchema.parse(fd.get("invitationId"));
  const user = await requireUser(`/n/${neighborhoodId}/invite`);
  await revokeInvitation(user.id, neighborhoodId, invitationId);
  log.info("invitation.revoked", { neighborhoodId, invitationId });
  revalidatePath(`/n/${neighborhoodId}/invite`);
}

export async function acceptInvitationAction(fd: FormData): Promise<void> {
  const token = z.string().min(1).max(128).parse(fd.get("token"));
  const user = await requireUser(`/join/${encodeURIComponent(token)}`);
  const result = await redeemInvitation(user.id, token);
  if (!result.ok) redirect(`/join/${encodeURIComponent(token)}`);
  log.info("invitation.redeemed", {
    neighborhoodId: result.neighborhoodId,
    alreadyMember: result.alreadyMember,
  });
  redirect(`/n/${result.neighborhoodId}?welcome=1`);
}
