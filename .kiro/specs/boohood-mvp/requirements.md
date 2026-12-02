# BooHood MVP requirements

## 1. Accounts and private neighborhoods

1.1. When a signed-in user creates a neighborhood, BooHood shall create that neighborhood and an administrator membership for its creator.
1.2. When a signed-in member opens a neighborhood, BooHood shall display its dashboard and actions allowed by that member's role.
1.3. If a requester lacks an active membership, BooHood shall deny access to private neighborhood data and actions.

## 2. QR invitations

2.1. When a neighborhood administrator requests an invitation, BooHood shall create a revocable, expiring link and show its QR code alongside a copyable link.
2.2. When a signed-in user accepts a valid invitation, BooHood shall add the user as a member and route them to the neighborhood dashboard. Repeated acceptance shall preserve a single membership.
2.3. If an invitation is expired, revoked, or invalid, BooHood shall decline enrollment and show a clear recovery message.

## 3. Recipe sharing and discovery

3.1. When a neighborhood member publishes a recipe, BooHood shall record its title, ingredients and quantities, servings, preparation steps, allergen declarations, and cross-contact status.
3.2. When a member browses a neighborhood, BooHood shall show recipes published in that neighborhood and support title search.
3.3. When an author edits their recipe, BooHood shall validate and persist changes within the current neighborhood.

## 4. Dietary profiles and recipe warnings

4.1. BooHood shall support declarations covering the 14 major EU food allergens.
4.2. When a member sets dietary information, BooHood shall distinguish allergies, intolerances, and preferences and restrict profile access to its owner.
4.3. When a recipe is viewed, BooHood shall display relevant declared conflicts, possible cross-contact, and missing or unverified information using explicit text.
4.4. If no conflicts are detected, BooHood shall explain that this only reflects the available declarations. BooHood shall avoid certifying recipe safety in every state.

## 5. Mobile experience and delivery

5.1. When used on a supported phone, BooHood shall provide a complete invitation-to-recipe flow with readable text and touch-friendly controls.
5.2. Where animation is used, BooHood shall respect reduced-motion preferences and communicate actionable information independently of motion or color.
5.3. BooHood shall provide a runnable deployment, synthetic demo data, installation instructions, and automated coverage of critical flows.

## 6. Seasonal Theme Engine (P1, after P0 works)

"Halloween is our starting point, not our limitation. One platform. Endless celebrations."

6.1. BooHood shall provide a theme registry with eight themes: Halloween (BooHood), Christmas (HollyHood), Easter (BunnyHood), Summer festivals (FiestaHood), Valentine's Day (LoveHood), Carnival (CarnivalHood), Autumn harvest (HarvestHood) and Birthdays (PartyHood). Each theme shall define a color palette, a village scene, an ambient animation, an invitation pass style, recipe category labels, and the names of its planned assistant character and gamification elements.
6.2. BooHood shall label each theme by tier: Halloween is the primary experience, Christmas and Easter are complete themes, and the other five are previews. A preview shall not be presented as complete.
6.3. When a neighborhood administrator selects a theme, BooHood shall apply its visuals and wording to every member's view of that neighborhood.
6.4. When the theme changes, BooHood shall keep members, roles, recipes, dietary profiles, invitation tokens, and URLs unchanged.
6.5. If a requester is not an administrator of the neighborhood, BooHood shall reject the theme change and leave the stored theme unchanged.
6.6. If a stored theme id is unknown or missing, BooHood shall fall back to the Halloween theme.
6.7. In every theme, BooHood shall show allergen warnings with the same text, icons, and warning colors, and body text shall keep a contrast ratio of at least 4.5:1.
6.8. Where reduced motion is requested, BooHood shall stop every theme's ambient animation.
6.9. BooHood shall store recipe categories as neutral codes (sweet, savory, drink, baked, main) and show them with the active theme's labels.

## 7. Interface language (English and Spanish)

7.1. BooHood shall show its interface in English or Spanish. English is the default.
7.2. When a visitor has not chosen a language, BooHood shall use the first supported language in the browser's `Accept-Language` header.
7.3. When a user chooses a language with the EN · ES switch, BooHood shall remember it and keep the user on the same page.
7.4. BooHood shall keep URLs, QR codes and invitation links identical in every language.
7.5. In every language, BooHood shall show the same allergen warning level and findings, shall never label food as safe, and shall always show the safety disclaimer.

## 8. Suggestion box

8.1. BooHood shall let anyone, signed in or not, send a suggestion with a type (idea, problem, other), a message of 5 to 2000 characters, and an optional reply email.
8.2. BooHood shall store the page the sender came from as a path only, with invitation tokens redacted, and shall not store IP addresses.
8.3. BooHood shall limit suggestions to 5 per signed-in user per hour and 30 per hour for all anonymous senders together, and shall silently drop submissions that fill the hidden honeypot field.
8.4. Only the owner emails listed in `FEEDBACK_ADMIN_EMAILS` shall read the suggestions. Anyone else shall get a not-found page.
8.5. BooHood shall never write the message or the reply email to logs.
8.6. In Spanish, server validation and error messages shall be shown in Spanish.

## Acceptance scenario

A new user joins through a QR invitation, publishes a recipe, sees a declared conflict and an unknown-information warning, and the administrator changes the theme without data loss. A user of another neighborhood cannot read any of these records. No screen labels food as safe.
