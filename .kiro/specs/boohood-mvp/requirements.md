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
