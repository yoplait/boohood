# BooHood product scope

**English** · [Español](MVP-Scope.es.md)

Costume Contest entry. Connecting neighbors through spooky recipes, allergy awareness, and the magic of Halloween. Long-term vision: one platform, endless celebrations.

Original concept: [Product-Vision.pdf](Product-Vision.pdf). Testable requirements: [.kiro/specs/boohood-mvp/requirements.md](../.kiro/specs/boohood-mvp/requirements.md).

## Concept

"Trick or Treat Together". A neighbor creates a private community for a block, school or village. The app issues a QR code that is shared in a group chat, printed on posters or placed on doors. Neighbors join from their phone without installing an app, publish recipes and treats, and set family dietary restrictions.

Journey: create a community, scan the QR code, share and discover, personalize.

## Six experiences

| Name | Function | Priority |
| --- | --- | --- |
| Ghost Pass | QR invitations | P0 |
| The Witch's Cookbook | Community recipes with ingredients, steps, servings | P0 |
| Magic Shield | Allergen and intolerance warnings | P0 |
| Haunted Map | Participating houses and schedules, voluntary and private location | P1 |
| The AI Witch | Recipe ideas and substitutions that need human verification | P1 |
| Pumpkin Awards | Contests, voting, rewards | P2 |

## Priorities

- **P0:** authentication, private communities with tenant isolation, expiring QR invitations, recipes with ingredients and declared allergens, personal dietary preferences, deterministic conflict and unknown warnings, mobile-first Halloween UI, seeded demo, critical tests, runnable deployment.
- **P1:** individual dish QR codes, AI Witch with validated suggestions, Christmas and Easter themes, family profiles, voluntary neighborhood map, recipe photos.
- **P2:** voting, gamification, the other seasonal themes, notifications, white label.

Keep P0 ahead of secondary themes.

## Magic Shield behavior (from the simulator mockup)

- The user selects allergies and intolerances. The product supports all 14 EU allergens.
- Each recipe lists its declared allergens and shows either "Conflict" or "No declared conflict".
- The app always shows this disclaimer: it does not certify food safety, ingredients and cross-contact must be verified with whoever prepares the food, and the absence of warnings does not guarantee a dish is safe.
- A conflict state never relies on color alone. It uses text and an icon.
- Family health data is never shown publicly.

## Acceptance

A new user joins with a QR code, publishes a recipe, sees a declared conflict and unknown information, and the admin changes the theme without losing data. Unrelated communities cannot access private records.

## Language

The rules require English submission materials, so English is the default UI language and the demo uses it. Since v0.3.0 the UI is also in Spanish: BooHood follows the phone's language, and an EN · ES switch stores the choice in a cookie. URLs and QR invitations do not change with the language. Allergen warnings are rebuilt from the engine's codes, so a translation cannot change a warning level. Server validation messages and the legal pages are still in English. The documentation is in English and Spanish.
