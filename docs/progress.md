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

## Kiro contributions

All rows below are Kiro IDE agent sessions on 2026-12-01.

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
| MCP (Context7) and agent chat | Google sign-in | Checked the Arctic docs with Context7: the library is deprecated in favor of example code, so OAuth (PKCE S256, state, ID token claim checks) is implemented with `fetch` and no new dependency. New `Account` table; verified Google emails link to existing users; unverified emails are refused. Privacy and terms pages for the consent screen | Unit tests for the RFC 7636 vector, the URL, claim validation and the exchange; integration tests for linking (property: one user per Google account) | next commit |
| Agent hooks and integration tests | Invitation redemption | After the safety-critical-edit hook fired, the concurrent-join test failed once with "Unable to start a transaction in the given time". Redemption now uses one atomic `INSERT … ON CONFLICT DO NOTHING` (`createMany` with `skipDuplicates`) instead of an interactive transaction | `make test` three consecutive runs: 137/137 each; lint and types clean | next commit |
| Agent chat | Repository layout and Makefile | Moved the whole application into `src/` (with `git mv`, so file history is kept) and added a root `Makefile` with `setup`, `start`, `stop`, `status`, `test` and more. The docs test caught two stale README links after the move | `make check` 102/102, `make test-e2e` 3/3, `make docker-build` ok (after one retry for a network error), start/stop lifecycle ok, no leftover processes | `e7950e6` |

Kiro features not used yet: custom agents, MCP servers, powers, Kiro CLI, Web or Crew, and the Spec panel's guided requirements, design and tasks flow (spec files were edited through agent chat).
