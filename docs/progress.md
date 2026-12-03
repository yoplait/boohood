# BooHood implementation progress

**English** · [Español](progress.es.md)

Each entry records a real action with its tool, outcome and evidence. Work that is not committed is marked "uncommitted", and must not be cited in the submission until it has a commit.

## 2026-11-30

Codex drafted the repository documentation, MVP specifications, and steering. Application implementation and validation are pending. Evidence: commits `47ea78d` and `83c3f60` (Markdown, `LICENSE` and `.gitignore` only).

## 2026-12-01 — verification results

| Check | Command | Result |
| --- | --- | --- |
| Lint | `make lint` | 0 problems |
| Types | `npx tsc --noEmit` | 0 errors |
| Unit, integration, property-based | `npx vitest run` | 7 files, 65 tests passed, against PostgreSQL 17 (`boohood_test`) |
| Mutation check | Disabled the membership guard in `requireMembership` and ran the isolation suite | The property test failed as expected. The guard was restored, verified with `cmp` |
| End-to-end (Pixel 7 profile) | `npx playwright test` | 3 passed: full journey, invalid pass recovery, reduced motion |
| Production build | `make build` | 13 routes built |
| Docker image | `docker build`, then `docker run` against the Compose database | Built after two fixes (see below). Container applied migrations, `/api/health` returned `{"status":"ok","db":"ok"}`, `/` returned 200, `/join/nope` showed the recovery message |

Bugs found and fixed during verification:

- **Concurrent redemption:** a double tap on "Join" could raise a unique-constraint error. Redemption now treats a lost race as "already a member". The integration test now asserts that all concurrent calls succeed.
- **Docker build:** the database client was created at import time, so `next build` failed without `DATABASE_URL`. The client is now created lazily (`src/server/db.ts`).
- **Docker start:** the runtime image lacked the Prisma CLI's dependencies. A separate stage now installs the pinned CLI version.
- **Test timing:** the e2e test navigated before the sign-up redirect finished. The helper now waits for the redirect. This was a test fault, not an app fault.
- **Visual:** long theme names overflowed the picker, the Next.js dev badge covered the bottom navigation, and the header now shows the active theme's brand.

## 2026-12-02 — English and Spanish interface (v0.3.0)

The interface now follows the phone's language (Spanish or English) and has an EN · ES switch in the header, on the landing page, on sign-in and on the invitation page. The choice is stored in the `bh_locale` cookie. URLs, QR codes and invitation links are the same in both languages. Warnings are rebuilt from the engine's codes, so a translation cannot change a warning level.

| Check | Command | Result |
| --- | --- | --- |
| Lint | `make lint` | 0 problems |
| Types | `npx tsc --noEmit` | 0 errors |
| Unit, integration, property-based | `make check` | 12 files, 152 tests passed (was 137). New `src/tests/unit/i18n.test.ts`: 13 tests |
| Same keys in both languages | `i18n.test.ts` | Spanish and English dictionaries have identical key sets, and no Spanish string is empty |
| Warnings keep their level | `i18n.test.ts` (fast-check) | For random recipes and profiles in both languages: same level and the same findings. No title or finding says "safe", "seguro" or "segura". English output equals the engine's text |
| Disclaimer | `i18n.test.ts` | The English disclaimer is the engine's `SAFETY_DISCLAIMER`, word for word. The Spanish one is always shown |
| Language choice | `i18n.test.ts` (fast-check) | Cookie first, then `Accept-Language` (with q-values), English by default. Any input returns a supported language |
| End-to-end (Pixel 7 profile) | `make test-e2e` | 4 passed: full journey (now also switches the recipe page to Spanish, checks "Conflicto: contiene Gluten", `lang="es"` and the same URL, then back to English), invalid pass, phone set to `es-ES`, reduced motion |

Still in English: server validation messages.

**v0.3.1, Spanish copy review and legal pages.** After the owner reviewed the screens on his phone, the Spanish was rewritten for families in Spain: "barrio" instead of "aldea", "Escudo Mágico" and "Pase Fantasma" instead of the English names, "Temporada del barrio" instead of the literal "Estación", "Tema principal", "Activo" and "Avance" for the theme tiers, and Spanish pass names for every season. "Ghost Pass" and "Magic Shield" now come from the dictionary instead of being hardcoded. The privacy policy and the terms of service are now in Spanish too, with the same content and the EN · ES switch. The e2e test for a phone set to `es-ES` also opens both legal pages.


