# BooHood

**English** · [Español](README.es.md)

Connecting neighbors through spooky recipes, allergy awareness, and the magic of Halloween.

BooHood is a mobile-first neighborhood app built with [Kiro](https://kiro.dev) for [Kiroween 2026](https://kiroween.devpost.com/), in the **Costume Contest** category. A family scans a QR invitation, joins a private neighborhood, shares recipes, and sees personal warnings about declared allergens, possible cross-contact, and unconfirmed ingredient information.

**Halloween is our starting point, not our limitation. One platform. Endless celebrations.**

| Halloween village | Magic Shield warning | Ghost Pass invitation | Same village at Christmas |
| --- | --- | --- | --- |
| ![Village](docs/screenshots/02-village-halloween.png) | ![Conflict](docs/screenshots/04-recipe-conflict.png) | ![Ghost Pass](docs/screenshots/06-ghost-pass.png) | ![Christmas](docs/screenshots/08-village-christmas.png) |

## What works today

- **Private neighborhoods.** Create a village and become its keeper (admin). Members only see their own village. A user who is not a member gets a 404, so private villages stay hidden.
- **Ghost Pass QR invitations.** Admins create revocable passes that expire after 14 days, shown as a QR code on a magic scroll. Only a SHA-256 digest of the token is stored. Joining twice keeps a single membership.
- **The Witch's Cookbook.** Publish and edit recipes with ingredients, quantities, servings, steps, a category and dietary tags. Search by title.
- **Magic Shield.** A private profile of allergies, intolerances and preferences covering the 14 EU major allergens. Each recipe shows one of four states, always as text plus an icon, never color alone:
  - **Conflict:** the recipe contains one of your allergies or intolerances.
  - **Check with cook:** possible cross-contact, an unconfirmed allergen list, or a preference not marked.
  - **No declared conflict:** nothing matches what the cook declared.
  - **Shield not set:** you have no profile yet.

  BooHood never labels food as safe, and every warning carries the disclaimer.
- **Seasonal Theme Engine.** Eight themes:
  - **Primary:** BooHood (Halloween).
  - **Complete:** HollyHood (Christmas) and BunnyHood (Easter).
  - **Previews:** FiestaHood, LoveHood, CarnivalHood, HarvestHood and PartyHood.

  The admin switches the season, and every member sees new scenes, motion, wording and recipe category names. Members, recipes, profiles and invitation links stay unchanged, and property-based tests check this.
- **Accessibility.** Mobile-first layout, 44 px touch targets, at least 4.5:1 contrast in every theme (checked by a test), and all animation stops under `prefers-reduced-motion`.

Not built yet: the AI Witch assistant (it needs authorized AI credentials and will not be faked), recipe photos, per-dish QR codes, the neighborhood map, gamification and a PWA install.

## Run it locally

Requirements: Node.js 24+, npm, and Docker (Docker Desktop, Rancher Desktop or similar).

```bash
git clone https://github.com/yoplait/boohood.git
cd boohood
cp .env.example .env          # local-only values; set DEMO_PASSWORD
npm ci
npm run db:up                 # PostgreSQL 17 in Docker
npm run db:migrate
npm run db:seed               # synthetic demo data; prints a demo invitation link
npm run dev                   # http://localhost:3000
```

Sign in as `judge@demo.boohood.app` with your `DEMO_PASSWORD`. This account is an admin of Pumpkin Valley and has a gluten allergy and a tree-nut intolerance, so you can see all warning states and switch themes. Open the printed invitation link in a private window to try the join flow.

If port 3000 is busy, run `npx next dev -p 3100` and set `APP_URL=http://localhost:3100` in `.env`.

## Tests

| Command | What it checks |
| --- | --- |
| `npm run lint` | ESLint (Next.js rules) |
| `npm run typecheck` | TypeScript strict mode |
| `npm run db:test:prepare` | Creates and migrates the separate `boohood_test` database |
| `npm test` | Unit, integration and property-based tests (Vitest and fast-check) against PostgreSQL |
| `npm run test:e2e` | Playwright mobile journey on a Pixel 7 profile, including reduced motion |
| `npm run build` | Production build |

Property-based tests cover tenant isolation, allergen detection, invitation validation and idempotency, and seasonal theme consistency.

## Deploy

The app is a single Next.js server plus PostgreSQL.

```bash
docker build -t boohood .
docker run -p 3000:3000 -e DATABASE_URL=... -e APP_URL=https://your-domain boohood
```

The container applies migrations at start and exposes `GET /api/health`. Seed demo data once with `DEMO_PASSWORD=... ALLOW_DEMO_SEED=1 npm run db:seed` against the target database. Hosted deployment has not been done yet.

## Repository guide

| Folder | Content |
| --- | --- |
| [.kiro/](.kiro/) | Kiro steering, specs ([requirements](.kiro/specs/boohood-mvp/requirements.md), [design](.kiro/specs/boohood-mvp/design.md), [tasks](.kiro/specs/boohood-mvp/tasks.md)) and agent hooks |
| [src/](src/) | `app/` routes, `features/` domain modules with server-only services, `theme/` Seasonal Theme Engine, `components/` shared UI |
| [prisma/](prisma/) | Schema, migrations and demo seed |
| [tests/](tests/) | Unit, integration, property-based and end-to-end tests |
| [01-product/](01-product/) – [05-hackathon/](05-hackathon/) | Product scope, architecture proposal, design system, Kiro prompt, rules checklist and submission drafts |
| [docs/](docs/) | [Progress log and Kiro contributions](docs/progress.md), screenshots |

Contributors and AI agents start with [AGENTS.md](AGENTS.md). Prior work is disclosed in [PROVENANCE.md](PROVENANCE.md).

BooHood is released under the [MIT License](LICENSE). Demo data is fictional.
