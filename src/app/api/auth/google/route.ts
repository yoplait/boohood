import { NextResponse, type NextRequest } from "next/server";
import { authorizationUrl, googleConfig, OAUTH_COOKIE, randomToken } from "@/features/auth/google";
import { nextPathSchema } from "@/features/auth/schemas";

export const dynamic = "force-dynamic";

/** Start "Continue with Google": store state, PKCE verifier and return path, then redirect. */
export async function GET(request: NextRequest) {
  const cfg = googleConfig();
  if (!cfg) return NextResponse.redirect(new URL("/sign-in?error=google_unavailable", request.url));

  const state = randomToken();
  const verifier = randomToken();
  const next = nextPathSchema.parse(request.nextUrl.searchParams.get("next") ?? "/");

  const res = NextResponse.redirect(authorizationUrl(cfg, state, verifier));
  res.cookies.set(OAUTH_COOKIE, JSON.stringify({ state, verifier, next }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth/google",
    maxAge: 600,
  });
  return res;
}
