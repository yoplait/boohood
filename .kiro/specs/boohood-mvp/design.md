# BooHood MVP technical design

## Architecture

A single Next.js 16 application (App Router, React 19, TypeScript, Tailwind CSS 4) backed by PostgreSQL through Prisma 7 with the `pg` driver adapter. Zod validates every server-side input. Server Components read data; Server Actions perform mutations. Route handlers exist only for the health check and QR images.

Decisions and rationale:

| Decision | Choice | Rationale |
| --- | --- | --- |
| Deployable | One Next.js app, `output: "standalone"` | Single container, no microservices. |
| Repo layout | Single package with feature folders under `src/features` | No second consumer yet. A monorepo would cost time before the deadline. |
| Auth | Email and password (bcrypt), opaque session token in an httpOnly cookie, SHA-256 digest stored in `Session` | No external provider or paid service. Revocable server sessions. Auth.js can replace it later behind `features/auth`. |
| Tenant isolation | Every tenant query goes through `requireMembership(neighborhoodId)` and filters by `neighborhoodId` in the same query | Authorization stays on the server and cannot be bypassed by the client. |
| Invitations | 32-byte random token shown once in the link. Only its SHA-256 digest is stored. Expiry and revocation fields. Redemption uses an upsert on the `(userId, neighborhoodId)` unique key | Tokens never sit in the database in plain text. Repeated redemption is idempotent. |
| QR codes | `qrcode` package renders SVG on the server | No external API. |
| Allergen logic | Pure function in `src/features/allergens/warnings.ts` | Fully unit-testable without a database. |
| Branches and environments | Git flow: `feature/*` → `dev` → `preprod` → `main`, each long-lived branch with its own Vercel domain (`dev.`, `preprod.`, apex). Only those three deploy | A demo-ready `preprod` and a production branch that only changes through reviewed merges. The `guard-shell` hook blocks direct commits on them. |
| Theme | Tokens in `src/theme/` (CSS variables plus a `themes.ts` registry). Village scene SVG reads tokens | Seasonal skins can be added without touching domain code. See "Seasonal Theme Engine". |
| AI Witch, map, gamification | Deferred (P1/P2) | Steering requires the MVP to stay independent of AI providers and paid services. No authorized AI credentials exist, and a fake integration is not allowed. |
| Photos and object storage | Deferred. Recipes use an emoji cover | No storage service without authorization. The proposed architecture had object storage. |

Module layout:

```text
src/
  app/                  routes (UI only, call feature server functions)
  features/
    auth/               session, password, server actions
    neighborhoods/      create, list, membership checks
    invitations/        token generation, redemption, QR
    recipes/            schema, queries, actions
    allergens/          EU-14 taxonomy, profile schema, warning engine
  server/               prisma client, logger, env
  theme/                tokens and seasonal themes
  components/           shared themed UI (village scene, cards, shield, cauldron loader)
```

Seasonal words appear only in `src/theme` and UI copy. Domain models use neutral names: `Neighborhood`, `Recipe`, `Invitation`.

## Data and access

| Entity | Key relationships |
| --- | --- |
| User | email (unique), passwordHash, displayName |
| Session | tokenHash (unique), userId, expiresAt |
| DietaryProfile | one per user, owner-only. Lists of allergies, intolerances and preferences |
| Neighborhood | name, description, createdBy |
| Membership | unique `(userId, neighborhoodId)`, role `ADMIN` or `MEMBER` |
| Invitation | neighborhoodId, tokenHash (unique), expiresAt, revokedAt, createdBy |
| Recipe | neighborhoodId, authorId, title, description, servings, ingredients (JSON list of name and quantity), steps (JSON list), allergens (EU-14 codes), allergenStatus, crossContact, dietaryTags |

Rules:

- Resolve the session and membership before reading or mutating tenant-owned records.
- Scope lookups by tenant and resource ID in the same query (`findFirst({ where: { id, neighborhoodId } })`).
- Only the author or a neighborhood admin may edit a recipe.
- Dietary profiles are read only by their owner. The warning is computed on the server for the current viewer, and only the result reaches the page. Profiles are never sent to other users or logged.

## Allergen warning engine

Input: a recipe disclosure (`allergens[]`, `allergenStatus: DECLARED | UNKNOWN`, `crossContact: NONE | MAY_CONTAIN | UNKNOWN`, `mayContain[]`) and the viewer's profile (`allergies[]`, `intolerances[]`, `preferences[]`).