## 2026-12-02 — Suggestion box and Spanish error messages (v0.4.0)

The owner asked for a way for friends and family to send suggestions. `/feedback` is open to everyone, signed in or not, and is linked from every signed-in screen, the landing page and the legal pages. Suggestions go to a new `Feedback` table (migration `20261202140000_feedback`). The owner reads them at `/feedback/inbox`; anyone else gets a 404. Server validation and error messages are now translated to Spanish.

| Check | Command | Result |
| --- | --- | --- |
| Types and lint | `npx tsc --noEmit`, `npm run lint` | 0 errors, 0 problems |
| Unit, integration, property-based | `make test` | 14 files, **167/167** passed (was 152). New: `unit/feedback.test.ts` (length limits, email, honeypot, safe defaults, a token-redaction property, a Spanish translation for every schema message) and `integration/feedback.test.ts` (stored with a redacted path, per-user hourly limit, inbox allowed for the owner and denied for others, suggestion kept with `userId` null when the account is deleted) |
| Bilingual docs | `make test-docs` | 45/45 |
| End-to-end | GitHub Actions CI on the pull request | See the v0.4.0 release. Locally, Playwright runs were interrupted by the agent shell's SIGINT on timed-out commands, so the CI run is the evidence |

## 2026-12-03 — Git flow, environments, Speed Insights and the Kiro part of the video (v0.6.0)

The owner asked for a proper branch model. The repository now follows git flow: `feature/*` → `dev` → `preprod` → `main`.

| Check | Method | Result |
| --- | --- | --- |
| Branches | `dev` and `preprod` created from `main`; GitHub branch protection on all three | Required checks `verify` and `security`, no force push, no deletion. Merged branches are deleted automatically |
| First change through the flow | PR #4 → `dev`, #5 → `preprod`, #6 → `main` | CI green on each PR before merging |
| Environments | Vercel domains tied to branches, CNAMEs in fareso/infra `dns-boohood` (commit `e4c981b`, `plan` then `apply`: 0 added, 1 changed) | `dev.boohood.app` and `preprod.boohood.app` return 200 on `/api/health` (behind Vercel Authentication); `boohood.app` is public |
| Deploy scope | `git.deploymentEnabled` in `src/vercel.json` | Only `main`, `preprod` and `dev` deploy; feature branches no longer create previews |
| Hook | `guard-shell` blocks direct commits on `main`, `preprod` and `dev`, except `chore(release)` and `chore(changelog)` | 8 new tests; unit 147/147 |
| Speed Insights | `@vercel/speed-insights` in `SiteAnalytics`, invitation tokens redacted | `/_vercel/speed-insights/script.js` 200 on boohood.app |
| Demo video | Five narrated "Built with Kiro" scenes with real captures: the spec (requirement 7.5), the steering folder, the `guard-shell` hook output, CI run 22 read through the GitHub MCP server, and the fast-check run | `BooHood-demo.mp4`, 2:54 (was 2:17), under the 3:00 limit |

Known gap: the `dev` and `preprod` Preview deployments still use the production Neon database until they get their own Neon branches.

## 2026-12-03 — Primary domain boohood.app, deck and demo video (v0.5.0)

The owner bought `boohood.app`. It is now the primary domain; `boohood.faresoft.tech` stays active with the same app.

