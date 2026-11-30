# BooHood MVP technical design

## Architecture

Use a single Next.js application with React, TypeScript and Tailwind CSS, backed by PostgreSQL and Prisma. Start with Auth.js or a compatible session provider and use Zod for server-side input validation. Use Server Components for reads and Server Actions or route handlers for mutations. Introduce a separate REST surface when an external consumer needs one.

Organize implementation around accounts, neighborhoods, invitations, recipes, allergens, and shared UI. Keep theme tokens outside the business model so future seasonal experiences can reuse the same domains. Add physical packages when a second consumer needs them.

## Data and access

| Entity | Key relationships |
| --- | --- |
| User and DietaryProfile | One private profile per user |
| Neighborhood and Membership | Unique user and neighborhood pair with member or admin role |
| Invitation | Scoped to a neighborhood with token digest, expiry and revocation |
| Recipe | Scoped to a neighborhood and author, with ingredients and disclosure fields |

Resolve session and membership before reading or mutating tenant-owned records. Scope record lookups by tenant and resource ID in the same query. Redeem invitations transactionally and enforce membership uniqueness in the database.

Represent allergen declarations, cross-contact, and uncertainty explicitly. The warning computation takes a recipe disclosure and the current viewer's profile and returns declared matches, possible cross-contact, and unknowns. Avoid copying profile information into recipes, responses for other users, or logs.

## Visual design

Use midnight blue and deep purple surfaces, pumpkin-orange actions, and green highlights with accessible contrast. Pair Gothic-inspired headings with a readable body typeface. Treat invitations as scrolls and recipes as spellbook pages while retaining clear button and form labels. Use protective-spell visuals around warning panels with plain-language text, icons, and reduced-motion variants.

## Verification and deployment

Use Vitest for domain rules, PostgreSQL-backed integration tests for scoped access and invitation redemption, and Playwright for the mobile journey. Add GitHub Actions for lint, type checking, tests, and builds. Use Docker Compose for local PostgreSQL and synthetic demo data, with migrations as part of the documented deployment path.

The initial release focuses on the private neighborhood, invitation, recipe, and warning flow. The AI Witch, map, family profiles, recipe QR codes, PWA, and gamification follow the MVP.
