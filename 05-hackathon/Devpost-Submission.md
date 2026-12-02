# Devpost submission draft — verify every claim before submitting

**English** · [Español](Devpost-Submission.es.md)

Rewritten on 2026-12-01 from verified results. The original ChatGPT draft is in commit `8fb0338`. Fill the bracketed fields only with real URLs.

- **Name:** BooHood
- **Category:** Costume Contest
- **Tagline:** Connecting neighbors through spooky recipes, allergy awareness, and the magic of Halloween.
- **Try it out:** [hosted URL — not deployed yet] · https://github.com/yoplait/boohood
- **Video:** [YouTube URL — not recorded yet]
- **Judge access (testing field only):** `judge@demo.boohood.app` plus the password you set for the deployment. It is an admin of Pumpkin Valley, with a gluten allergy and a tree-nut intolerance.

## Inspiration

Halloween is the one night a whole street opens its doors and shares food. For families managing food allergies, it is also the night of the most guesswork. We wanted the spooky magic to do useful work: show clearly what is in each treat, and what nobody has confirmed yet.

## What it does

A neighbor creates a private village and hands out a **Ghost Pass**, a QR code on a magic scroll for a door, a poster or a group chat. Neighbors scan it on their phone, create an account, and join. They share recipes in **The Witch's Cookbook**, with ingredients, servings, steps and an honest allergen disclosure: what the recipe contains, whether there may be cross-contact, and whether the cook is unsure.

Each family sets up a private **Magic Shield** of allergies, intolerances and preferences, covering the 14 EU major allergens. Every recipe then shows one of four states, always as text plus an icon, never color alone:

- **Curse detected:** Conflict, contains gluten.
- **Fog:** Check with the cook.
- **Ward holds:** No declared conflict.
- **Shield not set:** no profile yet.

BooHood never says a dish is safe. Every warning carries a disclaimer to check with the cook.

The interface is in English and Spanish. It follows the phone's language, and the same QR invitation works in both. Translated warnings keep exactly the same level, which a property-based test checks.

**One platform. Endless celebrations.** Halloween is our starting point, not our limitation. The Seasonal Theme Engine reskins the same village without touching its data:

- **Primary:** BooHood (Halloween).
- **Complete:** HollyHood (Christmas) and BunnyHood (Easter).
- **Previews:** FiestaHood, LoveHood, CarnivalHood, HarvestHood and PartyHood.

An admin switches the season, and every member sees new scenery, ambient motion, invitation wording and recipe category names. Members, recipes, Magic Shields and invitation links stay exactly the same.

## How we built it

Next.js 16 (App Router, Server Actions), React 19, TypeScript, Tailwind CSS 4, PostgreSQL 17 with Prisma 7, and Zod. Authorization happens only on the server: every tenant query passes a membership check and filters by neighborhood in the same query. Invitation tokens are 256-bit random values. Only their SHA-256 digest is stored, and redemption is transactional and idempotent. The village is hand-built inline SVG driven by CSS theme tokens, and every animation stops under `prefers-reduced-motion`.

## How we used Kiro

(Expand from `docs/progress.md` only. List what was actually used.)

- **Spec-driven development:** `.kiro/specs/boohood-mvp` has EARS-style requirements, including the theme-engine requirements 6.1–6.9, a design with explicit trade-off tables, and tasks traced to tests and commits.
- **Steering:** four always-on steering files kept every session on server-side authorization, synthetic data, and never certifying food safety.
- **Agent hooks:**
  - A PreToolUse `guard-shell` hook blocks staging `.env` files, pushing without approval, and history rewrites. It is covered by 13 tests.
  - A PostFileSave hook re-states the safety invariants when allergen, tenant or theme code changes. It fired during development and triggered a full test run.
- **Property-based testing (fast-check):** properties for allergen detection (monotonic, order-independent, never "safe"), tenant isolation across every tenant operation, invitation idempotency and unknown tokens, and theme-switch invariance. A deliberate mutation of the membership guard was caught by the property test.
- **Debugging:** sandbox and Docker socket permissions, Prisma 7 changes, a concurrent-join race condition, and Docker build and start failures.

## Prior work disclosure

Concept documents and illustrations were prepared with ChatGPT during the submission period. Codex drafted the first two commits (Markdown, license, `.gitignore`, no code). All application code, tests and debugging were done with Kiro. Details are in `PROVENANCE.md`.

## Challenges

Keeping allergen wording honest in every state, making themes change everything visual but nothing semantic, and keeping animated scenes accessible.

## What's next

The AI Witch (only with authorized credentials and validated output), recipe photos, per-dish QR codes, a voluntary neighborhood map, family profiles, and seasonal scheduling.
