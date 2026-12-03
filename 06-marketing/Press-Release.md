# Press release

**English** · [Español](Press-Release.es.md)

**FOR IMMEDIATE RELEASE · 3 December 2026**

## BooHood turns a QR code on the door into honest allergen warnings for the whole street

*Built with Kiro for Kiroween 2026, the free mobile app lets neighbours share Halloween recipes in a private village and see a personal warning on every dish.*

**Online, 3 December 2026.** BooHood, a mobile-first neighbourhood app, is live at [boohood.app](https://boohood.app). A neighbour creates a private village and prints a Ghost Pass, a QR code on a magic scroll. Families scan it on their phone, join in a few taps, and share recipes in The Witch's Cookbook. Each family keeps a private Magic Shield of allergies, intolerances and preferences, covering the 14 EU major allergens, and every recipe shows one of four warnings: Conflict, Check with cook, No declared conflict, or Shield not set.

"Halloween is the one night a whole street opens its doors and shares food," said Juan Carlos Perez, who built BooHood. "For families managing allergies it is also the night of the most guesswork. We wanted the spooky magic to do useful work: show what is in each treat, and say clearly what nobody has confirmed yet."

BooHood never calls food safe. When a cook has not confirmed the allergen list or possible cross-contact, the app shows that as unknown instead of hiding it, and every warning carries the disclaimer: "BooHood does not certify food safety. Check ingredients and cross-contact with the person who prepared the food. No warning does not mean a dish is safe."

### Highlights

- **Private villages.** Each neighbourhood is separate. People who are not members get a 404, so private villages stay hidden.
- **Ghost Pass invitations.** Revocable QR passes that expire after 14 days. Only a SHA-256 digest of the token is stored, and joining twice keeps one membership.
- **Every season.** The keeper switches the season and the same village becomes HollyHood at Christmas or BunnyHood at Easter. Members, recipes and warnings stay exactly the same.
- **English and Spanish.** The app follows the phone's language, and a property-based test checks that translated warnings keep the same level.
- **Accessible.** 44 px touch targets, at least 4.5:1 contrast in every theme, and all animation stops for people who prefer reduced motion.

### Built with Kiro

BooHood was built spec first with Kiro, the agentic IDE: requirements, design and tasks in `.kiro/specs`, always-on steering, agent hooks that guard the shell and rerun the safety-critical tests, MCP servers for GitHub and documentation, and property-based tests for allergen detection, tenant isolation and invitation idempotency. It is the creator's entry in the Costume Contest category of Kiroween 2026. A companion native Kiro Crew app, [BooHood Event Crew](https://github.com/yoplait/boohood-crew), brings the same allergen rules to planning a whole celebration.

### Availability

BooHood is free to use at [boohood.app](https://boohood.app), in English and Spanish, on any modern phone browser. The source code is open under the MIT licence at [github.com/yoplait/boohood](https://github.com/yoplait/boohood).

- Demo video (2:54): https://youtu.be/dyiEdwDXEoA
- Technical story: https://dev.to/perezpardojc/from-vibe-coding-to-spec-driven-engineering-how-we-built-boohood-with-kiro-5hjp
- Press kit: [Press-Kit.md](Press-Kit.md)

### About BooHood

BooHood connects neighbours through spooky recipes, allergy awareness and the magic of Halloween. It is an open-source project by Juan Carlos Perez, built with Kiro for Kiroween 2026. Halloween is the starting point, not the limitation: one platform, endless celebrations.

### Contact

Juan Carlos Perez · GitHub [@yoplait](https://github.com/yoplait) · issues and ideas at [boohood.app/feedback](https://boohood.app/feedback)

\###
