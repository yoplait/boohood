# BooHood

**English** · [Español](README.es.md)

[![CI](https://github.com/yoplait/boohood/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/yoplait/boohood/actions/workflows/ci.yml)
[![GitHub Release](https://github.com/yoplait/boohood/actions/workflows/github-release.yml/badge.svg)](https://github.com/yoplait/boohood/actions/workflows/github-release.yml)
[![Latest release](https://img.shields.io/github/v/release/yoplait/boohood)](https://github.com/yoplait/boohood/releases/latest)
[![License: MIT](https://img.shields.io/github/license/yoplait/boohood)](LICENSE)
[![Dependabot](https://img.shields.io/badge/dependabot-enabled-brightgreen?logo=dependabot)](.github/dependabot.yml)
[![Live app](https://img.shields.io/badge/live-boohood.app-orange)](https://boohood.app)
[![Kiroween 2026](https://img.shields.io/badge/Kiroween-2026-ff7518)](https://kiroween.devpost.com/)
[![Demo video](https://img.shields.io/badge/demo-YouTube-red?logo=youtube)](https://youtu.be/dyiEdwDXEoA)
[![Sister project](https://img.shields.io/badge/BooHood-Event%20Crew-7c3aed)](https://github.com/yoplait/boohood-crew)

Connecting neighbors through spooky recipes, allergy awareness, and the magic of Halloween.

BooHood is a mobile-first neighborhood app built with [Kiro](https://kiro.dev) for [Kiroween 2026](https://kiroween.devpost.com/), in the **Costume Contest** category. A family scans a QR invitation, joins a private neighborhood, shares recipes, and sees personal warnings about declared allergens, possible cross-contact, and unconfirmed ingredient information.

**Halloween is our starting point, not our limitation. One platform. Endless celebrations.**

| | |
| --- | --- |
| 🌐 Live app | [boohood.app](https://boohood.app) |
| 🎬 Official demo video (2:54) | [YouTube](https://youtu.be/dyiEdwDXEoA) |
| 📖 Technical journey | [From vibe coding to spec-driven engineering (dev.to)](https://dev.to/perezpardojc/from-vibe-coding-to-spec-driven-engineering-how-we-built-boohood-with-kiro-5hjp) |
| 🎃 Hackathon | [Kiroween 2026 on Devpost](https://kiroween.devpost.com/) |
| 💼 Announcement | [LinkedIn](https://www.linkedin.com/feed/update/urn:li:share:7534229648726228992/) · [X](https://x.com/perezpardojc/status/2128463126014095393) |
| 👻 Sister project | [BooHood Event Crew](https://github.com/yoplait/boohood-crew), a native Kiro Crew app that plans a whole celebration |

[![Watch the BooHood demo on YouTube](https://img.youtube.com/vi/dyiEdwDXEoA/hqdefault.jpg)](https://youtu.be/dyiEdwDXEoA)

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
- **Suggestion box.** Anyone can send an idea or report a problem at `/feedback`, in English or Spanish. Only the owner can read them, no IP address is stored, and invitation tokens are removed from the page address.
- **English and Spanish.** The interface follows the phone's language and has an EN · ES switch. Links and QR codes are the same in both languages, and a test checks that translated warnings keep their level and never call food safe.
- **Accessibility.** Mobile-first layout, 44 px touch targets, at least 4.5:1 contrast in every theme (checked by a test), and all animation stops under `prefers-reduced-motion`.

Not built yet: the AI Witch assistant (it needs authorized AI credentials and will not be faked), recipe photos, per-dish QR codes, the neighborhood map, gamification and a PWA install.

## Run it locally

Requirements: Node.js 24+, npm, `make`, and Docker (Docker Desktop, Rancher Desktop or similar). The application lives in `src/`. The root `Makefile` runs every task, so you never need to `cd src`.

```bash
git clone https://github.com/yoplait/boohood.git
cd boohood
make env                      # creates src/.env; then set DEMO_PASSWORD in it
make setup                    # npm ci, PostgreSQL in Docker, migrations, test database, demo data
make start                    # database + dev server in the background at http://localhost:3000
make stop                     # stops the dev server and the database (data is kept)
```

Sign in as `judge@demo.boohood.app` with your `DEMO_PASSWORD`. This account is an admin of Pumpkin Valley and has a gluten allergy and a tree-nut intolerance, so you can see all warning states and switch themes. `make seed` prints a demo invitation link: open it in a private window to try the join flow.

If port 3000 is busy, use another port: `make start PORT=3100`, `make status PORT=3100`. Run `make` to list every target.

## Make targets

| Target | What it does |
| --- | --- |
| `make setup` | First-time setup: dependencies, `.env`, database, migrations, test database, demo data |
| `make start` / `make stop` / `make restart` | Run the database and dev server in the background, or stop them |
| `make status` / `make logs` | Show the server, health check and database state, or follow the server log |
| `make dev` | Run the dev server in the foreground |
| `make seed` | Reload the synthetic demo data |
| `make lint` / `make typecheck` | ESLint and TypeScript strict mode |
| `make test` | Unit, integration and property-based tests (Vitest and fast-check) against PostgreSQL |
| `make test-e2e` | Playwright mobile journey on a Pixel 7 profile, including reduced motion |
| `make test-docs` | Documentation links and English/Spanish pairs |
| `make check` | Lint, type check and tests |
| `make build` / `make docker-build` / `make docker-run` | Production build, Docker image, and the image run locally on port 3200 |
| `make clean` | Remove build output and test reports |

Property-based tests cover tenant isolation, allergen detection, invitation validation and idempotency, and seasonal theme consistency.

## Deploy

The app is a single Next.js server plus PostgreSQL.

```bash
docker build -t boohood src
docker run -p 3000:3000 -e DATABASE_URL=... -e APP_URL=https://your-domain boohood
```

The container applies migrations at start and exposes `GET /api/health`. Seed demo data once against the target database with `cd src && DEMO_PASSWORD=... ALLOW_DEMO_SEED=1 npx prisma db seed`. Hosted deployment has not been done yet. Step-by-step guide for Vercel and Neon: [docs/deploy-vercel.md](docs/deploy-vercel.md).

## Repository guide

| Folder | Content |
| --- | --- |
| [.kiro/](.kiro/) | Kiro steering, specs ([requirements](.kiro/specs/boohood-mvp/requirements.md), [design](.kiro/specs/boohood-mvp/design.md), [tasks](.kiro/specs/boohood-mvp/tasks.md)) and agent hooks |
| [Makefile](Makefile) | Start, stop, test and build commands |
| [src/](src/) | The whole application: `app/` routes, `features/` domain modules with server-only services, `theme/` Seasonal Theme Engine, `components/` shared UI, `prisma/` schema, migrations and seed, `tests/` unit, integration, property-based and end-to-end tests, plus `package.json`, the Dockerfile and Docker Compose |
| [01-product/](01-product/) – [05-hackathon/](05-hackathon/) | Product scope, architecture proposal, design system, Kiro prompt, rules checklist and submission drafts |
| [06-marketing/](06-marketing/README.md) | Positioning, press release, press kit, launch plan and social posts |
| [docs/](docs/) | [Progress log and Kiro contributions](docs/progress.md), [deployment guide](docs/deploy-vercel.md), screenshots |
| [RELEASING.md](RELEASING.md), [CHANGELOG.md](CHANGELOG.md), [VERSION](VERSION) | Branches, Conventional Commits, `v*` tags and the generated changelog |

## Related

- **BooHood Event Crew:** https://github.com/yoplait/boohood-crew. A native [Kiro Crew](https://kiro.dev/docs/crew/) app built for the Best Kiro Crew App bonus prize. Six Crew agents plan a neighbourhood celebration for any season: the menu, allergen warnings, a timeline, volunteer roles, a shopping list that fits the budget and an invitation. It uses the same rule as BooHood: allergen warnings come from deterministic checks, and the AI can only raise a warning, never clear one. It is a separate repository and does not change or call this app.
- **Live app:** https://boohood.app
- **Demo video:** https://youtu.be/dyiEdwDXEoA

Contributors and AI agents start with [AGENTS.md](AGENTS.md). Prior work is disclosed in [PROVENANCE.md](PROVENANCE.md).

BooHood is released under the [MIT License](LICENSE). Demo data is fictional.