Output: `{ level, conflicts[], crossContact[], unknowns[], preferenceMismatches[], message }`, where `level` is one of:

| Level | Condition | Visual |
| --- | --- | --- |
| `CONFLICT` | A declared allergen matches an allergy or intolerance | "Curse" shield, warning icon, the text "Conflict: contains X" |
| `CAUTION` | Possible cross-contact with a profile item, unknown disclosure, or a preference mismatch | "Fog" shield, question icon, text that explains the cause |
| `NO_DECLARED_CONFLICT` | None of the above | "Ward" shield, the text "No declared conflict. This only reflects what the cook declared." |
| `NO_PROFILE` | The viewer has no profile | Invites the viewer to set a profile and still lists the declared allergens |

The engine never returns a "safe" state. Every state shows the standard disclaimer.

## Seasonal Theme Engine

The original proposal (`docs/planning/02-architecture/`) suggested a registry that resolves a theme per community and event, with tokens, assets, wording, an assistant persona, QR templates, and scheduled transitions. For the hackathon, the scope shrinks to what the demo needs:

| Proposed | Built | Reason |
| --- | --- | --- |
| Theme registry | `src/theme/themes.ts` (`ThemeDefinition`, 4 themes) | Needed. Typed and testable. |
| Design tokens per theme | `src/theme/tokens.css` with `[data-theme]` blocks | CSS variables only, no runtime cost. |
| Per-community selection | `Neighborhood.theme` column and an admin-only `setNeighborhoodTheme` | Requirement 6.1 and 6.3. |
| Fallback | `resolveTheme()` returns `halloween` for unknown ids | Requirement 6.4. |
| Per-event and scheduled transitions | Not built | No events model in the MVP. Roadmap. |
| Assistant persona, rewards | Wording only | The AI Witch and gamification are not built. |
| Remaining 4 seasons, white label | Not built | P2 roadmap. |

Invariants: a theme never changes domain data, tokens, or URLs, so QR codes keep working. Themes do not override the warning colors (`--bh-danger`, `--bh-caution`, `--bh-magic`), and warning text comes from `features/allergens`, not from theme wording.

## Interface language

English (`src/i18n/en.ts`) is the canonical dictionary. Spanish (`es.ts`) is typed as `Messages`, so a missing key fails the type check and a unit test compares key sets. `resolveLocale` picks the `bh_locale` cookie first, then `Accept-Language`, then English. Server components read the language with `getI18n()`. Client components read it from `I18nProvider` through `useT()`. The switch is a plain form with a server action, so it works without JavaScript. It sets the cookie and redirects to the same path, after `nextPathSchema` rejects external redirects.

| Decision | Choice | Rationale |
| --- | --- | --- |
| Library | Own typed dictionaries | Two languages and no plural rules beyond simple functions. No new dependency. |
| URLs | No `/es` prefix | QR codes and invitation links printed on doors must keep working in every language. |
| Warnings | `localizeWarning` rebuilds texts from finding codes and `kind`, and copies the level unchanged | A translation cannot turn a conflict into a weaker state. The engine stays language-neutral and English remains its reference text. |
| Not translated | Zod validation messages | They are short and rare. The field labels around them are translated. |

## Visual design

The design follows `docs/product-brief.md` and `docs/design-system.md`: night-purple surfaces, pumpkin-orange actions, mint highlights, and a vector village hero. Invitations appear as scrolls, recipes as spellbook pages, and warnings as shields with plain-language text and icons. Animations stop under `prefers-reduced-motion`.

## Verification and deployment

- **Unit tests (Vitest):** warning engine, invitation token, and Zod schemas.
- **Integration tests (Vitest against PostgreSQL):** tenant isolation, both allowed and denied paths, invite redemption including idempotency, expiry and revocation, and author-only edits. These tests skip with a clear message when `DATABASE_URL` is not reachable.
- **End-to-end tests (Playwright, mobile viewport):** invitation to recipe with its warning, plus a reduced-motion check.
- **GitHub Actions:** lint, typecheck, unit, integration (with a Postgres service), e2e, build, `npm audit`, and gitleaks secret scanning.
- **Docker:** Docker Compose runs PostgreSQL for local development. A multi-stage `Dockerfile` builds the standalone app. `GET /api/health` reports database status.
