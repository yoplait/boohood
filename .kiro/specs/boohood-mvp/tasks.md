# BooHood MVP implementation tasks

Status reflects verified results. Each task lists its requirements, tests and commits for traceability.

## P0

- [x] 1. Scaffold Next.js, TypeScript, Tailwind, local PostgreSQL, Prisma, and CI verification commands.
  - _Requirements: 5.3_
  - Commits: `88f2662` (scaffold), `ed61e4c` (CI, Dockerfile)
- [x] 2. Implement sessions, neighborhood creation, membership roles, and server-side authorization tests.
  - _Requirements: 1.1, 1.2, 1.3_
  - Tests: `src/tests/integration/tenant-isolation.test.ts` (property over 8 operations × 2 tenants)
  - Commits: `b299ba6`, `21f7040`
- [x] 3. Implement expiring QR invitations, transactional acceptance, revocation, and redemption tests.
  - _Requirements: 2.1, 2.2, 2.3_
  - Tests: `src/tests/integration/invitations.test.ts` (idempotency, concurrency, expiry, revocation, unknown-token properties)
  - Commits: `b299ba6`, `21f7040`
- [x] 4. Implement tenant-scoped recipe publishing, editing, discovery, and ingredient disclosures.
  - _Requirements: 3.1, 3.2, 3.3, 4.1_
  - Tests: `src/tests/unit/schemas.test.ts`, `src/tests/integration/tenant-isolation.test.ts`
  - Commits: `b299ba6`, `21f7040`
- [x] 5. Implement private dietary profiles and test declared matches, cross-contact, and missing information.
  - _Requirements: 4.2, 4.3, 4.4_
  - Tests: `src/tests/unit/warnings.test.ts` (6 properties), owner-only profile test
  - Commits: `b299ba6`, `21f7040`
- [x] 6. Build the mobile scroll-to-spellbook journey and verify accessibility and reduced motion.
  - _Requirements: 5.1, 5.2_
  - Tests: `src/tests/e2e/journey.spec.ts` (Pixel 7, reduced motion)
  - Commits: `b299ba6`, `7c1ad02`, `957566f`
- [ ] 7. Seed synthetic demo data, verify the mobile flow with Playwright, and document deployment and judge access.
  - _Requirements: 5.3_
  - Done: seed (`370e9d3`), Playwright flow (`957566f`), local deployment docs. Pending: hosted deployment and judge access.

## P1

- [x] 8. Implement the Seasonal Theme Engine registry and tokens for eight themes with tiers, plus themed recipe category labels.
  - _Requirements: 6.1, 6.2, 6.9_
  - Tests: `src/tests/unit/themes.test.ts`
  - Commits: `b299ba6`, `7c1ad02`
- [x] 9. Implement admin-only theme switching. Add property-based tests for data and URL invariance across switches, rejection for non-admins, and fallback for unknown ids.
  - _Requirements: 6.3, 6.4, 6.5, 6.6_
  - Tests: `src/tests/integration/theme-switch.test.ts`, `src/tests/unit/themes.test.ts`
  - Commits: `b299ba6`, `21f7040`
- [x] 10. Verify the themes: same warning tokens and contrast of at least 4.5:1 in all eight themes (unit test), and ambient motion stopped under reduced motion (Playwright).
  - _Requirements: 6.7, 6.8_
  - Commits: `21f7040`, `957566f`
- [ ] Validate AI Witch, recipe QR codes, family profiles, neighborhood map, and PWA as separate specs once the MVP is stable. The AI Witch needs authorized provider credentials and must not be faked.

## P2

- [ ] Evaluate competitions, voting, gamification, notifications, and white-label customization after the hackathon MVP.
