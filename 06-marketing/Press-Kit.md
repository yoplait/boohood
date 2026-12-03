# Press kit

**English** · [Español](Press-Kit.es.md)

## Fact sheet

| | |
| --- | --- |
| Name | BooHood |
| Tagline | Connecting neighbours through spooky recipes, allergy awareness, and the magic of Halloween. |
| What | Mobile-first private neighbourhood app: QR invitations, shared recipes, personal allergen warnings |
| Live | [boohood.app](https://boohood.app), free, no install, English and Spanish |
| Event | Kiroween 2026, Costume Contest category |
| Built with | Kiro (IDE agent), spec-driven, with steering, hooks, MCP and property-based tests |
| Stack | Next.js 16, React 19, TypeScript, Tailwind CSS 4, PostgreSQL 17, Prisma 7, Zod; Vercel and Neon (Frankfurt) |
| Licence | MIT, [github.com/yoplait/boohood](https://github.com/yoplait/boohood) |
| Latest release | [v0.6.1](https://github.com/yoplait/boohood/releases) |
| Creator | Juan Carlos Perez ([@yoplait](https://github.com/yoplait)) |
| Companion app | [BooHood Event Crew](https://github.com/yoplait/boohood-crew), a native Kiro Crew app |

## Descriptions

**Ten words.** Private neighbourhood recipes with honest allergen warnings, from one QR.

**One line.** BooHood turns a QR invitation into a private neighbourhood cookbook where every dish shows a personal allergen warning.

**Short (about 50 words).** BooHood is a mobile-first app for sharing food with neighbours. A Ghost Pass QR code brings families into a private village, they share recipes, and their Magic Shield shows one of four warnings on every dish. Unknown information is shown as unknown, and the app never calls food safe.

**Long (about 150 words).** Halloween is the one night a whole street shares food, and for families with allergies it is the night of the most guesswork. BooHood is a mobile-first neighbourhood app built with Kiro for Kiroween 2026. A neighbour creates a private village and prints a Ghost Pass, a QR code on a magic scroll. Families join from their phone, share recipes in The Witch's Cookbook, and keep a private Magic Shield covering the 14 EU major allergens. Every recipe shows Conflict, Check with cook, No declared conflict or Shield not set, always as text plus an icon. What the cook has not confirmed stays visibly unknown. The keeper can switch the village to Christmas, Easter or five other seasons without touching members, recipes or warnings. The app works in English and Spanish, meets 4.5:1 contrast and 44 px touch targets, and respects reduced motion.

## Feature names

| Name | What it is |
| --- | --- |
| Village | A private neighbourhood (tenant) |
| Keeper | The village admin |
| Ghost Pass | A revocable QR invitation that expires after 14 days |
| The Witch's Cookbook | The village's shared recipes |
| Magic Shield | A family's private allergies, intolerances and preferences |
| Seasonal Theme Engine | Reskins the village for eight celebrations without changing data |

## Assets

All images use fictional demo data (Pumpkin Valley).

| Asset | File |
| --- | --- |
| Logo (1024 px) | [03-design/logo/BooHood-1024.png](../03-design/logo/BooHood-1024.png) |
| App screenshots | [docs/screenshots/](../docs/screenshots/02-village-halloween.png): village, cookbook, warnings, Ghost Pass, Magic Shield, Christmas and Easter |
| Season previews | [docs/screenshots/theme-halloween.png](../docs/screenshots/theme-halloween.png) and seven more `theme-*.png` |
| Demo video (2:54) | [YouTube](https://youtu.be/dyiEdwDXEoA) · [05-hackathon/video/BooHood-demo.mp4](../05-hackathon/video/BooHood-demo.mp4) |
| Slide deck | [English PDF](../05-hackathon/presentation/BooHood-deck.en.pdf) · [Spanish PDF](../05-hackathon/presentation/BooHood-deck.es.pdf) (PPTX alongside) |
| Product vision | [01-product/Product-Vision.pdf](../01-product/Product-Vision.pdf) |
| Press release | [Press-Release.md](Press-Release.md) |

Suggested captions:

- *A Ghost Pass invitation: neighbours scan the QR code on the scroll to join the village.*
- *Magic Shield on a recipe: "Conflict: contains Gluten", shown as text and an icon.*
- *The same village as HollyHood: new scenery, same members, recipes and warnings.*

## Disclaimer (quote word for word)

> BooHood does not certify food safety. Check ingredients and cross-contact with the person who prepared the food. No warning does not mean a dish is safe.

## FAQ

**Does BooHood say a dish is safe for me?**
No. It compares what the cook declared with your Magic Shield and shows one of four warnings. "No declared conflict" means nothing matched what was declared, not that the dish is safe.

**What if the cook does not know?**
The recipe shows "Check with cook" and says what is unknown: the allergen list, possible cross-contact, or a preference not marked.

**Who can see my allergies?**
Only you. Your Magic Shield is private, and warnings are computed on the server for your account.

**Can strangers see our village?**
No. Villages are private, and non-members get a 404.

**Does it use AI?**
The app has no AI features today. The planned AI Witch assistant waits for authorised credentials and validated output. The app itself was built with Kiro, an AI coding agent.

**Is it only for Halloween?**
No. Halloween is the starting point. HollyHood and BunnyHood are complete, and five more seasons are previews.

**How do judges try it?**
Open [boohood.app](https://boohood.app) and sign up with any email or Google. Judge credentials are only in the Devpost testing field, never in public text.

## Boilerplate

BooHood connects neighbours through spooky recipes, allergy awareness and the magic of Halloween. It is an open-source, mobile-first app by Juan Carlos Perez, built with Kiro for Kiroween 2026 and live at boohood.app.

## Contact

GitHub [@yoplait](https://github.com/yoplait) · ideas and problems at [boohood.app/feedback](https://boohood.app/feedback)
