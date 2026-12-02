# BooHood MVP implementation tasks

Status reflects verified results. Each task lists its requirements, tests and commits for traceability.

## P0

- [x] 1. Scaffold Next.js, TypeScript, Tailwind, local PostgreSQL, Prisma, and CI verification commands.
  - _Requirements: 5.3_
  - Commits: `d4013e1` (scaffold), `021ab83` (CI, Dockerfile)
- [x] 2. Implement sessions, neighborhood creation, membership roles, and server-side authorization tests.
  - _Requirements: 1.1, 1.2, 1.3_
  - Tests: `src/tests/integration/tenant-isolation.test.ts` (property over 8 operations × 2 tenants)
  - Commits: `f19e9fe`, `9d9b578`
- [x] 3. Implement expiring QR invitations, transactional acceptance, revocation, and redemption tests.
  - _Requirements: 2.1, 2.2, 2.3_
  - Tests: `src/tests/integration/invitations.test.ts` (idempotency, concurrency, expiry, revocation, unknown-token properties)
  - Commits: `f19e9fe`, `9d9b578`
- [x] 4. Implement tenant-scoped recipe publishing, editing, discovery, and ingredient disclosures.
  - _Requirements: 3.1, 3.2, 3.3, 4.1_
  - Tests: `src/tests/unit/schemas.test.ts`, `src/tests/integration/tenant-isolation.test.ts`
  - Commits: `f19e9fe`, `9d9b578`
- [x] 5. Implement private dietary profiles and test declared matches, cross-contact, and missing information.
  - _Requirements: 4.2, 4.3, 4.4_
  - Tests: `src/tests/unit/warnings.test.ts` (6 properties), owner-only profile test
  - Commits: `f19e9fe`, `9d9b578`
- [x] 6. Build the mobile scroll-to-spellbook journey and verify accessibility and reduced motion.
  - _Requirements: 5.1, 5.2_
  - Tests: `src/tests/e2e/journey.spec.ts` (Pixel 7, reduced motion)
  - Commits: `f19e9fe`, `a5e9b73`, `a953d75`
- [x] 7. Seed synthetic demo data, verify the mobile flow with Playwright, and document deployment and judge access.
  - _Requirements: 5.3_
  - Done: seed (`788f4b7`), Playwright flow (`a953d75`), deployment guide (`1715a45`), live at https://boohood.faresoft.tech on Vercel and Neon (`b35d138`). Judge credentials go only in the Devpost testing field.

## P1

- [x] 8. Implement the Seasonal Theme Engine registry and tokens for eight themes with tiers, plus themed recipe category labels.
  - _Requirements: 6.1, 6.2, 6.9_
  - Tests: `src/tests/unit/themes.test.ts`
  - Commits: `f19e9fe`, `a5e9b73`
- [x] 9. Implement admin-only theme switching. Add property-based tests for data and URL invariance across switches, rejection for non-admins, and fallback for unknown ids.
  - _Requirements: 6.3, 6.4, 6.5, 6.6_
  - Tests: `src/tests/integration/theme-switch.test.ts`, `src/tests/unit/themes.test.ts`
  - Commits: `f19e9fe`, `9d9b578`
- [x] 10. Verify the themes: same warning tokens and contrast of at least 4.5:1 in all eight themes (unit test), and ambient motion stopped under reduced motion (Playwright).
  - _Requirements: 6.7, 6.8_
  - Commits: `9d9b578`, `a953d75`
- [x] 11. Show the interface in English and Spanish: typed dictionaries, cookie and `Accept-Language` choice, EN · ES switch, warnings rebuilt from engine codes.
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_
  - Tests: `src/tests/unit/i18n.test.ts` (13 tests, fast-check properties for level invariance and language choice), `src/tests/e2e/journey.spec.ts` (Spanish recipe page and a phone set to `es-ES`)
  - Commits: merge of `feat/i18n-es` (v0.3.0)
- [x] 12. Suggestion box (`/feedback`) with an owner-only inbox (`/feedback/inbox`), plus Spanish server error messages.
  - _Requirements: 8.1–8.6_
  - Tests: `src/tests/unit/feedback.test.ts`, `src/tests/integration/feedback.test.ts`, e2e "anyone can leave a suggestion in Spanish"
  - Commits: merge of `feat/feedback-box` (v0.4.0)
- [ ] Validate AI Witch, recipe QR codes, family profiles, neighborhood map, and PWA as separate specs once the MVP is stable. The AI Witch needs authorized provider credentials and must not be faked.

## P2

- [ ] Evaluate competitions, voting, gamification, notifications, and white-label customization after the hackathon MVP.