| Check | Method | Result |
| --- | --- | --- |
| DNS | Terraform zone `dns-boohood` in fareso/infra (commit `76ca696`), `plan` then `apply` | 1 added, 0 changed, 0 destroyed. Apex A `216.198.79.1` and `64.29.17.1`, `www` CNAME to the project. Namecheap parking removed |
| Vercel | MCP `get_domain_config` | `misconfigured: false`. Certificate issued with MCP `issue_cert`: Let's Encrypt, `CN=boohood.app`, valid to 3 Mar 2027, auto-renew |
| HTTPS | `curl` against Vercel's IP | `/api/health` 200 `{"status":"ok","db":"ok"}`, `/` 200, Spanish home with `Accept-Language: es`, `www` 308 to the apex, `/feedback` and `/privacy` 200, `boohood.faresoft.tech` 200 |
| Google | `/api/auth/google` | 307 to `accounts.google.com` with `redirect_uri=https://boohood.app/api/auth/google/callback`; Google answers 302 to its sign-in page, no `redirect_uri_mismatch` |
| Search Console | Page source | Two `google-site-verification` tags, one per property |
| Unit tests | `npx vitest run tests/unit` | 139/139 after the domain change; types clean |
| Docs | `make test-docs` | 45/45 |
| Presentation | `src/scripts/build-deck.py` | `05-hackathon/presentation/BooHood-deck.{en,es}.pptx` and PDF, 10 slides each, real screenshots, QR to boohood.app |
| Demo video | `src/scripts/video/run.sh` | `05-hackathon/video/BooHood-demo.mp4`, 2:17, 1920×1080. Nine real scenes recorded with Playwright on a Pixel 7 against a local server with synthetic data, narrated with the macOS voice Moira (Enhanced), original generated music ducked under the voice |

Analytics (Vercel Web Analytics, production): 22 visitors and 94 page views on 2–3 Dec, 13 of them on phones; 8 visitors opened an invitation.

## Kiro contributions

All rows below are Kiro IDE agent sessions on 2026-12-01 and 2026-12-02.

