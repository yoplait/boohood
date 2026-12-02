/**
 * Sign in with Google (OpenID Connect, authorization code flow with PKCE and state).
 *
 * No OAuth library: the Arctic docs (checked with the Context7 MCP on 2026-12-02) now
 * publish plain example code instead of library functions, so the flow is implemented
 * here with fetch against Google's documented endpoints. Pure helpers are exported for tests.
 *
 * The ID token comes straight from Google's token endpoint over TLS, so OpenID Connect
 * Core §3.1.3.7 allows skipping the signature check; issuer, audience and expiry are
 * still validated.
 */
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
export const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
export const GOOGLE_ISSUERS = ["https://accounts.google.com", "accounts.google.com"];
export const OAUTH_COOKIE = "bh_google_oauth";

export interface GoogleConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

/** Returns null when Google sign-in is not configured, so the button stays hidden. */
export function googleConfig(env: Record<string, string | undefined> = process.env): GoogleConfig | null {
  const clientId = env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  const base = (env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return { clientId, clientSecret, redirectUri: `${base}/api/auth/google/callback` };
}

export function randomToken(): string {
  return randomBytes(32).toString("base64url");
}

/** RFC 7636 S256 code challenge. */
export function codeChallenge(verifier: string): string {
  return createHash("sha256").update(verifier, "ascii").digest("base64url");
}

export function authorizationUrl(cfg: GoogleConfig, state: string, verifier: string): string {
  const url = new URL(GOOGLE_AUTH_URL);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", cfg.clientId);
  url.searchParams.set("redirect_uri", cfg.redirectUri);
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", codeChallenge(verifier));
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export interface GoogleIdentity {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
}

export class GoogleAuthError extends Error {
  constructor(public reason: string) {
    super(`Google sign-in failed: ${reason}`);
    this.name = "GoogleAuthError";
  }
}

/** Decode and validate the claims of an ID token received from Google's token endpoint. */
export function identityFromIdToken(
  idToken: string,
  clientId: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): GoogleIdentity {
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new GoogleAuthError("malformed id_token");
  let claims: Record<string, unknown>;
  try {
    claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch {
    throw new GoogleAuthError("unreadable id_token");
  }
  if (!GOOGLE_ISSUERS.includes(String(claims.iss))) throw new GoogleAuthError("wrong issuer");
  const aud = claims.aud;
  if (!(aud === clientId || (Array.isArray(aud) && aud.includes(clientId)))) {
    throw new GoogleAuthError("wrong audience");
  }
  if (typeof claims.exp !== "number" || claims.exp < nowSeconds - 60) throw new GoogleAuthError("expired id_token");
  if (typeof claims.sub !== "string" || !claims.sub) throw new GoogleAuthError("missing subject");
  if (typeof claims.email !== "string" || !claims.email) throw new GoogleAuthError("missing email");
  const email = claims.email.trim().toLowerCase();
  const name = (typeof claims.name === "string" && claims.name.trim()) || email.split("@")[0];
  return {
    sub: claims.sub,
    email,
    emailVerified: claims.email_verified === true || claims.email_verified === "true",
    name: name.slice(0, 60),
  };
}

/** Exchange the authorization code for tokens and return the validated identity. */
export async function exchangeCode(
  cfg: GoogleConfig,
  code: string,
  verifier: string,
  fetchImpl: typeof fetch = fetch,
): Promise<GoogleIdentity> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: cfg.redirectUri,
    code_verifier: verifier,
    client_id: cfg.clientId,
    client_secret: cfg.clientSecret,
  });
  const res = await fetchImpl(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body,
  });
  const json = (await res.json().catch(() => ({}))) as { id_token?: string; error?: string };
  if (!res.ok || !json.id_token) throw new GoogleAuthError(json.error ?? `token endpoint ${res.status}`);
  return identityFromIdToken(json.id_token, cfg.clientId);
}
