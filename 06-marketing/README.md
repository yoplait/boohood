# Marketing

**English** · [Español](README.es.md)

Everything needed to talk about BooHood: positioning, messages, a press release, a press kit, the launch record and ready-to-post copy. Every figure here comes from the live app, the repository or [docs/progress.md](../docs/progress.md). All demo data is fictional.

| Document | Use it for |
| --- | --- |
| [Press-Release.md](Press-Release.md) | Announcing BooHood to media, blogs and communities |
| [Press-Kit.md](Press-Kit.md) | Fact sheet, descriptions in four lengths, assets, FAQ, boilerplate |
| [Launch-Plan.md](Launch-Plan.md) | What is published, what is left before the deadline, what to measure |
| [Social-Posts.md](Social-Posts.md) | Published posts and ready copy for follow-ups |

## Positioning

**For** neighbours who share food at Halloween and other celebrations, and for families who live with food allergies, **BooHood is** a private neighbourhood app on the phone **that** turns a QR invitation into shared recipes with a personal allergen warning on every dish. **Unlike** a group chat or a recipe site, every warning is computed from what the cook declared and the family's own Magic Shield, it shows what nobody has confirmed yet, and it never calls food safe.

## Tagline

Connecting neighbours through spooky recipes, allergy awareness, and the magic of Halloween.

Campaign line: **Halloween is our starting point, not our limitation. One platform. Endless celebrations.**

## Key messages

1. **From a QR code on a door to a personal warning in under a minute.** Scan the Ghost Pass, join, open a recipe. No app to install.
2. **Honest about allergens.** Four states, always text plus an icon: Conflict, Check with cook, No declared conflict, Shield not set. Unknown information is shown as unknown.
3. **Private by default.** Each village is a separate tenant. A non-member gets a 404, and invitation tokens are stored only as SHA-256 digests.
4. **Every season.** BooHood, HollyHood and BunnyHood are complete; FiestaHood, LoveHood, CarnivalHood, HarvestHood and PartyHood are previews. The data never changes when the season does.
5. **Built with Kiro, spec first.** Requirements, design and tasks in `.kiro/specs`, steering, agent hooks, MCP and property-based tests.

## Proof points

| Claim | Evidence |
| --- | --- |
| Live on a custom domain | [boohood.app](https://boohood.app) |
| Four warning states in two languages | A property-based test checks that translated warnings keep their level |
| Tenant isolation | Property test across every tenant operation; breaking the membership guard on purpose made it fail |
| Idempotent invitations | Redemption is one atomic insert; a concurrent-join failure found by a hook led to the fix |
| Accessibility | 44 px touch targets, 4.5:1 contrast in all eight themes (tested), motion stops under `prefers-reduced-motion` |
| Releases with evidence | [GitHub Releases](https://github.com/yoplait/boohood/releases), latest v0.6.1 |

## Words we use and avoid

| Use | Avoid |
| --- | --- |
| allergen warning, declared allergens, no declared conflict, check with the cook | safe, allergen-free, certified, guaranteed, risk-free |
| dietary awareness | medical advice, diagnosis |
| village, neighbours, keeper (admin), Ghost Pass, Magic Shield | real names, addresses or health details of anyone |
| fictional demo data | "real families", "real users" in demo material |

The only sentence that may contain "safe" is the app's own disclaimer, quoted word for word:

> BooHood does not certify food safety. Check ingredients and cross-contact with the person who prepared the food. No warning does not mean a dish is safe.

`make test-docs` checks every quoted post and line of copy in this folder against this list.

## Rules for every post

- Kiroween rules: posts for the Social Blitz prize start with `#KiroweenHackathon26`.
- Tag `@kirodotdev` on X and link the live app or the repository.
- Use the demo village Pumpkin Valley and fictional neighbours in images and videos.
- Never post judge credentials, invitation links or tokens. Use a revoked or demo Ghost Pass in screenshots.

## Voice

Warm, neighbourly and a little spooky. Short sentences. Let the Halloween words explain what the feature does: the shield protects, the scroll is an invitation, the fog means "not confirmed yet".