| Kiro feature | Spec or task | Contribution | Verification | Commit |
| --- | --- | --- | --- | --- |
| Agent chat | Compliance | Read the official rules with `curl` (the fetch tool got a 403) and wrote the checklist, now `05-hackathon/Requirements.md` | Rules text saved during the session | `8fb0338` |
| Agent chat | Provenance | Checked the git history and PDF metadata, then rewrote `PROVENANCE.md` | `git log --all --name-status`, pypdf metadata | `8fb0338` |
| Specs (edited through agent chat) | Requirements, design, tasks | Architecture decisions, data model, warning-engine states, Seasonal Theme Engine requirements 6.1–6.9, tasks 8–10, and task traceability to tests and commits | Review of the spec files | `befcfa1`, `0074270` |
| Steering | All tasks | The four `.kiro/steering` files (from the initial commit) were loaded as always-on rules in every session. They shaped server-side authorization, the synthetic fixtures and the "never certify safety" wording | Present in every session context | `47ea78d` |
| Agent chat | Task 1 | Scaffold, Prisma 7 schema and migrations, Docker Compose PostgreSQL, npm scripts | PostgreSQL healthy, migrations applied | `d4013e1` |
| Agent chat | Tasks 2–5 | Auth and sessions, tenant checks, invitations and QR, recipes, Magic Shield engine, owner-only profiles | Tests below | `f19e9fe` |
| Agent chat and property-based testing | Tasks 2–5, 9, 10 | fast-check properties for allergen detection, tenant isolation, invitation idempotency and validity, theme-switch invariance, redirect safety and token format | 65/65 tests pass. A mutation check confirms the isolation test catches a broken guard | `9d9b578` |
| Agent chat | Tasks 8–10 | Eight-theme registry, tokens from the concept art, themed scenes and ambient motion, admin-only switch | Unit contrast tests for all 8 themes, e2e switch | `f19e9fe`, `a5e9b73` |
| Agent chat | Tasks 6–7 | Seed data, Playwright mobile journey, screenshots | 3/3 e2e pass | `788f4b7`, `a953d75` |
| Agent hooks (`createHook` tool) | Safety | `guard-shell` (PreToolUse) blocks staging `.env` files, pushing and history rewrites. `safety-critical-edit` (PostFileSave) re-states the invariants | Guard covered by 13 unit tests. The PostFileSave hook fired on `src/server/db.ts`. The agent re-checked the invariants and ran the suite: 65/65 passed | `24c1007` |
| Agent chat | CI and deployment | GitHub Actions (lint, types, tests, build, e2e, npm audit, gitleaks) and a multi-stage Dockerfile | Local build and container smoke test pass. CI has not run because nothing has been pushed | `021ab83`, `c2a1e0d` |
| Agent chat | Debugging | Sandbox and Docker socket permissions, Prisma 7 client generation, Docker build and start failures | See the bug list above | various |
| Agent chat and agent hooks | Bilingual docs | Spanish versions (`*.es.md`) of all public documentation, with language links, plus the `bilingual-docs-sync` hook | `docs.test.ts`: 37 checks pass | `dc8208b` |
| Agent chat | Release pipeline (taxi.io model) | Read fareso/taxi.io (with approval) and adapted its release flow: `VERSION`, `RELEASING.md`, `src/scripts/generate_changelog.py`, Update Changelog and GitHub Release workflows on `v*` tags, `.github/release.yml`, PR template, Dependabot, CODEOWNERS, `make changelog`/`bump`/`release`, and a Conventional Commits check in the `guard-shell` hook. Built on branch `feat/release-pipeline` | Hook tests 19/19, changelog generated, docs pairs in sync | merge of `feat/release-pipeline` |
| MCP (GitHub) | CI security job | Read the failing job log with `get_job_logs`: `npm audit` flagged `effect` ≤3.22.0 (ReDoS, GHSA-7589-6fvf-x4pw) pulled in by `@prisma/config`. Fixed with an npm `overrides` pin to `effect` 3.22.6, keeping Prisma 7 | `npm audit`: 0 vulnerabilities. CI #5 green on GitHub (security and verify) | `617402b` |
| Agent hooks | Hook hardening | The guard hook's own test showed `--force-with-lease` was not recognized as a force push. Normal pushes are now allowed (owner decision); every force push form still asks | Hook tests 21/21 | `8f0b67f` |
| MCP (Context7) and agent chat | Google sign-in | Checked the Arctic docs with Context7: the library is deprecated in favor of example code, so OAuth (PKCE S256, state, ID token claim checks) is implemented with `fetch` and no new dependency. New `Account` table; verified Google emails link to existing users; unverified emails are refused. Privacy and terms pages for the consent screen | Unit tests for the RFC 7636 vector, the URL, claim validation and the exchange; integration tests for linking (property: one user per Google account) | `193cadb` |
| Agent hooks and integration tests | Invitation redemption | After the safety-critical-edit hook fired, the concurrent-join test failed once with "Unable to start a transaction in the given time". Redemption now uses one atomic `INSERT … ON CONFLICT DO NOTHING` (`createMany` with `skipDuplicates`) instead of an interactive transaction | `make test` three consecutive runs: 137/137 each; lint and types clean | `193cadb` |
| Agent chat and agent hooks | English and Spanish interface | Typed dictionaries (`src/i18n/en.ts`, `es.ts`), cookie and `Accept-Language` language choice, EN · ES switch, Spanish allergen and theme names, and `localizeWarning`, which rebuilds warning texts from codes without touching the level. The safety-critical-edit hook fired on `warnings.ts` (findings now carry `kind`), and the full suite was run | 152/152 tests, e2e 4/4 (see 2026-12-02) | merge of `feat/i18n-es` |
| MCP (GitHub, Context7, Playwright, Vercel, fetch) | Tooling | Configured in `.kiro/settings/mcp.json` and probed one by one. The GitHub server read the failing CI job log and lists releases; Context7 checked library docs before adding Google sign-in | See the MCP rows above | `fa4107b` |
| Agent chat | Releases | Created the missing releases on the real milestone commits (tagged on 2026-12-02, stated in each release) and added the release-per-feature rule to `AGENTS.md` and `RELEASING.md`. Release descriptions list the tests and CI runs | `gh release list`: 12 releases, then v0.3.0 | `fa4107b` |
| Agent chat | Repository layout and Makefile | Moved the whole application into `src/` (with `git mv`, so file history is kept) and added a root `Makefile` with `setup`, `start`, `stop`, `status`, `test` and more. The docs test caught two stale README links after the move | `make check` 102/102, `make test-e2e` 3/3, `make docker-build` ok (after one retry for a network error), start/stop lifecycle ok, no leftover processes | `e7950e6` |
| Agent chat | Marketing | `06-marketing/` in English and Spanish: positioning and vocabulary, press release, press kit (fact sheet, four description lengths, assets, FAQ, boilerplate), launch record with the pre-deadline checklist, and social posts. `docs.test.ts` now checks that quoted copy never uses forbidden safety words (outside the app's disclaimer), that every post starts with `#KiroweenHackathon26`, and that X posts fit in 280 characters | `make test-docs` | branch `docs/marketing` |

Kiro features not used yet: custom agents, powers, Kiro CLI, Web or Crew, and the Spec panel's guided requirements, design and tasks flow (spec files were edited through agent chat).
