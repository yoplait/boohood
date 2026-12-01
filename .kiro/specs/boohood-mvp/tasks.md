# BooHood MVP implementation tasks

## P0

- [ ] 1. Scaffold Next.js, TypeScript, Tailwind, local PostgreSQL, Prisma, and CI verification commands.
  - _Requirements: 5.3_
- [ ] 2. Implement sessions, neighborhood creation, membership roles, and server-side authorization tests.
  - _Requirements: 1.1, 1.2, 1.3_
- [ ] 3. Implement expiring QR invitations, transactional acceptance, revocation, and redemption tests.
  - _Requirements: 2.1, 2.2, 2.3_
- [ ] 4. Implement tenant-scoped recipe publishing, editing, discovery, and ingredient disclosures.
  - _Requirements: 3.1, 3.2, 3.3, 4.1_
- [ ] 5. Implement private dietary profiles and test declared matches, cross-contact, and missing information.
  - _Requirements: 4.2, 4.3, 4.4_
- [ ] 6. Build the mobile scroll-to-spellbook journey and verify accessibility and reduced motion.
  - _Requirements: 5.1, 5.2_
- [ ] 7. Seed synthetic demo data, verify the mobile flow with Playwright, and document deployment and judge access.
  - _Requirements: 5.3_

## P1

- [ ] 8. Implement the Seasonal Theme Engine registry and tokens for eight themes with tiers, plus themed recipe category labels.
  - _Requirements: 6.1, 6.2, 6.9_
- [ ] 9. Implement admin-only theme switching. Add property-based tests for data and URL invariance across switches, rejection for non-admins, and fallback for unknown ids.
  - _Requirements: 6.3, 6.4, 6.5, 6.6_
- [ ] 10. Verify the themes: same warning tokens and contrast of at least 4.5:1 in all eight themes (unit test), and ambient motion stopped under reduced motion (Playwright).
  - _Requirements: 6.7, 6.8_
- [ ] Validate AI Witch, recipe QR codes, family profiles, neighborhood map, and PWA as separate specs once the MVP is stable.

## P2

- [ ] Evaluate competitions, voting, gamification, the remaining seasonal themes, notifications, and white-label customization after the hackathon MVP.
