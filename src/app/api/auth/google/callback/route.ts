import { NextResponse, type NextRequest } from "next/server";
import { exchangeCode, googleConfig, OAUTH_COOKIE, safeEqual } from "@/features/auth/google";
import { linkOrCreateGoogleUser } from "@/features/auth/accounts";
import { createSession } from "@/features/auth/session";
import { nextPathSchema } from "@/features/auth/schemas";
import { log } from "@/server/logger";

export const dynamic = "force-dynamic";

function fail(request: NextRequest, reason: string) {
  log.warn("auth.google.failed", { reason });
  const res = NextResponse.redirect(new URL(`/sign-in?error=google_${reason}`, request.url));
  res.cookies.delete({ name: OAUTH_COOKIE, path: "/api/auth/google" });
  return res;
}

/** Google redirects here with ?code&state. Validate, link or create the user, start a session. */
export async function GET(request: NextRequest) {
  const cfg = googleConfig();
  if (!cfg) return fail(request, "unavailable");

  const params = request.nextUrl.searchParams;
  if (params.get("error")) return fail(request, "cancelled");

  let stored: { state?: string; verifier?: string; next?: string } = {};
  try {
    stored = JSON.parse(request.cookies.get(OAUTH_COOKIE)?.value ?? "{}");
  } catch {
    stored = {};
  }
  const code = params.get("code");
  const state = params.get("state");
  if (!code || !state || !stored.state || !stored.verifier || !safeEqual(state, stored.state)) {
    return fail(request, "state");
  }

  try {
    const identity = await exchangeCode(cfg, code, stored.verifier);
    const result = await linkOrCreateGoogleUser(identity);
    if (!result.ok) return fail(request, "unverified");
    await createSession(result.userId);
    log.info("auth.google.signed_in", { userId: result.userId, created: result.created });
    const res = NextResponse.redirect(new URL(nextPathSchema.parse(stored.next ?? "/"), request.url));
    res.cookies.delete({ name: OAUTH_COOKIE, path: "/api/auth/google" });
    return res;
  } catch {
    return fail(request, "exchange");
  }
}
