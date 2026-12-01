# BooHood design system

**English** · [Español](Design-System.es.md)

Visual references live in this folder: [Halloween/](Halloween/), [Christmas/](Christmas/), [Easter/](Easter/), [Other-Seasons/](Other-Seasons/) and [UI-Mockups/](UI-Mockups/). They are original concept illustrations (see [PROVENANCE.md](../PROVENANCE.md)) used as inspiration. The app does not ship these PNG files: it recreates the scenes as its own SVG and CSS.

## Principles

1. Every spooky element has a job. A scroll is an invitation, a spellbook page is a recipe, a shield is an allergen status, a bubbling cauldron is loading, and the village is the community.
2. Text carries the meaning. Icons and color support it. Warnings stay readable in grayscale and with motion turned off.
3. The interface is mobile first. Touch targets are at least 44 px, and the bottom navigation stays within thumb reach.
4. The result should not look like a generic dashboard with Halloween colors.

## Reference screens

- **Home** ([UI-Mockups/02_maqueta_interfaz.png](UI-Mockups/02_maqueta_interfaz.png)): title, tagline "Your neighborhood. Your magic.", village hero, three stat cards, the "Tonight's magical menu" list, and bottom navigation.
- **Magic Shield** ([UI-Mockups/03_simulador_alergenos.png](UI-Mockups/03_simulador_alergenos.png)): allergen toggles, a recipe list with "Conflict" or "No declared conflict", and the disclaimer panel.
- **Village hero** ([Halloween/01_vecindario_halloween.png](Halloween/01_vecindario_halloween.png)): a night sky with a pale moon and stars, five houses with lit windows, and a pumpkin at each door. It is rebuilt as `src/components/VillageScene.tsx`.

## Tokens (`src/theme/tokens.css`)

| Token | Halloween value | Use |
| --- | --- | --- |
| `--bh-night` | `#0d0b1a` | Page background |
| `--bh-sky` | `#34235a` | Hero sky, elevated panels |
| `--bh-surface` | `#261c3d` | Cards |
| `--bh-surface-2` | `#3a2b58` | Selected and hover states |
| `--bh-ink` | `#f5f0ff` | Primary text (contrast above 15:1 on night) |
| `--bh-muted` | `#c9b8f0` | Secondary text (above 9:1) |
| `--bh-accent` | `#ffab52` | Primary actions and headings (above 9:1) |
| `--bh-magic` | `#8ee6b0` | Positive and "no declared conflict" states |
| `--bh-danger` | `#ff8a7a` | Conflict states |
| `--bh-caution` | `#ffd66b` | Unknown and cross-contact states |
| `--bh-moon` | `#f8ddaa` | Moon, parchment highlights |

Seasonal themes override the same variables through `[data-theme="…"]`. The available themes are `halloween`, `christmas`, `easter`, `summer`, `valentine`, `carnival`, `harvest` and `birthday`. Themes never override `--bh-danger`, `--bh-caution` or `--bh-magic`, so warning states look the same everywhere.

## Type

- Headings use **Creepster** (Google Fonts, OFL), only at 28 px and above, for display text.
- Body text and UI use **Lato** (Google Fonts, OFL). It matches the mockups and stays readable at small sizes.

## Components

| Component | Metaphor | Notes |
| --- | --- | --- |
| `VillageScene` | Enchanted village | Inline SVG with themeable colors. Stars twinkle and windows flicker. Static when reduced motion is on. |
| Invitation scroll | Ghost Pass | Parchment card with the QR pass and a copy-link button. |
| Spellbook page | Recipe | Page with a bound edge, ingredients and steps. |
| `MagicShield` | Allergen status | One variant per level: ward, fog, curse and none. Each has an icon, a title and a plain explanation, plus the disclaimer. |
| `Cauldron` | Loading | Bubbling SVG with the text "Brewing…". |
| `BottomNav` | Village navigation | Labelled items: Village, Recipes, Profile. Map and AI Witch are hidden until those features ship. |

## Seasonal metaphors

The theme changes presentation only. Names other than BooHood are provisional and have not been checked as trademarks.

| Function | Halloween (BooHood) | Christmas (HollyHood) | Easter (BunnyHood) | Summer (FiestaHood) |
| --- | --- | --- | --- | --- |
| Community | Enchanted village | Snowy village with warm lights | Pastel spring garden | Street party |
| QR invitation | Magic scroll | Festive postcard | Decorated egg | Lantern ticket |
| Recipe book | Spellbook | Christmas recipe book | Recipe basket | Street feast book |
| Assistant (P1) | Friendly witch | Kitchen elf | Kitchen bunny | Party chef |
| Points (P2) | Pumpkins | Stars | Eggs | — |
| Ambient motion | Ghosts, bats | Snowflakes | Butterflies | Fireflies |
| Contest (P2) | Best costume | Best decoration | Egg hunt | — |

Preview themes based on [Other-Seasons/](Other-Seasons/): LoveHood (hearts), CarnivalHood (masks), HarvestHood (autumn market) and PartyHood (balloons). They have their own palette, scene and wording, but are labelled as previews.

## Motion

- Use only CSS keyframes. The MVP needs no animation library.
- Effects: twinkle (4–7 s), window flicker, ghost float, bat flight, seasonal particles, cauldron bubbles, and a page-turn fade.
- Under `@media (prefers-reduced-motion: reduce)`, every animation stops and transitions drop to 0 ms.
