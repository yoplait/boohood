# Devpost submission draft — verify every claim before submitting

**English** · [Español](Devpost-Submission.es.md)

Updated on 2026-12-02 (v0.4.1) from verified results in [docs/progress.md](../docs/progress.md) and the GitHub releases. Describe only what is live. Paste the sections below into the Devpost form in English.

- **Name:** BooHood
- **Category:** Costume Contest
- **Tagline:** Connecting neighbors through spooky recipes, allergy awareness, and the magic of Halloween.
- **Try it out:** https://boohood.app · https://github.com/yoplait/boohood
- **Video:** https://youtu.be/dyiEdwDXEoA
- **Blog post (Bonus Blog Prize):** https://dev.to/perezpardojc/from-vibe-coding-to-spec-driven-engineering-how-we-built-boohood-with-kiro-5hjp
- **Social post (Social Blitz Prize):** https://x.com/perezpardojc/status/2128463126014095393 · https://www.linkedin.com/feed/update/urn:li:share:7534229648726228992/
- **Judge access (Devpost testing field only, never in public text):** `judge@demo.boohood.app` and the production `DEMO_PASSWORD`. The judge is the keeper (admin) of Pumpkin Valley, with a gluten allergy and a tree-nut intolerance, so the demo recipes show every warning state. Judges can also sign up with any email or with Google.

## Inspiration

Halloween is the one night a whole street opens its doors and shares food. For families managing food allergies, it is also the night of the most guesswork. We wanted the spooky magic to do useful work: show clearly what is in each treat, and what nobody has confirmed yet.

## What it does

A neighbor creates a private village and hands out a **Ghost Pass**, a QR code on a magic scroll for a door, a poster or a group chat. Neighbors scan it on their phone, sign up with email or Google, and join. No app to install. They share recipes in **The Witch's Cookbook**, with ingredients, servings, steps and an honest allergen disclosure: what the recipe contains, whether there may be cross-contact, and whether the cook is unsure.

Each family sets up a private **Magic Shield** of allergies, intolerances and preferences, covering the 14 EU major allergens. Every recipe then shows one of four states, always as text plus an icon shape, never color alone:

- **Curse detected:** Conflict, for example "contains Gluten".
- **Fog over the shield:** Check with the cook (possible cross-contact, unconfirmed allergens, or a preference not marked).
- **Ward holds:** No declared conflict.
- **Shield not set:** no profile yet.

BooHood never says a dish is safe. Every warning carries a disclaimer to check with the cook.

**English and Spanish.** The interface follows the phone's language and has an EN · ES switch. The same QR invitation works in both languages, and a property-based test checks that translated warnings keep exactly the same level.

**Suggestion box.** Anyone can send an idea or report a problem from any screen. No IP address is stored and invitation tokens are removed from the page address.

**One platform. Endless celebrations.** Halloween is our starting point, not our limitation. The Seasonal Theme Engine reskins the same village without touching its data:

- **Primary:** BooHood (Halloween).
- **Complete:** HollyHood (Christmas) and BunnyHood (Easter).
- **Previews:** FiestaHood, LoveHood, CarnivalHood, HarvestHood and PartyHood.

The keeper switches the season, and every member sees new scenery, ambient motion, invitation wording and recipe category names. Members, recipes, Magic Shields and invitation links stay exactly the same.

**Spooky design that explains the function.** The Ghost Pass is a parchment scroll because it is a printable invitation. The Magic Shield is a shield because it protects your family, and its four spells map to four warning states. The loading state is a bubbling cauldron with a text label. Every animation stops under `prefers-reduced-motion`, touch targets are at least 44 px, and body text keeps at least 4.5:1 contrast in all eight themes.

## How we built it

Next.js 16 (App Router, Server Actions), React 19, TypeScript, Tailwind CSS 4, PostgreSQL 17 with Prisma 7, and Zod, deployed on Vercel with a Neon database in Frankfurt. Authorization happens only on the server: every tenant query passes a membership check and filters by neighborhood in the same query. Invitation tokens are 256-bit random values; only their SHA-256 digest is stored, and redemption is a single atomic insert, so a double tap never duplicates a membership. Google sign-in uses OAuth with PKCE written with plain `fetch`. Analytics are cookie-free (Vercel Web Analytics) and invitation tokens are redacted before a page view is sent. The village is hand-built inline SVG driven by CSS theme tokens.

## How we used Kiro

Everything below is backed by commits, tests and the log in `docs/progress.md`.

- **Kiro surface:** Kiro IDE (agent chat) for the whole build.
- **Spec-driven development:** `.kiro/specs/boohood-mvp` holds EARS-style requirements (accounts and tenancy, invitations, recipes, warnings, mobile, the theme engine 6.1–6.9, languages 7.1–7.5 and the suggestion box 8.1–8.6), a design with trade-off tables, and tasks traced to tests and commits. New features started by adding requirements and acceptance criteria to the spec, then code, then tests named after the requirement. Compared with vibe coding, the spec kept the safety rules (never "safe", unknown states, tenant isolation) explicit, so every new feature, including the translation, had to prove it did not weaken them.
- **Steering:** four always-on files (`product`, `structure`, `tech`, `testing-and-security`). The rule that mattered most was "verify membership on the server and cover allowed and denied paths": it shaped every service, and every feature got a denied-path test.
- **Agent hooks:**
  - `guard-shell` (PreToolUse on shell commands) blocks staging `.env` files, `git add -A`, `reset --hard`, history rewrites and non-Conventional-Commit messages, and asks before any force push. 21 unit tests cover it, and its own test found that `--force-with-lease` slipped through.
  - `safety-critical-edit` (on save of allergen, invitation, neighborhood, theme or server code) makes the agent run the full suite and record the result. It fired on the warning engine and on invitation redemption. The second time it exposed a concurrent-join failure, which led to the atomic redemption fix.
  - `bilingual-docs-sync` keeps every public English document and its Spanish twin in sync, checked by a docs test.
- **MCP:** five servers in `.kiro/settings/mcp.json`. **GitHub** read a failing CI job log, which revealed an `effect` ReDoS advisory pulled in by Prisma; we pinned a patched version instead of downgrading Prisma. It also inspected CI runs and jobs to prove that end-to-end tests ran. **Context7** checked the docs of an OAuth library, showed it was deprecated, and led to a dependency-free PKCE implementation. Playwright, Vercel and fetch are configured and were probed.
- **Property-based testing (fast-check):** allergen detection (monotonic, order-independent, never "safe"), tenant isolation across every tenant operation, invitation idempotency and unknown tokens, theme-switch invariance, translated warnings keeping their level, language choice, and token redaction in suggestions. We deliberately broke the membership guard, and the isolation property caught it.
- **Not used yet:** Kiro CLI, Web and Crew, powers, and custom agents.

## Prior work disclosure

Concept documents and illustrations were prepared with ChatGPT during the submission period. Codex drafted the first two commits (Markdown, license, `.gitignore`, no code). All application code, tests and debugging were done with Kiro. Details are in `PROVENANCE.md`.

## Challenges

Keeping allergen wording honest in every state and in two languages, making themes change everything visual but nothing semantic, keeping animated scenes accessible, and making invitation redemption safe under concurrent taps.

## Accomplishments

A family can go from a QR code on a door to a personal allergen warning in under a minute, in English or Spanish, on any phone. 167 automated tests and a mobile end-to-end journey run on every change, and every release lists its evidence.

## What's next

The AI Witch (only with authorized credentials and validated output), recipe photos, per-dish QR codes, a voluntary neighborhood map, family profiles, and seasonal scheduling.
