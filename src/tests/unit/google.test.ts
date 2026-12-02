/** Sign in with Google: PKCE, authorization URL, ID token validation and code exchange. */
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  authorizationUrl,
  codeChallenge,
  exchangeCode,
  googleConfig,
  GoogleAuthError,
  identityFromIdToken,
  randomToken,
  safeEqual,
} from "@/features/auth/google";

const cfg = { clientId: "client-123.apps.googleusercontent.com", clientSecret: "s3cret", redirectUri: "https://boohood.example/api/auth/google/callback" };
const now = 1_800_000_000;
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
const token = (claims: object) => `${b64({ alg: "RS256" })}.${b64(claims)}.sig`;
const good = { iss: "https://accounts.google.com", aud: cfg.clientId, exp: now + 3600, sub: "1089", email: "Ana@Example.com", email_verified: true, name: "Ana" };

describe("configuration", () => {
  it("is disabled unless both client id and secret are set", () => {
    expect(googleConfig({})).toBeNull();
    expect(googleConfig({ GOOGLE_CLIENT_ID: "x" })).toBeNull();
    expect(googleConfig({ GOOGLE_CLIENT_ID: "x", GOOGLE_CLIENT_SECRET: "y", APP_URL: "https://b.example/" })?.redirectUri)
      .toBe("https://b.example/api/auth/google/callback");
  });
});

describe("PKCE", () => {
  it("matches the RFC 7636 appendix B test vector", () => {
    expect(codeChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk")).toBe("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
  });

  it("generates verifiers within the RFC length and alphabet", () => {
    for (let i = 0; i < 200; i++) expect(randomToken()).toMatch(/^[A-Za-z0-9_-]{43,128}$/);
  });

  it("builds an authorization URL with state, S256 challenge and minimal scopes (property)", () => {
    fc.assert(
      fc.property(fc.stringMatching(/^[A-Za-z0-9_-]{43}$/), fc.stringMatching(/^[A-Za-z0-9_-]{43}$/), (state, verifier) => {
        const u = new URL(authorizationUrl(cfg, state, verifier));
        expect(u.origin + u.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
        expect(u.searchParams.get("state")).toBe(state);
        expect(u.searchParams.get("code_challenge")).toBe(codeChallenge(verifier));
        expect(u.searchParams.get("code_challenge_method")).toBe("S256");
        expect(u.searchParams.get("scope")).toBe("openid email profile");
        expect(u.searchParams.get("redirect_uri")).toBe(cfg.redirectUri);
        expect(u.toString()).not.toContain(verifier);
      }),
    );
  });

  it("compares state in constant time and rejects any other value (property)", () => {
    fc.assert(
      fc.property(fc.string(), fc.string(), (a, b) => {
        expect(safeEqual(a, b)).toBe(a === b);
      }),
    );
  });
});

describe("ID token validation", () => {
  it("accepts a valid token and normalizes the email", () => {
    expect(identityFromIdToken(token(good), cfg.clientId, now)).toEqual({ sub: "1089", email: "ana@example.com", emailVerified: true, name: "Ana" });
  });

  it.each([
    ["wrong issuer", { ...good, iss: "https://evil.example" }],
    ["wrong audience", { ...good, aud: "someone-else" }],
    ["expired", { ...good, exp: now - 3600 }],
    ["no subject", { ...good, sub: "" }],
    ["no email", { ...good, email: undefined }],
  ])("rejects a token with %s", (_label, claims) => {
    expect(() => identityFromIdToken(token(claims), cfg.clientId, now)).toThrow(GoogleAuthError);
  });

  it("rejects malformed tokens", () => {
    for (const t of ["", "a.b", "a.%%%.c", "x.y.z.w"]) expect(() => identityFromIdToken(t, cfg.clientId, now)).toThrow(GoogleAuthError);
  });

  it("reports unverified email without throwing, so the caller can refuse it", () => {
    expect(identityFromIdToken(token({ ...good, email_verified: false }), cfg.clientId, now).emailVerified).toBe(false);
  });
});

describe("code exchange", () => {
  it("sends the code verifier and returns the identity", async () => {
    let sent: URLSearchParams | undefined;
    const fakeFetch = (async (_url: string, init: RequestInit) => {
      sent = init.body as URLSearchParams;
      return new Response(JSON.stringify({ id_token: token({ ...good, exp: Math.floor(Date.now() / 1000) + 600 }) }), { status: 200 });
    }) as unknown as typeof fetch;
    const id = await exchangeCode(cfg, "auth-code", "the-verifier", fakeFetch);
    expect(id.sub).toBe("1089");
    expect(sent?.get("code_verifier")).toBe("the-verifier");
    expect(sent?.get("grant_type")).toBe("authorization_code");
  });

  it("fails when Google rejects the code", async () => {
    const fakeFetch = (async () => new Response(JSON.stringify({ error: "invalid_grant" }), { status: 400 })) as unknown as typeof fetch;
    await expect(exchangeCode(cfg, "bad", "v", fakeFetch)).rejects.toThrow("invalid_grant");
  });
});
